import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { Register } from './register';
import { testProviders } from '../../testing/test-providers';

describe('Register component (Reactive Form)', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let httpMock: HttpTestingController;
  let router: Router;
  const API = 'http://127.0.0.1:5001/api/v1.0';

  // Fills the form with valid values (one field can be changed per test)
  const fillForm = (changes: any = {}) => {
    component.registerForm.setValue({
      name: 'Sam Smith',
      email: 'sam@example.com',
      password: 'secret123',
      confirmPassword: 'secret123',
      ...changes
    });
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: testProviders
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.detectChanges();          // runs ngOnInit -> builds the form
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with an invalid (empty) form', () => {
    expect(component.registerForm.invalid).toBeTrue();
  });

  it('should accept a fully valid form', () => {
    fillForm();
    expect(component.registerForm.valid).toBeTrue();
  });

  it('should reject a name longer than 100 characters', () => {
    fillForm({ name: 'a'.repeat(101) });
    expect(component.registerForm.controls['name'].invalid).toBeTrue();
  });

  it('should reject an invalid email address', () => {
    fillForm({ email: 'not-an-email' });
    expect(component.registerForm.controls['email'].invalid).toBeTrue();
  });

  it('should reject a password shorter than 8 characters', () => {
    fillForm({ password: 'short', confirmPassword: 'short' });
    expect(component.registerForm.controls['password'].invalid).toBeTrue();
  });

  it('isInvalid() should only show an error after the user leaves the field', () => {
    expect(component.isInvalid('email')).toBeFalse();       // empty but not touched yet
    component.registerForm.controls['email'].markAsTouched();
    expect(component.isInvalid('email')).toBeTrue();
  });

  it('passwordsDiffer() should be true when the two passwords are different', () => {
    fillForm({ confirmPassword: 'different1' });
    component.registerForm.controls['confirmPassword'].markAsTouched();
    expect(component.passwordsDiffer()).toBeTrue();
  });

  it('passwordsDiffer() should be false when the two passwords match', () => {
    fillForm();
    component.registerForm.controls['confirmPassword'].markAsTouched();
    expect(component.passwordsDiffer()).toBeFalse();
  });

  it('should disable the Create account button while the form is invalid', () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(button.disabled).toBeTrue();
  });

  it('should not call the API when the passwords do not match', () => {
    fillForm({ confirmPassword: 'different1' });
    component.onSubmit();

    expect(component.errorMessage).toBe('The two passwords do not match.');
    httpMock.expectNone(API + '/register');
  });

  it('should register and go to /login?registered=true', () => {
    fillForm();
    component.onSubmit();

    const req = httpMock.expectOne(API + '/register');
    expect((req.request.body as FormData).get('email')).toBe('sam@example.com');
    req.flush({ message: 'User registered successfully' });

    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { registered: true } });
  });

  it('should show the API message when the email is already registered', () => {
    fillForm();
    component.onSubmit();

    httpMock.expectOne(API + '/register')
      .flush({ error: 'Email already registered' }, { status: 409, statusText: 'Conflict' });

    expect(component.errorMessage).toBe('Email already registered');
    expect(component.loading).toBeFalse();
  });
});
