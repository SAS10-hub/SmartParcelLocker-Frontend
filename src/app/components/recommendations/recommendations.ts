import { Component, NgZone } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RecommendationData } from '../../services/recommendation-data';

/** Near me: ranks nearby lockers by distance, price and free lockers. */
@Component({
  selector: 'app-recommendations',
  imports: [RouterModule, FormsModule],
  templateUrl: './recommendations.html',
  styleUrl: './recommendations.css'
})
export class Recommendations {

  /** Where the user is (central London until we know) */
  lat: number = 51.5074;
  /** User's longitude (central London until known). */
  lng: number = -0.1278;
  /** Tells the user which location is being used. */
  locationNote: string = 'Using central London. Click "Use my location" for results near you.';

  /** Search form */
  date: string = '';
  /** Chosen start hour. */
  startHour: number = 10;
  /** Chosen length in hours. */
  hours: number = 2;
  /** Chosen locker size ('' = any). */
  size: string = '';
  /** What matters most: balanced, cheapest or closest. */
  priority: string = 'balanced';
  /** Search radius in km. */
  radius: number = 5;

  /** Hours 0-23 for the time list. */
  hourOptions: number[] = Array.from({ length: 24 }, (_, i) => i);
  /** Booking lengths the user can choose. */
  durationOptions: number[] = [1, 2, 3, 4, 6, 8, 12, 24];
  /** Choices for 'What matters most?'. */
  priorities: any[] = [
    { value: 'balanced', label: 'Best overall' },
    { value: 'cheapest', label: 'Cheapest' },
    { value: 'closest', label: 'Closest' }
  ];

  /** Results */
  results: any[] = [];
  /** How much each factor counted in the score. */
  weights: any = null;
  /** How many stations the API compared. */
  stationsCompared: number = 0;
  /** Shown when nothing is found or the request fails. */
  errorMessage: string = '';
  /** True while waiting for the API. */
  loading: boolean = false;

  /**
   * Creates the Recommendations and gives it the services it needs.
   * @param recommendationData Calls GET /recommendations
   * @param zone Updates the page after the browser gives a location
   */
  constructor(private recommendationData: RecommendationData,
              private zone: NgZone) { }

  /** Sets the default date to tomorrow. */
  ngOnInit() {
    // Default date: tomorrow
    this.date = this.toDateInput(new Date(Date.now() + 24 * 3600 * 1000));
  }

  /** Ask the browser for the user's location */
  useMyLocation() {
    if (!navigator.geolocation) {
      this.locationNote = 'Your browser cannot share your location. Using central London.';
      return;
    }
    this.locationNote = 'Finding your location...';
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.zone.run(() => {
          this.lat = position.coords.latitude;
          this.lng = position.coords.longitude;
          this.locationNote = 'Using your current location.';
        });
      },
      () => {
        this.zone.run(() => {
          this.locationNote = 'Location blocked. Using central London instead.';
        });
      },
      { timeout: 10000 }
    );
  }

  /** GET /recommendations */
  search() {
    const start = new Date(this.date + 'T00:00:00');
    start.setHours(this.startHour);
    const end = new Date(start.getTime() + this.hours * 3600 * 1000);

    this.loading = true;
    this.errorMessage = '';

    this.recommendationData.getRecommendations({
      lat: this.lat, lng: this.lng,
      start: this.toApiTime(start), end: this.toApiTime(end),
      size: this.size, priority: this.priority, radius: this.radius
    }).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.results = response.recommendations;
        this.weights = response.weights;
        this.stationsCompared = response.stations_compared;
      },
      error: (err: any) => {
        this.loading = false;
        this.results = [];
        // e.g. 404 "No free locker found nearby for this time..."
        this.errorMessage = err.error?.error || 'Could not get recommendations.';
      }
    });
  }

  /**
   * 0.5 -> "50%"
   * @param weight Weight between 0 and 1
   */
  percent(weight: number): string {
    return Math.round(weight * 100) + '%';
  }

  /**
   * Returns the time in the API's format, e.g. 2026-11-22T10:00:00Z
   * @param date The date
   * @returns The time in the API's format, e.g. 2026-11-22T10:00:00Z
   */
  toApiTime(date: Date): string {
    return date.toISOString().replace('.000Z', 'Z');
  }

  /**
   * Returns the date as YYYY-MM-DD for a date input.
   * @param date The date
   * @returns The date as YYYY-MM-DD for a date input.
   */
  toDateInput(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  /**
   * Returns pence as pounds, e.g. 450 -> '£4.50'
   * @param pence Amount in pence
   * @returns Pence as pounds, e.g. 450 -> '£4.50'
   */
  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}