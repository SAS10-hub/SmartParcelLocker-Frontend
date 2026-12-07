import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { StationData } from './station-data';
import { testProviders } from '../testing/test-providers';

describe('StationData service', () => {
  let service: StationData;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(StationData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should use a page size of 6', () => {
    expect(service.pageSize).toBe(6);
  });

  it('getStations() should send GET /stations with pn and ps', () => {
    service.getStations(2, {}).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/stations');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('pn')).toBe('2');
    expect(req.request.params.get('ps')).toBe('6');
    req.flush({ stations: [] });
  });

  it('getStations() should not add filters the user did not choose', () => {
    service.getStations(1, { area: '', size: '', facility: '', open24: false }).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/stations');
    expect(req.request.params.has('area')).toBeFalse();
    expect(req.request.params.has('size')).toBeFalse();
    expect(req.request.params.has('facility')).toBeFalse();
    expect(req.request.params.has('open_24_hours')).toBeFalse();
    req.flush({ stations: [] });
  });

  it('getStations() should add every chosen filter', () => {
    service.getStations(1, { area: 'Camden Town', size: 'large', facility: 'CCTV', open24: true })
      .subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/stations');
    expect(req.request.params.get('area')).toBe('Camden Town');
    expect(req.request.params.get('size')).toBe('large');
    expect(req.request.params.get('facility')).toBe('CCTV');
    expect(req.request.params.get('open_24_hours')).toBe('true');
    req.flush({ stations: [] });
  });

  it('getStations() should pass the API reply back to the page', () => {
    let total = 0;
    service.getStations(1, {}).subscribe((res: any) => total = res.total_results);

    httpMock.expectOne(r => r.url === API + '/stations')
      .flush({ stations: [], total_pages: 26, total_results: 152 });

    expect(total).toBe(152);
  });

  it('getStation() should send GET /stations/{id}', () => {
    service.getStation('STN001').subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001');
    expect(req.request.method).toBe('GET');
    req.flush({ station_id: 'STN001' });
  });
});
