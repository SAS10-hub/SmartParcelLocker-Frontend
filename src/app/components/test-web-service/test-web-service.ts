import { Component } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { firstValueFrom, Observable } from 'rxjs';
import { StationData } from '../../services/station-data';
import { ReservationData } from '../../services/reservation-data';
import { RecommendationData } from '../../services/recommendation-data';
import { SessionData } from '../../services/session-data';
import { AdminData } from '../../services/admin-data';
import { Auth } from '../../services/auth';

/**
 * Custom test page (FE19, section 19.2).
 * Calls the real services against the real Flask API
 * and lists each result as PASS or FAIL.
 */
@Component({
  selector: 'app-test-web-service',
  imports: [],
  templateUrl: './test-web-service.html',
  styleUrl: './test-web-service.css'
})
export class TestWebService {

  /** One line per test, ending in PASS or FAIL. */
  test_output: string[] = [];
  /** Stations on page 1 (pages-are-different test). */
  first_station_list: any[] = [];
  /** Stations on page 2 (pages-are-different test). */
  second_station_list: any[] = [];

  /** A station and its available lockers (from MongoDB Compass) */
  knownStationId = 'STN001';
  /** Name of the known station, to check the reply. */
  knownStationName = 'Camden Town Parcel Hub 1';
  /** Available lockers at the known station, used for bookings. */
  knownLockerIds = ['LCK0001', 'LCK0003', 'LCK0005', 'LCK0006'];

  /** Must be one of the values the Recommendations page sends as "priority" */
  recommendationPriority = 'balanced';

  /** Base URL of the Flask API. */
  private API = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * An HttpClient that skips the interceptor - used for the "should be refused
   * with 401" tests, so the interceptor does not log anyone out
   */
  private raw: HttpClient;

  /**
   * Creates the TestWebService and gives it the services it needs.
   * @param stationData Stations
   * @param reservationData Bookings
   * @param recommendationData Recommendations
   * @param sessionData Deposit and collect
   * @param adminData Admin reports
   * @param auth Login and register
   * @param backend Lets the 401 tests skip the interceptor
   */
  constructor(private stationData: StationData,
              private reservationData: ReservationData,
              private recommendationData: RecommendationData,
              private sessionData: SessionData,
              private adminData: AdminData,
              private auth: Auth,
              backend: HttpBackend) {
    this.raw = new HttpClient(backend);
  }

  /** Number of tests that passed (shown at the top of the page) */
  get passed(): number {
    return this.test_output.filter(r => r.endsWith('PASS')).length;
  }

  /** Number of tests that failed. */
  get failed(): number {
    return this.test_output.filter(r => r.endsWith('FAIL')).length;
  }

  /** Runs every test when the page opens. */
  ngOnInit() {
    // Stations
    this.testStationsFetched();
    this.testPagesOfStationsAreDifferent();
    this.testTotalPages();
    this.testGetStation();
    this.testUnknownStation();
    this.testOpen24HoursFilter();
    this.testAreaFilter();
    this.testSizeFilter();
    this.testFacilityFilter();

    // Pricing and recommendations
    this.testPriceEstimate();
    this.testPriceUnknownLocker();
    this.testPriceInThePast();
    this.testRecommendations();
    this.testRecommendationsLimit();
    this.testRecommendationsCheapest();

    // Log in / register checks that need no account
    this.testWrongPasswordRefused();
    this.testRegisterValidation();
    this.testGoogleLoginChecks();
    this.testNoTokenRefused();

    // A full customer journey with a new test user
    this.testCustomerJourney();
  }

  // =====================================================================
  // STATIONS
  // =====================================================================

  /** Test 01: page 1 has 6 stations. */
  private testStationsFetched() {
    this.stationData.getStations(1, {})
      .subscribe({
        next: (response: any) => {
          const list = this.asList(response);
          this.report('01', 'Page of 6 stations fetched', list.length == 6, list.length + ' found');
        },
        error: (err: any) => this.report('01', 'Page of 6 stations fetched', false, this.errorText(err))
      });
  }

