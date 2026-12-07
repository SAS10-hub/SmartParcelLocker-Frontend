import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let router: Router;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),   // the real interceptor
        provideHttpClientTesting(),
        provideRouter([])
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should add x-access-token to requests to our API', () => {
    localStorage['token'] = 'abc123';
    http.get(API + '/reservations').subscribe();

    const req = httpMock.expectOne(API + '/reservations');
    expect(req.request.headers.get('x-access-token')).toBe('abc123');
    req.flush({});
  });

  it('should not add a token when the user is logged out', () => {
    http.get(API + '/stations').subscribe();

    const req = httpMock.expectOne(API + '/stations');
    expect(req.request.headers.has('x-access-token')).toBeFalse();
    req.flush({});
  });

  it('should never send our token to other sites (Google)', () => {
    localStorage['token'] = 'abc123';
    const google = 'https://routes.googleapis.com/directions/v2:computeRoutes';
    http.post(google, {}).subscribe();

    const req = httpMock.expectOne(google);
    expect(req.request.headers.has('x-access-token')).toBeFalse();
    req.flush({});
  });

  it('should leave the Basic Auth login request alone', () => {
    localStorage['token'] = 'old-token';
    const headers = new HttpHeaders({ Authorization: 'Basic abc' });
    http.post(API + '/login', null, { headers }).subscribe();

    const req = httpMock.expectOne(API + '/login');
    expect(req.request.headers.has('x-access-token')).toBeFalse();
    expect(req.request.headers.get('Authorization')).toBe('Basic abc');
    req.flush({});
  });

  it('should clear the login and go to /login?expired=true on a 401', () => {
    localStorage['token'] = 'expired-token';
    localStorage['role'] = 'customer';
    localStorage['name'] = 'Sam';
    let status = 0;
    http.get(API + '/reservations').subscribe({ error: (err) => status = err.status });

    httpMock.expectOne(API + '/reservations')
      .flush({ error: 'Token has expired' }, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);                       // the error still reaches the page
    expect(localStorage['token']).toBeUndefined();
    expect(localStorage['role']).toBeUndefined();
    expect(localStorage['name']).toBeUndefined();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { expired: true } });
  });

  it('should not log the user out on other errors (e.g. 500)', () => {
    localStorage['token'] = 'abc123';
    http.get(API + '/reservations').subscribe({ error: () => {} });

    httpMock.expectOne(API + '/reservations')
      .flush({ error: 'Server error' }, { status: 500, statusText: 'Server Error' });

    expect(localStorage['token']).toBe('abc123');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should not redirect on a 401 when nobody was logged in (wrong password)', () => {
    http.get(API + '/profile').subscribe({ error: () => {} });

    httpMock.expectOne(API + '/profile')
      .flush({ error: 'Token is missing' }, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigate).not.toHaveBeenCalled();
  });
});
