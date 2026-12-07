import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { EMPTY, of } from 'rxjs';

/** A fake Auth0 for tests, so no test ever goes to Google. */
export const fakeAuth0 = {
  isAuthenticated$: of(false),
  idTokenClaims$: of(null),
  error$: EMPTY,
  loginWithRedirect: () => of(undefined),
  logout: () => of(undefined)
};

/** The same providers as app.config.ts, but safe for tests. */
export const testProviders = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
  { provide: AuthService, useValue: fakeAuth0 }
];