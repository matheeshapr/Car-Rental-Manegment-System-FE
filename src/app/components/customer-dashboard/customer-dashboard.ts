import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarService } from '../../services/car';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-dashboard.html',
  styleUrls: ['./customer-dashboard.css']
})
export class CustomerDashboardComponent implements OnInit {
  cars: any[] = [];
  filteredCars: any[] = [];

  constructor(private carService: CarService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = data;
        this.filteredCars = data; // මුලින්ම ඔක්කොම පෙන්වනවා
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
    if (value === 'low') {
      this.filteredCars = this.cars.filter(car => car.dailyRate < 5000);
    } else if (value === 'mid') {
      this.filteredCars = this.cars.filter(car => car.dailyRate >= 5000 && car.dailyRate <= 10000);
    } else if (value === 'high') {
      this.filteredCars = this.cars.filter(car => car.dailyRate > 10000);
    } else {
      this.filteredCars = this.cars;
    }
  }

  resetFilters() {
    this.filteredCars = this.cars;
    // මෙතනදී HTML input එකත් reset කරන්න පුළුවන්
  }
}