import { Component, NgZone, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GoogleMap, GoogleMapsModule } from '@angular/google-maps';
import { StationData } from '../../services/station-data';
import { ReservationData } from '../../services/reservation-data';
import { RouteData } from '../../services/route-data';
import { Auth } from '../../services/auth';

/** One station: details, map, route from the user, list of lockers and the booking form. */
@Component({
  selector: 'app-station',
  imports: [RouterModule, FormsModule, GoogleMapsModule],
  templateUrl: './station.html',
  styleUrl: './station.css'
})
export class Station {

  /** The station from the API, with its lockers. */
  station: any = null;
  /** Shown when the station is not found. */
  errorMessage: string = '';

  /** Google Map (FE14): settings and markers */
  @ViewChild(GoogleMap) map!: GoogleMap;
  /** Google Map settings (centre, zoom, map ID). */
  map_options: google.maps.MapOptions = {};
  /** Map markers: the station, and 'You are here' after a route. */
  map_locations: any[] = [];
  /** Station latitude. */
  lat: number = 0;
  /** Station longitude. */
  lng: number = 0;

  /** Route: directions shown on our own map (Google Routes API) */
  travelMode: string = 'WALK';
  /** Travel modes for the route: walking, public transport, driving. */
  travelModes: any[] = [
    { value: 'WALK', label: 'Walking' },
    { value: 'TRANSIT', label: 'Public transport' },
    { value: 'DRIVE', label: 'Driving' }
  ];
  /** Points of the route line drawn on the map. */
  route_path: google.maps.LatLng[] = [];
  /** Colour and width of the route line. */
  route_options: google.maps.PolylineOptions = { strokeColor: '#0d6efd', strokeWeight: 5 };
  /** step-by-step directions */
  route_steps: any[] = [];
  /** Route summary, e.g. '2.3 km - 28 min'. */
  routeInfo: string = '';
  /** Shown when no route can be found. */
  routeError: string = '';
  /** True while waiting for the location or the route. */
  routeLoading: boolean = false;

  /** Booking form */
  selectedLocker: any = null;
  /** Chosen booking date (YYYY-MM-DD). */
  bookingDate: string = '';
  /** Chosen start hour (0-23). */
  startHour: number = 10;
  /** Chosen length of the booking in hours. */
  hours: number = 2;
  /** Price estimate from the API. */
  estimate: any = null;
  /** Message when a price or booking fails. */
  bookingError: string = '';
  /** The new booking after it is confirmed. */
  bookingResult: any = null;
  /** True while the booking is being sent. */
  loading: boolean = false;

  /** 0 - 23 */
  hourOptions: number[] = Array.from({ length: 24 }, (_, i) => i);
  /** Booking lengths the user can choose. */
  durationOptions: number[] = [1, 2, 3, 4, 6, 8, 12, 24];
  /** Earliest booking date (today). */
  minDate: string = '';
  /** Latest booking date (90 days ahead, API rule). */
  maxDate: string = '';

  /**
   * Creates the Station and gives it the services it needs.
   * @param stationData Loads the station
   * @param reservationData Prices and bookings
   * @param routeData Google Routes API
   * @param zone Updates the page after the browser gives a location
   * @param auth Checks if the user is logged in
   * @param route Gives the station ID from the URL
   */
  constructor(private stationData: StationData,
              private reservationData: ReservationData,
              private routeData: RouteData,
              private zone: NgZone,
              public auth: Auth,
              private route: ActivatedRoute) { }

  /** Loads the station from the ID in the URL and sets up the map and date limits. */
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    this.stationData.getStation(id).subscribe({
      next: (response: any) => {
        this.station = response;

        // GeoJSON stores [longitude, latitude] - the opposite order to Google Maps
        this.lng = response.location.coordinates[0];
        this.lat = response.location.coordinates[1];

        this.map_options = {
          mapId: 'DEMO_MAP_ID',
          center: { lat: this.lat, lng: this.lng },
          zoom: 15
        };
        this.map_locations = [{ lat: this.lat, lng: this.lng, title: response.name }];
      },
      error: () => {
        this.errorMessage = 'Station not found.';
      }
    });

