import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AdminData } from './admin-data';
import { testProviders } from '../testing/test-providers';

describe('AdminData service', () => {
  let service: AdminData;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(AdminData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ---------- Stations ----------

  it('createStation() should send POST /stations with every field as form data', () => {
    service.createStation({ name: 'Test Hub', area: 'Soho', lat: 51.5, open_24_hours: 'true' })
      .subscribe();

    const req = httpMock.expectOne(API + '/stations');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('name')).toBe('Test Hub');
    expect(body.get('area')).toBe('Soho');
    expect(body.get('lat')).toBe('51.5');           // numbers are sent as text
    expect(body.get('open_24_hours')).toBe('true');
    req.flush({ station_id: 'STN999' });
  });

  it('updateStation() should send PUT /stations/{id}', () => {
    service.updateStation('STN001', { name: 'New name' }).subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001');
    expect(req.request.method).toBe('PUT');
    expect((req.request.body as FormData).get('name')).toBe('New name');
    req.flush({});
  });

  it('deleteStation() should send DELETE /stations/{id}', () => {
    service.deleteStation('STN001').subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  // ---------- Lockers ----------

  it('addLocker() should send POST /stations/{id}/lockers', () => {
    service.addLocker('STN001', { locker_number: 'C05', size: 'small', hourly_rate_pence: 150 })
      .subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001/lockers');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('locker_number')).toBe('C05');
    expect(body.get('hourly_rate_pence')).toBe('150');
    req.flush({ locker_id: 'LCK9999' });
  });

  it('setLockerStatus() should send PATCH .../lockers/{id}/status with the status', () => {
    service.setLockerStatus('STN001', 'LCK0001', 'out of service').subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001/lockers/LCK0001/status');
    expect(req.request.method).toBe('PATCH');
    expect((req.request.body as FormData).get('status')).toBe('out of service');
    req.flush({});
  });

  it('deleteLocker() should send DELETE /stations/{id}/lockers/{lockerId}', () => {
    service.deleteLocker('STN001', 'LCK0001').subscribe();

    const req = httpMock.expectOne(API + '/stations/STN001/lockers/LCK0001');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  // ---------- Reports ----------

  it('getOccupancy() should send GET /admin/occupancy', () => {
    service.getOccupancy().subscribe();
    const req = httpMock.expectOne(API + '/admin/occupancy');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('getOverdue() should send GET /admin/overdue', () => {
    service.getOverdue().subscribe();
    const req = httpMock.expectOne(API + '/admin/overdue');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('getRevenue() should send group_by=area', () => {
    service.getRevenue('area').subscribe();
    const req = httpMock.expectOne(r => r.url === API + '/admin/revenue');
    expect(req.request.params.get('group_by')).toBe('area');
    req.flush({});
  });

  it('getRevenue() should send group_by=station', () => {
    service.getRevenue('station').subscribe();
    const req = httpMock.expectOne(r => r.url === API + '/admin/revenue');
    expect(req.request.params.get('group_by')).toBe('station');
    req.flush({});
  });

  it('getAnalytics() should send GET /admin/analytics', () => {
    service.getAnalytics().subscribe();
    const req = httpMock.expectOne(API + '/admin/analytics');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });
});
