// src/app/services/payage.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE_URL } from '../app.config'; // Assuming you use this for base URL

export interface PayageData {
  Vbeln: string;
  Fkdat: string;
  DueDate: string;
  Netwr: string;
  Waerk: string;
  Aging: string;
  Status: string;
}

@Injectable({
  providedIn: 'root'
})
export class PayageService {
  private apiUrl = `${API_BASE_URL}/payage`; // Ensure this is correct for your Node.js API

  constructor(private http: HttpClient) { }

  getPayageData(userId: string): Observable<PayageData[]> {
    // If your Node.js API is a POST method and expects userId in the body
    const body = { IvKunnr: userId }; // Use the same field name your Node.js API expects, e.g., IvKunnr
    console.log('Angular PayageService: Sending POST request to:', this.apiUrl, 'with body:', body);
    return this.http.post<PayageData[]>(this.apiUrl, body).pipe( // <--- CHANGED to .post()
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      errorMessage = `Server-side error: ${error.status} - ${error.message || ''}`;
      if (error.error && error.error.message) {
        errorMessage += `\nBackend detail: ${error.error.message}`;
      }
    }
    console.error('API Error:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}