import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login'; // path එක ඔයාගේ file එකේ නම අනුව බලන්න

export const routes: Routes = [
    {
        path: '', // මුලින්ම පද්ධතියට එද්දී පෙන්වන්න ඕන පේජ් එක
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login', // localhost:4200/login කියන link එක
        component: LoginComponent
    },
    {
        path: 'admin-dashboard', // අපි පස්සේ හදන Dashboard එක සඳහා
        loadComponent: () => import('./components/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent)
    }
];