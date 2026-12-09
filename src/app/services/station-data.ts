import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Reads locker stations from the API (public endpoints, no login needed). */
@Injectable({
  providedIn: 'root'
})
export class StationData {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';
  /** Number of stations per page (sent as ps). */
  pageSize: number = 6;

  /**
   * Creates the StationData and gives it the services it needs.
   * @param http Angular HttpClient used for all requests.
   */
  constructor(private http: HttpClient) { }

  /**
   * GET /stations?pn=1&ps=6&area=...&size=...&facility=...&open_24_hours=true
   * @param page Page number (1 = first page)
   * @param filters Chosen filters (area, size, facility, open24)
   */
  getStations(page: number, filters: any): Observable<any> {
    let params = new HttpParams()
      .set('pn', page)
      .set('ps', this.pageSize);

    // Only add a filter to the URL if the user chose one
    if (filters.area) {
      params = params.set('area', filters.area);
    }
    if (filters.size) {
      params = params.set('size', filters.size);
    }
    if (filters.facility) {
      params = params.set('facility', filters.facility);
    }
    if (filters.open24) {
      params = params.set('open_24_hours', 'true');
    }

    return this.http.get<any>(this.apiUrl + '/stations', { params });
  }

  /**
   * GET /stations/{id} - one station with its lockers
   * @param id ID of the item
   */
  getStation(id: any): Observable<any> {
    return this.http.get<any>(this.apiUrl + '/stations/' + id);
  }
}