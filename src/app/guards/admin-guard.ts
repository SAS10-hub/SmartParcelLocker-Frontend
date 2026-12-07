import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// Only admins can open the page
export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.isLoggedIn() && auth.isAdmin()) {
    return true;
  }
  if (!auth.isLoggedIn()) {
    // Not logged in: go to Login, then come back here
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  // Logged in, but a customer: send them home
  return router.createUrlTree(['/']);
};