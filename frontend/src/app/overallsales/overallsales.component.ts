import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common'; // CommonModule for ngIf/ngFor, JsonPipe for debugging
import { ActivatedRoute } from '@angular/router';
import { AllSalesService, SalesItem, ApiResponse } from './overallsales.service'; // Correct service path
import { finalize, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
// IMPORTANT: For standalone components, DO NOT import HttpClientModule here.
// HttpClient is provided globally in app.config.ts.

@Component({
  selector: 'app-allsales', // Your component's selector
  standalone: true, // This component is standalone
  imports: [
    CommonModule, // Essential for directives like *ngIf, *ngFor
    JsonPipe,     // Useful for debugging in the template
    // Do NOT include HttpClientModule here for standalone components
  ],
  templateUrl: './overallsales.component.html', // Path to your HTML template
  styleUrls: ['./overallsales.component.css']  // Path to your CSS file
})
export class AllsalesComponent implements OnInit, OnDestroy { // The exported class name
  kunnr: string | null = null; // Stores the customer number from the route
  salesData: SalesItem[] = []; // Array to hold the fetched sales items
  loading = true;             // Flag to show/hide loading indicator
  errorMessage: string = '';   // Stores any error messages for display

  // Subject to manage subscription cleanup on component destruction
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,       // To access route parameters
    private allSalesService: AllSalesService // Inject your service
  ) { }

  ngOnInit(): void {
    // Access parent route parameters, specifically 'kunnr'
    this.route.parent!.paramMap.pipe(
      takeUntil(this.destroy$) // Automatically unsubscribe when component is destroyed
    ).subscribe(params => {
      this.kunnr = params.get('kunnr');
      console.log('DEBUG (AllsalesComponent): KUNNR from route is:', this.kunnr);

      if (this.kunnr) {
        this.fetchOverallSalesData(); // Fetch data if kunnr is available
      } else {
        this.loading = false;
        this.errorMessage = 'Customer ID not found in route. Cannot fetch overall sales data.';
        console.warn('DEBUG (AllsalesComponent): No customer ID found in route for Overall Sales.');
      }
    });
  }

  /**
   * Fetches overall sales data using the AllSalesService.
   */
  fetchOverallSalesData(): void {
    if (!this.kunnr) {
      console.warn('DEBUG (AllsalesComponent): Cannot fetch overall sales data: KUNNR is null.');
      this.loading = false;
      this.errorMessage = 'Customer ID is missing. Cannot fetch data.';
      return;
    }

    this.loading = true; // Set loading to true before making the API call
    this.errorMessage = ''; // Clear previous errors

    this.allSalesService.getOverallSalesData(this.kunnr).pipe(
      // Ensure loading is set to false regardless of success or error
      finalize(() => {
        this.loading = false;
        console.log('DEBUG (AllsalesComponent): Finalize block executed, loading overall sales data is now false.');
      }),
      takeUntil(this.destroy$) // Unsubscribe when component is destroyed
    ).subscribe({
      next: (response: ApiResponse) => {
        console.log('DEBUG (AllsalesComponent): Raw API response:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.salesData = response.data;
          console.log('DEBUG (AllsalesComponent): salesData after assignment:', this.salesData);
          console.log('DEBUG (AllsalesComponent): salesData length:', this.salesData.length);

          if (this.salesData.length === 0) {
            this.errorMessage = 'No overall sales data found for this customer.';
            console.warn('DEBUG (AllsalesComponent): Received overall sales data is empty.');
          }
        } else {
          // Handle cases where data is not an array or response is malformed
          this.salesData = [];
          this.errorMessage = 'Unexpected data format received from API.';
          console.error('DEBUG (AllsalesComponent): API response data is not an array or missing:', response);
        }
      },
      error: (error: any) => {
        // Handle API call errors
        console.error('DEBUG (AllsalesComponent): Error fetching overall sales data:', error);
        this.salesData = []; // Clear any previous data
        this.errorMessage = 'Error fetching overall sales data. Please check browser console for details.';
      },
      complete: () => {
        // This block executes when the observable completes (success or error)
        console.log('DEBUG (AllsalesComponent): Overall sales data fetch subscription completed.');
      }
    });
  }

  /**
   * Lifecycle hook: Cleans up subscriptions when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next(); // Emit a value to signal unsubscription
    this.destroy$.complete(); // Complete the subject
  }
}