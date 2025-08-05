// src/app/payage/payage.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PayageService, PayageData } from './payage.service'; // Adjust path if needed
import { Subject, takeUntil } from 'rxjs';
import { finalize } from 'rxjs/operators'; // Add finalize for consistent loading handling

// Core Angular modules for standalone components
import { CommonModule } from '@angular/common'; // Provides *ngIf, *ngFor, DatePipe, CurrencyPipe etc.
import { JsonPipe } from '@angular/common'; // Added JsonPipe for debugging in HTML if needed

@Component({
  selector: 'app-payage',
  templateUrl: './payage.component.html',
  styleUrls: ['./payage.component.css'],
  standalone: true, // <--- IMPORTANT: This component is a standalone component
  imports: [          // <--- IMPORTANT: All modules/directives/pipes used in the template must be imported here
    CommonModule,     // Essential for directives like *ngIf, *ngFor and built-in pipes
    JsonPipe          // Added JsonPipe for debugging in HTML
  ]
})
export class PayageComponent implements OnInit, OnDestroy {
  userId: string | null = null; // Renamed to userId for consistency with internal logic, but gets 'kunnr' from route
  payageData: PayageData[] = [];
  isLoading: boolean = true;
  errorMessage: string | null = null;

  private destroy$ = new Subject<void>(); // Used for unsubscribing observables

  constructor(
    private route: ActivatedRoute,
    private payageService: PayageService
  ) { }

  ngOnInit(): void {
    // CORRECTED: Get 'kunnr' from the PARENT route's paramMap
    this.route.parent!.paramMap.pipe( // <--- THIS IS THE KEY CHANGE HERE: added .parent!
      takeUntil(this.destroy$) // Unsubscribe when component is destroyed
    ).subscribe(params => {
      console.log('DEBUG: PayageComponent - Raw parent paramMap:', params); // Debug log
      this.userId = params.get('kunnr'); // Get 'kunnr' from the parent parameters

      if (this.userId) {
        console.log('DEBUG: PayageComponent - KUNNR from route is:', this.userId); // Debug log
        this.fetchPayageData(this.userId);
      } else {
        this.errorMessage = 'User ID (Kunnr) not found in route. Please ensure the URL is correct.'; // More descriptive error
        this.isLoading = false;
        console.warn('DEBUG: PayageComponent - No customer ID (kunnr) found in route for Payage data.'); // Debug log
      }
    });
  }

  fetchPayageData(userId: string): void {
    if (!userId) {
      console.warn('Cannot fetch payage data: userId is null or undefined.');
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.errorMessage = null; // Clear previous errors

    this.payageService.getPayageData(userId).pipe(
      finalize(() => { // Consistent loading handling
        this.isLoading = false;
        console.log('DEBUG: PayageComponent - Finalize block executed, loading payage data is now false.');
      }),
      takeUntil(this.destroy$) // Unsubscribe when component is destroyed
    ).subscribe({
      next: (data: PayageData[]) => {
        console.log('DEBUG: PayageComponent - Raw payage data received from API:', data);

        if (Array.isArray(data)) {
          this.payageData = data;
        } else if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          this.payageData = [data]; // Wrap single object if API sometimes sends it
        } else {
          this.payageData = [];
          console.warn('DEBUG: PayageComponent - Received payage data is not a valid array or non-empty object, setting to empty array.', data);
        }

        console.log('DEBUG: PayageComponent - payageData after processing (should be an array):', this.payageData);
        console.log('DEBUG: PayageComponent - payageData length:', this.payageData.length);
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load payage data. Please try again later.';
        console.error('DEBUG: PayageComponent - Error fetching payage data:', err);
        this.payageData = []; // Clear data on error
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}