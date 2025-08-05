// src/app/invoice/invoice.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InvoiceService } from './invoice.service';
import { InvPdfService } from './invpdf.service'; // <--- Import InvPdfService
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

// Define the interface for your invoice data structure
export interface InvoiceItem {
  customerNumber: string; // KUNNR
  documentNumber: string; // VBELN
  materialDescription: string;
  postingDate: string;
  salesOrderItem: string;
  materialNumber: string;
  quantity: number;
  unitOfMeasure: string;
  netValue: number;
  taxAmount: number;
  discountAmount: number;
  currency: string;
}

@Component({
  selector: 'app-invoice',
  templateUrl: './invoice.component.html',
  styleUrls: ['./invoice.component.css'],
  standalone: true,
  imports: [CommonModule]
})

export class InvoiceComponent implements OnInit, OnDestroy {
  invoiceData: InvoiceItem[] = [];
  loading: boolean = false;
  error: string | null = null;

  selectedInvoice: InvoiceItem | null = null; // Store selected row
  exporting: boolean = false; // Manage Export PDF button loading state
  customerNumber: string | null = null;

  private invoiceSubscription: Subscription | undefined;
  private routeSubscription: Subscription | undefined;

  constructor(
    private invoiceService: InvoiceService,
    private invPdfService: InvPdfService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.routeSubscription = this.route.parent?.paramMap.subscribe(params => {
      this.customerNumber = params.get('kunnr');
      if (this.customerNumber) {
        this.fetchInvoiceDetails();
      } else {
        this.error = 'Customer ID (kunnr) not provided in the URL.';
        this.invoiceData = [];
      }
    });
  }
  

  fetchInvoiceDetails(): void {
    if (!this.customerNumber) {
      this.error = 'Customer ID is missing. Cannot fetch invoice details.';
      return;
    }
    this.loading = true;
    this.error = null;
    this.invoiceData = [];
    this.selectedInvoice = null; // Clear selection on new fetch

    this.invoiceSubscription = this.invoiceService.getInvoiceDetails(this.customerNumber).subscribe({
      next: (response) => {
        if (response.success && Array.isArray(response.data)) {
          this.invoiceData = response.data;
        } else {
          this.error = response.message || 'Invalid data format from API.';
          this.invoiceData = [];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch invoice details:', err);
        this.error = err.error?.message || err.message || 'Could not load invoice data. Please try again later.';
        this.loading = false;
        this.invoiceData = [];
      }
    });
  }

  ngOnDestroy(): void {
    this.invoiceSubscription?.unsubscribe();
    this.routeSubscription?.unsubscribe();
  }

  // Handle clicking on a row - select that invoice
  onRowClick(invoice: InvoiceItem): void {
    this.selectedInvoice = invoice;
    this.error = null;
    console.log('Selected Invoice for PDF export:', this.selectedInvoice);
  }

  // Export selected invoice PDF
  exportPdfForSelectedRow(): void {
    if (!this.selectedInvoice) {
      this.error = 'Please select an invoice row from the list first to export its PDF.';
      return;
    }

    this.exporting = true;
    this.error = null;

    const vbeln = this.selectedInvoice.documentNumber;
    const kunnr = this.selectedInvoice.customerNumber;

    this.invPdfService.getInvoicePdf(vbeln, kunnr).subscribe({
      next: (pdfBlob: Blob) => {
        const url = window.URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice_${vbeln}_${kunnr}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.exporting = false;
        console.log(`PDF downloaded successfully for Invoice: ${vbeln}, Customer: ${kunnr}`);
      },
      error: (err) => {
        console.error('Error exporting PDF:', err);
        this.error = 'Failed to export PDF. Please ensure the selected invoice has a PDF available.';

        // Try to extract error information from Blob if possible
        if (err.error instanceof Blob) {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const errorText = reader.result as string;
              if (errorText.startsWith('<') && errorText.endsWith('>')) {
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(errorText, 'text/xml');
                const faultstring = xmlDoc.querySelector('faultstring');
                if (faultstring) {
                  this.error = `SAP/Server Error: ${faultstring.textContent}`;
                } else {
                  this.error = `Server Error: ${errorText}`;
                }
              } else {
                this.error = `Server Error: ${errorText}`;
              }
            } catch (parseError) {
              this.error = `Server Error: ${err.statusText || 'Unknown error'}`;
            }
          };
          reader.readAsText(err.error);
        } else {
          this.error = `Server Error: ${err.message || 'Unknown error'}`;
        }

        this.exporting = false;
      }
    });
  }
}
