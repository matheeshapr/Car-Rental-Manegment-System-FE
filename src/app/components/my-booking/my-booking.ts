import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../services/booking';
import { RouterModule } from '@angular/router';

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

  constructor(private bookingService: BookingService) { }

  ngOnInit(): void {
    const savedName = localStorage.getItem('userName');
    
    if (savedName) {
      this.userName = savedName;
      this.loadUserBookings();
    } else {
      console.error("No user found! Please login.");
    }
  }

  loadUserBookings() {
    this.bookingService.getUserBookings(this.userName).subscribe({
      next: (data) => {
        this.myBookings = data;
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
        error: (err) => alert("Failed to cancel booking")
      });
    }
  }
}

//   onCancel(id: number) {
//     if (confirm("Are you sure you want to cancel this booking?")) {
//       this.BookingService.cancelBooking(id).subscribe({
//         next: (res) => {
//           alert("Booking Cancelled!");
//           this.loadUserBookings();
//         },
//         error: (err) => alert("Failed to cancel booking")
//       });
//     }
//   }
// }