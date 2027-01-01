import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CarService } from '../../services/car';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-manage-cars',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-cars.html',
  styleUrls: ['./manage-cars.css']
})
export class ManageCars implements OnInit {
  cars: any[] = [];
  
  newCar: any = {
    brand: '',
    model: '',
    dailyRate: null,
    currentMileage: null,
    passengerCapacity: 5,
    status: 'AVAILABLE',
    imageUrl: ''
  };

  selectedCar: any = null;

  constructor(
    private carService: CarService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCars();
    }
  }

  loadCars(): void {
    this.carService.getAllCars().subscribe({
      next: (data) => {
        this.cars = [...data];
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error("Error loading cars:", err)
    });
  }

  // 🎯 Add New Car
  onAddCar(): void {
    if (!this.newCar.brand || !this.newCar.model || !this.newCar.dailyRate) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Details',
        text: 'Please fill in Brand Name, Model, and Daily Rate!',
        confirmButtonColor: '#ff3b00'
      });
      return;
    }

    this.http.post('http://localhost:8080/car/add', this.newCar).subscribe({
      next: () => {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Vehicle Registered Successfully!',
          showConfirmButton: false,
          timer: 2500
        });
        this.loadCars();
        document.getElementById('closeAddModal')?.click();
        this.resetNewCarForm();
      },
      error: () => {
        Swal.fire('Error', 'Failed to add vehicle!', 'error');
      }
    });
  }

  openEditModal(car: any): void {
    this.selectedCar = { ...car };
  }

  // 🎯 Update Car Details
  onUpdateCar(): void {
    if (!this.selectedCar) return;

    this.http.post('http://localhost:8080/car/add', this.selectedCar).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: 'Vehicle details updated successfully.',
          confirmButtonColor: '#ff3b00'
        });
        this.loadCars();
        document.getElementById('closeEditModal')?.click();
      },
      error: () => Swal.fire('Error', 'Failed to update vehicle details!', 'error')
    });
  }

  // 🎯 Delete Car
  onDeleteCar(id: number): void {
    Swal.fire({
      title: 'Delete Vehicle?',
      text: 'Are you sure you want to delete this vehicle from the fleet?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Delete!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8080/car/delete/${id}`, { responseType: 'text' }).subscribe({
          next: () => {
            Swal.fire('Deleted!', 'Vehicle removed from fleet.', 'success');
            this.loadCars(); 
          },
          error: () => Swal.fire('Error', 'Failed to delete vehicle!', 'error')
        });
      }
    });
  }

  resetNewCarForm(): void {
    this.newCar = {
      brand: '',
      model: '',
      dailyRate: null,
      currentMileage: null,
      passengerCapacity: 5,
      status: 'AVAILABLE',
      imageUrl: ''
    };
  }
}