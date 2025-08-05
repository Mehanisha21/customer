// src/app/sales-order/sales-order.component.ts
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { SalesOrderService } from './saleorder.service';
import { finalize, takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { JsonPipe } from '@angular/common'; // Import JsonPipe for HTML debugging

@Component({
  selector: 'app-sales-order',
  standalone: true,
  imports: [
    CommonModule,
    JsonPipe // Added JsonPipe for debugging in HTML
  ],
  templateUrl: './saleorder.component.html',
  styleUrls: ['./saleorder.component.css']
})
export class SalesOrderComponent implements OnInit, OnDestroy {
  kunnr: string | null = null;
  salesOrderData: any[] = [];
  loading = true;

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private salesOrderService: SalesOrderService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.route.parent!.paramMap.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const newKunnr = params.get('kunnr');
      if (newKunnr !== this.kunnr) {
        this.kunnr = newKunnr;
        console.log('DEBUG: KUNNR changed in SalesOrderComponent to:', this.kunnr);
        if (this.kunnr) {
          this.fetchSalesOrderData();
        } else {
          this.loading = false;
          console.log('No customer ID found in route for Sales Orders.');
        }
      }
    });

    // Listen to router navigation end events to reload data on navigation to same component
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      console.log('DEBUG: NavigationEnd event detected in SalesOrderComponent');
      if (this.kunnr) {
        this.fetchSalesOrderData();
      }
    });
  }

  fetchSalesOrderData(): void {
    if (!this.kunnr) {
      console.warn('Cannot fetch sales order data: KUNNR is null.');
      this.loading = false;
      return;
    }

    this.loading = true;
    this.salesOrderService.getSalesOrderData(this.kunnr!).pipe(
      finalize(() => {
        this.loading = false;
        console.log('DEBUG: Finalize block executed, loading sales order data is now false.');
        this.cdr.detectChanges(); // Manually trigger change detection
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data: any) => {
        console.log('DEBUG: Raw sales order data received from API:', data);

        // Backend is confirmed to send an array, so this logic is primarily for safety
        // in case of unexpected backend behavior or null/undefined responses.
        if (Array.isArray(data)) {
          this.salesOrderData = data;
        } else if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          // If a single non-empty object is returned (though backend should prevent this now), wrap it
          this.salesOrderData = [data];
        } else {
          // If data is null, undefined, an empty object, or unexpected, set to empty array
          this.salesOrderData = [];
          console.warn('DEBUG: Received sales order data is not a valid array or non-empty object, setting to empty array.', data);
        }

        console.log('DEBUG: salesOrderData after processing (should be an array):', this.salesOrderData);
        console.log('DEBUG: salesOrderData length:', this.salesOrderData.length);
        if (this.salesOrderData.length > 0) {
            console.log('DEBUG: First item in salesOrderData:', this.salesOrderData[0]);
        } else {
            console.log('DEBUG: salesOrderData is empty after processing.');
        }
      },
      error: (error: any) => {
        console.error('Error fetching sales order data:', error);
        this.salesOrderData = []; // Clear data on error
      },
      complete: () => {
        console.log('DEBUG: Sales order data fetch subscription completed.');
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
