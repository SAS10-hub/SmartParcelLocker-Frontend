import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Bookings: price estimates, creating, listing, rescheduling and cancelling reservations. */
@Injectable({
  providedIn: 'root'
})
export class ReservationData {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * Creates the ReservationData and gives it the services it needs.
   * @param http Angular HttpClient (the interceptor adds the token).
   */
  constructor(private http: HttpClient) { }

  /**
   * GET /pricing/estimate?locker_id=...&start=...&end=... (public)
   * @param lockerId Locker ID, e.g. LCK0001
   * @param start Start time, e.g. 2026-12-20T10:00:00Z
   * @param end End time, e.g. 2026-12-20T12:00:00Z
   */
  getPriceEstimate(lockerId: string, start: string, end: string): Observable<any> {
    const params = new HttpParams()
      .set('locker_id', lockerId)
      .set('start', start)
      .set('end', end);
    return this.http.get<any>(this.apiUrl + '/pricing/estimate', { params });
  }

  /**
   * POST /reservations - book a locker (the interceptor adds the token)
   * @param lockerId Locker ID, e.g. LCK0001
   * @param start Start time, e.g. 2026-12-20T10:00:00Z
   * @param end End time, e.g. 2026-12-20T12:00:00Z
   */
  createReservation(lockerId: string, start: string, end: string): Observable<any> {
    const formData = new FormData();
    formData.append('locker_id', lockerId);
    formData.append('start_time', start);
    formData.append('end_time', end);
    return this.http.post<any>(this.apiUrl + '/reservations', formData);
  }
    /**
     * GET /reservations?pn=1&ps=5&status=confirmed - my bookings
     * @param page Page number (1 = first page)
     * @param status Booking status, or an empty string for all
     */
  getMyReservations(page: number, status: string): Observable<any> {
    let params = new HttpParams()
      .set('pn', page)
      .set('ps', 5);
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<any>(this.apiUrl + '/reservations', { params });
  }

  /**
   * PATCH /reservations/{id}/cancel
   * @param id ID of the item
   */
  cancelReservation(id: string): Observable<any> {
    return this.http.patch<any>(this.apiUrl + '/reservations/' + id + '/cancel', null);
  }

  /**
   * PUT /reservations/{id} - move the booking to a new time
   * @param id ID of the item
   * @param start Start time, e.g. 2026-12-20T10:00:00Z
   * @param end End time, e.g. 2026-12-20T12:00:00Z
   */
  rescheduleReservation(id: string, start: string, end: string): Observable<any> {
    const formData = new FormData();
    formData.append('start_time', start);
    formData.append('end_time', end);
    return this.http.put<any>(this.apiUrl + '/reservations/' + id, formData);
  }
}