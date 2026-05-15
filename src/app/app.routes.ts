import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';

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
    {
        path: 'admin-dashboard',
        loadComponent: () => import('./components/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent)
    },
    {
        path: 'customer-dashboard',
        loadComponent: () => import('./components/customer-dashboard/customer-dashboard').then(m => m.CustomerDashboardComponent)
    },
    {
        path: 'my-bookings',
        loadComponent: () => import('./components/my-booking/my-booking').then(m => m.MyBookingsComponent)
    }
];