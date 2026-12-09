import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

/** Base URL of the Flask API. Only requests to this URL get the token. */
const API_URL = 'http://127.0.0.1:5001/api/v1.0';

/**
 * Runs for every HTTP request the app makes.
 * Adds the x-access-token header to requests to our API (never to Google or the login request),
 * and on a 401 clears the login and sends the user to /login?expired=true.
 * @param req The outgoing request
 * @param next Passes the request on
 * @returns The response, or the error passed on to the page
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage['token'];

  // Only requests to OUR Flask API get the token (never Google or other sites)
  const isOurApi = req.url.startsWith(API_URL);

  // The login request carries Basic Auth instead, so leave it alone
  const isLogin = req.headers.has('Authorization');

  if (token && isOurApi && !isLogin) {
    req = req.clone({ setHeaders: { 'x-access-token': token } });
  }

  return next(req).pipe(
    catchError((error) => {
      // 401 from our API with a token = expired or logged out: clear it, go to login
      if (error.status === 401 && token && isOurApi && !isLogin) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('name');
        router.navigate(['/login'], { queryParams: { expired: true } });
      }
      return throwError(() => error);
    })
  );
};