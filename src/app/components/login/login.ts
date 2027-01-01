import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  onLogin(): void {
    if (!this.email || !this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'Fields Required',
        text: 'Please enter both email and password!',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    const credentials = { email: this.email, password: this.password };
    
    this.authService.login(credentials).subscribe({
      next: (response: any) => {
        console.log("Backend Response:", response);

        let userRole = '';

        // Role එක නිවැරදිව හඳුනාගැනීම
        if (typeof response === 'string') {
          userRole = response.trim().toUpperCase();
        } else if (response && response.role) {
          userRole = response.role.toString().trim().toUpperCase();
        } else if (response && typeof response === 'object') {
          const resStr = JSON.stringify(response).toUpperCase();
          if (resStr.includes('ADMIN')) userRole = 'ADMIN';
          if (resStr.includes('CUSTOMER')) userRole = 'CUSTOMER';
        }

        // 🎯 LocalStorage එකෙහි Logged-in User Info Save කිරීම
        if (isPlatformBrowser(this.platformId)) {
          localStorage.clear();
          localStorage.setItem('email', this.email); 
          
          if (response && response.id) {
            localStorage.setItem('userId', response.id.toString());
          }
          
          // User Name එක ලැබුණේ නැත්නම් Email එකෙන් මුල් කොටස භාවිත කිරීම
          const fullName = response?.fullName || response?.userName || response?.name || this.email.split('@')[0];
          localStorage.setItem('userName', fullName);
        }

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Login Successful!',
          showConfirmButton: false,
          timer: 1500
        });

        // Dashboard Redirection Logic
        if (userRole.includes('ADMIN')) {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/customer-dashboard']);
        }
      },
      error: (err) => {
        console.error("Login Error:", err);
        this.errorMessage = "Invalid email or password!";
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: 'Invalid email or password! Please try again.',
          confirmButtonColor: '#0b0f1c'
        });
      }
    });
  }
}