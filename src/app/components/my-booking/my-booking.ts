import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { BookingService } from '../../services/booking';
import { NavbarComponent } from '../navbar/navbar';
import { FooterComponent } from '../footer/footer';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule, 
    NavbarComponent, 
    FooterComponent
  ],
  templateUrl: './my-booking.html',
  styleUrls: ['./my-booking.css']
})
export class MyBookingsComponent implements OnInit {
  myBookings: any[] = [];
  userName: string = '';
  isLoading: boolean = true;
  isPaying: boolean = false;

  selectedBooking: any = null;

  cardDetails = {
    cardHolder: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  };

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
      } else {
        this.isLoading = false;
      }
    } else {
      this.isLoading = false;
    }
  }

  loadUserBookings(): void {
    if (!this.userName) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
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

        this.isLoading = false;
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error("Booking load error:", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openPaymentModal(booking: any): void {
    this.selectedBooking = booking;
    this.cardDetails = {
      cardHolder: this.userName !== 'Customer' ? this.userName : '',
      cardNumber: '',
      expiryDate: '',
      cvv: ''
    };
  }

  processPayment(): void {
    if (!this.cardDetails.cardNumber || !this.cardDetails.expiryDate || !this.cardDetails.cvv) {
      Swal.fire({
        icon: 'warning',
        title: 'Incomplete Details',
        text: 'Please enter valid Credit/Debit Card details!',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    this.isPaying = true;

    Swal.fire({
      title: 'Processing Payment...',
      text: 'Connecting to Payment Gateway',
      allowOutsideClick: false,
      didOpen: () => { Swal.showLoading(); }
    });

    this.http.put(`http://localhost:8080/bookings/pay/${this.selectedBooking.id}`, {}, { responseType: 'text' }).subscribe({
      next: () => {
        this.isPaying = false;
        document.getElementById('closePaymentModal')?.click();

        Swal.fire({
          icon: 'success',
          title: 'Payment Successful!',
          text: `Transaction completed for Booking #${this.selectedBooking.id}. Receipt ready for download!`,
          confirmButtonColor: '#ff3b00'
        });

        this.loadUserBookings();
      },
      error: (err) => {
        this.isPaying = false;
        console.error("Payment Error:", err);
        Swal.fire({
          icon: 'error',
          title: 'Payment Failed',
          text: 'Unable to process card payment. Please try again.',
          confirmButtonColor: '#0b0f1c'
        });
      }
    });
  }

  // 📄 PDF RECEIPT GENERATOR
  generateReceipt(booking: any): void {
    const doc = new jsPDF();

    // 🎨 Top Dark Header Bar
    doc.setFillColor(11, 15, 28);
    doc.rect(0, 0, 210, 42, 'F');

    // Branding Title
    doc.setTextColor(255, 59, 0);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('NOVARIDE', 15, 22);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('LUXURY & RENTAL CAR SERVICES', 15, 30);

    // Invoice Meta (Top Right)
    doc.setFontSize(9);
    doc.text(`DATE: ${new Date().toLocaleDateString()}`, 150, 20);
    doc.text(`INVOICE NO: INV-${booking.id}-${Math.floor(1000 + Math.random() * 9000)}`, 150, 27);
    doc.text(`PAYMENT: COMPLETED`, 150, 34);

    // Customer & Booking Overview Section
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('CUSTOMER & RENTAL RECEIPT', 15, 55);

    doc.setDrawColor(226, 232, 240);
    doc.line(15, 58, 195, 58);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Customer Name :  ${booking.customerName || this.userName}`, 15, 68);
    doc.text(`Customer Email :  ${booking.customerEmail}`, 15, 75);
    doc.text(`Booking Ref ID :  #${booking.id}`, 15, 82);

    // Rental Details Table Container
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 92, 180, 50, 'F');

    doc.setFont('helvetica', 'bold');
    doc.text('Vehicle Brand & Model :', 22, 103);
    doc.setFont('helvetica', 'normal');
    doc.text(`${booking.car?.brand || 'Rental Car'} ${booking.car?.model || ''}`, 75, 103);

    doc.setFont('helvetica', 'bold');
    doc.text('Pick-up Date :', 22, 113);
    doc.setFont('helvetica', 'normal');
    doc.text(`${booking.pickupDate}`, 75, 113);

    doc.setFont('helvetica', 'bold');
    doc.text('Return Date :', 22, 123);
    doc.setFont('helvetica', 'normal');
    doc.text(`${booking.returnDate}`, 75, 123);

    doc.setFont('helvetica', 'bold');
    doc.text('Status :', 22, 133);
    doc.setTextColor(16, 185, 129);
    doc.text(`${booking.status} / PAID`, 75, 133);

    // Total Amount Highlight Box
    doc.setFillColor(255, 241, 235);
    doc.rect(15, 150, 180, 22, 'F');
    doc.setDrawColor(255, 59, 0);
    doc.rect(15, 150, 180, 22, 'S');

    doc.setTextColor(11, 15, 28);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL AMOUNT PAID :', 22, 164);

    doc.setTextColor(255, 59, 0);
    doc.setFontSize(14);
    doc.text(`Rs. ${booking.totalAmount?.toLocaleString() || booking.totalAmount}`, 135, 164);

    // Footer Terms
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('This is a computer-generated electronic receipt for NovaRide Car Rental System.', 105, 190, { align: 'center' });
    doc.text('Thank you for renting with NovaRide! Drive Safe.', 105, 196, { align: 'center' });

    // Save PDF File
    doc.save(`NovaRide_Invoice_#${booking.id}.pdf`);
  }

  onCancel(id: number): void {
    Swal.fire({
      title: 'Cancel Reservation?',
      text: 'Are you sure you want to cancel this booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.bookingService.cancelBooking(id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Cancelled!',
              text: 'Booking cancelled successfully.',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadUserBookings();
          },
          error: () => this.loadUserBookings()
        });
      }
    });
  }
}