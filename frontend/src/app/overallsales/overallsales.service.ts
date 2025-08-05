// src/app/overallsales/allsales.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../app.config'; // Import API_BASE_URL

@Injectable({
  providedIn: 'root'
})
export class AllSalesService {
  // Uses the API_BASE_URL constant
  private apiUrl = `${API_BASE_URL}/overall-sales`;

  constructor(private http: HttpClient) { }

  getOverallSalesData(kunnr: string): Observable<any> {
    const body = { kunnr: kunnr }; // Matches your Node.js API expectation (req.body.kunnr)
    console.log('Angular AllSalesService: Sending request to:', this.apiUrl, 'with body:', body);
    return this.http.post<any>(this.apiUrl, body);
  }
}

// Optional: Interfaces for better type safety (unchanged)
export interface SalesItem {
  Vbeln: string;
  Audat: string;
  Auart: string;
  Kunnr: string;
  Name1: string;
  Matnr: string;
  Arktx: string;
  Kwmeng: string;
  Netwr: string;
  Gbstk: string;
  Waerk: string;
  Vrkme: string;
  Lfstk: string;
  Fkstk: string;
  Spart: string;
  Vkorg: string;
  Vtweg: string;
}

export interface ApiResponse {
  message: string;
  data: SalesItem[];
}