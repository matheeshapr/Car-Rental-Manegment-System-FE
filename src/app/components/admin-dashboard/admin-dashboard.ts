import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CarService } from '../../services/car';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {
  cars: any[] = [];
  newCar = { brand: '', model: '', dailyRate: null, currentMileage: null, status: 'AVAILABLE' };

  constructor(
    private carService: CarService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit(): void {
    this.loadCars();
  }

  loadCars() {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = [...data];
        
        this.cdr.detectChanges(); 
        
        console.log("Cars reloaded in UI:", this.cars);
      },
      error: (err) => console.error("Error loading cars:", err)
    });
  }

  onAddCar() {
    this.http.post('http://localhost:8080/car/add', this.newCar).subscribe({
      next: (res) => {
        alert("Vehicle Registered Successfully!");
        this.loadCars();
        document.getElementById('closeModal')?.click();
        this.newCar = { brand: '', model: '', dailyRate: null, currentMileage: null, status: 'AVAILABLE' };
      },
      error: (err) => alert("Failed to add vehicle!")
    });
  }

  onDeleteCar(id: number) {
    if (confirm("Are you sure?")) {
      this.http.delete(`http://localhost:8080/car/delete/${id}`, { responseType: 'text' }).subscribe({
        next: (res) => {
          alert(res);
          this.loadCars(); 
        },
        error: (err) => alert("Failed to delete!")
      });
    }
  }
}