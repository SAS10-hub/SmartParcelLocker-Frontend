import { TestBed } from '@angular/core/testing';

import { ReservationData } from './reservation-data';
import { testProviders } from '../testing/test-providers';

describe('ReservationData', () => {
  let service: ReservationData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(ReservationData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
