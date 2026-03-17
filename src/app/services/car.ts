import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private baseUrl = 'http://localhost:8080/car';

  constructor(private http: HttpClient) { }

  // Database එකේ තියෙන ඔක්කොම වාහන ටික ගන්නවා
  getAllCars(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/get-all`);
  }
}