import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = 'http://localhost:8080/user';

  constructor(private http: HttpClient) {}

  // 1. Get User Profile by ID
  getUserProfile(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/profile/${id}`);
  }

  // 2. Get User Profile by Email (Dynamic Loading සඳහා)
  getUserProfileByEmail(email: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/profile/email/${email}`);
  }

  // 3. Update User Profile
  updateUserProfile(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/profile/${id}`, data, { responseType: 'text' });
  }

  // 4. Change Password
  changePassword(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/change-password/${id}`, data, { responseType: 'text' });
  }
}