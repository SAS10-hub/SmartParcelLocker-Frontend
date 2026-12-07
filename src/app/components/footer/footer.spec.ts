import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Footer } from './footer';
import { testProviders } from '../../testing/test-providers';

describe('Footer component', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the current year', () => {
    expect(component.year).toBe(new Date().getFullYear());
    expect(fixture.nativeElement.textContent).toContain(String(component.year));
  });

  it('should link to Find a locker and Create an account', () => {
    const links = Array.from(fixture.nativeElement.querySelectorAll('a'))
      .map((a: any) => a.getAttribute('href'));
    expect(links).toContain('/stations');
    expect(links).toContain('/register');
  });
});
