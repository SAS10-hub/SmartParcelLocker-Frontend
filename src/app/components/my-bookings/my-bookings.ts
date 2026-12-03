import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, NgClass } from '@angular/common';
import { ReservationData } from '../../services/reservation-data';
import { SessionData } from '../../services/session-data';            // NEW

@Component({
  selector: 'app-my-bookings',
  imports: [RouterModule, FormsModule, DatePipe, NgClass],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class MyBookings {

  reservations: any = [];
  page: number = 1;
  totalPages: number = 1;
  totalResults: number = 0;
  statusFilter: string = '';
  errorMessage: string = '';
  successMessage: string = '';

  statuses: string[] = ['confirmed', 'active', 'completed', 'cancelled', 'expired'];

  // Reschedule form (shown under one booking at a time)
  editingId: string = '';
  editDate: string = '';
  editHour: number = 10;
  editHours: number = 2;
  editError: string = '';
  hourOptions: number[] = Array.from({ length: 24 }, (_, i) => i);
  durationOptions: number[] = [1, 2, 3, 4, 6, 8, 12, 24];

  // NEW - deposit: the pickup code is shown ONCE, at the top of the page
  pickupCode: string = '';
  pickupBookingId: string = '';
  codeExpiresAt: string = '';

  // NEW - collect form (shown under one booking at a time)
  collectingId: string = '';
  codeInput: string = '';
  collectError: string = '';

  constructor(private reservationData: ReservationData,
              private sessionData: SessionData) { }                   // NEW

  ngOnInit() {
    this.loadReservations();
  }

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

  applyFilter() {
    this.page = 1;
    this.loadReservations();
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page = this.page + 1;
      this.loadReservations();
    }
  }

  previousPage() {
    if (this.page > 1) {
      this.page = this.page - 1;
      this.loadReservations();
    }
  }

  // Same rule as the API: only confirmed bookings that have not started
  canChange(reservation: any): boolean {
    return reservation.status === 'confirmed' && new Date(reservation.start_time) > new Date();
  }

  // NEW - same rule as the API: deposit opens 60 minutes before the start, until the end
  canDeposit(reservation: any): boolean {
    const now = new Date().getTime();
    const opens = new Date(reservation.start_time).getTime() - 60 * 60 * 1000;
    const ends = new Date(reservation.end_time).getTime();
    return reservation.status === 'confirmed' && now >= opens && now < ends;
  }

  // PATCH /reservations/{id}/cancel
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

  // Open the reschedule form, filled with the booking's current time
  startReschedule(reservation: any) {
    const start = new Date(reservation.start_time);
    this.editingId = reservation.reservation_id;
    this.editDate = this.toDateInput(start);
    this.editHour = start.getHours();
    this.editHours = reservation.price_breakdown.booked_hours;
    this.editError = '';
    this.successMessage = '';
  }

  closeReschedule() {
    this.editingId = '';
  }

  // PUT /reservations/{id}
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

  // NEW - POST /reservations/{id}/deposit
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

  // NEW - hide the code after the user has written it down
  hideCode() {
    this.pickupCode = '';
    this.pickupBookingId = '';
  }

  // NEW - open the collect form for one booking
  startCollect(reservation: any) {
    this.collectingId = reservation.reservation_id;
    this.codeInput = '';
    this.collectError = '';
    this.successMessage = '';
  }

  // NEW - POST /reservations/{id}/collect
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

  // Bootstrap colour for each status badge
  statusClass(status: string): string {
    switch (status) {
      case 'confirmed': return 'bg-primary';
      case 'active': return 'bg-warning text-dark';
      case 'completed': return 'bg-success';
      case 'cancelled': return 'bg-secondary';
      default: return 'bg-dark';      // expired
    }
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