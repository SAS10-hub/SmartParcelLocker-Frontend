import { TestBed } from '@angular/core/testing';

import { RecommendationData } from './recommendation-data';

describe('RecommendationData', () => {
  let service: RecommendationData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecommendationData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
