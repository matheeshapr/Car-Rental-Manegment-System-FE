import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-bookings.html',
  styleUrls: ['./admin-bookings.css']
})
export class AdminBookings implements OnInit {
  allBookings: any[] = [];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadAllBookings();
  }

  loadAllBookings() {
  this.http.get<any[]>('http://localhost:8080/bookings/all').subscribe({
    next: (data) => {
      this.allBookings = data.sort((a, b) => {
        if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
        if (a.status !== 'PENDING' && b.status === 'PENDING') return 1;
        return 0;
      });
      this.cdr.detectChanges();
    }
  });
}

  updateBookingStatus(id: number, status: string) {
    const msg = `Are you sure you want to ${status.toLowerCase()} this booking?`;
    if (confirm(msg)) {
      this.http.put(`http://localhost:8080/bookings/status/${id}/${status}`, {}, { responseType: 'text' }).subscribe({
        next: (res) => {
          alert(res);
          this.loadAllBookings();
        },
        error: (err) => {
          console.error("Status update error:", err);
          this.loadAllBookings();
        }
      });
    }
  }

approveBooking(id: number) {
  if(confirm("Are you sure you want to approve this booking?")) {
    this.http.put(`http://localhost:8080/bookings/status/${id}/APPROVED`, {}, { responseType: 'text' }).subscribe({
      next: (res) => { alert(res); this.loadAllBookings(); }
    });
  }
}

rejectBooking(id: number) {
  const msg = `Select a Reason for Rejection:\n\n` +
              `1. Vehicle under unexpected maintenance\n` +
              `2. Customer document verification failed\n` +
              `3. Vehicle already allocated offline\n` +
              `4. Other reasons\n\n` +
              `Enter the number (1-4) or type a custom reason:`;

  const input = prompt(msg);

  if (input === null) return; 

  let reason = '';
  if (input === '1') reason = 'Vehicle under unexpected maintenance';
  else if (input === '2') reason = 'Customer document verification failed';
  else if (input === '3') reason = 'Vehicle already allocated offline';
  else if (input === '4' || input.trim() === '') reason = 'Rejected due to internal policy';
  else reason = input; 

  this.http.put(`http://localhost:8080/bookings/status/${id}/CANCELLED?reason=${reason}`, {}, { responseType: 'text' }).subscribe({
    next: (res) => {
      alert("Booking Rejected with reason: " + reason);      this.loadAllBookings(); 
    },
    error: (err) => console.error(err)
  });
}

returnCar(id: number) {
  if (confirm("Has the customer successfully returned the vehicle?")) {
    this.http.put(`http://localhost:8080/bookings/return/${id}`, {}, { responseType: 'text' }).subscribe({
      next: (res) => {
        alert(res);
        this.loadAllBookings(); 
      },
      error: (err) => console.error(err)
    });
  }
}
}