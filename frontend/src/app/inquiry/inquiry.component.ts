import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { InquiryService } from './inquiry.service';
import { finalize, takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-inquiry',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './inquiry.component.html',
  styleUrls: ['./inquiry.component.css']
})
export class InquiryComponent implements OnInit, OnDestroy {
  isSidebarOpen = true; 
  kunnr: string | null = null;
  inquiryData: any[] = [];
  loading = true;
  errorMessage: string | null = null;

  private destroy$ = new Subject<void>();

  staticConversionRates: string[] = [
    '1 EUR = 100.62 Indian Rupee',
    '1 USD = 86.74 Indian Rupee',
    '1 INR = 0.012 United States Dollar'
  ];

  constructor(
    private route: ActivatedRoute,
    private inquiryService: InquiryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.route.parent!.paramMap.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const newKunnr = params.get('kunnr');
      if (newKunnr !== this.kunnr) {
        this.kunnr = newKunnr;
        console.log('DEBUG: KUNNR from route in InquiryComponent is:', this.kunnr);
        if (this.kunnr) {
          this.fetchInquiryData();
        } else {
          this.loading = false;
          this.errorMessage = 'No customer ID found in route. Cannot fetch inquiry data.';
          console.log('No customer ID found in route.');
        }
      }
    });

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      console.log('DEBUG: NavigationEnd event detected in InquiryComponent');
      if (this.kunnr) {
        this.fetchInquiryData();
      }
    });
  }

  loadInquiryData(): void {
    this.fetchInquiryData();
  }

  fetchInquiryData(): void {
    if (!this.kunnr) {
      console.warn('Cannot fetch inquiry data: KUNNR is null.');
      this.loading = false;
      this.errorMessage = 'Customer ID is missing. Cannot fetch inquiry data.';
      return;
    }

    this.loading = true;
    this.inquiryService.getInquiryData(this.kunnr!).pipe(
      finalize(() => {
        this.loading = false;
        console.log('DEBUG: Finalize block executed, loading is now false.');
        this.cdr.detectChanges();
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        console.log('DEBUG: Raw response from API:', response);

        if (Array.isArray(response)) {
          this.inquiryData = response;
          this.errorMessage = null;
          console.log('DEBUG: Inquiry data loaded as array. Items:', this.inquiryData.length);
        } else if (response && typeof response === 'object' && Object.keys(response).length > 0) {
          this.inquiryData = [response];
          this.errorMessage = null;
          console.log('DEBUG: Inquiry data loaded as single object, wrapped in array. Item:', this.inquiryData[0]);
        } else {
          this.inquiryData = [];
          this.errorMessage = 'No inquiry data found for this customer or unexpected response format from API.';
          console.warn('DEBUG: Received data is not a valid array or non-empty object, setting to empty array.', response);
        }
      },
      error: (error: any) => {
        console.error('Error fetching inquiry data:', error);
        this.inquiryData = [];
        this.errorMessage = 'Failed to retrieve inquiry data. Please check your network connection or the server.';
      },
      complete: () => {
        console.log('DEBUG: Inquiry data fetch subscription completed.');
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
