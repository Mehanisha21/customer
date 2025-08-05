// src/app/delivery/delivery.component.ts

import { Component, OnInit } from '@angular/core';
import { DeliveryService } from './delivery.service'; // <-- THIS PATH IS CORRECT IF service.ts is in src/app/
import { CommonModule } from '@angular/common'; // Required for *ngIf, *ngFor in standalone components

@Component({
  selector: 'app-delivery',
  standalone: true, // Mark as standalone component
  imports: [CommonModule], // Import CommonModule for directives like *ngIf and *ngFor
  templateUrl: './delivery.component.html',
  styleUrls: ['./delivery.component.css']
})
export class DeliveryComponent implements OnInit {
  // Use 'any[]' because the service now returns Observable<any>
  deliveryData: any[] = [];
  isLoading: boolean = false;
  errorMessage: string | null = null;
  customerNumber: string = '0000000004';

  constructor(private deliveryService: DeliveryService) { }

  ngOnInit(): void {
    this.loadDeliveryData();
  }

  loadDeliveryData(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.deliveryService.getDeliveryList(this.customerNumber).subscribe({
      // Explicitly type 'response' and 'err' to 'any' to resolve TS7006 errors
      next: (response: any) => { // <-- Fixed TS7006 here
        if (response.success && response.data) {
          this.deliveryData = Array.isArray(response.data) ? response.data : [response.data];
          console.log('Delivery data loaded successfully:', this.deliveryData);
        } else {
          this.errorMessage = response.message || 'Failed to fetch delivery data. No specific message from API.';
          this.deliveryData = [];
          console.warn('API call successful but returned no data or success false:', response);
        }
        this.isLoading = false;
      },
      error: (err: any) => { // <-- Fixed TS7006 here
        console.error('Error fetching delivery data from API:', err);
        this.errorMessage = 'Could not retrieve delivery data. Please check your network connection or try again later.';
        this.isLoading = false;
        this.deliveryData = [];
      }
    });
  }
}