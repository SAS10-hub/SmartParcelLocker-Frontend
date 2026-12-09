import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Login, register, profile and logout, plus helpers that remember the logged-in user in localStorage. */
@Injectable({
  providedIn: 'root'
})
export class Auth {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * Creates the Auth and gives it the services it needs.
   * @param http Angular HttpClient used for all requests.
   */
  constructor(private http: HttpClient) { }

  /**
   * POST /register - create a customer account (form data, as the API expects)
   * @param name Name
   * @param email Email address
   * @param password Password
   */
  register(name: string, email: string, password: string): Observable<any> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    return this.http.post<any>(this.apiUrl + '/register', formData);
  }

  /**
   * POST /login - Basic Auth: "Basic " + base64("email:password")
   * @param email Email address
   * @param password Password
   */
  login(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(email + ':' + password)
    });
    return this.http.post<any>(this.apiUrl + '/login', null, { headers });
  }

  /**
   * POST /login/auth0 - swap the Auth0 (Google) ID token for our own JWT
   * ADDED FOR CW2
   * @param idToken ID token from Auth0 (Google sign-in)
   */
  loginWithAuth0(idToken: string): Observable<any> {
    const formData = new FormData();
    formData.append('id_token', idToken);
    return this.http.post<any>(this.apiUrl + '/login/auth0', formData);
  }

  /** GET /profile - the interceptor adds the token */
  getProfile(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/profile');
  }

  /** GET /logout - the API blacklists the token */
  logout(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/logout');
  }

  // ---------- Remember who is logged in (browser storage) ----------

  /**
   * Saves the API token and the user's role after logging in.
   * @param token JWT returned by the API
   * @param role 'customer' or 'admin'
   */
  saveLogin(token: string, role: string) {
    localStorage['token'] = token;
    localStorage['role'] = role;
  }

  /**
   * Saves the user's name for the navigation bar.
   * @param name Name from GET /profile
   */
  saveName(name: string) {
    localStorage['name'] = name;
  }

  /** Forgets the logged-in user (token, role, name and login provider). */
  clearLogin() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('provider');
  }

  /**
   * Returns the saved API token, or '' when logged out.
   * @returns The saved API token, or '' when logged out.
   */
  getToken(): string {
    return localStorage['token'] || '';
  }

  /**
   * Returns the saved user name, or ''.
   * @returns The saved user name, or ''.
   */
  getName(): string {
    return localStorage['name'] || '';
  }

  /**
   * Returns true when a token is saved.
   * @returns true when a token is saved.
   */
  isLoggedIn(): boolean {
    return !!localStorage['token'];
  }

  /**
   * Returns true when the saved role is admin.
   * @returns true when the saved role is admin.
   */
  isAdmin(): boolean {
    return localStorage['role'] === 'admin';
  }

  /** True if this user signed in with "Continue with Google" */
  isGoogleLogin(): boolean {
    return localStorage['provider'] === 'google';
  }
}