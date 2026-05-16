import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../services/booking';
import { RouterModule } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';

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
    private cdr: ChangeDetectorRef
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
      console.log("Backend ඩේටා:", data);
      
      // 1. මෙන්න මෙතනින් CANCELLED සහ CANCELED (එක L සහ L දෙකේම ඒවා) ඔක්කොම හලනවා.
      // ටේබල් එකට වැටෙන්නේ PENDING සහ APPROVED බුකින්ස් විතරයි!
      this.myBookings = data.filter((booking: any) => {
        if (!booking.status) return true;
        const status = booking.status.toUpperCase();
        return status !== 'CANCELLED' && status !== 'CANCELED';
      });
      
      // UI එක ක්ෂණිකව refresh කරන්න බල කරනවා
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
        
        // 2. කැන්සල් වුණු ගමන් අපි ආයෙත් මේ මෙතඩ් එක Call කරනවා.
        // එතකොට අලුතින් කැන්සල් වෙච්ච එකත් ඩේටාබේස් එකේ CANCELLED වෙන හින්දා, 
        // උඩ තියෙන .filter() එකට අහුවෙලා ඒකත් ක්ෂණිකව ටේබල් එකෙන් මැකිලා යනවා!
        this.loadUserBookings();
      },
      error: (err) => {
        // සර්වර් එකෙන් String response එකක් හින්දා error එකට පැන්නොත් මෙතනත් refresh කරවනවා
        this.loadUserBookings();
      }
    });
  }
}
}