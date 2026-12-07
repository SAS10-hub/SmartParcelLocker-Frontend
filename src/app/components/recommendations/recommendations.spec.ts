import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Recommendations } from './recommendations';
import { testProviders } from '../../testing/test-providers';

describe('Recommendations component', () => {
  let component: Recommendations;
  let fixture: ComponentFixture<Recommendations>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recommendations],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(Recommendations);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start in central London with tomorrow as the date', () => {
    const tomorrow = component.toDateInput(new Date(Date.now() + 24 * 3600 * 1000));
    expect(component.lat).toBe(51.5074);
    expect(component.lng).toBe(-0.1278);
    expect(component.date).toBe(tomorrow);
  });

  it('should offer Best overall, Cheapest and Closest', () => {
    expect(component.priorities.map((p: any) => p.value)).toEqual(['balanced', 'cheapest', 'closest']);
    expect(component.priority).toBe('balanced');
  });

  it('search() should send the chosen priority and radius to the API', () => {
    component.priority = 'closest';
    component.radius = 10;
    component.search();

    const req = httpMock.expectOne(r => r.url === API + '/recommendations');
    expect(req.request.params.get('priority')).toBe('closest');
    expect(req.request.params.get('max_distance_km')).toBe('10');
    expect(component.loading).toBeTrue();
  });

  it('search() should show the ranked results', () => {
    component.search();

    httpMock.expectOne(r => r.url === API + '/recommendations').flush({
      recommendations: [{ station_id: 'STN001', score: 0.92 }],
      weights: { distance: 0.4, price: 0.3, availability: 0.3 },
      stations_compared: 12
    });

    expect(component.loading).toBeFalse();
    expect(component.results.length).toBe(1);
    expect(component.stationsCompared).toBe(12);
  });

  it('search() should show the API message when nothing is free nearby', () => {
    component.search();

    httpMock.expectOne(r => r.url === API + '/recommendations')
      .flush({ error: 'No free locker found nearby for this time' },
             { status: 404, statusText: 'Not Found' });

    expect(component.results).toEqual([]);
    expect(component.errorMessage).toContain('No free locker');
  });

  it('percent() should show a weight as a percentage', () => {
    expect(component.percent(0.5)).toBe('50%');
    expect(component.percent(0.333)).toBe('33%');
  });
});
