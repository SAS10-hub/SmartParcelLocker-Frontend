import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ParcelHistory } from './parcel-history';
import { testProviders } from '../../testing/test-providers';

describe('ParcelHistory component', () => {
  let component: ParcelHistory;
  let fixture: ComponentFixture<ParcelHistory>;
  let httpMock: HttpTestingController;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParcelHistory],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(ParcelHistory);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();          // ngOnInit -> GET /sessions
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load page 1 of my parcel history when it opens', () => {
    const req = httpMock.expectOne(r => r.url === API + '/sessions');
    expect(req.request.params.get('pn')).toBe('1');
    req.flush({ sessions: [{ session_id: 'SES0001' }], total_pages: 3 });

    expect(component.sessions.length).toBe(1);
    expect(component.totalPages).toBe(3);
  });

  it('nextPage() should load the next page', () => {
    httpMock.expectOne(r => r.url === API + '/sessions')
      .flush({ sessions: [], total_pages: 3 });

    component.nextPage();
    const req = httpMock.expectOne(r => r.url === API + '/sessions');
    expect(req.request.params.get('pn')).toBe('2');
    expect(component.page).toBe(2);
  });

  it('previousPage() should not go below page 1', () => {
    component.previousPage();
    expect(component.page).toBe(1);
  });

  it('pounds() should turn pence into pounds', () => {
    expect(component.pounds(1250)).toBe('£12.50');
  });
});
