import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar/navbar';
import { FooterComponent } from '../../components/footer/footer';
import { CarService } from '../../services/car';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-car-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent, FooterComponent],
  templateUrl: './car-details.html',
  styleUrl: './car-details.css'
})
export class CarDetailsComponent implements OnInit {
  carId!: number;
  car: any = null;
  isLoading: boolean = true;

  pickupDate: string = '';
  returnDate: string = '';
  totalDays: number = 0;
  totalPrice: number = 0;

  constructor(
    private route: ActivatedRoute,
    private carService: CarService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      this.carId = idParam ? Number(idParam) : 0;
      this.loadCarDetails();
    });
  }

  loadCarDetails(): void {
    this.isLoading = true;

    this.carService.getAllCars().subscribe({
      next: (response: any) => {
        try {
          const carsList = Array.isArray(response) ? response : (response?.data || []);
          this.car = carsList.find((c: any) => c.id == this.carId);
        } catch (e) {
          console.error("Data Mapping Error:", e);
        } finally {
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error("Backend Connection Error:", err);
        this.isLoading = false;
        this.cdr.detectChanges(); 
      }
    });
  }

  calculateTotal(): void {
    if (this.pickupDate && this.returnDate) {
      const start = new Date(this.pickupDate);
      const end = new Date(this.returnDate);
      const diff = end.getTime() - start.getTime();
      this.totalDays = Math.ceil(diff / (1000 * 3600 * 24));
      this.totalPrice = this.totalDays > 0 ? this.totalDays * (this.car?.dailyRate || 0) : 0;
    }
  }

  // 🎯 Confirm Booking with SweetAlert2 Validation & Modal
  confirmBooking(): void {
    const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
    const userName = localStorage.getItem('userName') || 'Customer';

    if (!userEmail) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to place a car rental reservation!',
        confirmButtonColor: '#ff3b00',
        confirmButtonText: 'Go to Login'
      }).then(() => {
        this.router.navigate(['/login']);
      });
      return;
    }

    if (!this.pickupDate || !this.returnDate || this.totalPrice <= 0) {
      Swal.fire({
        icon: 'info',
        title: 'Select Dates',
        text: 'Please select valid Pick-up and Return dates.',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    const bookingPayload = {
      car: { id: this.car.id },
      pickupDate: this.pickupDate,
      returnDate: this.returnDate,
      totalAmount: this.totalPrice,
      customerName: userName,
      customerEmail: userEmail,
      status: 'PENDING'
    };

    Swal.fire({
      title: 'Confirm Reservation?',
      html: `Vehicle: <b>${this.car.brand} ${this.car.model}</b><br>Total Cost: <b>Rs. ${this.totalPrice}</b>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ff3b00',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Place Booking'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.post('http://localhost:8080/bookings/add', bookingPayload, { responseType: 'text' }).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Booking Placed!',
              text: 'Your reservation is pending admin approval.',
              confirmButtonColor: '#ff3b00'
            }).then(() => {
              this.router.navigate(['/my-bookings']); 
            });
          },
          error: (err) => {
            console.error('Booking error:', err);
            Swal.fire({
              icon: 'error',
              title: 'Booking Failed',
              text: 'Could not place booking. Please try again.',
              confirmButtonColor: '#0b0f1c'
            });
          }
        });
      }
    });
  }
}