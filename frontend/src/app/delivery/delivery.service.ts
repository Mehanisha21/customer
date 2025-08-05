// src/app/delivery.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../app.config'; // Adjust path if app.config.ts is in a different location relative to this service

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  // Using the API_BASE_URL from app.config.ts (recommended)
  // Or, if app.config.ts import gives issues, hardcode: 'http://localhost:3000/api/delivery'
  private apiUrl = `${API_BASE_URL}/delivery`;

  constructor(private http: HttpClient) { }

  // Now correctly typed to expect { success: boolean; data: DeliveryItem[] }
  getDeliveryList(kunnr: string): Observable<{ success: boolean; data: DeliveryItem[] }> {
    // *** FIXED: Sending 'kunnr' as confirmed by Postman ***
    const body = { kunnr: kunnr };
    return this.http.post<{ success: boolean; data: DeliveryItem[] }>(`${this.apiUrl}/list`, body);
  }
}

// Re-defining the DeliveryItem interface for type safety (recommended)
export interface DeliveryItem {
  Vbeln: string;
  Erdat: string;
  Erzet: string;
  Vstel: string;
  Lfart: string;
  Lfdat: string;
  Wadat: string;
  Lddat: string;
  Kodat: string;
  Vbtyp: string;
  Lprio: string;
  Vsbed: string;
  Lfuhr: string;
  Posnr: string;
  Matnr: string;
  Lfimg: string; // Or number, if you parse it
  Vrkme: string;
  Lgort: string;
  Netpr: string; // Or number, if you parse it
  Waerk: string;
}