import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarService } from '../../services/car';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-overview.html',
  styleUrls: ['./admin-overview.css']
})
export class AdminOverview implements OnInit {
  cars: any[] = [];

  constructor(
    private carService: CarService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = [...data];
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }
}