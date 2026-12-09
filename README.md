# Smart Parcel Locker - Front End (parcelFE)

COM661 Full Stack Strategies and Development - Coursework 2
Sadman Ahmed Sunny (B00999197), Ulster University London

An Angular 20 front end for my CW1 Flask + MongoDB API. Customers find a parcel
locker in London, book it by the hour, deposit a parcel and collect it with a
one-time pickup code. Admins manage stations and lockers and see reports.

## Features

- **Stations** - list with filters (area, size, facility, open 24 hours), pages and a Google map
- **Station page** - details, map, route and step-by-step directions (Google Routes API), price estimate and booking
- **Near me** - recommendations ranked by distance, price and free lockers
- **My bookings** - filter, reschedule (PUT), cancel (PATCH), deposit and collect with the pickup code
- **Parcel history**
- **Login / Register** - email and password (Basic Auth -> JWT), or **Continue with Google** (Auth0)
- **Admin** - add / edit / delete stations, manage lockers, four reports (occupancy, overdue, revenue, usage)

## Requirements

- Node.js 22 and Angular CLI 20 (`npm install -g @angular/cli@20`)
- The CW1 API (`SmartParcelLocker`) running on `http://127.0.0.1:5001` with MongoDB

## Running

1. Start the API (in the `SmartParcelLocker` folder):
   ```bash
   python3 app.py
   ```
2. Install and start the front end (in this folder):
   ```bash
   npm install
   ng serve
   ```
3. Open `http://localhost:4200`

## Settings

| Setting | Where |
|---|---|
| Google Maps / Routes API key | `src/app/config.ts` (restricted to `http://localhost:4200`) |
| Auth0 domain and client ID | `src/app/app.config.ts` and the API's `auth.py` |
| API address | `apiUrl` in each service, and `API_URL` in the interceptor |

## Testing

- **Unit tests (Jasmine + Karma, FE19)** - 177 tests for services, guards, interceptor and components:
  ```bash
  ng test --watch=false
  ```
- **Live API tests (FE19 custom test page)** - with the API running, open `http://localhost:4200/test`.
  41 tests call the real API and show PASS / FAIL. Each run adds one test user and one cancelled booking.

## Documentation (Compodoc, FE20)

```bash
npm run compodoc
```

Opens the documentation at `http://localhost:8080`.

## Project structure

```
src/app/
  components/     one folder per page (stations, station, login, my-bookings, admin-...)
  services/       one service per part of the API (station-data, reservation-data, auth, ...)
  guards/         authGuard (logged in) and adminGuard (admin only)
  interceptors/   adds the token to API requests; a 401 sends the user back to login
  testing/        shared test providers (fake Auth0)
```

## API changes since CW1

- `POST /api/v1.0/login/auth0` - **added**: checks the Auth0 (Google) ID token and returns the API's own JWT
- CORS enabled for `http://localhost:4200`
- The API starts without `JWT_SECRET_KEY` set (uses a temporary random key and prints a warning)

## Acknowledgement

Parts of this project were developed with help from an AI assistant (Claude).
This is described, with the chat history, in the Design and Development document.
