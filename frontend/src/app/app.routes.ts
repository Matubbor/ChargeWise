import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';
import { MainLayout } from './layouts/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
      { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login/login').then((m) => m.Login) },
      { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register/register').then((m) => m.Register) },
      { path: 'verify-email', loadComponent: () => import('./pages/verify-email/verify-email').then((m) => m.VerifyEmail) },
      { path: 'resend-verification', canActivate: [guestGuard], loadComponent: () => import('./pages/resend-verification/resend-verification').then((m) => m.ResendVerification) },
      { path: 'dashboard', canActivate: [authGuard], loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'ports', loadComponent: () => import('./pages/ports/ports').then((m) => m.Ports) },
      { path: 'ports/:id', loadComponent: () => import('./pages/port-detail/port-detail').then((m) => m.PortDetail) },
      { path: 'booking/:id', canActivate: [authGuard], loadComponent: () => import('./pages/booking/booking').then((m) => m.BookingPage) },
      { path: 'my-bookings', canActivate: [authGuard], loadComponent: () => import('./pages/my-bookings/my-bookings').then((m) => m.MyBookings) },
      { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile) },
      { path: 'admin/ports', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-ports/admin-ports').then((m) => m.AdminPorts) },
      { path: 'admin/bookings', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-bookings/admin-bookings').then((m) => m.AdminBookings) },
      { path: 'not-found', loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound) },
    ],
  },
  { path: '**', redirectTo: 'not-found' },
];
