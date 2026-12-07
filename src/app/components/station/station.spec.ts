import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HttpTestingController } from '@angular/common/http/testing';
import { GoogleMapsModule } from '@angular/google-maps';
import { Station } from './station';
import { testProviders } from '../../testing/test-providers';

describe('Station component', () => {
  let component: Station;
  let fixture: ComponentFixture<Station>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Station],
      providers: testProviders
    })
    // No Google Maps script in tests: remove the map module
    .overrideComponent(Station, {
      remove: { imports: [GoogleMapsModule] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Station);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();          // ngOnInit -> GET /stations/{id}
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the station and centre the map on it (GeoJSON is [lng, lat])', () => {
    httpMock.expectOne(r => r.url.startsWith(API + '/stations/')).flush({
      station_id: 'STN001', name: 'Camden Town Parcel Hub 1',
      location: { type: 'Point', coordinates: [-0.143399, 51.544784] }, lockers: []
    });

    expect(component.station.name).toBe('Camden Town Parcel Hub 1');
    expect(component.lat).toBe(51.544784);
    expect(component.lng).toBe(-0.143399);
    expect(component.map_options.center).toEqual({ lat: 51.544784, lng: -0.143399 });
  });

  it('should show "Station not found." for an unknown station', () => {
    httpMock.expectOne(r => r.url.startsWith(API + '/stations/'))
      .flush({ error: 'Station not found' }, { status: 404, statusText: 'Not Found' });

    expect(component.errorMessage).toBe('Station not found.');
  });

  it('should only allow bookings from today up to 90 days ahead', () => {
    const days = (new Date(component.maxDate).getTime() - new Date(component.minDate).getTime())
                 / (24 * 3600 * 1000);
    expect(Math.round(days)).toBe(89);
  });

  it('chooseLocker() should select the locker and default to tomorrow', () => {
    component.chooseLocker({ locker_id: 'LCK0001' });

    const tomorrow = component.toDateInput(new Date(Date.now() + 24 * 3600 * 1000));
    expect(component.selectedLocker.locker_id).toBe('LCK0001');
    expect(component.bookingDate).toBe(tomorrow);
    expect(component.estimate).toBeNull();
  });

  it('buildTimes() should make a whole-hour slot of the chosen length', () => {
    component.bookingDate = '2026-12-20';
    component.startHour = 10;
    component.hours = 3;
    const times = component.buildTimes();

    const length = new Date(times.end).getTime() - new Date(times.start).getTime();
    expect(length).toBe(3 * 3600 * 1000);
    expect(times.start).toMatch(/:00:00Z$/);
  });

  it('checkPrice() should ask the API for a price for the chosen locker', () => {
    component.chooseLocker({ locker_id: 'LCK0001' });
    component.checkPrice();

    const req = httpMock.expectOne(r => r.url === API + '/pricing/estimate');
    expect(req.request.params.get('locker_id')).toBe('LCK0001');
    req.flush({ base_price_pence: 340 });

    expect(component.estimate.base_price_pence).toBe(340);
  });

  it('confirmBooking() should send POST /reservations and show the result', () => {
    component.chooseLocker({ locker_id: 'LCK0001' });
    component.confirmBooking();

    const req = httpMock.expectOne(API + '/reservations');
    expect((req.request.body as FormData).get('locker_id')).toBe('LCK0001');
    req.flush({ reservation_id: 'RES0001' });

    expect(component.bookingResult.reservation_id).toBe('RES0001');
    expect(component.loading).toBeFalse();
  });

  it('confirmBooking() should show the API message when the locker is taken (409)', () => {
    component.chooseLocker({ locker_id: 'LCK0001' });
    component.confirmBooking();

    httpMock.expectOne(API + '/reservations')
      .flush({ error: 'Locker is already booked for some or all of this period' },
             { status: 409, statusText: 'Conflict' });

    expect(component.bookingError).toContain('already booked');
    expect(component.loading).toBeFalse();
  });

  it('resetEstimate() should clear an old price when the form changes', () => {
    component.estimate = { base_price_pence: 340 };
    component.resetEstimate();
    expect(component.estimate).toBeNull();
  });

  it('should offer walking, public transport and driving routes', () => {
    expect(component.travelModes.map((m: any) => m.value)).toEqual(['WALK', 'TRANSIT', 'DRIVE']);
  });

  it('pounds() should turn pence into pounds', () => {
    expect(component.pounds(340)).toBe('£3.40');
  });
});
