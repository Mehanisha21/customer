import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InvPdfService {
  private apiUrl = 'http://localhost:3000/api/get-invoice-pdf';

  constructor(private http: HttpClient) {}

  /**
   * Fetches the invoice PDF Blob for given documentNumber (vbeln) and customerNumber (kunnr).
   * @param vbeln Document Number
   * @param kunnr Customer Number
   * @returns Observable of Blob (PDF file)
   */
  getInvoicePdf(vbeln: string, kunnr: string): Observable<Blob> {
    const params = new HttpParams()
      .set('vbeln', vbeln)
      .set('kunnr', kunnr);
    
    // Use responseType 'blob' for binary data like PDF
    return this.http.get(this.apiUrl, { params, responseType: 'blob' });
  }
}
