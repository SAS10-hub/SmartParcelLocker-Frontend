import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Parcel sessions: deposit a parcel, collect it with the pickup code, and the parcel history. */
@Injectable({
  providedIn: 'root'
})
export class SessionData {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * Creates the SessionData and gives it the services it needs.
   * @param http Angular HttpClient (the interceptor adds the token).
   */
  constructor(private http: HttpClient) { }

  /**
   * POST /reservations/{id}/deposit - returns the one-time pickup code
   * @param reservationId Booking ID, e.g. RES0001
   */
  deposit(reservationId: string): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/reservations/' + reservationId + '/deposit', null);
  }

  /**
   * POST /reservations/{id}/collect - form field: pickup_code
   * @param reservationId Booking ID, e.g. RES0001
   * @param pickupCode The 6-digit pickup code
   */
  collect(reservationId: string, pickupCode: string): Observable<any> {
    const formData = new FormData();
    formData.append('pickup_code', pickupCode);
    return this.http.post<any>(this.apiUrl + '/reservations/' + reservationId + '/collect', formData);
  }

  /**
   * GET /sessions?pn=1&ps=5 - my parcel history
   * @param page Page number (1 = first page)
   */
  getMySessions(page: number): Observable<any> {
    const params = new HttpParams()
      .set('pn', page)
      .set('ps', 5);
    return this.http.get<any>(this.apiUrl + '/sessions', { params });
  }
}