import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CarService } from '../../services/car';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent {
  // cars: any[] = [];
  // allBookings: any[] = [];
  // newCar = { brand: '', model: '', dailyRate: null, currentMileage: null, status: 'AVAILABLE' };

  // constructor(
  //   private carService: CarService,
  //   private http: HttpClient,
  //   private cdr: ChangeDetectorRef 
  // ) {}

  // ngOnInit(): void {
  //   this.loadCars();
  //   this.loadAllBookings();
  // }

  // loadCars() {
  //   this.carService.getAllCars().subscribe({
  //     next: (data) => {
  //       this.cars = [...data];
        
  //       this.cdr.detectChanges(); 
        
  //       console.log("Cars reloaded in UI:", this.cars);
  //     },
  //     error: (err) => console.error("Error loading cars:", err)
  //   });
  // }

  // loadAllBookings() {
  //   this.http.get<any[]>('http://localhost:8080/bookings/all').subscribe({
  //     next: (data) => {
  //       this.allBookings = data;
  //       this.cdr.detectChanges(); 
  //     },
  //     error: (err) => console.error("Error loading all bookings:", err)
  //   });
  // }

  // updateBookingStatus(id: number, status: string) {
  //   const msg = `Are you sure you want to ${status.toLowerCase()} this booking?`;
  //   if (confirm(msg)) {
  //     this.http.put(`http://localhost:8080/bookings/status/${id}/${status}`, {}, { responseType: 'text' }).subscribe({
  //       next: (res) => {
  //         alert(res);
  //         this.loadAllBookings();
  //       },
  //       error: (err) => {
  //         console.error("Status update error:", err);
  //         this.loadAllBookings();
  //       }
  //     });
  //   }
  // }

  // onAddCar() {
  //   this.http.post('http://localhost:8080/car/add', this.newCar).subscribe({
  //     next: (res) => {
  //       alert("Vehicle Registered Successfully!");
  //       this.loadCars();
  //       document.getElementById('closeModal')?.click();
  //       this.newCar = { brand: '', model: '', dailyRate: null, currentMileage: null, status: 'AVAILABLE' };
  //     },
  //     error: (err) => alert("Failed to add vehicle!")
  //   });
  // }

  // onDeleteCar(id: number) {
  //   if (confirm("Are you sure?")) {
  //     this.http.delete(`http://localhost:8080/car/delete/${id}`, { responseType: 'text' }).subscribe({
  //       next: (res) => {
  //         alert(res);
  //         this.loadCars(); 
  //       },
  //       error: (err) => alert("Failed to delete!")
  //     });
  //   }
  // }
}