import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Admin-only endpoints: manage stations and lockers, and read the four reports. */
@Injectable({
  providedIn: 'root'
})
export class AdminData {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * Creates the AdminData and gives it the services it needs.
   * @param http Angular HttpClient (the interceptor adds the admin's token).
   */
  constructor(private http: HttpClient) { }

  /**
   * Turn a plain object into form data (the API reads request.form)
   * @param fields Form fields to send
   */
  private toFormData(fields: any): FormData {
    const formData = new FormData();
    Object.keys(fields).forEach((key) => {
      formData.append(key, String(fields[key]));
    });
    return formData;
  }

  // ---------- Stations ----------

  /**
   * POST /stations
   * @param fields Form fields to send
   */
  createStation(fields: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/stations', this.toFormData(fields));
  }

  /**
   * PUT /stations/{id}
   * @param stationId Station ID, e.g. STN001
   * @param fields Form fields to send
   */
  updateStation(stationId: string, fields: any): Observable<any> {
    return this.http.put<any>(this.apiUrl + '/stations/' + stationId, this.toFormData(fields));
  }

  /**
   * DELETE /stations/{id}
   * @param stationId Station ID, e.g. STN001
   */
  deleteStation(stationId: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + '/stations/' + stationId);
  }

  // ---------- Lockers (sub-documents of a station) ----------

  /**
   * POST /stations/{id}/lockers
   * @param stationId Station ID, e.g. STN001
   * @param fields Form fields to send
   */
  addLocker(stationId: string, fields: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/stations/' + stationId + '/lockers',
                               this.toFormData(fields));
  }

  /**
   * PATCH /stations/{id}/lockers/{lockerId}/status
   * @param stationId Station ID, e.g. STN001
   * @param lockerId Locker ID, e.g. LCK0001
   * @param status Booking status, or an empty string for all
   */
  setLockerStatus(stationId: string, lockerId: string, status: string): Observable<any> {
    return this.http.patch<any>(
      this.apiUrl + '/stations/' + stationId + '/lockers/' + lockerId + '/status',
      this.toFormData({ status: status }));
  }

  /**
   * DELETE /stations/{id}/lockers/{lockerId}
   * @param stationId Station ID, e.g. STN001
   * @param lockerId Locker ID, e.g. LCK0001
   */
  deleteLocker(stationId: string, lockerId: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + '/stations/' + stationId + '/lockers/' + lockerId);
  }

  // ---------- Reports (MongoDB aggregation pipelines) ----------

  /** GET /admin/occupancy - how full each station is. */
  getOccupancy(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/occupancy');
  }

  /** GET /admin/overdue - parcels left in a locker after the booking ended. */
  getOverdue(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/overdue');
  }

  /**
   * GET /admin/revenue?group_by=area|station
   * @param groupBy 'area' or 'station'
   */
  getRevenue(groupBy: string): Observable<any> {
    const params = new HttpParams().set('group_by', groupBy);
    return this.http.get<any>(this.apiUrl + '/admin/revenue', { params });
  }

  /** GET /admin/analytics - usage by hour, by weekday and by locker size. */
  getAnalytics(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/analytics');
  }
}