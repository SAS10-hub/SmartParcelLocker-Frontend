import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth-guard';
import { testProviders } from '../testing/test-providers';

describe('authGuard', () => {

  // Runs the guard as if the user tried to open "url"
  const runGuard = (url: string) =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    localStorage.clear();
  });

  afterEach(() => localStorage.clear());

  it('should let a logged-in user open the page', () => {
    localStorage['token'] = 'abc123';
    expect(runGuard('/my-bookings')).toBe(true);
  });

  it('should send a logged-out user to /login', () => {
    const result = runGuard('/my-bookings') as UrlTree;
    expect(result instanceof UrlTree).toBeTrue();
    expect(TestBed.inject(Router).serializeUrl(result)).toContain('/login');
  });

  it('should remember the page the user wanted in returnUrl', () => {
    const result = runGuard('/parcel-history') as UrlTree;
    expect(result.queryParams['returnUrl']).toBe('/parcel-history');
  });
});
