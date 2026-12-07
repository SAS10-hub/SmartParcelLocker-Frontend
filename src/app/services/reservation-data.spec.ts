import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ReservationData } from './reservation-data';
import { testProviders } from '../testing/test-providers';

describe('ReservationData service', () => {
  let service: ReservationData;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';
  const START = '2026-12-20T10:00:00Z';
  const END = '2026-12-20T12:00:00Z';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(ReservationData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getPriceEstimate() should send GET /pricing/estimate with locker, start and end', () => {
    service.getPriceEstimate('LCK0001', START, END).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/pricing/estimate');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('locker_id')).toBe('LCK0001');
    expect(req.request.params.get('start')).toBe(START);
    expect(req.request.params.get('end')).toBe(END);
    req.flush({ base_price_pence: 340 });
  });

  it('createReservation() should send POST /reservations with form fields', () => {
    service.createReservation('LCK0001', START, END).subscribe();

    const req = httpMock.expectOne(API + '/reservations');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('locker_id')).toBe('LCK0001');
    expect(body.get('start_time')).toBe(START);
    expect(body.get('end_time')).toBe(END);
    req.flush({ reservation_id: 'RES0001' });
  });

  it('getMyReservations() should send pn and ps=5, and no status when empty', () => {
    service.getMyReservations(2, '').subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/reservations');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('pn')).toBe('2');
    expect(req.request.params.get('ps')).toBe('5');
    expect(req.request.params.has('status')).toBeFalse();
    req.flush({ reservations: [] });
  });

  it('getMyReservations() should add the status filter when chosen', () => {
    service.getMyReservations(1, 'cancelled').subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/reservations');
    expect(req.request.params.get('status')).toBe('cancelled');
    req.flush({ reservations: [] });
  });

  it('cancelReservation() should send PATCH /reservations/{id}/cancel', () => {
    service.cancelReservation('RES0001').subscribe();

    const req = httpMock.expectOne(API + '/reservations/RES0001/cancel');
    expect(req.request.method).toBe('PATCH');
    req.flush({ status: 'cancelled' });
  });

  it('rescheduleReservation() should send PUT /reservations/{id} with the new times', () => {
    service.rescheduleReservation('RES0001', START, END).subscribe();

    const req = httpMock.expectOne(API + '/reservations/RES0001');
    expect(req.request.method).toBe('PUT');
    const body = req.request.body as FormData;
    expect(body.get('start_time')).toBe(START);
    expect(body.get('end_time')).toBe(END);
    req.flush({});
  });
});
