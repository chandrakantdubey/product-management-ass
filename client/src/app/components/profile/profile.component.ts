import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 font-sans">
      <div class="mb-6 p-4 bg-white rounded-xl shadow-soft">
        <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500 m-0">
          Profile Management
        </h2>
        <p class="text-gray-600 mt-2">Manage your account information and security settings</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <!-- Current Profile Information -->
        <div class="bg-white rounded-xl shadow-soft p-6">
          <div class="flex items-center mb-6">
            <div class="p-3 bg-blue-100 rounded-lg mr-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-900">Profile Information</h3>
              <p class="text-gray-600">Your current account details</p>
            </div>
          </div>

          <div *ngIf="user" class="space-y-4">
            <div class="flex items-center p-4 bg-gray-50 rounded-lg">
              <svg class="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
              </svg>
              <div>
                <p class="text-sm text-gray-500">Email Address</p>
                <p class="font-medium text-gray-900">{{ user.email }}</p>
              </div>
            </div>

            <div class="flex items-center p-4 bg-gray-50 rounded-lg">
              <svg class="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
              </svg>
              <div>
                <p class="text-sm text-gray-500">User ID</p>
                <p class="font-medium text-gray-900">#{{ user.id }}</p>
              </div>
            </div>
          </div>

          <div *ngIf="!user" class="text-center py-8">
            <svg class="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
            <p class="text-gray-500">Loading profile information...</p>
          </div>
        </div>

        <!-- Update Email -->
        <div class="bg-white rounded-xl shadow-soft p-6">
          <div class="flex items-center mb-6">
            <div class="p-3 bg-green-100 rounded-lg mr-4">
              <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-900">Update Email</h3>
              <p class="text-gray-600">Change your email address</p>
            </div>
          </div>

          <form (ngSubmit)="updateEmail()" #emailForm="ngForm" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">New Email Address</label>
              <input
                type="email"
                [(ngModel)]="newEmail"
                name="newEmail"
                required
                email
                class="input-field w-full"
                placeholder="Enter new email address"
                [class.border-red-500]="emailFormInvalid"
              >
              <p *ngIf="emailForm.submitted && !newEmail && newEmail !== ''" class="mt-1 text-sm text-red-600">
                Email is required
              </p>
              <p *ngIf="emailForm.submitted && newEmail && !isValidEmail(newEmail)" class="mt-1 text-sm text-red-600">
                Please enter a valid email address
              </p>
            </div>

            <button
              type="submit"
              [disabled]="isUpdatingEmail || !newEmail.trim()"
              class="btn-primary w-full flex items-center justify-center"
            >
              <svg *ngIf="isUpdatingEmail" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isUpdatingEmail ? 'Updating...' : 'Update Email' }}
            </button>
          </form>

          <div *ngIf="emailUpdateMessage" class="mt-4 p-3 rounded-lg" [class.bg-green-50]="!emailUpdateError" [class.bg-red-50]="emailUpdateError">
            <p [class.text-green-800]="!emailUpdateError" [class.text-red-800]="emailUpdateError">
              {{ emailUpdateMessage }}
            </p>
          </div>
        </div>

        <!-- Change Password -->
        <div class="bg-white rounded-xl shadow-soft p-6 lg:col-span-2">
          <div class="flex items-center mb-6">
            <div class="p-3 bg-red-100 rounded-lg mr-4">
              <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
            <div>
              <h3 class="text-xl font-semibold text-gray-900">Change Password</h3>
              <p class="text-gray-600">Update your account password for security</p>
            </div>
          </div>

          <form (ngSubmit)="changePassword()" #passwordForm="ngForm" class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <input
                type="password"
                [(ngModel)]="currentPassword"
                name="currentPassword"
                required
                class="input-field w-full"
                placeholder="Current password"
              >
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <input
                type="password"
                [(ngModel)]="newPassword"
                name="newPassword"
                required
                minlength="6"
                class="input-field w-full"
                placeholder="New password"
                [class.border-red-500]="passwordForm.submitted && newPassword && newPassword.length < 6"
              >
              <p *ngIf="passwordForm.submitted && newPassword && newPassword.length < 6" class="mt-1 text-sm text-red-600">
                Password must be at least 6 characters
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
              <input
                type="password"
                [(ngModel)]="confirmPassword"
                name="confirmPassword"
                required
                class="input-field w-full"
                placeholder="Confirm new password"
                [class.border-red-500]="passwordForm.submitted && confirmPassword && newPassword !== confirmPassword"
              >
              <p *ngIf="passwordForm.submitted && confirmPassword && newPassword !== confirmPassword" class="mt-1 text-sm text-red-600">
                Passwords do not match
              </p>
            </div>

            <div class="md:col-span-3">
              <button
                type="submit"
                [disabled]="isChangingPassword || !currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim() || newPassword !== confirmPassword"
                class="btn-primary w-full flex items-center justify-center"
              >
                <svg *ngIf="isChangingPassword" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isChangingPassword ? 'Changing Password...' : 'Change Password' }}
              </button>
            </div>
          </form>

          <div *ngIf="passwordChangeMessage" class="mt-4 p-3 rounded-lg" [class.bg-green-50]="!passwordChangeError" [class.bg-red-50]="passwordChangeError">
            <p [class.text-green-800]="!passwordChangeError" [class.text-red-800]="passwordChangeError">
              {{ passwordChangeMessage }}
            </p>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: []
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  isLoading = true;

  // Email update
  newEmail = '';
  isUpdatingEmail = false;
  emailUpdateMessage = '';
  emailUpdateError = false;

  // Password change
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  isChangingPassword = false;
  passwordChangeMessage = '';
  passwordChangeError = false;

  // Form references
  emailForm: any;
  passwordForm: any;

  constructor(
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.authService.getProfile().subscribe({
      next: (response) => {
        this.user = response.user;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load profile', error);
        this.toastService.error('Failed to load profile information');
        this.isLoading = false;
      }
    });
  }

  // Email validation helper
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Form validation getters
  get emailFormInvalid(): boolean {
    return this.emailForm?.submitted && (!this.newEmail || !this.isValidEmail(this.newEmail));
  }

  get passwordFormInvalid(): boolean {
    return this.passwordForm?.submitted && (
      !this.currentPassword ||
      !this.newPassword ||
      !this.confirmPassword ||
      this.newPassword.length < 6 ||
      this.newPassword !== this.confirmPassword
    );
  }

  updateEmail(): void {
    if (!this.newEmail.trim()) {
      this.emailUpdateMessage = 'Please enter a valid email address';
      this.emailUpdateError = true;
      return;
    }

    if (!this.newEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      this.emailUpdateMessage = 'Please enter a valid email address';
      this.emailUpdateError = true;
      return;
    }

    this.isUpdatingEmail = true;
    this.emailUpdateMessage = '';
    this.emailUpdateError = false;

    this.authService.updateProfile(this.newEmail.trim()).subscribe({
      next: (response) => {
        this.user = response.user;
        this.newEmail = '';
        this.emailUpdateMessage = 'Email updated successfully!';
        this.emailUpdateError = false;
        this.isUpdatingEmail = false;
        this.toastService.success('Email updated successfully');
      },
      error: (error) => {
        console.error('Failed to update email', error);
        this.emailUpdateMessage = error.error?.message || 'Failed to update email';
        this.emailUpdateError = true;
        this.isUpdatingEmail = false;
        this.toastService.error('Failed to update email');
      }
    });
  }

  changePassword(): void {
    if (!this.currentPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.passwordChangeMessage = 'Please fill in all password fields';
      this.passwordChangeError = true;
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordChangeMessage = 'New password must be at least 6 characters long';
      this.passwordChangeError = true;
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordChangeMessage = 'New passwords do not match';
      this.passwordChangeError = true;
      return;
    }

    this.isChangingPassword = true;
    this.passwordChangeMessage = '';
    this.passwordChangeError = false;

    this.authService.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: (response) => {
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordChangeMessage = 'Password changed successfully!';
        this.passwordChangeError = false;
        this.isChangingPassword = false;
        this.toastService.success('Password changed successfully');
      },
      error: (error) => {
        console.error('Failed to change password', error);
        this.passwordChangeMessage = error.error?.message || 'Failed to change password';
        this.passwordChangeError = true;
        this.isChangingPassword = false;
        this.toastService.error('Failed to change password');
      }
    });
  }
}
