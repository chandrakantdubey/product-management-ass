import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ProfileComponent } from './profile.component';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AuthService', [
      'getProfile',
      'updateProfile',
      'changePassword'
    ]);
    const toastSpy = jasmine.createSpyObj('ToastService', [
      'success',
      'error'
    ]);

    await TestBed.configureTestingModule({
      imports: [FormsModule, ProfileComponent],
      providers: [
        { provide: AuthService, useValue: authSpy },
        { provide: ToastService, useValue: toastSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    toastServiceSpy = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load profile on init', () => {
      const mockUser = { id: 1, email: 'test@example.com' };
      authServiceSpy.getProfile.and.returnValue(of({ user: mockUser }));

      component.ngOnInit();

      expect(authServiceSpy.getProfile).toHaveBeenCalled();
      expect(component.user).toEqual(mockUser);
      expect(component.isLoading).toBeFalse();
    });

    it('should handle profile load error', () => {
      authServiceSpy.getProfile.and.returnValue(throwError(() => new Error('Load failed')));

      component.ngOnInit();

      expect(toastServiceSpy.error).toHaveBeenCalledWith('Failed to load profile information');
      expect(component.isLoading).toBeFalse();
    });
  });

  describe('updateEmail', () => {
    beforeEach(() => {
      component.newEmail = 'newemail@example.com';
    });

    it('should update email successfully', () => {
      const mockUser = { id: 1, email: 'newemail@example.com' };
      authServiceSpy.updateProfile.and.returnValue(of({ message: 'Success', user: mockUser }));

      component.updateEmail();

      expect(authServiceSpy.updateProfile).toHaveBeenCalledWith('newemail@example.com');
      expect(component.user).toEqual(mockUser);
      expect(component.newEmail).toBe('');
      expect(toastServiceSpy.success).toHaveBeenCalledWith('Email updated successfully');
      expect(component.isUpdatingEmail).toBeFalse();
    });

    it('should handle email update error', () => {
      authServiceSpy.updateProfile.and.returnValue(throwError(() => ({ error: { message: 'Update failed' } })));

      component.updateEmail();

      expect(toastServiceSpy.error).toHaveBeenCalledWith('Failed to update email');
      expect(component.emailUpdateError).toBeTrue();
      expect(component.isUpdatingEmail).toBeFalse();
    });

    it('should validate email format', () => {
      component.newEmail = 'invalid-email';

      component.updateEmail();

      expect(component.emailUpdateMessage).toBe('Please enter a valid email address');
      expect(component.emailUpdateError).toBeTrue();
      expect(authServiceSpy.updateProfile).not.toHaveBeenCalled();
    });

    it('should require email', () => {
      component.newEmail = '';

      component.updateEmail();

      expect(component.emailUpdateMessage).toBe('Please enter a valid email address');
      expect(component.emailUpdateError).toBeTrue();
    });
  });

  describe('changePassword', () => {
    beforeEach(() => {
      component.currentPassword = 'oldpass';
      component.newPassword = 'newpass123';
      component.confirmPassword = 'newpass123';
    });

    it('should change password successfully', () => {
      authServiceSpy.changePassword.and.returnValue(of({ message: 'Success' }));

      component.changePassword();

      expect(authServiceSpy.changePassword).toHaveBeenCalledWith('oldpass', 'newpass123');
      expect(component.currentPassword).toBe('');
      expect(component.newPassword).toBe('');
      expect(component.confirmPassword).toBe('');
      expect(toastServiceSpy.success).toHaveBeenCalledWith('Password changed successfully');
      expect(component.isChangingPassword).toBeFalse();
    });

    it('should handle password change error', () => {
      authServiceSpy.changePassword.and.returnValue(throwError(() => ({ error: { message: 'Change failed' } })));

      component.changePassword();

      expect(toastServiceSpy.error).toHaveBeenCalledWith('Failed to change password');
      expect(component.passwordChangeError).toBeTrue();
      expect(component.isChangingPassword).toBeFalse();
    });

    it('should validate password length', () => {
      component.newPassword = '123';

      component.changePassword();

      expect(component.passwordChangeMessage).toBe('New password must be at least 6 characters long');
      expect(component.passwordChangeError).toBeTrue();
      expect(authServiceSpy.changePassword).not.toHaveBeenCalled();
    });

    it('should validate password confirmation', () => {
      component.confirmPassword = 'differentpass';

      component.changePassword();

      expect(component.passwordChangeMessage).toBe('New passwords do not match');
      expect(component.passwordChangeError).toBeTrue();
      expect(authServiceSpy.changePassword).not.toHaveBeenCalled();
    });

    it('should require all password fields', () => {
      component.currentPassword = '';

      component.changePassword();

      expect(component.passwordChangeMessage).toBe('Please fill in all password fields');
      expect(component.passwordChangeError).toBeTrue();
    });
  });

  describe('Template Tests', () => {
    beforeEach(() => {
      component.user = { id: 1, email: 'test@example.com' };
      fixture.detectChanges();
    });

    it('should display user information', () => {
      const compiled = fixture.nativeElement;
      expect(compiled.querySelector('.font-medium.text-gray-900').textContent).toContain('test@example.com');
      expect(compiled.querySelectorAll('.font-medium.text-gray-900')[1].textContent).toContain('#1');
    });

    it('should show loading state when user is not loaded', () => {
      component.user = null;
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('Loading profile information');
    });

    it('should enable/disable update email button based on input', () => {
      const compiled = fixture.nativeElement;
      const button = compiled.querySelector('button[type="submit"]') as HTMLButtonElement;
      const input = compiled.querySelector('input[name="newEmail"]') as HTMLInputElement;

      // Initially disabled
      expect(button.disabled).toBeTruthy();

      // Enable when input has value
      input.value = 'test@example.com';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      expect(button.disabled).toBeFalsy();
    });

    it('should show error messages', () => {
      component.emailUpdateMessage = 'Test error';
      component.emailUpdateError = true;
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      expect(compiled.textContent).toContain('Test error');
    });
  });
});
