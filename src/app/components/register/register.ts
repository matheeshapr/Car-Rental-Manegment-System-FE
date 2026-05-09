import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  constructor(private http: HttpClient, private router: Router) {}

  registerUser(userData: any) {
    const finalData = {
    ...userData,
    role: 'CUSTOMER' 
  };

  this.http.post('http://localhost:8080/user/register', finalData, { responseType: 'text' }).subscribe({
    next: (res) => {
      alert("Registration Successful!");
      this.router.navigate(['/login']);
    },
    error: (err) => {
      console.error(err);
      alert("Registration Failed!");
    }
  });
  }
}