import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Stations } from './components/stations/stations';
import { Station } from './components/station/station';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { MyBookings } from './components/my-bookings/my-bookings';
import { ParcelHistory } from './components/parcel-history/parcel-history';
import { authGuard } from './guards/auth-guard';
import { AdminStations } from './components/admin-stations/admin-stations';
import { AdminReports } from './components/admin-reports/admin-reports';
import { adminGuard } from './guards/admin-guard';
import { AdminLockers } from './components/admin-lockers/admin-lockers';
import { Recommendations } from './components/recommendations/recommendations';
import { TestWebService } from './components/test-web-service/test-web-service';

/** All pages of the app. Pages for logged-in users use authGuard; admin pages use adminGuard. /test is the FE19 live test page. */
export const routes: Routes = [
  { path: '', component: Home },
  { path: 'stations', component: Stations },
  { path: 'stations/:id', component: Station },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'my-bookings', component: MyBookings, canActivate: [authGuard] },
  { path: 'parcel-history', component: ParcelHistory, canActivate: [authGuard] },
  { path: 'admin/stations', component: AdminStations, canActivate: [adminGuard] },
  { path: 'admin/reports', component: AdminReports, canActivate: [adminGuard] },
  { path: 'admin/stations/:id', component: AdminLockers, canActivate: [adminGuard] },
  { path: 'recommendations', component: Recommendations },
    { path: 'test', component: TestWebService }
];