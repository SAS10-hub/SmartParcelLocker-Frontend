import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminData {

  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // Turn a plain object into form data (the API reads request.form)
  private toFormData(fields: any): FormData {
    const formData = new FormData();
    Object.keys(fields).forEach((key) => {
      formData.append(key, String(fields[key]));
    });
    return formData;
  }

  // ---------- Stations ----------

  // POST /stations
  createStation(fields: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/stations', this.toFormData(fields));
  }

  // PUT /stations/{id}
  updateStation(stationId: string, fields: any): Observable<any> {
    return this.http.put<any>(this.apiUrl + '/stations/' + stationId, this.toFormData(fields));
  }

  // DELETE /stations/{id}
  deleteStation(stationId: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + '/stations/' + stationId);
  }

  // ---------- Lockers (sub-documents of a station) ----------

  // POST /stations/{id}/lockers
  addLocker(stationId: string, fields: any): Observable<any> {
    return this.http.post<any>(this.apiUrl + '/stations/' + stationId + '/lockers',
                               this.toFormData(fields));
  }

  // PATCH /stations/{id}/lockers/{lockerId}/status
  setLockerStatus(stationId: string, lockerId: string, status: string): Observable<any> {
    return this.http.patch<any>(
      this.apiUrl + '/stations/' + stationId + '/lockers/' + lockerId + '/status',
      this.toFormData({ status: status }));
  }

  // DELETE /stations/{id}/lockers/{lockerId}
  deleteLocker(stationId: string, lockerId: string): Observable<any> {
    return this.http.delete<any>(this.apiUrl + '/stations/' + stationId + '/lockers/' + lockerId);
  }

  // ---------- Reports (MongoDB aggregation pipelines) ----------

  getOccupancy(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/occupancy');
  }

  getOverdue(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/overdue');
  }

  // GET /admin/revenue?group_by=area|station
  getRevenue(groupBy: string): Observable<any> {
    const params = new HttpParams().set('group_by', groupBy);
    return this.http.get<any>(this.apiUrl + '/admin/revenue', { params });
  }

  getAnalytics(): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/admin/analytics');
  }
}