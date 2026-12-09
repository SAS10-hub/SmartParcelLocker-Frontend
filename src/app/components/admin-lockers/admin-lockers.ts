import { Component } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StationData } from '../../services/station-data';
import { AdminData } from '../../services/admin-data';

/** Admin: lockers of one station - add, switch in / out of service, delete. */
@Component({
  selector: 'app-admin-lockers',
  imports: [RouterModule, FormsModule],
  templateUrl: './admin-lockers.html',
  styleUrl: './admin-lockers.css'
})
export class AdminLockers {

  /** Station ID from the URL. */
  stationId: string = '';
  /** The station with its lockers. */
  station: any = null;
  /** Green message after a change. */
  message: string = '';
  /** Red message when a change fails. */
  errorMessage: string = '';

  /** Add-locker form (field names as the API's read_locker_form() expects) */
  newLocker: any = { locker_number: '', size: 'medium', price: 1.50, accessible: false };
  /** Message when adding a locker fails. */
  formError: string = '';
  /** Locker sizes for the add form. */
  sizes: string[] = ['small', 'medium', 'large'];

  /**
   * Creates the AdminLockers and gives it the services it needs.
   * @param stationData Loads the station
   * @param adminData Locker changes
   * @param route Gives the station ID from the URL
   */
  constructor(private stationData: StationData,
              private adminData: AdminData,
              private route: ActivatedRoute) { }

  /** Reads the station ID from the URL and loads the station. */
  ngOnInit() {
    this.stationId = this.route.snapshot.paramMap.get('id') || '';
    this.loadStation();
  }

  /** GET /stations/{id} - the station with its embedded lockers */
  loadStation() {
    this.stationData.getStation(this.stationId).subscribe({
      next: (response: any) => {
        this.station = response;
      },
      error: () => {
        this.errorMessage = 'Station not found.';
      }
    });
  }

  /** POST /stations/{id}/lockers */
  addLocker() {
    this.formError = '';
    this.message = '';
    const fields = {
      locker_number: this.newLocker.locker_number.toUpperCase(),
      size: this.newLocker.size,
      hourly_rate_pence: Math.round(this.newLocker.price * 100),   // £1.50 -> 150
      accessible: this.newLocker.accessible ? 'true' : 'false'
    };
    this.adminData.addLocker(this.stationId, fields).subscribe({
      next: (response: any) => {
        this.message = 'Locker ' + fields.locker_number + ' (' + response.locker_id + ') was added.';
        this.newLocker.locker_number = '';
        this.loadStation();
      },
      error: (err: any) => {
        // e.g. 409 "Locker number A01 already exists at this station"
        this.formError = err.error?.error || 'Could not add the locker.';
      }
    });
  }

  /**
   * PATCH /stations/{id}/lockers/{lockerId}/status
   * @param locker The locker from the list
   */
  toggleStatus(locker: any) {
    const newStatus = locker.status === 'available' ? 'out of service' : 'available';
    this.message = '';
    this.errorMessage = '';
    this.adminData.setLockerStatus(this.stationId, locker.locker_id, newStatus).subscribe({
      next: () => {
        this.message = 'Locker ' + locker.locker_number + ' is now ' + newStatus + '.';
        this.loadStation();
      },
      error: (err: any) => {
        // e.g. 409 when the locker has upcoming bookings
        this.errorMessage = err.error?.error || 'Could not change the status.';
      }
    });
  }

  /**
   * DELETE /stations/{id}/lockers/{lockerId}
   * @param locker The locker from the list
   */
  removeLocker(locker: any) {
    if (!confirm('Delete locker ' + locker.locker_number + '?')) {
      return;
    }
    this.message = '';
    this.errorMessage = '';
    this.adminData.deleteLocker(this.stationId, locker.locker_id).subscribe({
      next: () => {
        this.message = 'Locker ' + locker.locker_number + ' was deleted.';
        this.loadStation();
      },
      error: (err: any) => {
        // e.g. 409 when the locker has reservation history
        this.errorMessage = err.error?.error || 'Could not delete the locker.';
      }
    });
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