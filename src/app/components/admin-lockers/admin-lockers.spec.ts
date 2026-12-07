import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AdminLockers } from './admin-lockers';
import { testProviders } from '../../testing/test-providers';

describe('AdminLockers component', () => {
  let component: AdminLockers;
  let fixture: ComponentFixture<AdminLockers>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLockers],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLockers);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    component.stationId = 'STN001';
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('addLocker() should turn £1.50 into 150 pence and capitalise the number', () => {
    component.newLocker = { locker_number: 'c05', size: 'small', price: 1.5, accessible: false };
    component.addLocker();

    const req = httpMock.expectOne(API + '/stations/STN001/lockers');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('hourly_rate_pence')).toBe('150');
    expect(body.get('locker_number')).toBe('C05');
    expect(body.get('size')).toBe('small');
    expect(body.get('accessible')).toBe('false');
  });

  it('addLocker() should show the API message for a duplicate locker number', () => {
    component.newLocker = { locker_number: 'A01', size: 'small', price: 1.5, accessible: true };
    component.addLocker();

    httpMock.expectOne(API + '/stations/STN001/lockers')
      .flush({ error: 'Locker number A01 already exists at this station' },
             { status: 409, statusText: 'Conflict' });

    expect(component.formError).toContain('already exists');
  });

  it('toggleStatus() should switch an available locker to "out of service"', () => {
    component.toggleStatus({ locker_id: 'LCK0001', locker_number: 'A01', status: 'available' });

    const req = httpMock.expectOne(API + '/stations/STN001/lockers/LCK0001/status');
    expect(req.request.method).toBe('PATCH');
    expect((req.request.body as FormData).get('status')).toBe('out of service');
  });

  it('toggleStatus() should switch an "out of service" locker back to available', () => {
    component.toggleStatus({ locker_id: 'LCK0004', locker_number: 'B01', status: 'out of service' });

    const req = httpMock.expectOne(API + '/stations/STN001/lockers/LCK0004/status');
    expect((req.request.body as FormData).get('status')).toBe('available');
  });

  it('pounds() should show the hourly price in pounds', () => {
    expect(component.pounds(170)).toBe('£1.70');
  });
});
