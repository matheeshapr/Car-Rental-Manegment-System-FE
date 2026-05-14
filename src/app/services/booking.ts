import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private baseUrl = 'http://localhost:8080/bookings';

  constructor(private http: HttpClient) { }

  getUserBookings(email: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${email}`);
  }

  cancelBooking(bookingId: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/cancel/${bookingId}`, {}, { responseType: 'text' });
  }
}