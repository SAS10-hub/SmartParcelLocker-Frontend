import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { RecommendationData } from './recommendation-data';
import { testProviders } from '../testing/test-providers';

describe('RecommendationData service', () => {
  let service: RecommendationData;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  const search = {
    lat: 51.5074, lng: -0.1278,
    start: '2026-12-20T10:00:00Z', end: '2026-12-20T12:00:00Z',
    priority: 'cheapest', radius: 5, size: ''
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(RecommendationData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getRecommendations() should send location, times, priority and radius', () => {
    service.getRecommendations(search).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/recommendations');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('lat')).toBe('51.5074');
    expect(req.request.params.get('lng')).toBe('-0.1278');
    expect(req.request.params.get('start')).toBe(search.start);
    expect(req.request.params.get('end')).toBe(search.end);
    expect(req.request.params.get('priority')).toBe('cheapest');
    expect(req.request.params.get('max_distance_km')).toBe('5');   // radius is renamed
    expect(req.request.params.get('limit')).toBe('5');
    req.flush({ recommendations: [] });
  });

  it('getRecommendations() should not send size when "Any" is chosen', () => {
    service.getRecommendations(search).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/recommendations');
    expect(req.request.params.has('size')).toBeFalse();
    req.flush({ recommendations: [] });
  });

  it('getRecommendations() should send size when chosen', () => {
    service.getRecommendations({ ...search, size: 'large' }).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/recommendations');
    expect(req.request.params.get('size')).toBe('large');
    req.flush({ recommendations: [] });
  });
});
