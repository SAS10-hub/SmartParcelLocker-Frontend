import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { MyBookings } from './my-bookings';
import { testProviders } from '../../testing/test-providers';

describe('MyBookings component', () => {
  let component: MyBookings;
  let fixture: ComponentFixture<MyBookings>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';
  const HOUR = 60 * 60 * 1000;

  // A booking that starts "minutesFromNow" from now and lasts 2 hours
  const booking = (status: string, minutesFromNow: number) => ({
    reservation_id: 'RES0001',
    status: status,
    start_time: new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString(),
    end_time: new Date(Date.now() + minutesFromNow * 60 * 1000 + 2 * HOUR).toISOString()
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyBookings],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(MyBookings);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();          // ngOnInit -> GET /reservations
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load my bookings when the page opens', () => {
    httpMock.expectOne(r => r.url === API + '/reservations')
      .flush({ reservations: [booking('confirmed', 600)], total_pages: 2, total_results: 7 });

    expect(component.reservations.length).toBe(1);
    expect(component.totalPages).toBe(2);
    expect(component.totalResults).toBe(7);
  });

  it('should show the API error if the bookings cannot be loaded', () => {
    httpMock.expectOne(r => r.url === API + '/reservations')
      .flush({ error: 'Server error' }, { status: 500, statusText: 'Server Error' });

    expect(component.errorMessage).toBe('Server error');
  });

  // ---------- canChange(): reschedule / cancel ----------

  it('canChange() should allow a confirmed booking that has not started', () => {
    expect(component.canChange(booking('confirmed', 120))).toBeTrue();
  });

  it('canChange() should not allow a booking that has already started', () => {
    expect(component.canChange(booking('confirmed', -10))).toBeFalse();
  });

  it('canChange() should not allow a cancelled booking', () => {
    expect(component.canChange(booking('cancelled', 120))).toBeFalse();
  });

  // ---------- canDeposit(): the 60-minute rule ----------

  it('canDeposit() should allow a deposit 30 minutes before the start', () => {
    expect(component.canDeposit(booking('confirmed', 30))).toBeTrue();
  });

  it('canDeposit() should not allow a deposit 2 hours before the start', () => {
    expect(component.canDeposit(booking('confirmed', 120))).toBeFalse();
  });

  it('canDeposit() should not allow a deposit after the booking has ended', () => {
    expect(component.canDeposit(booking('confirmed', -180))).toBeFalse();
  });

  it('canDeposit() should not allow a deposit for a booking that is already active', () => {
    expect(component.canDeposit(booking('active', 30))).toBeFalse();
  });

  // ---------- Deposit and collect ----------

  it('deposit() should show the one-time pickup code', () => {
    component.deposit({ reservation_id: 'RES0001' });

    const req = httpMock.expectOne(API + '/reservations/RES0001/deposit');
    expect(req.request.method).toBe('POST');
    req.flush({ pickup_code: '482916', code_expires_at: '2026-12-20T12:00:00Z' });

    expect(component.pickupCode).toBe('482916');
    expect(component.pickupBookingId).toBe('RES0001');
  });

  it('hideCode() should remove the code from the page', () => {
    component.pickupCode = '482916';
    component.pickupBookingId = 'RES0001';
    component.hideCode();
    expect(component.pickupCode).toBe('');
    expect(component.pickupBookingId).toBe('');
  });

  it('collect() should refuse a code that is not exactly 6 digits, without calling the API', () => {
    component.codeInput = '12ab';
    component.collect({ reservation_id: 'RES0001' });

    expect(component.collectError).toBe('The pickup code is exactly 6 digits.');
    httpMock.expectNone(API + '/reservations/RES0001/collect');
  });

  it('collect() should show the API message for a wrong code (403)', () => {
    component.codeInput = '000000';
    component.collect({ reservation_id: 'RES0001' });

    httpMock.expectOne(API + '/reservations/RES0001/collect')
      .flush({ error: 'Incorrect pickup code' }, { status: 403, statusText: 'Forbidden' });

    expect(component.collectError).toBe('Incorrect pickup code');
  });

  it('collect() should show the total paid after a successful collection', () => {
    component.codeInput = '482916';
    component.collect({ reservation_id: 'RES0001' });

    httpMock.expectOne(API + '/reservations/RES0001/collect').flush({
      price_breakdown: { final_amount_pence: 340, extra_charges_pence: 0 },
      overstay_hours: 0
    });

    expect(component.successMessage).toContain('£3.40');
  });

  // ---------- Small helpers ----------

  it('statusClass() should give each status its badge colour', () => {
    expect(component.statusClass('confirmed')).toBe('bg-primary');
    expect(component.statusClass('active')).toBe('bg-warning text-dark');
    expect(component.statusClass('completed')).toBe('bg-success');
    expect(component.statusClass('cancelled')).toBe('bg-secondary');
    expect(component.statusClass('expired')).toBe('bg-dark');
  });

  it('pounds() should turn pence into pounds', () => {
    expect(component.pounds(450)).toBe('£4.50');
    expect(component.pounds(5)).toBe('£0.05');
  });

  it('toApiTime() should send UTC time with a Z and no milliseconds', () => {
    expect(component.toApiTime(new Date('2026-12-20T10:00:00.000Z'))).toBe('2026-12-20T10:00:00Z');
  });

  it('nextPage() should not go past the last page', () => {
    component.page = 3;
    component.totalPages = 3;
    component.nextPage();
    expect(component.page).toBe(3);
  });

  it('applyFilter() should go back to page 1', () => {
    component.page = 4;
    component.statusFilter = 'cancelled';
    component.applyFilter();
    expect(component.page).toBe(1);
  });
});
