import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';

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
        path: 'admin-dashboard',
        loadComponent: () => import('./components/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent)
    },
    { 
        path: 'customer-dashboard',
        loadComponent: () => import('./components/customer-dashboard/customer-dashboard').then(m => m.CustomerDashboardComponent)
     }
];