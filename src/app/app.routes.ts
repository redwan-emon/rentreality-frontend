
import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'RentReality | Home'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login),
    title: 'RentReality | Login'
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.Register),
    title: 'RentReality | Register'
  },
  {
    path: 'properties/new',
    loadComponent: () =>
      import('./pages/property-form/property-form')
        .then(m => m.PropertyForm),
    canActivate: [authGuard],
    title: 'RentReality | Add Property'
  },
  {
    path: 'properties/:propertyId/edit',
    loadComponent: () =>
      import('./pages/property-form/property-form')
        .then(m => m.PropertyForm),
    canActivate: [authGuard],
    title: 'RentReality | Edit Property'
  },
  {
    path: 'properties/:propertyId',
    loadComponent: () =>
      import('./pages/property-details/property-details')
        .then(m => m.PropertyDetails),
    title: 'RentReality | Property Details'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
