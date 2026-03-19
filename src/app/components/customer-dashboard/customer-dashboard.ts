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
  cars: any[] = []; // වාහන දත්ත ගබඩා කරන Array එක

  constructor(private carService: CarService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadCars(); // මෙතනදී තමයි පේජ් එක load වෙද්දීම දත්ත ඉල්ලන්නේ
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = data;
        console.log("Cars loaded successfully!", this.cars);

        // මෙන්න මේ පේළිය දාන්න. එතකොට Angular එක UI එක refresh කරනවා.
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // loadAvailableCars() {
  //   this.carService.getAllCars().subscribe({
  //     next: (data) => {
  //       this.cars = data.filter(car => car.status === 'AVAILABLE');
  //     },
  //     error: (err) => console.error("Could not load cars", err)
  //   });
  // }
}