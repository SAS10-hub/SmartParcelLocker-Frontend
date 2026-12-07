import { Component } from '@angular/core';
import { StationData } from '../../services/station-data';
import { ReservationData } from '../../services/reservation-data';
import { RecommendationData } from '../../services/recommendation-data';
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

  test_output: string[] = [];
  first_station_list: any[] = [];
  second_station_list: any[] = [];

  // A station and its available lockers (from MongoDB Compass)
  knownStationId = 'STN001';
  knownStationName = 'Camden Town Parcel Hub 1';
  knownLockerIds = ['LCK0001', 'LCK0003', 'LCK0005', 'LCK0006'];

  // Must be one of the values the Recommendations page sends as "priority"
  recommendationPriority = 'balanced';

  constructor(private stationData: StationData,
              private reservationData: ReservationData,
              private recommendationData: RecommendationData,
              private auth: Auth) { }

  ngOnInit() {
    this.testStationsFetched();
    this.testPagesOfStationsAreDifferent();
    this.testGetStation();
    this.testOpen24HoursFilter();
    this.testPriceEstimate();
    this.testRecommendations();
    this.testWrongPasswordRefused();
    this.testRegisterLoginBookAndCancel();
  }

  // ---------- 1. A page of stations ----------
  private testStationsFetched() {
    this.stationData.getStations(1, {})
      .subscribe({
        next: (response: any) => {
          const list = this.asList(response);
          this.report('Page of 6 stations fetched', list.length == 6, list.length + ' found');
        },
        error: (err: any) => this.report('Page of 6 stations fetched', false, this.errorText(err))
      });
  }

  // ---------- 2. Pages 1 and 2 are different ----------
  private testPagesOfStationsAreDifferent() {
    this.stationData.getStations(1, {})
      .subscribe((response: any) => {
        this.first_station_list = this.asList(response);
        this.stationData.getStations(2, {})
          .subscribe((response: any) => {
            this.second_station_list = this.asList(response);
            this.report('Stations pages 1 and 2 are different',
              this.first_station_list.length > 0 &&
              this.second_station_list.length > 0 &&
              this.first_station_list[0].station_id != this.second_station_list[0].station_id);
          });
      });
  }

  // ---------- 3. One station by ID ----------
  private testGetStation() {
    this.stationData.getStation(this.knownStationId)
      .subscribe({
        next: (response: any) => {
          const station = response.station || response;
          this.report('Fetch ' + this.knownStationId + ' by ID',
            station.name == this.knownStationName, station.name);
        },
        error: (err: any) => this.report('Fetch ' + this.knownStationId + ' by ID', false, this.errorText(err))
      });
  }

  // ---------- 4. Filter: open 24 hours ----------
  private testOpen24HoursFilter() {
    this.stationData.getStations(1, { open24: true })
      .subscribe({
        next: (response: any) => {
          const list = this.asList(response);
          const allOpen = list.length > 0 && list.every((s: any) => s.open_24_hours === true);
          this.report('"Open 24 hours" filter returns only 24-hour stations', allOpen);
        },
        error: (err: any) => this.report('"Open 24 hours" filter', false, this.errorText(err))
      });
  }

  // ---------- 5. Price estimate ----------
  private testPriceEstimate() {
    const slot = this.futureSlot(2);
    const lockerId = this.knownLockerIds[0];
    this.reservationData.getPriceEstimate(lockerId, slot.start, slot.end)
      .subscribe({
        next: (response: any) => {
          const price = this.findPrice(response);
          this.report('Price estimate for ' + lockerId + ' (2 hours)',
            price !== null,
            price !== null ? price : 'reply: ' + JSON.stringify(response).slice(0, 200));
        },
        error: (err: any) => this.report('Price estimate', false, this.errorText(err))
      });
  }

  // ---------- 6. Recommendations ----------
  private testRecommendations() {
    const slot = this.futureSlot(2);
    const search = {
      lat: 51.5074, lng: -0.1278,          // central London
      start: slot.start, end: slot.end,
      priority: this.recommendationPriority,
      radius: 10
    };
    this.recommendationData.getRecommendations(search)
      .subscribe({
        next: (response: any) => {
          const list = this.asList(response);
          this.report('Recommendations near central London', Array.isArray(list),
            list.length + ' returned');
        },
        error: (err: any) => this.report('Recommendations', false, this.errorText(err))
      });
  }

  // ---------- 7. Wrong password ----------
  private testWrongPasswordRefused() {
    this.auth.login('nobody@example.com', 'wrong-password')
      .subscribe({
        next: () => this.report('Wrong password is refused', false, 'login was accepted'),
        error: (err: any) => this.report('Wrong password is refused (401)', err.status == 401)
      });
  }

  // ---------- 8-10. Register -> log in -> book -> cancel ----------
  private testRegisterLoginBookAndCancel() {
    const email = 'test' + Date.now() + '@example.com';
    const password = 'TestPass123';

    // Remember who was logged in, so we can put it back at the end
    const saved = {
      token: localStorage['token'], role: localStorage['role'],
      name: localStorage['name'], provider: localStorage['provider']
    };

    this.auth.register('Test User', email, password).subscribe({
      next: () => {
        this.report('Register a new test user', true);

        this.auth.login(email, password).subscribe({
          next: (res: any) => {
            this.report('Log in with the new user returns a token', !!res.token);
            if (!res.token) { return; }

            // The interceptor needs the token to book
            this.auth.saveLogin(res.token, res.role);
            this.tryBooking(1, saved);
          },
          error: (err: any) => this.report('Log in with the new user', false, this.errorText(err))
        });
      },
      error: (err: any) => this.report('Register a new test user', false, this.errorText(err))
    });
  }

  /**
   * Books a locker, then cancels it.
   * If the API says 409 (already booked), try another locker and time - up to 5 times.
   */
  private tryBooking(attempt: number, saved: any) {
    const lockerId = this.knownLockerIds[(attempt - 1) % this.knownLockerIds.length];
    const slot = this.futureSlot(2);

    this.reservationData.createReservation(lockerId, slot.start, slot.end).subscribe({
      next: (booking: any) => {
        const id = this.findId(booking);
        this.report('Create a booking for ' + lockerId, !!id,
          id ? id + ', attempt ' + attempt : 'reply: ' + JSON.stringify(booking).slice(0, 200));
        if (!id) { this.restoreLogin(saved); return; }

        this.reservationData.cancelReservation(id).subscribe({
          next: () => {
            this.report('Cancel the booking', true);
            this.restoreLogin(saved);
          },
          error: (err: any) => {
            this.report('Cancel the booking', false, this.errorText(err));
            this.restoreLogin(saved);
          }
        });
      },
      error: (err: any) => {
        if (err.status == 409 && attempt < 5) {
          this.tryBooking(attempt + 1, saved);     // that slot was taken - try again
        } else {
          this.report('Create a booking', false, this.errorText(err));
          this.restoreLogin(saved);
        }
      }
    });
  }

  // ---------- Helpers ----------

  /** Adds one line to the report, e.g. "Fetch STN001 by ID (Camden...)... PASS" */
  private report(name: string, pass: boolean, detail: any = '') {
    const extra = detail !== '' && detail !== undefined ? ' (' + detail + ')' : '';
    this.test_output.push(name + extra + '... ' + (pass ? 'PASS' : 'FAIL'));
  }

  /** The API may send a list directly or inside an object - find the list */
  private asList(response: any): any[] {
    if (Array.isArray(response)) { return response; }
    const firstList = Object.values(response || {}).find(v => Array.isArray(v));
    return (firstList as any[]) || [];
  }

  /** Searches the whole reply (also inside objects) for a price-like number */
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

  /** Finds the booking ID in the reply (also inside objects) */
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

  /** A whole-hour slot a few days to a few weeks ahead (random, to avoid clashes) */
  private futureSlot(hours: number) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() + 3 + Math.floor(Math.random() * 50));
    start.setUTCHours(9 + Math.floor(Math.random() * 8), 0, 0, 0);
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
    return { start: this.toApiTime(start), end: this.toApiTime(end) };
  }

  /** Time format the API expects: UTC with a "Z", e.g. 2026-12-20T10:00:00Z */
  private toApiTime(date: Date): string {
    return date.toISOString().slice(0, 19) + 'Z';
  }

  private errorText(err: any): string {
    return err.status + ' ' + (err.error?.error || err.message || 'error');
  }

  private restoreLogin(saved: any) {
    this.auth.clearLogin();
    if (saved.token) {
      this.auth.saveLogin(saved.token, saved.role);
      if (saved.name) { this.auth.saveName(saved.name); }
      if (saved.provider) { localStorage['provider'] = saved.provider; }
    }
  }
}