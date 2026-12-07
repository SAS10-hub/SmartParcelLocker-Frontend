import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { filter, take } from 'rxjs';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email: string = '';
  password: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  returnUrl: string = '/stations';

  constructor(private auth: Auth,
              public auth0: AuthService,     // Auth0 (FE16) - Google sign-in
              private router: Router,
              private route: ActivatedRoute) { }

  ngOnInit() {
    // Coming from the Register page: /login?registered=true
    if (this.route.snapshot.queryParamMap.get('registered')) {
      this.successMessage = 'Account created. Please log in.';
    }
    // Sent here by the interceptor: /login?expired=true
    if (this.route.snapshot.queryParamMap.get('expired')) {
      this.errorMessage = 'Your session has expired. Please log in again.';
    }
    // Sent here by the guard: go back to that page after logging in
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl) {
      this.returnUrl = returnUrl;
    }

    // If Google sign-in fails or is cancelled, Auth0 reports it here
    this.auth0.error$.pipe(take(1)).subscribe(() => {
      this.errorMessage = 'Google sign-in was cancelled or failed. Please try again.';
    });

    // Back from Google: signed in to Auth0 but not yet to our API
    this.auth0.isAuthenticated$
      .pipe(filter(isAuthenticated => isAuthenticated), take(1))
      .subscribe(() => {
        if (!this.auth.isLoggedIn()) {
          this.exchangeGoogleToken();
        }
      });
  }

  /** Normal login: email + password (Basic Auth) */
  onSubmit() {
    this.errorMessage = '';
    this.loading = true;

    this.auth.login(this.email, this.password).subscribe({
      next: (response: any) => {
        this.finishLogin(response, this.returnUrl);
      },
      error: (err: any) => {
        this.loading = false;
        // e.g. 401 "Invalid email or password" from the API
        this.errorMessage = err.error?.error || 'Login failed. Please try again.';
      }
    });
  }

  /** Sends the user to Google (through Auth0) to sign in. */
  loginWithGoogle() {
    // The page reloads during the redirect, so remember where to go afterwards
    sessionStorage.setItem('returnUrl', this.returnUrl);

    this.auth0.loginWithRedirect({
      appState: { target: '/login' },                        // come back to THIS page
      authorizationParams: { connection: 'google-oauth2' }   // go straight to Google
    });
  }

  /** Sends the Auth0 ID token to our API and gets our own JWT back. */
  exchangeGoogleToken() {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = 'Signing you in with Google...';

    this.auth0.idTokenClaims$.pipe(take(1)).subscribe(claims => {
      if (!claims) {
        this.loading = false;
        this.successMessage = '';
        return;
      }

      // __raw is the original ID token string that the API checks
      this.auth.loginWithAuth0(claims.__raw).subscribe({
        next: (response: any) => {
          localStorage.setItem('provider', 'google');
          const returnUrl = sessionStorage.getItem('returnUrl') || this.returnUrl;
          sessionStorage.removeItem('returnUrl');
          this.finishLogin(response, returnUrl);
        },
        error: (err: any) => {
          this.loading = false;
          this.successMessage = '';
          this.errorMessage = err.error?.error || 'Google sign-in failed. Please try again.';
          // Clear the Auth0 session in this browser only (no redirect)
          this.auth0.logout({ openUrl: false });
        }
      });
    });
  }

  /** Same for both logins: save token, get name for navbar, go on. */
  finishLogin(response: any, returnUrl: string) {
    this.auth.saveLogin(response.token, response.role);
    this.auth.getProfile().subscribe({
      next: (profile: any) => {
        this.auth.saveName(profile.name);
        this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        this.router.navigateByUrl(returnUrl);
      }
    });
  }
}