// src/app/services/memo.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE_URL } from '../app.config'; // Assuming you have this

// Define the interface for a single Credit/Debit Memo item
// These fields directly match the *unwrapped* keys from your Node.js response
export interface MemoData {
  Vbeln: string;   // Document Number
  Fkart: string;   // Document Type
  Fktyp: string;   // Document Category
  Fkdat: string;   // Document Date
  Vbtyp: string;   // SD Document Category
  Netwr: string;   // Net Value
  Waerk: string;   // Currency
  Posnr: string;   // Item Number
  Matnr: string;   // Material Number
  Knumv: string;   // Document Condition
  Kidno: string;   // ID Number (empty string for your sample)
  Erzet: string;   // Creation Time
  Erdat: string;   // Creation Date
  Vkorg: string;   // Sales Organization
}

@Injectable({
  providedIn: 'root'
})
export class MemoService {
  private apiUrl = `${API_BASE_URL}/memo`; // Matches your Node.js route: /api/memo

  constructor(private http: HttpClient) { }

  getMemoData(userId: string): Observable<MemoData[]> {
    // Node.js API expects POST with IvKunnr in the body
    const body = { IvKunnr: userId };
    console.log('MemoService: Sending POST request to:', this.apiUrl, 'with body:', body);
    return this.http.post<MemoData[]>(this.apiUrl, body).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server-side error: ${error.status} - ${error.message || ''}`;
      if (error.error && error.error.message) {
        errorMessage += `\nBackend detail: ${error.error.message}`;
      }
    }
    console.error('Memo API Error:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}