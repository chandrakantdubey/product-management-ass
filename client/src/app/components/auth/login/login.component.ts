import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="flex justify-center items-center min-h-screen bg-gradient-to-br from-primary-500 to-secondary-500 p-5 font-sans">
      <div class="card max-w-md w-full p-8">
        <h2 class="text-center text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
          Login
        </h2>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div class="form-field">
            <label for="email" class="block text-sm font-medium text-gray-600 mb-2">Email</label>
            <input 
              id="email"
              type="email" 
              formControlName="email" 
              placeholder="Enter your email"
              class="input-field w-full px-4 py-3 text-base border border-gray-200 focus:outline-none">
            <div *ngIf="loginForm.get('email')?.hasError('required')" class="text-red-500 text-sm font-semibold mt-1">
              Email is required
            </div>
            <div *ngIf="loginForm.get('email')?.hasError('email')" class="text-red-500 text-sm font-semibold mt-1">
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
            <div *ngIf="loginForm.get('password')?.hasError('required')" class="text-red-500 text-sm font-semibold mt-1">
              Password is required
            </div>
          </div>

          <button 
            type="submit" 
            class="btn-primary w-full"
            [disabled]="loginForm.invalid || isLoading">
            <span *ngIf="!isLoading">Login</span>
            <span *ngIf="isLoading">Logging in...</span>
          </button>
        </form>
        <div class="text-center mt-6 text-gray-500 text-sm">
          Don't have an account? 
          <a (click)="goToRegister()" class="text-primary-500 font-semibold cursor-pointer hover:text-secondary-500 transition-colors duration-300">
            Register here
          </a>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { email, password } = this.loginForm.value;

      this.authService.login(email, password).subscribe({
        next: (response: any) => {
          console.log('Login successful!');
          this.router.navigate(['/dashboard']);
        },
        error: (error: any) => {
          console.error(error.error?.message || 'Login failed');
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    }
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }
}
