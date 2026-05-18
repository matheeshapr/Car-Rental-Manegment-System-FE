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
        this.allBookings = data;
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error("Error loading all bookings:", err)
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
}