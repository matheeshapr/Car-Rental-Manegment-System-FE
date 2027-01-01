import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard';
import { CustomerDashboardComponent } from './components/customer-dashboard/customer-dashboard';
import { MyBookingsComponent } from './components/my-booking/my-booking';
import { AdminOverview } from './pages/admin-overview/admin-overview';
import { ManageCars } from './pages/manage-cars/manage-cars';
import { AdminBookings } from './pages/admin-bookings/admin-bookings';
import { AdminCustomers } from './pages/admin-customers/admin-customers';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    // {
    //     path: 'admin-dashboard',
    //     loadComponent: () => import('./components/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent)
    // },
    {
        path: 'customer-dashboard',
        loadComponent: () => import('./components/customer-dashboard/customer-dashboard').then(m => m.CustomerDashboardComponent)
    },
    {
        path: 'my-bookings',
        loadComponent: () => import('./components/my-booking/my-booking').then(m => m.MyBookingsComponent)
    },
    {
        path: 'profile',
        loadComponent: () => import('./components/user-profile/user-profile').then(m => m.UserProfileComponent)
    },
    {
        path: 'car-details/:id',
        loadComponent: () => import('./pages/car-details/car-details').then(m => m.CarDetailsComponent)
    },
    {
        path: 'admin-dashboard',
        component: AdminDashboardComponent,
        children: [
            { path: '', redirectTo: 'overview', pathMatch: 'full' },
            { path: 'overview', component: AdminOverview },
            { path: 'manage-cars', component: ManageCars },
            { path: 'bookings', component: AdminBookings },
            { path: 'customers', component: AdminCustomers }
        ]
    }
];