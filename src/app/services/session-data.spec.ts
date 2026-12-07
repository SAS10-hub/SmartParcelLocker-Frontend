import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { SessionData } from './session-data';
import { testProviders } from '../testing/test-providers';

describe('SessionData service', () => {
  let service: SessionData;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(SessionData);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('deposit() should send POST /reservations/{id}/deposit and return the pickup code', () => {
    let code = '';
    service.deposit('RES0001').subscribe((res: any) => code = res.pickup_code);

    const req = httpMock.expectOne(API + '/reservations/RES0001/deposit');
    expect(req.request.method).toBe('POST');
    req.flush({ pickup_code: '482916' });

    expect(code).toBe('482916');
  });

  it('collect() should send POST /reservations/{id}/collect with pickup_code', () => {
    service.collect('RES0001', '482916').subscribe();

    const req = httpMock.expectOne(API + '/reservations/RES0001/collect');
    expect(req.request.method).toBe('POST');
    expect((req.request.body as FormData).get('pickup_code')).toBe('482916');
    req.flush({});
  });

  it('getMySessions() should send GET /sessions with pn and ps=5', () => {
    service.getMySessions(3).subscribe();

    const req = httpMock.expectOne(r => r.url === API + '/sessions');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('pn')).toBe('3');
    expect(req.request.params.get('ps')).toBe('5');
    req.flush({ sessions: [] });
  });
});
