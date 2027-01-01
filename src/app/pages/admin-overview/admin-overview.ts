import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common'; // 👈 isPlatformBrowser එකතු කළා
import { CarService } from '../../services/car';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-overview.html',
  styleUrls: ['./admin-overview.css']
})
export class AdminOverview implements OnInit {
  @ViewChild('statusChartCanvas') statusChartCanvas!: ElementRef;
  @ViewChild('performanceChartCanvas') performanceChartCanvas!: ElementRef;

  cars: any[] = [];
  availableCount: number = 0;
  inServiceCount: number = 0;

  statusChart: any;
  performanceChart: any;

  constructor(
    private carService: CarService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object // 👈 PLATFORM_ID Inject කළා
  ) {}

  ngOnInit(): void {
    this.loadOverviewData();
  }

  loadOverviewData(): void {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = [...data];

        this.availableCount = this.cars.filter(
          c => !c.status || c.status.toUpperCase() === 'AVAILABLE'
        ).length;

        this.inServiceCount = this.cars.filter(
          c => c.status && c.status.toUpperCase() !== 'AVAILABLE'
        ).length;

        this.cdr.detectChanges();
        
        // 🎯 Server-side (Node) එකේ නොව Browser එකේ පමණක් Charts Render කිරීමට Check කිරීම
        if (isPlatformBrowser(this.platformId)) {
          setTimeout(() => this.renderCharts(), 100);
        }
      },
      error: (err) => console.error("Error fetching cars overview:", err)
    });
  }

  renderCharts(): void {
    // 🎯 Safety Guard: Browser එක නොවේ නම් Chart.js Run නොකර නවතින්න
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // 1. Doughnut Chart - Fleet Availability Status
    if (this.statusChartCanvas) {
      if (this.statusChart) this.statusChart.destroy();

      this.statusChart = new Chart(this.statusChartCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Available Vehicles', 'Booked / In Service'],
          datasets: [{
            data: [this.availableCount, this.inServiceCount],
            backgroundColor: ['#10b981', '#ff3b00'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }

    // 2. Bar Chart - Monthly Booking Analytics
    if (this.performanceChartCanvas) {
      if (this.performanceChart) this.performanceChart.destroy();

      this.performanceChart = new Chart(this.performanceChartCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Monthly Bookings',
            data: [8, 14, 19, 12, 25, 30],
            backgroundColor: '#0b0f1c',
            borderRadius: 8,
            hoverBackgroundColor: '#ff3b00'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }
}