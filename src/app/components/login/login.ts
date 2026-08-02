import { Component } from '@angular/core';
import { Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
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

  constructor(private authService: AuthService, private router: Router, @Inject(PLATFORM_ID) private platformId: Object) { }

  onLogin() {
    const credentials = { email: this.email, password: this.password };
    
    this.authService.login(credentials).subscribe({
      next: (role: string) => {
        
        if (isPlatformBrowser(this.platformId)) {
          localStorage.clear();

          localStorage.setItem('userName', 'Matheesha'); 

          localStorage.setItem('email', this.email); 
          
          // console.log("Local Storage එකට ඊමේල් එක සේව් කලා:", this.email)
        }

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