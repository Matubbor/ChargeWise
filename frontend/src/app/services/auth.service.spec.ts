import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [AuthService, provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('logs in and persists the real backend session', () => {
    service.login({ email: 'driver@example.com', password: 'Driver123!' }).subscribe();
    const request = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(request.request.method).toBe('POST');
    request.flush({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Demo Driver', email: 'driver@example.com', role: 'user', isEmailVerified: true },
    });
    expect(service.token).toBe('jwt-token');
    expect(service.currentUser()?.email).toBe('driver@example.com');
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('does not treat an email fallback registration as an authenticated session', () => {
    let code = '';
    service.register({ name: 'New Driver', email: 'new@example.com', password: 'secure1' }).subscribe((response) => code = response.code || '');
    const request = http.expectOne(`${environment.apiUrl}/auth/register`);
    request.flush({ success: false, emailSent: false, code: 'EMAIL_NOT_CONFIGURED', message: 'Check terminal.' }, { status: 202, statusText: 'Accepted' });
    expect(code).toBe('EMAIL_NOT_CONFIGURED');
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('clears stored authentication on logout', () => {
    localStorage.setItem('chargewise_token', 'old-token');
    service.logout();
    expect(service.token).toBeNull();
    expect(service.currentUser()).toBeNull();
  });
});
