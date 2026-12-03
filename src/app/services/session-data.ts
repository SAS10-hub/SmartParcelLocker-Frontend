import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SessionData {

  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // POST /reservations/{id}/deposit - returns the one-time pickup code
  deposit(reservationId: string): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/reservations/' + reservationId + '/deposit', null);
  }

  // POST /reservations/{id}/collect - form field: pickup_code
  collect(reservationId: string, pickupCode: string): Observable<any> {
    const formData = new FormData();
    formData.append('pickup_code', pickupCode);
    return this.http.post<any>(this.apiUrl + '/reservations/' + reservationId + '/collect', formData);
  }

  // GET /sessions?pn=1&ps=5 - my parcel history
  getMySessions(page: number): Observable<any> {
    const params = new HttpParams()
      .set('pn', page)
      .set('ps', 5);
    return this.http.get<any>(this.apiUrl + '/sessions', { params });
  }
}