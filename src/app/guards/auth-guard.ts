import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

/**
 * Only lets the user open the page when logged in.
 * Otherwise sends them to /login and remembers the page in returnUrl.
 * @param route The route being opened
 * @param state Router state; state.url is remembered as returnUrl
 * @returns true, or a redirect to /login
 */
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }
  // Not logged in: go to Login, and remember where the user wanted to go
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};