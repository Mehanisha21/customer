import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InquiryService {
  private apiUrl = 'http://localhost:3000/api/inquiry';

  constructor(private http: HttpClient) { }

  getInquiryData(kunnr: string): Observable<any> {
    const body = { IvKunnr: kunnr };
    return this.http.post<any>(this.apiUrl, body); // <--- Still a POST request here
  }
}