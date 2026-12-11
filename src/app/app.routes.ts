import { Routes } from '@angular/router';
import { authGuard, adminGuard, staffGuard } from './core/guards/auth.guard';
import { LandingComponent } from './features/landing/landing.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { SearchDashboardComponent } from './features/flights/search-dashboard/search-dashboard.component';
import { SeatSelectionComponent } from './features/booking/seat-selection/seat-selection.component';
import { PassengerDetailsComponent } from './features/booking/passenger-details/passenger-details.component';
import { CheckoutComponent } from './features/payment/checkout/checkout.component';
import { MyTicketsComponent } from './features/ticket/my-tickets/my-tickets.component';
import { BoardingPassComponent } from './features/ticket/boarding-pass/boarding-pass.component';
import { FlightRadarComponent } from './features/tracking/flight-radar/flight-radar.component';
import { ProfileViewComponent } from './features/profile/profile-view/profile-view.component';
import { CustomerSupportComponent } from './features/support/customer-support/customer-support.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard/admin-dashboard.component';
import { SupportConsoleComponent } from './features/admin/support-console/support-console.component';
import { AirportConsoleComponent } from './features/admin/airport-console/airport-console.component';
import { FleetConsoleComponent } from './features/admin/fleet-console/fleet-console.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'flights/dashboard', component: SearchDashboardComponent },
  { path: 'booking/seats/:id', component: SeatSelectionComponent, canActivate: [authGuard] },
  { path: 'booking/passenger-details', component: PassengerDetailsComponent, canActivate: [authGuard] },
  { path: 'booking/checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'tickets/my-tickets', component: MyTicketsComponent, canActivate: [authGuard] },
  { path: 'tickets/boarding-pass/:reference', component: BoardingPassComponent, canActivate: [authGuard] },
  { path: 'tracking/live-radar', component: FlightRadarComponent },
  { path: 'profile', component: ProfileViewComponent, canActivate: [authGuard] },
  { path: 'support', component: CustomerSupportComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [adminGuard] },
  { path: 'support/console', component: SupportConsoleComponent, canActivate: [staffGuard] },
  { path: 'airport/console', component: AirportConsoleComponent, canActivate: [staffGuard] },
  { path: 'aircraft/console', component: FleetConsoleComponent, canActivate: [staffGuard] },
  { path: '**', redirectTo: '' }
];
