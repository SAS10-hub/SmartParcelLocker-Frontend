import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Auth } from './auth';
import { testProviders } from '../testing/test-providers';

describe('Auth service', () => {
  let service: Auth;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(Auth);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();      // fails if a request was sent that no test expected
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ---------- Requests to the API ----------

  it('register() should send POST /register with name, email and password', () => {
    service.register('Sam', 'sam@example.com', 'secret123').subscribe();

    const req = httpMock.expectOne(API + '/register');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('name')).toBe('Sam');
    expect(body.get('email')).toBe('sam@example.com');
    expect(body.get('password')).toBe('secret123');
    req.flush({ message: 'User registered successfully' });
  });

  it('login() should send POST /login with a Basic Auth header', () => {
    let token = '';
    service.login('sam@example.com', 'secret123').subscribe(res => token = res.token);

    const req = httpMock.expectOne(API + '/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization'))
      .toBe('Basic ' + btoa('sam@example.com:secret123'));
    req.flush({ token: 'abc123', role: 'customer' });

    expect(token).toBe('abc123');
  });

  it('loginWithAuth0() should send the Google ID token to POST /login/auth0', () => {
    service.loginWithAuth0('google-id-token').subscribe();

    const req = httpMock.expectOne(API + '/login/auth0');
    expect(req.request.method).toBe('POST');
    expect((req.request.body as FormData).get('id_token')).toBe('google-id-token');
    req.flush({ token: 'abc123', role: 'customer' });
  });

  it('getProfile() should send GET /profile', () => {
    service.getProfile().subscribe();

    const req = httpMock.expectOne(API + '/profile');
    expect(req.request.method).toBe('GET');
    req.flush({ name: 'Sam' });
  });

  it('logout() should send GET /logout', () => {
    service.logout().subscribe();

    const req = httpMock.expectOne(API + '/logout');
    expect(req.request.method).toBe('GET');
    req.flush({ message: 'Logout successful' });
  });

  // ---------- Browser storage helpers ----------

  it('should not be logged in when nothing is saved', () => {
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.getToken()).toBe('');
    expect(service.getName()).toBe('');
  });

  it('saveLogin() and saveName() should remember the user', () => {
    service.saveLogin('abc123', 'customer');
    service.saveName('Sam');

    expect(service.isLoggedIn()).toBeTrue();
    expect(service.getToken()).toBe('abc123');
    expect(service.getName()).toBe('Sam');
    expect(service.isAdmin()).toBeFalse();
  });

  it('isAdmin() should be true only for the admin role', () => {
    service.saveLogin('abc123', 'admin');
    expect(service.isAdmin()).toBeTrue();
  });

  it('isGoogleLogin() should be true only after a Google sign-in', () => {
    expect(service.isGoogleLogin()).toBeFalse();
    localStorage['provider'] = 'google';
    expect(service.isGoogleLogin()).toBeTrue();
  });

  it('clearLogin() should remove token, role, name and provider', () => {
    service.saveLogin('abc123', 'admin');
    service.saveName('Sam');
    localStorage['provider'] = 'google';

    service.clearLogin();

    expect(service.isLoggedIn()).toBeFalse();
    expect(service.isAdmin()).toBeFalse();
    expect(service.getName()).toBe('');
    expect(service.isGoogleLogin()).toBeFalse();
  });
});