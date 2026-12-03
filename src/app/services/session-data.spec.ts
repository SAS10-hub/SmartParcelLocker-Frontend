import { TestBed } from '@angular/core/testing';

import { SessionData } from './session-data';

describe('SessionData', () => {
  let service: SessionData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
