import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true, // අලුත් Angular වල මේක වැදගත්
  imports: [CommonModule, FormsModule], // මෙතනට මේ දෙක අනිවාර්යයෙන්ම ඕනේ
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    const credentials = { email: this.email, password: this.password };
    
    this.authService.login(credentials).subscribe({
      next: (response: any) => {
        if (response === 'ADMIN') {
          this.router.navigate(['/admin-dashboard']);
        } else if (response === 'CUSTOMER') {
          this.router.navigate(['/customer-home']);
        } else {
          this.errorMessage = "Invalid credentials!";
        }
      },
      error: (err) => {
        this.errorMessage = "Backend connection error!";
        console.error(err);
      }
    });
  }
}