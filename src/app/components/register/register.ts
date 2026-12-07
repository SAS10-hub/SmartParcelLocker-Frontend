import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { NgClass } from '@angular/common';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterModule, NgClass],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  registerForm!: FormGroup;
  errorMessage: string = '';
  loading: boolean = false;

  constructor(private formBuilder: FormBuilder,
              private auth: Auth,
              private router: Router) { }

  ngOnInit() {
    // The form model: each field with its starting value and validation rules
    // (the same rules as the API's register_user() in auth.py)
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
  }

  // True when a field is invalid AND the user has already left it (FE15)
  isInvalid(control: string): boolean {
    return this.registerForm.controls[control].invalid &&
           this.registerForm.controls[control].touched;
  }

  // True when both passwords are filled in but different
  passwordsDiffer(): boolean {
    const form = this.registerForm.value;
    return this.registerForm.controls['confirmPassword'].touched &&
           form.password !== form.confirmPassword;
  }

  onSubmit() {
    this.errorMessage = '';
    const form = this.registerForm.value;

    if (form.password !== form.confirmPassword) {
      this.errorMessage = 'The two passwords do not match.';
      return;
    }

    this.loading = true;
    this.auth.register(form.name, form.email, form.password).subscribe({
      next: () => {
        this.registerForm.reset();
        // Send the user to the login page with a success message
        this.router.navigate(['/login'], { queryParams: { registered: true } });
      },
      error: (err: any) => {
        this.loading = false;
        // e.g. 409 "Email already registered" from the API
        this.errorMessage = err.error?.error || 'Registration failed. Please try again.';
      }
    });
  }
}