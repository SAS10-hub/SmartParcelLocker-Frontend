import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { StationData } from '../../services/station-data';
import { AdminData } from '../../services/admin-data';

/** Admin: list, add, edit and delete stations. */
@Component({
  selector: 'app-admin-stations',
  imports: [FormsModule, RouterModule],
  templateUrl: './admin-stations.html',
  styleUrl: './admin-stations.css'
})
export class AdminStations {

  /** Stations on the current page. */
  stations: any = [];
  /** Current page number. */
  page: number = 1;
  /** Number of pages from the API. */
  totalPages: number = 1;
  /** Number of stations. */
  totalResults: number = 0;
  /** Green message after saving or deleting. */
  message: string = '';
  /** Red message when loading or deleting fails. */
  errorMessage: string = '';

  /** The add / edit form (the same form is used for both) */
  showForm: boolean = false;
  /** '' = adding a new station */
  editingId: string = '';
  /** Values in the add / edit form. */
  form: any = this.emptyForm();
  /** Message when saving fails. */
  formError: string = '';
  /** True while the form is being saved. */
  saving: boolean = false;

  /** London areas for the area list. */
  areas: string[] = [
    'Battersea', 'Brixton', 'Camden Town', 'Canary Wharf', 'Clapham', 'Croydon',
    'Ealing', 'Finsbury Park', 'Fulham', 'Greenwich', 'Hackney', 'Hammersmith',
    'Holborn', 'Islington', "King's Cross", 'Lewisham', 'London Bridge',
    'Marylebone', 'Paddington', 'Peckham', "Shepherd's Bush", 'Shoreditch',
    'Soho', 'Stratford', 'Walthamstow', 'Waterloo', 'Wembley', 'Westminster',
    'Whitechapel', 'Wimbledon'
  ];
  /** Facilities the admin can tick. */
  facilityOptions: string[] = [
    'CCTV', 'Covered canopy', 'Cycle parking', 'Help point', 'Lighting', 'Step-free access'
  ];

  /**
   * Creates the AdminStations and gives it the services it needs.
   * @param stationData Loads the stations
   * @param adminData Create, update and delete
   */
  constructor(private stationData: StationData,
              private adminData: AdminData) { }

  /** Loads the first page of stations. */
  ngOnInit() {
    this.loadStations();
  }

  /** GET /stations (the same public list, no filters) */
  loadStations() {
    this.stationData.getStations(this.page, {}).subscribe({
      next: (response: any) => {
        this.stations = response.stations;
        this.totalPages = response.total_pages;
        this.totalResults = response.total_results;
      },
      error: () => {
        this.errorMessage = 'Could not load stations.';
      }
    });
  }

  /**
   * Returns a blank form for a new station (central London, open 24 hours).
   * @returns A blank form for a new station (central London, open 24 hours).
   */
  emptyForm() {
    return {
      name: '', area: '', address: '',
      lat: 51.5074, lng: -0.1278,            // central London by default
      open24: true, opens: '07:00', closes: '22:00',
      facilities: [] as string[]
    };
  }

  /** "Add station" button */
  startCreate() {
    this.editingId = '';
    this.form = this.emptyForm();
    this.formError = '';
    this.message = '';
    this.showForm = true;
  }

  /**
   * "Edit" button: fill the form with this station's details
   * @param station The station from the list
   */
  startEdit(station: any) {
    this.editingId = station.station_id;
    this.form = {
      name: station.name,
      area: station.area,
      address: station.address,
      lat: station.location.coordinates[1],   // GeoJSON = [lng, lat]
      lng: station.location.coordinates[0],
      open24: station.open_24_hours,
      opens: station.opening_hours?.open || '07:00',
      closes: station.opening_hours?.close || '22:00',
      facilities: [...station.facilities]
    };
    this.formError = '';
    this.message = '';
    this.showForm = true;
    window.scrollTo(0, 0);                      // the form is at the top
  }

  /** Hides the add / edit form. */
  closeForm() {
    this.showForm = false;
  }

  /**
   * Tick / untick a facility checkbox
   * @param facility Facility name
   * @param checked True when the box is ticked
   */
  toggleFacility(facility: string, checked: boolean) {
    if (checked) {
      this.form.facilities.push(facility);
    } else {
      this.form.facilities = this.form.facilities.filter((f: string) => f !== facility);
    }
  }

  /** POST /stations (new) or PUT /stations/{id} (edit) */
  save() {
    // Field names exactly as the API's read_station_form() expects
    const fields: any = {
      name: this.form.name,
      area: this.form.area,
      address: this.form.address,
      lat: this.form.lat,
      lng: this.form.lng,
      open_24_hours: this.form.open24 ? 'true' : 'false',
      facilities: this.form.facilities.join(', ')
    };
    if (!this.form.open24) {
      fields.opens = this.form.opens;
      fields.closes = this.form.closes;
    }

    this.saving = true;
    this.formError = '';
    const request = this.editingId
      ? this.adminData.updateStation(this.editingId, fields)
      : this.adminData.createStation(fields);

    request.subscribe({
      next: (response: any) => {
        this.saving = false;
        this.message = this.editingId
          ? 'Station ' + this.editingId + ' was updated.'
          : 'Station ' + response.station_id + ' was created.';
        this.showForm = false;
        this.loadStations();
      },
      error: (err: any) => {
        this.saving = false;
        // e.g. 400 "name, area and address are required"
        this.formError = err.error?.error || 'Could not save the station.';
      }
    });
  }

  /**
   * DELETE /stations/{id}
   * @param station The station from the list
   */
  remove(station: any) {
    if (!confirm('Delete station ' + station.station_id + ' (' + station.name + ')?')) {
      return;
    }
    this.message = '';
    this.errorMessage = '';
    this.adminData.deleteStation(station.station_id).subscribe({
      next: () => {
        this.message = 'Station ' + station.station_id + ' was deleted.';
        this.loadStations();
      },
      error: (err: any) => {
        // e.g. 409 "Station has reservation history and cannot be deleted"
        this.errorMessage = err.error?.error || 'Could not delete the station.';
      }
    });
  }

  /** Goes to the next page (if there is one). */
  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      this.loadStations();
    }
  }

  /** Goes to the previous page (if there is one). */
  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      this.loadStations();
    }
  }
}