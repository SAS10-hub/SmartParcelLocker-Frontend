import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '@auth0/auth0-angular';
import { EMPTY, of } from 'rxjs';
import { Login } from './login';
import { fakeAuth0 } from '../../testing/test-providers';

describe('Login component', () => {
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  // Sets up the test module; "auth0" lets a test use a different fake Auth0
  const setup = (auth0: any = fakeAuth0) => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'login', component: Login }]),
        { provide: AuthService, useValue: auth0 }
      ]
    });
    httpMock = TestBed.inject(HttpTestingController);
  };

  // Opens the Login page at a URL like "/login?expired=true"
  const openLogin = async (url: string) => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl(url, Login);
    harness.detectChanges();
    return { harness, component };
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should create', async () => {
    setup();
    const { component } = await openLogin('/login');
    expect(component).toBeTruthy();
  });

  it('should show "Account created" after registering', async () => {
    setup();
    const { harness } = await openLogin('/login?registered=true');
    expect(harness.routeNativeElement?.textContent).toContain('Account created. Please log in.');
  });

  it('should show "session has expired" when sent by the interceptor', async () => {
    setup();
    const { harness } = await openLogin('/login?expired=true');
    expect(harness.routeNativeElement?.textContent).toContain('Your session has expired');
  });

  it('should go to /stations after login by default', async () => {
    setup();
    const { component } = await openLogin('/login');
    expect(component.returnUrl).toBe('/stations');
  });

  it('should remember returnUrl from the guard', async () => {
    setup();
    const { component } = await openLogin('/login?returnUrl=%2Fmy-bookings');
    expect(component.returnUrl).toBe('/my-bookings');
  });

  it('should log in, save the token and name, then go to returnUrl', async () => {
    setup();
    const { component } = await openLogin('/login?returnUrl=%2Fmy-bookings');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    component.email = 'sam@example.com';
    component.password = 'secret123';
    component.onSubmit();

    httpMock.expectOne(API + '/login').flush({ token: 'abc123', role: 'customer' });
    httpMock.expectOne(API + '/profile').flush({ name: 'Sam' });

    expect(localStorage['token']).toBe('abc123');
    expect(localStorage['name']).toBe('Sam');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/my-bookings');
  });

  it('should show the API error for a wrong password', async () => {
    setup();
    const { component } = await openLogin('/login');

    component.email = 'sam@example.com';
    component.password = 'wrong';
    component.onSubmit();

    httpMock.expectOne(API + '/login')
      .flush({ error: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });

    expect(component.errorMessage).toBe('Invalid email or password');
    expect(component.loading).toBeFalse();
    expect(localStorage['token']).toBeUndefined();
  });

  it('Continue with Google should redirect to Auth0 with the Google connection', async () => {
    setup();
    const { component } = await openLogin('/login?returnUrl=%2Fparcel-history');
    const spy = spyOn(fakeAuth0 as any, 'loginWithRedirect');

    component.loginWithGoogle();

    expect(spy).toHaveBeenCalledWith({
      appState: { target: '/login' },
      authorizationParams: { connection: 'google-oauth2' }
    });
    expect(sessionStorage.getItem('returnUrl')).toBe('/parcel-history');
  });

  it('should swap the Auth0 ID token for our own token after Google sign-in', async () => {
    // A fake Auth0 that says "signed in with Google"
    const signedIn = {
      isAuthenticated$: of(true),
      idTokenClaims$: of({ __raw: 'google-id-token' }),
      error$: EMPTY,
      loginWithRedirect: () => of(undefined),
      logout: () => of(undefined)
    };
    setup(signedIn);
    const { component } = await openLogin('/login');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));

    const req = httpMock.expectOne(API + '/login/auth0');
    expect((req.request.body as FormData).get('id_token')).toBe('google-id-token');
    req.flush({ token: 'our-jwt', role: 'customer' });
    httpMock.expectOne(API + '/profile').flush({ name: 'Sam' });

    expect(component).toBeTruthy();
    expect(localStorage['token']).toBe('our-jwt');
    expect(localStorage['provider']).toBe('google');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/stations');
  });
});
