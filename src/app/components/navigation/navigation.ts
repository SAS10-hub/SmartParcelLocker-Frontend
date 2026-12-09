import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { Auth } from '../../services/auth';

/** Top navigation bar. Shows different links when logged out, logged in, or logged in as admin. */
@Component({
  selector: 'app-navigation',
  imports: [RouterModule],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css'
})
export class Navigation {

  /**
   * public, so the template can use auth.isLoggedIn() and auth.getName()
   * @param auth Our login service (public, used by the template)
   * @param auth0 Auth0 service, to end the Google session on logout
   * @param router Goes to the Home page after logout
   */
  constructor(public auth: Auth,
              private auth0: AuthService,   // Auth0 (FE16) - for Google logout
              private router: Router) { }

  /** Logs out: the API blacklists the token (GET /logout), then the browser forgets the user. */
  logout() {
    this.auth.logout().subscribe({
      next: () => this.finishLogout(),
      // Even if the token had already expired, still log out in the browser
      error: () => this.finishLogout()
    });
  }

  /** Clears the saved login; for Google users also ends the Auth0 session (FE16), otherwise goes Home. */
  finishLogout() {
    // Check BEFORE clearLogin(), because clearLogin() removes 'provider'
    const wasGoogleLogin = this.auth.isGoogleLogin();

    this.auth.clearLogin();

    if (wasGoogleLogin) {
      // Also end the Auth0/Google session, then come back to Home (FE16)
      this.auth0.logout({ logoutParams: { returnTo: window.location.origin } });
    } else {
      this.router.navigate(['/']);
    }
  }
}