  /** Test 02: pages 1 and 2 start with different stations. */
  private testPagesOfStationsAreDifferent() {
    this.stationData.getStations(1, {})
      .subscribe((response: any) => {
        this.first_station_list = this.asList(response);
        this.stationData.getStations(2, {})
          .subscribe((response: any) => {
            this.second_station_list = this.asList(response);
            this.report('02', 'Stations pages 1 and 2 are different',
              this.first_station_list.length > 0 &&
              this.second_station_list.length > 0 &&
              this.first_station_list[0].station_id != this.second_station_list[0].station_id);
          });
      });
  }

  /** Test 03: total pages match the number of stations. */
  private testTotalPages() {
    this.check('03', 'Total pages match the number of stations (6 per page)',
      this.stationData.getStations(1, {}),
      (res: any) => res.total_pages == Math.ceil(res.total_results / 6),
      (res: any) => res.total_results + ' stations, ' + res.total_pages + ' pages');
  }

  /** Test 04: the known station is found by ID. */
  private testGetStation() {
    this.stationData.getStation(this.knownStationId)
      .subscribe({
        next: (response: any) => {
          const station = response.station || response;
          this.report('04', 'Fetch ' + this.knownStationId + ' by ID',
            station.name == this.knownStationName, station.name);
        },
        error: (err: any) => this.report('04', 'Fetch ' + this.knownStationId + ' by ID', false, this.errorText(err))
      });
  }

  /** Test 05: an unknown station gives 404. */
  private testUnknownStation() {
    this.refused('05', 'Unknown station STN999999 gives 404',
      this.stationData.getStation('STN999999'), 404);
  }

  /** Test 06: the 24-hour filter works. */
  private testOpen24HoursFilter() {
    this.check('06', '"Open 24 hours" filter returns only 24-hour stations',
      this.stationData.getStations(1, { open24: true }),
      (res: any) => this.everyStation(res, (s: any) => s.open_24_hours === true));
  }

  /** Test 07: the area filter works. */
  private testAreaFilter() {
    this.check('07', 'Area filter returns only Camden Town stations',
      this.stationData.getStations(1, { area: 'Camden Town' }),
      (res: any) => this.everyStation(res, (s: any) => s.area == 'Camden Town'),
      (res: any) => this.asList(res).length + ' found');
  }

  /** Test 08: the size filter works. */
  private testSizeFilter() {
    this.check('08', 'Size filter returns only stations with a large locker',
      this.stationData.getStations(1, { size: 'large' }),
      (res: any) => this.everyStation(res,
        (s: any) => (s.lockers || []).some((l: any) => l.size == 'large')));
  }

  /** Test 09: the facility filter works. */
  private testFacilityFilter() {
    this.check('09', 'Facility filter returns only stations with CCTV',
      this.stationData.getStations(1, { facility: 'CCTV' }),
      (res: any) => this.everyStation(res, (s: any) => (s.facilities || []).includes('CCTV')));
  }

  // =====================================================================
  // PRICING AND RECOMMENDATIONS
  // =====================================================================

  /** Test 10: a price estimate is returned. */
  private testPriceEstimate() {
    const slot = this.futureSlot(2);
    const lockerId = this.knownLockerIds[0];
    this.reservationData.getPriceEstimate(lockerId, slot.start, slot.end)
      .subscribe({
        next: (response: any) => {
          const price = this.findPrice(response);
          this.report('10', 'Price estimate for ' + lockerId + ' (2 hours)',
            price !== null,
            price !== null ? price : 'reply: ' + JSON.stringify(response).slice(0, 200));
        },
        error: (err: any) => this.report('10', 'Price estimate', false, this.errorText(err))
      });
  }

  /** Test 11: an unknown locker is refused. */
  private testPriceUnknownLocker() {
    const slot = this.futureSlot(2);
    this.refused('11', 'Price for an unknown locker is refused',
      this.reservationData.getPriceEstimate('LCK999999', slot.start, slot.end));
  }

  /** Test 12: a time in the past is refused. */
  private testPriceInThePast() {
    const slot = this.pastSlot();
    this.refused('12', 'Price for a time in the past is refused',
      this.reservationData.getPriceEstimate(this.knownLockerIds[0], slot.start, slot.end));
  }

  /** Test 13: recommendations are returned. */
  private testRecommendations() {
    this.recommendationData.getRecommendations(this.searchFor(this.recommendationPriority))
      .subscribe({
        next: (response: any) => {
          const list = this.asList(response);
          this.report('13', 'Recommendations near central London', list.length > 0,
            list.length + ' returned');
        },
        error: (err: any) => this.report('13', 'Recommendations', false, this.errorText(err))
      });
  }

