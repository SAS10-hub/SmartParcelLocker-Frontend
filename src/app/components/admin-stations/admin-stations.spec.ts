import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AdminStations } from './admin-stations';
import { testProviders } from '../../testing/test-providers';

describe('AdminStations component', () => {
  let component: AdminStations;
  let fixture: ComponentFixture<AdminStations>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  const camden = {
    station_id: 'STN001', name: 'Camden Town Parcel Hub 1', area: 'Camden Town',
    address: '53 King Street, Camden Town, London',
    location: { type: 'Point', coordinates: [-0.143399, 51.544784] },
    open_24_hours: false, opening_hours: { open: '06:00', close: '23:00' },
    facilities: ['CCTV', 'Lighting']
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminStations],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(AdminStations);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();          // ngOnInit -> GET /stations
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('startCreate() should open an empty form for a new station', () => {
    component.startCreate();
    expect(component.showForm).toBeTrue();
    expect(component.editingId).toBe('');
    expect(component.form.name).toBe('');
  });

  it('startEdit() should fill the form, turning [lng, lat] into lat and lng', () => {
    spyOn(window, 'scrollTo');
    component.startEdit(camden);
    expect(component.editingId).toBe('STN001');
    expect(component.form.lat).toBe(51.544784);
    expect(component.form.lng).toBe(-0.143399);
    expect(component.form.opens).toBe('06:00');
    expect(component.form.facilities).toEqual(['CCTV', 'Lighting']);
  });

  it('toggleFacility() should add and remove a facility', () => {
    component.startCreate();
    component.toggleFacility('CCTV', true);
    expect(component.form.facilities).toContain('CCTV');
    component.toggleFacility('CCTV', false);
    expect(component.form.facilities).not.toContain('CCTV');
  });

  it('save() for a new 24-hour station should POST without opening hours', () => {
    component.startCreate();
    component.form.name = 'Test Hub';
    component.form.area = 'Soho';
    component.form.address = '1 Test Street';
    component.form.open24 = true;
    component.form.facilities = ['CCTV', 'Lighting'];
    component.save();

    const req = httpMock.expectOne(r => r.method === 'POST' && r.url === API + '/stations');
    const body = req.request.body as FormData;
    expect(body.get('open_24_hours')).toBe('true');
    expect(body.get('facilities')).toBe('CCTV, Lighting');
    expect(body.has('opens')).toBeFalse();
  });

  it('save() for a station with opening hours should send opens and closes', () => {
    component.startCreate();
    component.form.name = 'Test Hub';
    component.form.open24 = false;
    component.form.opens = '08:00';
    component.form.closes = '20:00';
    component.save();

    const req = httpMock.expectOne(r => r.method === 'POST' && r.url === API + '/stations');
    const body = req.request.body as FormData;
    expect(body.get('open_24_hours')).toBe('false');
    expect(body.get('opens')).toBe('08:00');
    expect(body.get('closes')).toBe('20:00');
  });

  it('save() when editing should send PUT /stations/{id}', () => {
    spyOn(window, 'scrollTo');
    component.startEdit(camden);
    component.save();

    const req = httpMock.expectOne(API + '/stations/STN001');
    expect(req.request.method).toBe('PUT');
  });

  it('save() should show the API message when required fields are missing', () => {
    component.startCreate();
    component.save();

    httpMock.expectOne(r => r.method === 'POST' && r.url === API + '/stations')
      .flush({ error: 'name, area and address are required' },
             { status: 400, statusText: 'Bad Request' });

    expect(component.formError).toBe('name, area and address are required');
    expect(component.saving).toBeFalse();
  });
});
