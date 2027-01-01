import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, timer, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8080/bookings/pending-count';
  
  public pendingCount$ = new BehaviorSubject<number>(0);
  private previousCount = 0;
  private pollingSub?: Subscription;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // 🎯 Direct Fetch (Page එක Load වූ සැනින්ම 1st time call වීමට)
  fetchPendingCount(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.http.get<number>(this.apiUrl).subscribe({
      next: (count) => {
        if (count > this.previousCount && this.previousCount !== 0) {
          this.showNewBookingToast();
        }
        this.previousCount = count;
        this.pendingCount$.next(count);
      },
      error: (err) => console.error('Error fetching pending count:', err)
    });
  }

  startPolling(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // 1. මුලින්ම ක්ෂණිකවම Call එකක් යැවීම
    this.fetchPendingCount();

    if (this.pollingSub) return;

    // 2. ඊට පසු තත්පර 4කට සැරයක් Loop වීම
    this.pollingSub = timer(4000, 4000).pipe(
      switchMap(() => this.http.get<number>(this.apiUrl))
    ).subscribe({
      next: (count) => {
        if (count > this.previousCount && this.previousCount !== 0) {
          this.showNewBookingToast();
        }
        this.previousCount = count;
        this.pendingCount$.next(count);
      },
      error: (err) => console.error('Notification Polling Error:', err)
    });
  }

  stopPolling(): void {
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
      this.pollingSub = undefined;
    }
  }

  private showNewBookingToast(): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title: '🔔 New Booking Order!',
      text: 'A customer has placed a new car rental request.',
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true
    });
  }
}