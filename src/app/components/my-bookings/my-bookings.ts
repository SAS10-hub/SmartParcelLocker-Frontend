import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, NgClass } from '@angular/common';
import { ReservationData } from '../../services/reservation-data';
import { SessionData } from '../../services/session-data';

/** My bookings: filter, reschedule, cancel, deposit a parcel and collect it with the pickup code. */
@Component({
  selector: 'app-my-bookings',
  imports: [RouterModule, FormsModule, DatePipe, NgClass],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class MyBookings {

  /** Bookings on the current page. */
  reservations: any = [];
  /** Current page number. */
  page: number = 1;
  /** Number of pages from the API. */
  totalPages: number = 1;
  /** Number of bookings that match the filter. */
  totalResults: number = 0;
  /** Chosen status filter ('' = all). */
  statusFilter: string = '';
  /** Red message for API errors. */
  errorMessage: string = '';
  /** Green message after an action. */
  successMessage: string = '';

  /** Statuses for the filter list. */
  statuses: string[] = ['confirmed', 'active', 'completed', 'cancelled', 'expired'];

  /** Reschedule form (shown under one booking at a time) */
  editingId: string = '';
  /** New date in the reschedule form. */
  editDate: string = '';
  /** New start hour in the reschedule form. */
  editHour: number = 10;
  /** New length in the reschedule form. */
  editHours: number = 2;
  /** Message when rescheduling fails. */
  editError: string = '';
  /** Hours 0-23 for the time list. */
  hourOptions: number[] = Array.from({ length: 24 }, (_, i) => i);
  /** Booking lengths the user can choose. */
  durationOptions: number[] = [1, 2, 3, 4, 6, 8, 12, 24];

  /** deposit: the pickup code is shown ONCE, at the top of the page */
  pickupCode: string = '';
  /** Booking the shown pickup code belongs to. */
  pickupBookingId: string = '';
  /** When the pickup code stops working. */
  codeExpiresAt: string = '';

  /** collect form (shown under one booking at a time) */
  collectingId: string = '';
  /** Pickup code typed in the collect form. */
  codeInput: string = '';
  /** Message when collecting fails (wrong code, expired, locked). */
  collectError: string = '';

  /**
   * Creates the MyBookings and gives it the services it needs.
   * @param reservationData Bookings
   * @param sessionData Deposit and collect
   */
  constructor(private reservationData: ReservationData,
              private sessionData: SessionData) { }

  /** Loads the first page of bookings. */
  ngOnInit() {
    this.loadReservations();
  }

  /** GET /reservations for the current page and filter. */
  loadReservations() {
    this.errorMessage = '';
    this.reservationData.getMyReservations(this.page, this.statusFilter).subscribe({
      next: (response: any) => {
        this.reservations = response.reservations;
        this.totalPages = response.total_pages;
        this.totalResults = response.total_results;
      },
      error: (err: any) => {
        this.errorMessage = err.error?.error || 'Could not load your bookings.';
      }
    });
  }

  /** Goes back to page 1 with the chosen status. */
  applyFilter() {
    this.page = 1;
    this.loadReservations();
  }

  /** Goes to the next page (if there is one). */
  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      this.loadReservations();
    }
  }

  /** Goes to the previous page (if there is one). */
  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      this.loadReservations();
    }
  }

  /**
   * Same rule as the API: only confirmed bookings that have not started
   * @param reservation The booking from the list
   */
  canChange(reservation: any): boolean {
    return reservation.status === 'confirmed' && new Date(reservation.start_time) > new Date();
  }

  /**
   * same rule as the API: deposit opens 60 minutes before the start, until the end
   * @param reservation The booking from the list
   */
  canDeposit(reservation: any): boolean {
    const now = new Date().getTime();
    const opens = new Date(reservation.start_time).getTime() - 60 * 60 * 1000;
    const ends = new Date(reservation.end_time).getTime();
    return reservation.status === 'confirmed' && now >= opens && now < ends;
  }

  /**
   * PATCH /reservations/{id}/cancel
   * @param reservation The booking from the list
   */
  cancel(reservation: any) {
    if (!confirm('Cancel booking ' + reservation.reservation_id + '?')) {
      return;
    }
    this.successMessage = '';
    this.reservationData.cancelReservation(reservation.reservation_id).subscribe({
      next: () => {
        this.successMessage = 'Booking ' + reservation.reservation_id + ' was cancelled.';
        this.loadReservations();
      },
      error: (err: any) => {
        this.errorMessage = err.error?.error || 'Could not cancel the booking.';
      }
    });
  }

  /**
   * Open the reschedule form, filled with the booking's current time
   * @param reservation The booking from the list
   */
  startReschedule(reservation: any) {
    const start = new Date(reservation.start_time);
    this.editingId = reservation.reservation_id;
    this.editDate = this.toDateInput(start);
    this.editHour = start.getHours();
    this.editHours = reservation.price_breakdown.booked_hours;
    this.editError = '';
    this.successMessage = '';
  }

  /** Closes the reschedule form. */
  closeReschedule() {
    this.editingId = '';
  }

  /**
   * PUT /reservations/{id}
   * @param reservation The booking from the list
   */
  saveReschedule(reservation: any) {
    const start = new Date(this.editDate + 'T00:00:00');
    start.setHours(this.editHour);
    const end = new Date(start.getTime() + this.editHours * 3600 * 1000);

    this.reservationData.rescheduleReservation(
      reservation.reservation_id, this.toApiTime(start), this.toApiTime(end)
    ).subscribe({
      next: () => {
        this.successMessage = 'Booking ' + reservation.reservation_id + ' was rescheduled.';
        this.editingId = '';
        this.loadReservations();
      },
      error: (err: any) => {
        // e.g. 409 "Locker is already booked for this time"
        this.editError = err.error?.error || 'Could not reschedule.';
      }
    });
  }

  /**
   * POST /reservations/{id}/deposit
   * @param reservation The booking from the list
   */
  deposit(reservation: any) {
    this.successMessage = '';
    this.errorMessage = '';
    this.sessionData.deposit(reservation.reservation_id).subscribe({
      next: (response: any) => {
        // Keep the code to show it once at the top of the page
        this.pickupCode = response.pickup_code;
        this.pickupBookingId = reservation.reservation_id;
        this.codeExpiresAt = response.code_expires_at;
        this.loadReservations();          // status becomes "active"
      },
      error: (err: any) => {
        // e.g. 409 "Deposit opens 60 minutes before the booking starts"
        this.errorMessage = err.error?.error || 'Could not deposit the parcel.';
      }
    });
  }

  /** hide the code after the user has written it down */
  hideCode() {
    this.pickupCode = '';
    this.pickupBookingId = '';
  }

  /**
   * open the collect form for one booking
   * @param reservation The booking from the list
   */
  startCollect(reservation: any) {
    this.collectingId = reservation.reservation_id;
    this.codeInput = '';
    this.collectError = '';
    this.successMessage = '';
  }

  /**
   * POST /reservations/{id}/collect
   * @param reservation The booking from the list
   */
  collect(reservation: any) {
    // Check the format before calling the API: exactly 6 digits
    if (!/^\d{6}$/.test(this.codeInput)) {
      this.collectError = 'The pickup code is exactly 6 digits.';
      return;
    }
    this.sessionData.collect(reservation.reservation_id, this.codeInput).subscribe({
      next: (response: any) => {
        const price = response.price_breakdown;
        this.successMessage = 'Parcel collected. Total paid: ' + this.pounds(price.final_amount_pence);
        if (price.extra_charges_pence > 0) {
          this.successMessage += ' (including ' + this.pounds(price.extra_charges_pence) +
                                 ' for ' + response.overstay_hours + ' late hour(s))';
        }
        this.collectingId = '';
        this.hideCode();
        this.loadReservations();          // status becomes "completed"
      },
      error: (err: any) => {
        // 403 wrong code, 409 already used, 410 expired, 423 locked
        this.collectError = err.error?.error || 'Could not collect the parcel.';
      }
    });
  }

  /**
   * Bootstrap colour for each status badge
   * @param status Booking status, or an empty string for all
   */
  statusClass(status: string): string {
    switch (status) {
      case 'confirmed': return 'bg-primary';
      case 'active': return 'bg-warning text-dark';
      case 'completed': return 'bg-success';
      case 'cancelled': return 'bg-secondary';
      default: return 'bg-dark';      // expired
    }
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