  /** Test 14: at most 5 recommendations. */
  private testRecommendationsLimit() {
    this.check('14', 'Recommendations return at most 5 lockers',
      this.recommendationData.getRecommendations(this.searchFor('balanced')),
      (res: any) => this.asList(res).length <= 5);
  }

  /** Test 15: the 'cheapest' priority works. */
  private testRecommendationsCheapest() {
    this.check('15', 'Recommendations work with "Cheapest" priority',
      this.recommendationData.getRecommendations(this.searchFor('cheapest')),
      (res: any) => this.asList(res).length > 0,
      (res: any) => this.asList(res).length + ' returned');
  }

  // =====================================================================
  // LOG IN AND REGISTER (no account needed)
  // =====================================================================

  /** Test 16: a wrong password gives 401. */
  private testWrongPasswordRefused() {
    // The login request carries Basic Auth, so the interceptor leaves it alone
    this.refused('16', 'Wrong password is refused',
      this.auth.login('nobody@example.com', 'wrong-password'), 401);
  }

  /** Tests 17-18: a short password and a bad email are refused. */
  private testRegisterValidation() {
    this.refused('17', 'Register with a 5-character password is refused',
      this.auth.register('Test User', 'short' + Date.now() + '@example.com', '12345'), 400);
    this.refused('18', 'Register with an invalid email is refused',
      this.auth.register('Test User', 'not-an-email', 'TestPass123'), 400);
  }

  /** Tests 19-20: a fake or missing Auth0 token is refused. */
  private testGoogleLoginChecks() {
    const fake = new FormData();
    fake.append('id_token', 'not-a-real-token');
    this.refused('19', 'Google login with a fake Auth0 token is refused',
      this.raw.post(this.API + '/login/auth0', fake), 401);

    this.refused('20', 'Google login without id_token is refused',
      this.raw.post(this.API + '/login/auth0', new FormData()), 400);
  }

  /** Test 21: My bookings without a token gives 401. */
  private testNoTokenRefused() {
    this.refused('21', 'My bookings without a token is refused',
      this.raw.get(this.API + '/reservations'), 401);
  }

  // =====================================================================
  // CUSTOMER JOURNEY: register -> log in -> book -> ... -> log out
  // (like FE19's "post review" test, this writes to the database)
  // =====================================================================

  /** Tests 22-41: a full journey with a new test user, from register to logout. */
  private async testCustomerJourney() {
    const email = 'test' + Date.now() + '@example.com';
    const password = 'TestPass123';

    // Remember who was logged in, so we can put it back at the end
    const saved = {
      token: localStorage['token'], role: localStorage['role'],
      name: localStorage['name'], provider: localStorage['provider']
    };

    try {
      // ---------- Account ----------
      const registered = await this.check('22', 'Register a new test user',
        this.auth.register('Test User', email, password));
      if (!registered) { return; }

      await this.refused('23', 'Register the same email again is refused',
        this.auth.register('Test User', email, password), 409);

      const login = await this.check('24', 'Log in with the new user returns a token',
        this.auth.login(email, password), (res: any) => !!res.token);
      if (!login) { return; }
      this.auth.saveLogin(login.token, login.role);      // the interceptor needs it

      await this.check('25', 'Profile shows the new user',
        this.auth.getProfile(),
        (res: any) => res.name == 'Test User' && res.email == email);

      // ---------- Booking rules ----------
      const locker = this.knownLockerIds[0];
      const past = this.pastSlot();
      await this.refused('26', 'Booking in the past is refused',
        this.reservationData.createReservation(locker, past.start, past.end));

      const far = this.slotInDays(120, 10, 2);
      await this.refused('27', 'Booking more than 90 days ahead is refused',
        this.reservationData.createReservation(locker, far.start, far.end));

      const halfHour = this.slotInDays(5, 10, 2, 30);
      await this.refused('28', 'Booking that does not start on the hour is refused',
        this.reservationData.createReservation(locker, halfHour.start, halfHour.end));

      const backwards = this.slotInDays(5, 10, 2);
      await this.refused('29', 'Booking that ends before it starts is refused',
        this.reservationData.createReservation(locker, backwards.end, backwards.start));

      // ---------- A real booking ----------
      const booking = await this.bookAnyLocker();
      if (!booking) { return; }
      const id = booking.id;

      await this.check('31', 'New booking appears in My bookings',
        this.reservationData.getMyReservations(1, ''),
        (res: any) => this.asList(res).some((r: any) => r.reservation_id == id));

      const newSlot = this.futureSlot(3);
      await this.check('32', 'Reschedule the booking to a new time (PUT)',
        this.reservationData.rescheduleReservation(id, newSlot.start, newSlot.end));

      await this.refused('33', 'Deposit days before the start is refused (60-minute rule)',
        this.sessionData.deposit(id));

      await this.refused('34', 'Collect before any deposit is refused',
        this.sessionData.collect(id, '123456'));

      await this.refused('35', 'A customer cannot open the admin reports',
        this.adminData.getOccupancy(), 403);

      // ---------- Cancel ----------
      await this.check('36', 'Cancel the booking (PATCH)',
        this.reservationData.cancelReservation(id));

      await this.check('37', 'Cancelled booking is listed under "cancelled"',
        this.reservationData.getMyReservations(1, 'cancelled'),
        (res: any) => this.asList(res).some((r: any) => r.reservation_id == id));

      await this.refused('38', 'Cancelling the same booking again is refused',
        this.reservationData.cancelReservation(id));

      await this.check('39', 'Parcel history loads',
        this.sessionData.getMySessions(1),
        (res: any) => Array.isArray(this.asList(res)));

      // ---------- Log out ----------
      const oldToken = login.token;
      await this.check('40', 'Log out', this.auth.logout());

      // Send the old token by hand (skipping the interceptor)
      await this.refused('41', 'The old token is refused after logout',
        this.raw.get(this.API + '/profile', { headers: { 'x-access-token': oldToken } }), 401);

    } finally {
      this.restoreLogin(saved);
    }
  }

