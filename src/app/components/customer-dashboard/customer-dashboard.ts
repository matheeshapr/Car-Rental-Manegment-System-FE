import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CarService } from '../../services/car';
import { HttpClient } from '@angular/common/http'

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-dashboard.html',
  styleUrls: ['./customer-dashboard.css']
})
export class CustomerDashboardComponent implements OnInit {
  cars: any[] = [];
  filteredCars: any[] = [];
  
  // Booking Logic Variables
  selectedCar: any = null;
  pickupDate: string = '';
  returnDate: string = '';
  totalDays: number = 0;
  totalPrice: number = 0;

  constructor(private http: HttpClient, private carService: CarService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = data;
        this.filteredCars = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Error loading cars", err)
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
    const bookingPayload = {
      carId: this.selectedCar.id,
      pickupDate: this.pickupDate,
      returnDate: this.returnDate,
      totalAmount: this.totalPrice,
      //customerEmail: 'matheesha@example.com'
    };
   this.http.post('http://localhost:8080/bookings/add', bookingPayload).subscribe({
    next: (res) => {
      alert("Booking Successful! The car is now reserved.");
      this.loadCars();
    },
    error: (err) => alert("Booking Failed!")
  });
  }
}