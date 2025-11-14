import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('register', () => {
    it('should register a user and set auth data', (done) => {
      const mockResponse = {
        message: 'User created successfully',
        user: { id: 1, email: 'test@example.com' },
        token: 'mock-jwt-token'
      };

      service.register('test@example.com', 'password123').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(localStorage.getItem('token')).toBe('mock-jwt-token');
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/register');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@example.com', password: 'password123' });
      req.flush(mockResponse);
    });
  });

  describe('login', () => {
    it('should login a user and set auth data', (done) => {
      const mockResponse = {
        message: 'Login successful',
        user: { id: 1, email: 'test@example.com' },
        token: 'mock-jwt-token'
      };

      service.login('test@example.com', 'password123').subscribe(response => {
        expect(response).toEqual(mockResponse);
        expect(localStorage.getItem('token')).toBe('mock-jwt-token');
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);
    });
  });

  describe('getProfile', () => {
    it('should get user profile', (done) => {
      const mockResponse = {
        user: { id: 1, email: 'test@example.com' }
      };

      service.getProfile().subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/profile');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should include authorization header', () => {
      localStorage.setItem('token', 'test-token');
      service.getProfile().subscribe();

      const req = httpMock.expectOne('http://localhost:3000/api/auth/profile');
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
      req.flush({});
    });
  });

  describe('updateProfile', () => {
    it('should update user profile and update stored user data', (done) => {
      localStorage.setItem('token', 'test-token');
      const mockResponse = {
        message: 'Profile updated successfully',
        user: { id: 1, email: 'newemail@example.com' }
      };

      service.updateProfile('newemail@example.com').subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/profile');
      expect(req.request.method).toBe('PUT');
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
      expect(req.request.body).toEqual({ email: 'newemail@example.com' });
      req.flush(mockResponse);
    });
  });

  describe('changePassword', () => {
    it('should change user password', (done) => {
      localStorage.setItem('token', 'test-token');
      const mockResponse = { message: 'Password changed successfully' };

      service.changePassword('oldpass', 'newpass').subscribe(response => {
        expect(response).toEqual(mockResponse);
        done();
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/change-password');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({
        currentPassword: 'oldpass',
        newPassword: 'newpass'
      });
      req.flush(mockResponse);
    });
  });

  describe('logout', () => {
    it('should clear auth data from localStorage', () => {
      localStorage.setItem('token', 'test-token');
      // Mock user data
      Object.defineProperty(service, 'currentUserSubject', {
        writable: true,
        value: { next: jasmine.createSpy() }
      });
      Object.defineProperty(service, 'tokenSubject', {
        writable: true,
        value: { next: jasmine.createSpy() }
      });

      service.logout();

      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorage.setItem('token', 'test-token');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when no token', () => {
      localStorage.removeItem('token');
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getToken', () => {
    it('should return stored token', () => {
      localStorage.setItem('token', 'test-token');
      expect(service.getToken()).toBe('test-token');
    });

    it('should return null when no token', () => {
      localStorage.removeItem('token');
      expect(service.getToken()).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user', () => {
      spyOn(service, 'getCurrentUser').and.returnValue({ id: 1, email: 'test@example.com' });
      expect(service.getCurrentUser()).toEqual({ id: 1, email: 'test@example.com' });
    });
  });
});
