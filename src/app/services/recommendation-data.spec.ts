import { TestBed } from '@angular/core/testing';

import { RecommendationData } from './recommendation-data';
import { testProviders } from '../testing/test-providers';

describe('RecommendationData', () => {
  let service: RecommendationData;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(RecommendationData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
