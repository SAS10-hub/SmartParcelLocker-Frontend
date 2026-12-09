import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

/**
 * Only admins can open the page.
 * Logged out -> /login?returnUrl=...; logged in as a customer -> Home page.
 * @param route The route being opened
 * @param state Router state; state.url is remembered as returnUrl
 * @returns true, or a redirect to /login or /
 */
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