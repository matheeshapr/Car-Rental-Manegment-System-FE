import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core'; // 👈 ChangeDetectorRef Import කළා
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NotificationService } from '../../services/notification';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  adminName: string = 'Admin';
  pendingCount: number = 0;
  private notificationSub?: Subscription;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef // 👈 ChangeDetectorRef Inject කළා
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedName = localStorage.getItem('userName');
      if (savedName) {
        this.adminName = savedName;
      }

      // 🎯 1. Polling Start කිරීම
      this.notificationService.startPolling();

      // 🎯 2. Pending Count එක එන සැනින් UI එක Force Refresh කිරීම
      this.notificationSub = this.notificationService.pendingCount$.subscribe(count => {
        this.pendingCount = count;
        this.cdr.detectChanges(); // 👈 මේකෙන් Click නොකරම මුලින්ම Load වෙද්දීම Badge එක පෙනෙයි!
      });
    }
  }

  ngOnDestroy(): void {
    if (this.notificationSub) {
      this.notificationSub.unsubscribe();
    }
  }
}