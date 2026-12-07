import { TestBed } from '@angular/core/testing';

import { RouteData } from './route-data';
import { testProviders } from '../testing/test-providers';

describe('RouteData', () => {
  let service: RouteData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(RouteData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
