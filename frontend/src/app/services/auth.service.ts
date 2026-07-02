import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'chargewise_token';
  private readonly userKey = 'chargewise_user';
  private readonly api = `${environment.apiUrl}/auth`;
  private readonly userState = signal<User | null>(this.readUser());

  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.token && this.userState()));
  readonly isAdmin = computed(() => this.userState()?.role === 'admin');

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/login`, payload).pipe(
      tap((response) => this.persistSession(response)),
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/register`, payload);
  }

  verifyEmail(token: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/verify-email`, { token });
  }

  resendVerification(email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/resend-verification`, { email });
  }

  refreshProfile(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.api}/me`).pipe(
      tap(({ user }) => this.setUser(user)),
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userState.set(null);
  }

  private persistSession(response: AuthResponse): void {
    if (!response.token || !response.user) return;
    localStorage.setItem(this.tokenKey, response.token);
    this.setUser(response.user);
  }

  private setUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userState.set(user);
  }

  private readUser(): User | null {
    try {
      const stored = localStorage.getItem(this.userKey);
      return stored ? (JSON.parse(stored) as User) : null;
    } catch {
      localStorage.removeItem(this.userKey);
      return null;
    }
  }
}
