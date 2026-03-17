import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarService } from '../../services/car';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {
  cars: any[] = []; // වාහන ලිස්ට් එක තියාගන්න Array එක

  constructor(private carService: CarService) {}

  ngOnInit(): void {
    this.loadCars(); // පේජ් එක load වෙද්දීම වාහන ටික ගේනවා
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = data;
        console.log("Cars loaded:", this.cars);
      },
      error: (err) => console.error("Error loading cars", err)
    });
  }
}