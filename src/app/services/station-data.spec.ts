import { TestBed } from '@angular/core/testing';

import { StationData } from './station-data';
import { testProviders } from '../testing/test-providers';

describe('StationData', () => {
  let service: StationData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(StationData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
