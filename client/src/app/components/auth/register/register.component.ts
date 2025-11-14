import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="flex justify-center items-center min-h-screen bg-gradient-to-br from-primary-500 to-secondary-500 p-5 font-sans">
      <div class="card max-w-md w-full p-8">
        <h2 class="text-center text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
          Register
        </h2>
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div class="form-field">
            <label for="email" class="block text-sm font-medium text-gray-600 mb-2">Email</label>
            <input 
              id="email"
              type="email" 
              formControlName="email" 
              placeholder="Enter your email"
              class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none">
            <div *ngIf="registerForm.get('email')?.hasError('required')" class="text-red-500 text-sm font-semibold mt-1">
              Email is required
            </div>
            <div *ngIf="registerForm.get('email')?.hasError('email')" class="text-red-500 text-sm font-semibold mt-1">
              Please enter a valid email
            </div>
          </div>

          <div class="form-field">
            <label for="password" class="block text-sm font-medium text-gray-600 mb-2">Password</label>
            <input 
              id="password"
              type="password" 
              formControlName="password" 
              placeholder="Enter your password"
              class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none">
            <div *ngIf="registerForm.get('password')?.hasError('required')" class="text-red-500 text-sm font-semibold mt-1">
              Password is required
            </div>
            <div *ngIf="registerForm.get('password')?.hasError('minlength')" class="text-red-500 text-sm font-semibold mt-1">
              Password must be at least 6 characters
            </div>
          </div>

          <div class="form-field">
            <label for="confirmPassword" class="block text-sm font-medium text-gray-600 mb-2">Confirm Password</label>
            <input 
              id="confirmPassword"
              type="password" 
              formControlName="confirmPassword" 
              placeholder="Confirm your password"
              class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none">
            <div *ngIf="registerForm.get('confirmPassword')?.hasError('required')" class="text-red-500 text-sm font-semibold mt-1">
              Please confirm your password
            </div>
            <div *ngIf="registerForm.errors?.['passwordMismatch']" class="text-red-500 text-sm font-semibold mt-1">
              Passwords do not match
            </div>
          </div>

          <button 
            type="submit" 
            class="btn-primary w-full"
            [disabled]="registerForm.invalid || isLoading">
            <span *ngIf="!isLoading">Register</span>
            <span *ngIf="isLoading">Registering...</span>
          </button>
        </form>
        <div class="text-center mt-6 text-gray-500 text-sm">
          Already have an account? 
          <a (click)="goToLogin()" class="text-primary-500 font-semibold cursor-pointer hover:text-secondary-500 transition-colors duration-300">
            Login here
          </a>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    
    return password && confirmPassword && password !== confirmPassword
      ? { passwordMismatch: true }
      : null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const { email, password } = this.registerForm.value;

      this.authService.register(email, password).subscribe({
        next: (response: any) => {
          console.log('Registration successful! Please login.');
          this.router.navigate(['/login']);
        },
        error: (error: any) => {
          console.error(error.error?.message || 'Registration failed');
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
