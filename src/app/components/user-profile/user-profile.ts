import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user';
import { Router } from '@angular/router';
import { NavbarComponent } from '../../components/navbar/navbar';
import { FooterComponent } from '../../components/footer/footer';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.css'
})
export class UserProfileComponent implements OnInit {
  userId: number = 0;
  userEmail: string = '';
  activeTab: string = 'details';
  isLoading: boolean = true;

  userProfile = {
    fullName: '',
    email: '',
    phoneNumber: '',
    licenseNumber: '',
    address: '',
    profilePicUrl: '',
    role: ''
  };

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    private userService: UserService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedUserId = localStorage.getItem('userId');
      const savedEmail = localStorage.getItem('email');

      if (savedUserId) {
        this.userId = Number(savedUserId);
        this.loadProfileById(this.userId);
      } else if (savedEmail) {
        this.userEmail = savedEmail;
        this.loadProfileByEmail(savedEmail);
      } else {
        this.isLoading = false;
        Swal.fire({
          icon: 'warning',
          title: 'Session Expired',
          text: 'Please log in to view your profile.',
          confirmButtonColor: '#ff3b00'
        }).then(() => {
          this.router.navigate(['/login']);
        });
      }
    }
  }

  // ID එක මඟින් Data load කිරීම
  loadProfileById(id: number): void {
    this.isLoading = true;
    this.userService.getUserProfile(id).subscribe({
      next: (data) => {
        this.userProfile = data;
        this.userId = data.id || id;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching profile by ID:', err);
        const savedEmail = localStorage.getItem('email');
        if (savedEmail) {
          this.loadProfileByEmail(savedEmail);
        } else {
          this.isLoading = false;
        }
      }
    });
  }

  // Email එක මඟින් Data load කිරීම
  loadProfileByEmail(email: string): void {
    this.isLoading = true;
    this.userService.getUserProfileByEmail(email).subscribe({
      next: (data) => {
        this.userProfile = data;
        this.userId = data.id; // User ID එක Dynamic ලෙස Save කරගනී
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching profile by Email:', err);
        this.isLoading = false;
      }
    });
  }

  // Profile Details Update කිරීම
  updateProfile(): void {
    if (!this.userId) {
      Swal.fire('Error', 'User ID not found!', 'error');
      return;
    }

    this.userService.updateUserProfile(this.userId, this.userProfile).subscribe({
      next: () => {
        if (this.userProfile.fullName) {
          localStorage.setItem('userName', this.userProfile.fullName);
        }
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Profile Updated Successfully!',
          showConfirmButton: false,
          timer: 2500
        });
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: 'Unable to save profile changes.',
          confirmButtonColor: '#0b0f1c'
        });
      }
    });
  }

  // Password වෙනස් කිරීම
  changePassword(): void {
    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      Swal.fire({
        icon: 'warning',
        title: 'Password Mismatch',
        text: 'New password and confirm password do not match!',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    if (!this.userId) {
      Swal.fire('Error', 'User ID not found!', 'error');
      return;
    }

    this.userService.changePassword(this.userId, this.passwordData).subscribe({
      next: () => {
        this.passwordData = { currentPassword: '', newPassword: '', confirmPassword: '' };
        Swal.fire({
          icon: 'success',
          title: 'Password Changed!',
          text: 'Your security password has been updated.',
          confirmButtonColor: '#ff3b00'
        });
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Change Failed',
          text: err.error || 'Failed to change password.',
          confirmButtonColor: '#0b0f1c'
        });
      }
    });
  }
}