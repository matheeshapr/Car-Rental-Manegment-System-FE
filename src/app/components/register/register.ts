import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  confirmPassword = '';
  isLoading = false;

  constructor(private http: HttpClient, private router: Router) {}

  registerUser(form: any): void {
    const userData = form.value;

    // 1. Confirm Password Check
    if (userData.password !== this.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Password Mismatch',
        text: 'Password and Confirm Password do not match!',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    // 2. Password Length Check
    if (userData.password.length < 6) {
      Swal.fire({
        icon: 'warning',
        title: 'Weak Password',
        text: 'Password must be at least 6 characters long.',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    this.isLoading = true;

    this.http.post('http://localhost:8080/user/register', userData, { responseType: 'text' }).subscribe({
      next: () => {
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: 'Account Created!',
          text: 'Registration successful. Redirecting to login...',
          confirmButtonColor: '#ff3b00',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['/login']);
        });
      },
      error: (err) => {
        this.isLoading = false;
        const errorMsg = err.error || 'Could not register account. Please check your details.';
        Swal.fire({
          icon: 'error',
          title: 'Registration Failed',
          text: errorMsg,
          confirmButtonColor: '#0b0f1c'
        });
      }
    });
  }
}