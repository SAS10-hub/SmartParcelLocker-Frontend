import { TestBed } from '@angular/core/testing';

import { AdminData } from './admin-data';
import { testProviders } from '../testing/test-providers';

describe('AdminData', () => {
  let service: AdminData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(AdminData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
