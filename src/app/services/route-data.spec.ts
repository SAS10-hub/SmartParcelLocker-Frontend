import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { RouteData } from './route-data';
import { GOOGLE_MAPS_KEY } from '../config';
import { testProviders } from '../testing/test-providers';

describe('RouteData service (Google Routes API)', () => {
  let service: RouteData;
  let httpMock: HttpTestingController;
  const ROUTES_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';
  const from = { lat: 51.50, lng: -0.12 };
  const to = { lat: 51.54, lng: -0.14 };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(RouteData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getRoute() should POST to the Google Routes API with our key', () => {
    service.getRoute(from, to, 'WALK').subscribe();

    const req = httpMock.expectOne(ROUTES_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Goog-Api-Key')).toBe(GOOGLE_MAPS_KEY);
    req.flush({ routes: [] });
  });

  it('getRoute() should ask only for the fields we show (field mask)', () => {
    service.getRoute(from, to, 'WALK').subscribe();

    const mask = httpMock.expectOne(ROUTES_URL).request.headers.get('X-Goog-FieldMask') || '';
    expect(mask).toContain('routes.duration');
    expect(mask).toContain('routes.distanceMeters');
    expect(mask).toContain('routes.polyline.encodedPolyline');
    expect(mask).toContain('routes.legs.steps.navigationInstruction');
  });

  it('getRoute() should send origin, destination and travel mode in the body', () => {
    service.getRoute(from, to, 'TRANSIT').subscribe();

    const body = httpMock.expectOne(ROUTES_URL).request.body;
    expect(body.origin.location.latLng).toEqual({ latitude: 51.50, longitude: -0.12 });
    expect(body.destination.location.latLng).toEqual({ latitude: 51.54, longitude: -0.14 });
    expect(body.travelMode).toBe('TRANSIT');
  });

  it('getRoute() should ask for British English and metric units', () => {
    service.getRoute(from, to, 'DRIVE').subscribe();

    const body = httpMock.expectOne(ROUTES_URL).request.body;
    expect(body.languageCode).toBe('en-GB');
    expect(body.units).toBe('METRIC');
  });
});
