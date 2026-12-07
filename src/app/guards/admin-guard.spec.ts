import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { adminGuard } from './admin-guard';
import { testProviders } from '../testing/test-providers';

describe('adminGuard', () => {

  const runGuard = (url: string) =>
    TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    localStorage.clear();
  });

  afterEach(() => localStorage.clear());

  it('should let an admin open the page', () => {
    localStorage['token'] = 'abc123';
    localStorage['role'] = 'admin';
    expect(runGuard('/admin/reports')).toBe(true);
  });

  it('should send a logged-out user to /login with returnUrl', () => {
    const result = runGuard('/admin/reports') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toContain('/login');
    expect(result.queryParams['returnUrl']).toBe('/admin/reports');
  });

  it('should send a logged-in customer to the Home page', () => {
    localStorage['token'] = 'abc123';
    localStorage['role'] = 'customer';
    const result = runGuard('/admin/stations') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/');
  });

  it('should not trust an admin role without a token', () => {
    localStorage['role'] = 'admin';
    const result = runGuard('/admin/stations') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toContain('/login');
  });
});
