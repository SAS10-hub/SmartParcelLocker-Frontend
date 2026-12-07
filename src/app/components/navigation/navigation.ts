import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-navigation',
  imports: [RouterModule],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css'
})
export class Navigation {

  // public, so the template can use auth.isLoggedIn() and auth.getName()
  constructor(public auth: Auth,
              private auth0: AuthService,   // Auth0 (FE16) - for Google logout
              private router: Router) { }

  logout() {
    this.auth.logout().subscribe({
      next: () => this.finishLogout(),
      // Even if the token had already expired, still log out in the browser
      error: () => this.finishLogout()
    });
  }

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