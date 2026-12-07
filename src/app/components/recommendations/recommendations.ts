import { Component, NgZone } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RecommendationData } from '../../services/recommendation-data';

@Component({
  selector: 'app-recommendations',
  imports: [RouterModule, FormsModule],
  templateUrl: './recommendations.html',
  styleUrl: './recommendations.css'
})
export class Recommendations {

  // Where the user is (central London until we know)
  lat: number = 51.5074;
  lng: number = -0.1278;
  locationNote: string = 'Using central London. Click "Use my location" for results near you.';

  // Search form
  date: string = '';
  startHour: number = 10;
  hours: number = 2;
  size: string = '';
  priority: string = 'balanced';
  radius: number = 5;

  hourOptions: number[] = Array.from({ length: 24 }, (_, i) => i);
  durationOptions: number[] = [1, 2, 3, 4, 6, 8, 12, 24];
  priorities: any[] = [
    { value: 'balanced', label: 'Best overall' },
    { value: 'cheapest', label: 'Cheapest' },
    { value: 'closest', label: 'Closest' }
  ];

  // Results
  results: any[] = [];
  weights: any = null;
  stationsCompared: number = 0;
  errorMessage: string = '';
  loading: boolean = false;

  constructor(private recommendationData: RecommendationData,
              private zone: NgZone) { }

  ngOnInit() {
    // Default date: tomorrow
    this.date = this.toDateInput(new Date(Date.now() + 24 * 3600 * 1000));
  }

  // Ask the browser for the user's location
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

  // GET /recommendations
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

  // 0.5 -> "50%"
  percent(weight: number): string {
    return Math.round(weight * 100) + '%';
  }

  toApiTime(date: Date): string {
    return date.toISOString().replace('.000Z', 'Z');
  }

  toDateInput(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}