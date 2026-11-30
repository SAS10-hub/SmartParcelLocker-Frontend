import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GOOGLE_MAPS_KEY } from '../config';

@Injectable({
  providedIn: 'root'
})
export class RouteData {

  routesUrl: string = 'https://routes.googleapis.com/directions/v2:computeRoutes';

  constructor(private http: HttpClient) { }

  // POST to Google Routes API: route from the user to the station
  // travelMode: 'WALK', 'DRIVE' or 'TRANSIT'
  getRoute(from: any, to: any, travelMode: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_MAPS_KEY,
      // Ask only for what we show: time, distance and the route line
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline'
    });

    const body = {
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: travelMode
    };

    return this.http.post<any>(this.routesUrl, body, { headers });
  }
}