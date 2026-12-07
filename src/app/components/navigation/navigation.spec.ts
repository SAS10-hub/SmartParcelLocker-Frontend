import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { Navigation } from './navigation';
import { fakeAuth0, testProviders } from '../../testing/test-providers';

describe('Navigation component', () => {
  let fixture: ComponentFixture<Navigation>;
  let component: Navigation;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  // Creates the navbar after the test has set up localStorage
  const create = () => {
    fixture = TestBed.createComponent(Navigation);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return fixture.nativeElement.textContent as string;
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Navigation],
      providers: testProviders
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.clear());

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  it('should show Login and Register when logged out', () => {
    const text = create();
    expect(text).toContain('Login');
    expect(text).toContain('Register');
    expect(text).not.toContain('Logout');
    expect(text).not.toContain('My bookings');
  });

  it('should show the name, My bookings and Logout when logged in', () => {
    localStorage['token'] = 'abc123';
    localStorage['role'] = 'customer';
    localStorage['name'] = 'Sam';
    const text = create();
    expect(text).toContain('Hello, Sam');
    expect(text).toContain('My bookings');
    expect(text).toContain('Logout');
    expect(text).not.toContain('Manage stations');
  });

  it('should show the admin links only to an admin', () => {
    localStorage['token'] = 'abc123';
    localStorage['role'] = 'admin';
    const text = create();
    expect(text).toContain('Manage stations');
    expect(text).toContain('Reports');
  });

  it('logout() should call GET /logout, clear the login and go Home', () => {
    localStorage['token'] = 'abc123';
    localStorage['role'] = 'customer';
    create();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    component.logout();
    httpMock.expectOne(API + '/logout').flush({ message: 'Logout successful' });

    expect(localStorage['token']).toBeUndefined();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('logout() should still log out in the browser if the API call fails', () => {
    localStorage['token'] = 'expired';
    create();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    component.logout();
    httpMock.expectOne(API + '/logout')
      .flush({ error: 'Token has expired' }, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage['token']).toBeUndefined();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('logout() should also end the Auth0 session for Google users', () => {
    localStorage['token'] = 'abc123';
    localStorage['provider'] = 'google';
    create();
    const spy = spyOn(fakeAuth0 as any, 'logout');

    component.logout();
    httpMock.expectOne(API + '/logout').flush({});

    expect(spy).toHaveBeenCalledWith({ logoutParams: { returnTo: window.location.origin } });
    expect(localStorage['provider']).toBeUndefined();
  });
});
