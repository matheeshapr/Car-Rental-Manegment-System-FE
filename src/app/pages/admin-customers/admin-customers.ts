import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-customers.html',
  styleUrls: ['./admin-customers.css']
})
export class AdminCustomers implements OnInit {
  customers: any[] = [];

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCustomersFromBookings();
  }

  loadCustomersFromBookings() {
    this.http.get<any[]>('http://localhost:8080/bookings/all').subscribe({
      next: (bookings) => {
        const uniqueCustomersMap = new Map();
        
        bookings.forEach(booking => {
          if (booking.customerName) {
            uniqueCustomersMap.set(booking.customerName, {
              name: booking.customerName,
              email: booking.customerEmail ? booking.customerEmail : 'N/A',
              lastBookingId: booking.id
            });
          }
        });
        
        this.customers = Array.from(uniqueCustomersMap.values());
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error loading customers:", err)
    });
  }
}