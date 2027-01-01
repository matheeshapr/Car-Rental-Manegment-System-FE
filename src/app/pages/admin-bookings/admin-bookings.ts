import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-bookings.html',
  styleUrls: ['./admin-bookings.css']
})
export class AdminBookings implements OnInit {
  allBookings: any[] = [];
  searchTerm: string = '';
  isLoading: boolean = true;
  
  // Category Active Tab
  activeTab: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED' = 'PENDING';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllBookings();
    }
  }

  loadAllBookings(): void {
    this.isLoading = true;
    this.http.get<any[]>('http://localhost:8080/bookings/all').subscribe({
      next: (data) => {
        this.allBookings = data || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading bookings:", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // 🎯 Filter Bookings by Category & Search
  get currentTabBookings(): any[] {
    let list = this.allBookings.filter(b => {
      const status = b.status ? b.status.toUpperCase() : '';
      
      if (this.activeTab === 'PENDING') {
        return status === 'PENDING';
      }
      if (this.activeTab === 'APPROVED') {
        // Customer Pay කරන්න ඉන්න (APPROVED) සහ Pay කරපු (PAID) දෙකම මෙහි පෙන්වයි
        return status === 'APPROVED' || status === 'PAID';
      }
      if (this.activeTab === 'COMPLETED') {
        return status === 'COMPLETED';
      }
      if (this.activeTab === 'CANCELLED') {
        return status === 'CANCELLED' || status === 'CANCELED';
      }
      return false;
    });

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      list = list.filter(b =>
        (b.customerName && b.customerName.toLowerCase().includes(term)) ||
        (b.customerEmail && b.customerEmail.toLowerCase().includes(term)) ||
        (b.id && b.id.toString().includes(term)) ||
        (b.car && (b.car.brand + ' ' + b.car.model).toLowerCase().includes(term))
      );
    }

    return list;
  }

  // 🎯 Category Badge Counts
  get countPending(): number {
    return this.allBookings.filter(b => b.status === 'PENDING').length;
  }

  get countApproved(): number {
    return this.allBookings.filter(b => b.status === 'APPROVED' || b.status === 'PAID').length;
  }

  get countCompleted(): number {
    return this.allBookings.filter(b => b.status === 'COMPLETED').length;
  }

  get countCancelled(): number {
    return this.allBookings.filter(b => b.status === 'CANCELLED' || b.status === 'CANCELED').length;
  }

  // 1. Approve Booking Request
  approveBooking(id: number): void {
    Swal.fire({
      title: 'Approve Booking?',
      text: 'Order will move to Approved category. Customer can now make payment.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Approve!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.put(`http://localhost:8080/bookings/status/${id}/APPROVED`, {}, { responseType: 'text' }).subscribe({
          next: () => {
            Swal.fire({
              toast: true,
              position: 'top-end',
              icon: 'success',
              title: 'Approved! Waiting for Customer Payment.',
              showConfirmButton: false,
              timer: 3000
            });
            this.loadAllBookings();
          },
          error: () => Swal.fire('Error', 'Failed to approve booking.', 'error')
        });
      }
    });
  }

  // 2. Reject Booking with Reason (Moves to Cancelled)
  async rejectBooking(id: number): Promise<void> {
    const { value: selectedReason } = await Swal.fire({
      title: 'Reject Reservation',
      text: 'Select or enter a reason for cancellation:',
      input: 'select',
      inputOptions: {
        'Vehicle under unexpected maintenance': 'Vehicle under unexpected maintenance',
        'Customer document verification failed': 'Customer document verification failed',
        'Vehicle already allocated offline': 'Vehicle already allocated offline',
        'Rejected due to internal policy': 'Rejected due to internal policy'
      },
      inputPlaceholder: 'Select a reason',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Confirm Reject',
      inputValidator: (value) => {
        if (!value) return 'You must select a reason!';
        return null;
      }
    });

    if (selectedReason) {
      this.http.put(`http://localhost:8080/bookings/status/${id}/CANCELLED?reason=${selectedReason}`, {}, { responseType: 'text' }).subscribe({
        next: () => {
          Swal.fire({
            icon: 'info',
            title: 'Booking Rejected',
            text: `Moved to Cancelled Category. Reason: ${selectedReason}`,
            confirmButtonColor: '#0b0f1c'
          });
          this.loadAllBookings();
        },
        error: (err) => console.error(err)
      });
    }
  }

  // 3. Mark Order Completed (Moves from Approved to Completed)
  completeBooking(id: number): void {
    Swal.fire({
      title: 'Mark Order Completed?',
      text: 'Confirm that vehicle has been returned safely.',
      icon: 'success',
      showCancelButton: true,
      confirmButtonColor: '#ff3b00',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Complete Order'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.put(`http://localhost:8080/bookings/status/${id}/COMPLETED`, {}, { responseType: 'text' }).subscribe({
          next: () => {
            Swal.fire('Completed!', 'Booking moved to Completed Category.', 'success');
            this.loadAllBookings();
          },
          error: () => Swal.fire('Error', 'Failed to update status.', 'error')
        });
      }
    });
  }
}