import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CarService } from '../../services/car';
import { RouterLink, RouterModule } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { FooterComponent } from '../footer/footer';
import { NavbarComponent } from '../navbar/navbar';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RouterLink, NavbarComponent, FooterComponent],
  templateUrl: './customer-dashboard.html',
  styleUrls: ['./customer-dashboard.css']
})
export class CustomerDashboardComponent implements OnInit {
  cars: any[] = [];
  filteredCars: any[] = [];

  selectedCar: any = null;
  pickupDate: string = '';
  returnDate: string = '';
  totalDays: number = 0;
  totalPrice: number = 0;
  userName: string = '';
  loggedInUserEmail: string = '';

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private carService: CarService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCars();
    if (isPlatformBrowser(this.platformId)) {
      const savedName = localStorage.getItem('userName');
      this.userName = savedName ? savedName : 'Guest';

      const savedEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
      this.loggedInUserEmail = savedEmail ? savedEmail : 'customer@gmail.com';

      const savedUserId = localStorage.getItem('userId');
    }
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = data;
        this.filteredCars = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  onSearch(event: any) {
    const searchTerm = event.target.value.toLowerCase();
    this.filteredCars = this.cars.filter(car =>
      car.brand.toLowerCase().includes(searchTerm) ||
      car.model.toLowerCase().includes(searchTerm)
    );
  }

  onPriceFilter(event: any) {
    const value = event.target.value;
    if (value === 'low') this.filteredCars = this.cars.filter(car => car.dailyRate < 5000);
    else if (value === 'mid') this.filteredCars = this.cars.filter(car => car.dailyRate >= 5000 && car.dailyRate <= 10000);
    else if (value === 'high') this.filteredCars = this.cars.filter(car => car.dailyRate > 10000);
    else this.filteredCars = this.cars;
  }

  resetFilters() {
    this.filteredCars = this.cars;
  }

  openBookingModal(car: any) {
    this.selectedCar = car;
    this.pickupDate = '';
    this.returnDate = '';
    this.totalDays = 0;
    this.totalPrice = 0;
  }

  calculateTotal() {
    if (this.pickupDate && this.returnDate) {
      const start = new Date(this.pickupDate);
      const end = new Date(this.returnDate);
      const diff = end.getTime() - start.getTime();
      this.totalDays = Math.ceil(diff / (1000 * 3600 * 24));
      this.totalPrice = this.totalDays > 0 ? this.totalDays * this.selectedCar.dailyRate : 0;
    }
  }

  confirmBooking() {

    const payload = {
      car: { id: this.selectedCar.id },
      pickupDate: this.pickupDate,
      returnDate: this.returnDate,
      totalAmount: this.totalPrice,
      customerName: this.userName,
      customerEmail: this.loggedInUserEmail,
      status: 'PENDING'
    };

    console.log("Sending Booking Payload: ", payload);

    this.http.post('http://localhost:8080/bookings/add', payload, { responseType: 'text' }).subscribe({
      next: (res) => {
        alert("Booking Successful!");
        document.getElementById('closeBookingModal')?.click();
        this.router.navigate(['/my-bookings']);
      },
      error: (err) => {
        console.error("Booking Error Detail: ", err);
        alert("Booking Failed! Check console log.");
      }
    });
  }

  bookCar(car: any) {
    car.status = 'PENDING';
    const bookingData = {
      carId: car.id,
    };
    this.http.post('http://localhost:8080/bookings/create', bookingData).subscribe({
      next: (res) => {
        alert("Booking request sent! Waiting for Admin approval.");
      },
      error: (err) => {
        alert("Booking failed! Try again.");
        car.status = 'AVAILABLE';
      }
    });
  }
}