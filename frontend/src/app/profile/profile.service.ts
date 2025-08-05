import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  // Base API URL only, no hardcoded kunnr
  private apiUrl = 'http://localhost:3000/api/profile';

  constructor(private http: HttpClient) {}

  getProfile(userId: string): Observable<any> {
    // Correct endpoint: http://localhost:3000/api/profile/123
    return this.http.get<any>(`${this.apiUrl}/${userId}`);
  }
}
