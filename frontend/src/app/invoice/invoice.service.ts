
// src/app/invoice/invoice.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InvoiceItem } from './invoice.component'; // Import the interface
// Define the expected API response structure
interface InvoiceApiResponse {
  success: boolean;
  data: InvoiceItem[];
  message?: string; // Optional message field for errors/success
}
@Injectable({
  providedIn: 'root' // Makes the service a singleton and available throughout the app
})
export class InvoiceService {
  // Replace with your actual Node.js API URL
  private apiUrl = 'http://localhost:3000/api/invoice-details'; // Assuming your Node.js API runs on port 3000
  constructor(private http: HttpClient) {}
  /**
   * Fetches invoice details from the Node.js backend.
   * @param customerNumber The customer ID for which to fetch invoices.
   * @returns An Observable of InvoiceApiResponse.
   */
  getInvoiceDetails(customerNumber: string): Observable<InvoiceApiResponse> {
    // The Node.js API expects the customer number in the request body
    const body = { kunnr: customerNumber };
    return this.http.post<InvoiceApiResponse>(this.apiUrl, body);
  }
}
