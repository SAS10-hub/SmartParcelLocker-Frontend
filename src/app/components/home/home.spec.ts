import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Home } from './home';
import { testProviders } from '../../testing/test-providers';

describe('Home component', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the main headline', () => {
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Parcel lockers');
  });

  it('should link to the recommendations and stations pages', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('a'))
      .map((a: any) => a.getAttribute('href'));
    expect(links).toContain('/recommendations');
    expect(links).toContain('/stations');
  });
});
