import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AdminReports } from './admin-reports';
import { testProviders } from '../../testing/test-providers';

describe('AdminReports component', () => {
  let component: AdminReports;
  let fixture: ComponentFixture<AdminReports>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminReports],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(AdminReports);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();          // ngOnInit -> the 4 reports
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all four reports when the page opens', () => {
    httpMock.expectOne(API + '/admin/occupancy');
    httpMock.expectOne(API + '/admin/overdue');
    httpMock.expectOne(r => r.url === API + '/admin/revenue');
    httpMock.expectOne(API + '/admin/analytics');
  });

  it('should show "Admin access required" if a customer opens the reports', () => {
    httpMock.expectOne(API + '/admin/occupancy')
      .flush({ error: 'Admin access required' }, { status: 403, statusText: 'Forbidden' });
    expect(component.errorMessage).toBe('Admin access required');
  });

  it('visibleStations() should show the top 10, or all when asked', () => {
    component.occupancy = { stations: Array.from({ length: 25 }, (_, i) => ({ id: i })) };
    expect(component.visibleStations().length).toBe(10);
    component.showAllStations = true;
    expect(component.visibleStations().length).toBe(25);
  });

  it('barWidth() should size a bar against the biggest value', () => {
    const rows = [{ total: 10 }, { total: 5 }];
    expect(component.barWidth(5, rows, 'total')).toBe(50);
    expect(component.barWidth(10, rows, 'total')).toBe(100);
  });

  it('occupancyClass() should be green, yellow or red', () => {
    expect(component.occupancyClass(20)).toBe('bg-success');
    expect(component.occupancyClass(65)).toBe('bg-warning');
    expect(component.occupancyClass(90)).toBe('bg-danger');
  });

  it('hourLabel() should show hours as HH:00', () => {
    expect(component.hourLabel(9)).toBe('09:00');
    expect(component.hourLabel(14)).toBe('14:00');
  });

  it('loadRevenue() should use the chosen grouping', () => {
    component.revenueGroup = 'station';
    component.loadRevenue();
    const requests = httpMock.match(r => r.url === API + '/admin/revenue');
    expect(requests[requests.length - 1].request.params.get('group_by')).toBe('station');
  });
});
