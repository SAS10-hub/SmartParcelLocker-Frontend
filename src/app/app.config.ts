import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAuth0 } from '@auth0/auth0-angular';

import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth-interceptor';

/** Application-wide providers: zone change detection, the router, HttpClient with the auth interceptor, and Auth0 (FE16) for Google sign-in. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),

    // Auth0 (FE16) - used only for "Continue with Google".
    // After Google sign-in, Auth0 sends the user back to /login,
    // where we swap the Auth0 token for our own API token.
    provideAuth0({
      domain: 'dev-zal6vdpn6kftjs8g.us.auth0.com',
      clientId: 'IqDDCUaGEy6wSQwieqmvDkCer4SkJc3j',
      authorizationParams: {
        redirect_uri: window.location.origin + '/login'
      }
    })
  ]
};