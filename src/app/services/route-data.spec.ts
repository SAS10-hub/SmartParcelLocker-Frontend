import { TestBed } from '@angular/core/testing';

import { RouteData } from './route-data';

describe('RouteData', () => {
  let service: RouteData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RouteData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
