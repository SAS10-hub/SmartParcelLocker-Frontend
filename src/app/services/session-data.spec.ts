import { TestBed } from '@angular/core/testing';

import { SessionData } from './session-data';
import { testProviders } from '../testing/test-providers';

describe('SessionData', () => {
  let service: SessionData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(SessionData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