  /** Books a locker; if it is already taken (409), tries another locker and time */
  private async bookAnyLocker(): Promise<{ id: string } | null> {
    for (let attempt = 1; attempt <= 5; attempt++) {
      const lockerId = this.knownLockerIds[(attempt - 1) % this.knownLockerIds.length];
      const slot = this.futureSlot(2);
      try {
        const res = await firstValueFrom(
          this.reservationData.createReservation(lockerId, slot.start, slot.end));
        const id = this.findId(res);
        this.report('30', 'Create a booking for ' + lockerId, !!id,
          id ? id + ', attempt ' + attempt : 'reply: ' + JSON.stringify(res).slice(0, 200));
        return id ? { id } : null;
      } catch (err: any) {
        if (err.status != 409 || attempt == 5) {
          this.report('30', 'Create a booking', false, this.errorText(err));
          return null;
        }
      }
    }
    return null;
  }

  // =====================================================================
  // HELPERS
  // =====================================================================

  /**
   * Sends a request that SHOULD work.
   * PASS if it succeeds (and "test" is true); returns the reply, or null.
   * @param no Test number, e.g. 05
   * @param name Name
   * @param request The request to send
   * @param test Check on the reply
   * @param detail Extra text to show
   */
  private async check(no: string, name: string, request: Observable<any>,
                      test: (res: any) => boolean = () => true,
                      detail: (res: any) => string = () => ''): Promise<any> {
    try {
      const res = await firstValueFrom(request);
      this.report(no, name, test(res), detail(res));
      return res;
    } catch (err: any) {
      this.report(no, name, false, this.errorText(err));
      return null;
    }
  }

  /**
   * Sends a request that SHOULD be refused.
   * PASS if the API answers with the expected error code
   * (or any 4xx code when none is given).
   * @param no Test number, e.g. 05
   * @param name Name
   * @param request The request to send
   * @param expectedStatus Error code expected, e.g. 401
   */
  private async refused(no: string, name: string, request: Observable<any>,
                        expectedStatus?: number): Promise<void> {
    try {
      await firstValueFrom(request);
      this.report(no, name, false, 'it was accepted');
    } catch (err: any) {
      const ok = expectedStatus
        ? err.status == expectedStatus
        : err.status >= 400 && err.status < 500;
      this.report(no, name, ok, this.errorText(err));
    }
  }

