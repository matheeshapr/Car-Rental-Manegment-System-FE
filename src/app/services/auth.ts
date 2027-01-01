import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8080/auth';

  constructor(private http: HttpClient) { }

 login(credentials: any): Observable<any> {
  return this.http.post('http://localhost:8080/auth/login', credentials, { responseType: 'text' });
}
}