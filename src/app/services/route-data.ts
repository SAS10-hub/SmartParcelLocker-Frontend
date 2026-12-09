import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GOOGLE_MAPS_KEY } from '../config';

/** Gets directions from the Google Routes API so the route can be drawn on our own map. */
@Injectable({
  providedIn: 'root'
})
export class RouteData {

  /** Google Routes API endpoint (computeRoutes). */
  routesUrl: string = 'https://routes.googleapis.com/directions/v2:computeRoutes';

  /**
   * Creates the RouteData and gives it the services it needs.
   * @param http Angular HttpClient used for the POST to Google.
   */
  constructor(private http: HttpClient) { }

  /**
   * POST to Google Routes API: route from the user to the station
   * travelMode: 'WALK', 'DRIVE' or 'TRANSIT'
   * @param from Start point { lat, lng }
   * @param to End point { lat, lng }
   * @param travelMode 'WALK', 'DRIVE' or 'TRANSIT'
   */
  getRoute(from: any, to: any, travelMode: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_MAPS_KEY,
      // Ask only for what we show: time, distance, the route line and the steps
      'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline,' +
                          'routes.legs.steps.navigationInstruction,routes.legs.steps.localizedValues'
    });

    const body = {
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: travelMode,
      languageCode: 'en-GB',      // British English instructions
      units: 'METRIC'             // distances in km and m
    };

    return this.http.post<any>(this.routesUrl, body, { headers });
  }
}