    // Bookings can be made from today up to 90 days ahead (API rule)
    const today = new Date();
    this.minDate = this.toDateInput(today);
    this.maxDate = this.toDateInput(new Date(today.getTime() + 89 * 24 * 3600 * 1000));
  }

  /** Route step 1: ask the browser for the user's location */
  showRoute() {
    this.routeError = '';
    this.routeInfo = '';
    this.route_steps = [];                       // clear the old steps

    if (!navigator.geolocation) {
      this.routeError = 'Your browser cannot share your location.';
      return;
    }

    this.routeLoading = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // NgZone.run makes Angular update the page after the browser answers
        this.zone.run(() => {
          const from = { lat: position.coords.latitude, lng: position.coords.longitude };
          this.loadRoute(from);
        });
      },
      () => {
        this.zone.run(() => {
          this.routeLoading = false;
          this.routeError = 'Please allow location access to see the route.';
        });
      },
      { timeout: 10000 }                         // give up after 10 seconds
    );
  }

  /**
   * Route step 2: get the route from Google and draw it on our map
   * @param from Start point { lat, lng }
   */
  loadRoute(from: any) {
    const to = { lat: this.lat, lng: this.lng };

    this.routeData.getRoute(from, to, this.travelMode).subscribe({
      next: (response: any) => {
        this.routeLoading = false;

        if (!response.routes || response.routes.length === 0) {
          this.route_path = [];
          this.routeError = 'No route found for this travel mode. Try another one.';
          return;
        }

        const route = response.routes[0];

        // Turn Google's compressed line into points on the map
        this.route_path = google.maps.geometry.encoding.decodePath(route.polyline.encodedPolyline);

        // Markers: the station and "You are here"
        this.map_locations = [
          { lat: this.lat, lng: this.lng, title: this.station.name },
          { lat: from.lat, lng: from.lng, title: 'You are here' }
        ];

        // Distance and time, e.g. "2.3 km · 28 min"
        const km = (route.distanceMeters / 1000).toFixed(1);
        const minutes = Math.round(parseInt(route.duration) / 60);
        this.routeInfo = km + ' km · ' + minutes + ' min';

        // step-by-step directions, e.g. "Turn left onto Camden Rd" - 200 m
        const steps = route.legs?.[0]?.steps || [];
        this.route_steps = steps
          .filter((step: any) => step.navigationInstruction?.instructions)
          .map((step: any) => ({
            text: step.navigationInstruction.instructions,
            distance: step.localizedValues?.distance?.text || ''
          }));

        // Zoom the map so the whole route fits
        const bounds = new google.maps.LatLngBounds();
        this.route_path.forEach((point) => bounds.extend(point));
        this.map.fitBounds(bounds);
      },
      error: () => {
        this.routeLoading = false;
        this.routeError = 'Could not get a route right now. Please try again.';
      }
    });
  }

  /**
   * "Book" button on a locker row
   * @param locker The locker from the list
   */
  chooseLocker(locker: any) {
    this.selectedLocker = locker;
    this.estimate = null;
    this.bookingError = '';
    this.bookingResult = null;
    // Default date: tomorrow
    this.bookingDate = this.toDateInput(new Date(Date.now() + 24 * 3600 * 1000));
  }

  /** Any change to the form means the old price is out of date */
  resetEstimate() {
    this.estimate = null;
    this.bookingError = '';
  }

  /** GET /pricing/estimate */
  checkPrice() {
    const times = this.buildTimes();
    this.bookingError = '';
    this.reservationData.getPriceEstimate(this.selectedLocker.locker_id, times.start, times.end)
      .subscribe({
        next: (response: any) => {
          this.estimate = response;
        },
        error: (err: any) => {
          // e.g. 400 "Start time must be in the future"
          this.bookingError = err.error?.error || 'Could not get a price.';
        }
      });
  }

  /** POST /reservations */
  confirmBooking() {
    const times = this.buildTimes();
    this.loading = true;
    this.bookingError = '';
    this.reservationData.createReservation(this.selectedLocker.locker_id, times.start, times.end)
      .subscribe({
        next: (response: any) => {
          this.loading = false;
          this.bookingResult = response;
          this.estimate = null;
        },
        error: (err: any) => {
          this.loading = false;
          // e.g. 409 "Locker is already booked for this time"
          this.bookingError = err.error?.error || 'Booking failed.';
        }
      });
  }

  /** Turn the chosen date + hour + duration into the API's time format */
  buildTimes() {
    const start = new Date(this.bookingDate + 'T00:00:00');   // local time
    start.setHours(this.startHour);
    const end = new Date(start.getTime() + this.hours * 3600 * 1000);
    return { start: this.toApiTime(start), end: this.toApiTime(end) };
  }

  /**
   * 2026-11-22T10:00:00.000Z  ->  2026-11-22T10:00:00Z
   * @param date The date
   */
  toApiTime(date: Date): string {
    return date.toISOString().replace('.000Z', 'Z');
  }

  /**
   * Date -> "YYYY-MM-DD" for <input type="date">
   * @param date The date
   */
  toDateInput(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  /**
   * 450 pence -> "£4.50"
   * @param pence Amount in pence
   */
  pounds(pence: number): string {
    return '£' + (pence / 100).toFixed(2);
  }
}