  /**
   * Adds one line, e.g. "04. Fetch STN001 by ID (Camden...)... PASS", kept in number order
   * @param no Test number, e.g. 05
   * @param name Name
   * @param pass True when the test passed
   * @param detail Extra text to show
   */
  private report(no: string, name: string, pass: boolean, detail: any = '') {
    const extra = detail !== '' && detail !== undefined && detail !== null ? ' (' + detail + ')' : '';
    this.test_output.push(no + '. ' + name + extra + '... ' + (pass ? 'PASS' : 'FAIL'));
    this.test_output.sort();
  }

  /**
   * The API may send a list directly or inside an object - find the list
   * @param response Reply from the API
   */
  private asList(response: any): any[] {
    if (Array.isArray(response)) { return response; }
    const firstList = Object.values(response || {}).find(v => Array.isArray(v));
    return (firstList as any[]) || [];
  }

  /**
   * True when the page has stations and every one passes the test
   * @param response Reply from the API
   * @param test Check on the reply
   */
  private everyStation(response: any, test: (s: any) => boolean): boolean {
    const list = this.asList(response);
    return list.length > 0 && list.every(test);
  }

  /**
   * Searches the whole reply (also inside objects) for a price-like number
   * @param value Value to search
   */
  private findPrice(value: any): string | null {
    if (!value || typeof value !== 'object') { return null; }
    for (const [key, v] of Object.entries(value)) {
      if (typeof v === 'number' && /price|pence|total|cost|amount|estimate/i.test(key)) {
        return key + ' = ' + v;
      }
      const inner = this.findPrice(v);
      if (inner) { return inner; }
    }
    return null;
  }

  /**
   * Finds the booking ID in the reply (also inside objects)
   * @param value Value to search
   */
  private findId(value: any): string | null {
    if (!value || typeof value !== 'object') { return null; }
    for (const key of ['reservation_id', '_id', 'id']) {
      if (typeof value[key] === 'string') { return value[key]; }
    }
    for (const v of Object.values(value)) {
      const inner = this.findId(v);
      if (inner) { return inner; }
    }
    return null;
  }

  /**
   * Search settings for the Recommendations tests
   * @param priority 'balanced', 'cheapest' or 'closest'
   */
  private searchFor(priority: string) {
    const slot = this.futureSlot(2);
    return {
      lat: 51.5074, lng: -0.1278,          // central London
      start: slot.start, end: slot.end,
      priority: priority, radius: 10
    };
  }

  /**
   * A whole-hour slot a few days to a few weeks ahead (random, to avoid clashes)
   * @param hours Length in hours
   */
  private futureSlot(hours: number) {
    const days = 3 + Math.floor(Math.random() * 50);
    const hour = 9 + Math.floor(Math.random() * 8);
    return this.slotInDays(days, hour, hours);
  }

  /**
   * A slot "days" from today at hour:minute (UTC), lasting "hours"
   * @param days Days from today
   * @param hour Hour (UTC)
   * @param hours Length in hours
   * @param minute Minute (0 by default)
   */
  private slotInDays(days: number, hour: number, hours: number, minute: number = 0) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() + days);
    start.setUTCHours(hour, minute, 0, 0);
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
    return { start: this.toApiTime(start), end: this.toApiTime(end) };
  }

  /** Yesterday at 10:00 - 12:00 */
  private pastSlot() {
    return this.slotInDays(-1, 10, 2);
  }

  /**
   * Time format the API expects: UTC with a "Z", e.g. 2026-12-20T10:00:00Z
   * @param date The date
   */
  private toApiTime(date: Date): string {
    return date.toISOString().slice(0, 19) + 'Z';
  }

  /**
   * Returns the error code and the API's message, e.g. '409 Locker is already booked'.
   * @param err Error from the API
   * @returns The error code and the API's message, e.g. '409 Locker is already booked'.
   */
  private errorText(err: any): string {
    return err.status + ' ' + (err.error?.error || err.message || 'error');
  }

  /**
   * Puts back the user who was logged in before the tests ran.
   * @param saved The login saved before the tests
   */
  private restoreLogin(saved: any) {
    this.auth.clearLogin();
    if (saved.token) {
      this.auth.saveLogin(saved.token, saved.role);
      if (saved.name) { this.auth.saveName(saved.name); }
      if (saved.provider) { localStorage['provider'] = saved.provider; }
    }
  }
}
