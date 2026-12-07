import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { GoogleMapsModule } from '@angular/google-maps';
import { Stations } from './stations';
import { testProviders } from '../../testing/test-providers';

describe('Stations component', () => {
  let component: Stations;
  let fixture: ComponentFixture<Stations>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  const camden = {
    station_id: 'STN001', name: 'Camden Town Parcel Hub 1', area: 'Camden Town',
    address: '53 King Street', open_24_hours: false, lockers: [],
    opening_hours: { open: '06:00', close: '23:00' }, facilities: [],
    location: { type: 'Point', coordinates: [-0.143399, 51.544784] }     // [lng, lat]
  };

  // Creates the page AFTER a test has set up sessionStorage
  const create = () => {
    fixture = TestBed.createComponent(Stations);
    component = fixture.componentInstance;
    fixture.detectChanges();          // ngOnInit -> GET /stations
  };

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Stations],
      providers: testProviders
    })
    // No Google Maps script in tests: remove the map module
    .overrideComponent(Stations, {
      remove: { imports: [GoogleMapsModule] },
      add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] }
    })
    .compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => sessionStorage.clear());

  it('should create', () => {
    create();
    expect(component).toBeTruthy();
  });

  it('should load page 1 of the stations when it opens', () => {
    create();
    const req = httpMock.expectOne(r => r.url === API + '/stations');
    expect(req.request.params.get('pn')).toBe('1');
    req.flush({ stations: [camden], total_pages: 26, total_results: 152 });

    expect(component.station_list.length).toBe(1);
    expect(component.totalPages).toBe(26);
    expect(component.totalResults).toBe(152);
  });

  it('should put a map marker at the right place (GeoJSON is [lng, lat])', () => {
    create();
    httpMock.expectOne(r => r.url === API + '/stations')
      .flush({ stations: [camden], total_pages: 1, total_results: 1 });

    expect(component.map_locations[0].lat).toBe(51.544784);
    expect(component.map_locations[0].lng).toBe(-0.143399);
    expect(component.map_locations[0].id).toBe('STN001');
  });

  it('should restore the page and filters saved in sessionStorage', () => {
    sessionStorage['page'] = '3';
    sessionStorage['filters'] = JSON.stringify({ area: 'Soho', size: '', facility: '', open24: true });
    create();

    const req = httpMock.expectOne(r => r.url === API + '/stations');
    expect(component.page).toBe(3);
    expect(req.request.params.get('pn')).toBe('3');
    expect(req.request.params.get('area')).toBe('Soho');
    expect(req.request.params.get('open_24_hours')).toBe('true');
  });

  it('applyFilters() should go back to page 1 and save the filters', () => {
    create();
    component.page = 5;
    component.filters = { area: 'Brixton', size: 'large', facility: '', open24: false };
    component.applyFilters();

    expect(component.page).toBe(1);
    expect(sessionStorage['page']).toBe('1');
    expect(JSON.parse(sessionStorage['filters']).area).toBe('Brixton');
  });

  it('clearFilters() should remove every filter', () => {
    create();
    component.filters = { area: 'Brixton', size: 'large', facility: 'CCTV', open24: true };
    component.clearFilters();
    expect(component.filters).toEqual({ area: '', size: '', facility: '', open24: false });
  });

  it('nextPage() should not go past the last page', () => {
    create();
    component.page = 26;
    component.totalPages = 26;
    component.nextPage();
    expect(component.page).toBe(26);
  });

  it('previousPage() should not go below page 1', () => {
    create();
    component.page = 1;
    component.previousPage();
    expect(component.page).toBe(1);
  });

  it('openStation() should open that station page', () => {
    create();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    component.openStation('STN001');
    expect(router.navigate).toHaveBeenCalledWith(['/stations', 'STN001']);
  });

  it('should offer all 30 London areas in the filter', () => {
    create();
    expect(component.areas.length).toBe(30);
  });
});
