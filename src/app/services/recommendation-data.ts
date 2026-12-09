import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Finds the best lockers near a location for a chosen time (GET /recommendations). */
@Injectable({
  providedIn: 'root'
})
export class RecommendationData {

  /** Base URL of the Flask API. */
  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  /**
   * Creates the RecommendationData and gives it the services it needs.
   * @param http Angular HttpClient used for the request.
   */
  constructor(private http: HttpClient) { }

  /**
   * GET /recommendations?lat=..&lng=..&start=..&end=..&priority=..&max_distance_km=..&limit=..&size=..
   * @param search Location, times, size, priority and radius
   */
  getRecommendations(search: any): Observable<any> {
    let params = new HttpParams()
      .set('lat', search.lat)
      .set('lng', search.lng)
      .set('start', search.start)
      .set('end', search.end)
      .set('priority', search.priority)
      .set('max_distance_km', search.radius)
      .set('limit', 5);
    if (search.size) {
      params = params.set('size', search.size);
    }
    return this.http.get<any>(this.apiUrl + '/recommendations', { params });
  }
}