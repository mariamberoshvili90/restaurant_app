import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home/home').then(m => m.Home)
  },
  {
  path: 'product/:id',
  loadComponent: () =>
    import('./pages/product-details/product-details')
      .then(m => m.ProductDetails)
},

{
  path: 'menu',
  loadComponent: () =>
    import('./pages/menu/menu/menu').then(m => m.Menu)
},

  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/cart/cart').then(m => m.CartComponent)
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login').then(m => m.Login)
  },
  {
  path: 'register',
  loadComponent: () =>
    import('./pages/auth/register/register')
      .then(m => m.Register)
},
{
  path: 'verify-email',
  loadComponent: () =>
    import('./pages/auth/verify-email/verify-email')
      .then(m => m.VerifyEmail)
},
{
  path: 'profile',
  loadComponent: () =>
    import('./pages/profile/profile').then(m => m.Profile),
  canActivate: [authGuard]
}

];