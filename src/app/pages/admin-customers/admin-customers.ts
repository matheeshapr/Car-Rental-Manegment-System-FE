import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-customers.html',
  styleUrls: ['./admin-customers.css']
})
export class AdminCustomers implements OnInit {
  customers: any[] = [];
  filteredCustomers: any[] = [];
  searchTerm: string = '';
  isLoading: boolean = true;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllCustomers();
    }
  }

  // 🎯 Direct backend API call to fetch all registered users
  loadAllCustomers(): void {
    this.isLoading = true;
    this.http.get<any[]>('http://localhost:8080/user/all').subscribe({
      next: (data) => {
        console.log("Fetched Customers from DB:", data);
        this.customers = data || [];
        this.filteredCustomers = [...this.customers];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Error loading customers:", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // 🎯 Filter customers by Name, Email, or Phone
  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredCustomers = [...this.customers];
    } else {
      this.filteredCustomers = this.customers.filter(c => 
        (c.fullName && c.fullName.toLowerCase().includes(term)) || 
        (c.email && c.email.toLowerCase().includes(term)) ||
        (c.phoneNumber && c.phoneNumber.includes(term)) ||
        (c.id && c.id.toString().includes(term))
      );
    }
  }
  
}