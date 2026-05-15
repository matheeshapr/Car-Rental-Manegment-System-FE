import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) { }

  onLogin() {
    const credentials = { email: this.email, password: this.password };
    
    this.authService.login(credentials).subscribe({
        next: (response: any) => {
        
            const nameFromBackend = response.userName;
            const role = response.role;

            localStorage.setItem('userName', nameFromBackend); 

            if (role === 'ADMIN') {
                this.router.navigate(['/admin-dashboard']);
            } else if (role === 'CUSTOMER') {
                this.router.navigate(['/customer-dashboard']);
            }
        },
        error: (err) => {
            this.errorMessage = "Invalid email or password!";
        }
    });
}
}