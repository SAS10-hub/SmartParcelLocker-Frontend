import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Stations } from './components/stations/stations';
import { Station } from './components/station/station';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { MyBookings } from './components/my-bookings/my-bookings';
import { ParcelHistory } from './components/parcel-history/parcel-history';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'stations', component: Stations },
  { path: 'stations/:id', component: Station },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'my-bookings', component: MyBookings, canActivate: [authGuard] },
  { path: 'parcel-history', component: ParcelHistory, canActivate: [authGuard] }
];