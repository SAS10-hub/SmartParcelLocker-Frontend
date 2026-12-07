import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecommendationData {

  apiUrl: string = 'http://127.0.0.1:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // GET /recommendations?lat=..&lng=..&start=..&end=..&priority=..&max_distance_km=..&limit=..&size=..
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