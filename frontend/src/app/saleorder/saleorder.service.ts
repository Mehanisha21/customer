// src/app/sales-order/sales-order.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../app.config'; // Import API_BASE_URL from app.config.ts

@Injectable({
  providedIn: 'root'
})
export class SalesOrderService {
  // Use the API_BASE_URL constant to form the full API endpoint
  private apiUrl = `${API_BASE_URL}/salesorder`; // This will resolve to http://localhost:3000/api/salesorder

  constructor(private http: HttpClient) { }

  getSalesOrderData(kunnr: string): Observable<any> {
    const body = { IvKunnr: kunnr };
    console.log('Angular SalesOrderService: Sending request to:', this.apiUrl, 'with Kunnr:', kunnr);
    return this.http.post<any>(this.apiUrl, body);
  }
}