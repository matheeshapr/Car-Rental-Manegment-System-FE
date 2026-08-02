import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../services/booking';
import { RouterModule } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-booking.html',
  styleUrls: ['./my-booking.css']
})
export class MyBookingsComponent implements OnInit {
  myBookings: any[] = [];
  userName: string = '';

  constructor(
    private bookingService: BookingService, 
    @Inject(PLATFORM_ID) private platformId: Object, 
    private cdr: ChangeDetectorRef,
    private http: HttpClient
  ) { }


  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedName = localStorage.getItem('userName');
      if (savedName) {
        this.userName = savedName;
        this.loadUserBookings();
      }
    }
  }

 loadUserBookings() {
  this.bookingService.getUserBookings(this.userName).subscribe({
    next: (data) => {
    
      this.myBookings = data.sort((a, b) => {
        const statusA = a.status ? a.status.toUpperCase() : '';
        const statusB = b.status ? b.status.toUpperCase() : '';

        const getPriority = (status: string) => {
          if (status === 'PENDING' || status === 'APPROVED') return 1;
          if (status === 'PAID' || status === 'COMPLETED') return 2; 
          if (status === 'CANCELLED' || status === 'CANCELED') return 3;
          return 4;
        };

        return getPriority(statusA) - getPriority(statusB);
      });
      
      this.cdr.detectChanges(); 
    },
    error: (err) => console.error(err)
  });
}

onCancel(id: number) {
  if (confirm("Are you sure you want to cancel this booking?")) {
    this.bookingService.cancelBooking(id).subscribe({
      next: (res) => {
        alert("Booking Cancelled!");
        this.loadUserBookings();
      },
      error: (err) => {
        this.loadUserBookings();
      }
    });
  }
}
payForBooking(booking: any) {
    if (confirm(`Do you want to proceed with the payment?`)) {
      this.http.put(`http://localhost:8080/bookings/pay/${booking.id}`, {}, { responseType: 'text' }).subscribe({
        next: (res) => {
          alert("Payment Successful! Thank you.");
     
          this.loadUserBookings(); 
        },
        error: (err) => alert("Payment Failed!")
      });
    }
  }
}