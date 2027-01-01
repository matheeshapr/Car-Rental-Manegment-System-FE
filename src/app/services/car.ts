import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private baseUrl = 'http://localhost:8080/car';

  constructor(private http: HttpClient) {}

  getAllCars(): Observable<any> {
    return this.http.get(`${this.baseUrl}/get-all`);
  }

  getCarById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }
}