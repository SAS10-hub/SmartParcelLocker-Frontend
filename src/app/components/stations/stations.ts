import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';                // MAP
import { StationData } from '../../services/station-data';

/** List of locker stations with filters, pages and a Google map of the current page. */
@Component({
  selector: 'app-stations',
  imports: [RouterModule, FormsModule, GoogleMapsModule],
  templateUrl: './stations.html',
  styleUrl: './stations.css'
})
export class Stations {

  /** Stations on the current page. */
  station_list: any = [];
  /** Current page number. */
  page: number = 1;
  /** Number of pages from the API. */
  totalPages: number = 1;
  /** Number of stations that match the filters. */
  totalResults: number = 0;
  /** Shown when the stations cannot be loaded. */
  errorMessage: string = '';

  /** The current filter choices (empty = no filter) */
  filters: any = { area: '', size: '', facility: '', open24: false };

  /** Options for the dropdowns (the values used in the dataset) */
  areas: string[] = [
    'Battersea', 'Brixton', 'Camden Town', 'Canary Wharf', 'Clapham', 'Croydon',
    'Ealing', 'Finsbury Park', 'Fulham', 'Greenwich', 'Hackney', 'Hammersmith',
    'Holborn', 'Islington', "King's Cross", 'Lewisham', 'London Bridge',
    'Marylebone', 'Paddington', 'Peckham', "Shepherd's Bush", 'Shoreditch',
    'Soho', 'Stratford', 'Walthamstow', 'Waterloo', 'Wembley', 'Westminster',
    'Whitechapel', 'Wimbledon'
  ];
  /** Locker sizes for the size filter. */
  sizes: string[] = ['small', 'medium', 'large'];
  /** Facilities for the facility filter. */
  facilities: string[] = [
    'CCTV', 'Covered canopy', 'Cycle parking', 'Help point', 'Lighting', 'Step-free access'
  ];

  /** MAP - centred on London until the results arrive */
  map_options: google.maps.MapOptions = {
    mapId: 'DEMO_MAP_ID',
    center: { lat: 51.5074, lng: -0.1278 },
    zoom: 11
  };
  /** One map marker per station on this page. */
  map_locations: any[] = [];

  /**
   * Creates the Stations and gives it the services it needs.
   * @param stationData Loads the stations
   * @param router Opens a station page
   */
  constructor(private stationData: StationData,
              private router: Router) { }

  /** Restores the page and filters from sessionStorage, then loads the stations. */
  ngOnInit() {
    // Restore the page and filters when the user comes back (sessionStorage)
    if (sessionStorage['page']) {
      this.page = Number(sessionStorage['page']);
    }
    if (sessionStorage['filters']) {
      this.filters = JSON.parse(sessionStorage['filters']);
    }
    this.loadStations();
  }

  /** GET /stations for the current page and filters, then updates the map. */
  loadStations() {
    this.errorMessage = '';
    this.stationData.getStations(this.page, this.filters).subscribe({
      next: (response: any) => {
        this.station_list = response.stations;
        this.totalPages = response.total_pages;
        this.totalResults = response.total_results;
        this.updateMap();                                               // MAP
      },
      error: (err: any) => {
        // Show the API's own error message if there is one
        this.errorMessage = err.error?.error || 'Could not load stations. Is the API running?';
      }
    });
  }

  /** MAP - one marker per station on this page (GeoJSON = [lng, lat]) */
  updateMap() {
    this.map_locations = this.station_list.map((station: any) => ({
      id: station.station_id,
      name: station.name,
      lat: station.location.coordinates[1],
      lng: station.location.coordinates[0]
    }));
    if (this.map_locations.length > 0) {
      this.map_options = {
        ...this.map_options,
        center: { lat: this.map_locations[0].lat, lng: this.map_locations[0].lng },
        zoom: 12
      };
    }
  }

  /**
   * MAP - clicking a marker opens that station
   * @param id ID of the item
   */
  openStation(id: string) {
    this.router.navigate(['/stations', id]);
  }

  /** "Search" button: start again from page 1 with the new filters */
  applyFilters() {
    this.page = 1;
    sessionStorage['page'] = this.page;
    sessionStorage['filters'] = JSON.stringify(this.filters);
    this.loadStations();
  }

  /** "Clear" button: remove all filters */
  clearFilters() {
    this.filters = { area: '', size: '', facility: '', open24: false };
    this.applyFilters();
  }

  /** Goes to the next page (if there is one). */
  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      sessionStorage['page'] = this.page;
      this.loadStations();
    }
  }

  /** Goes to the previous page (if there is one). */
  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      sessionStorage['page'] = this.page;
      this.loadStations();
    }
  }
}