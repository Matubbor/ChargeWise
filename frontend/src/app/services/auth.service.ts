import { HttpClient } from '@angular/common/http';
import {
  computed,
  inject,
  Injectable,
  signal,
} from '@angular/core';

import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';

import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly tokenKey = 'chargewise_token';
  private readonly userKey = 'chargewise_user';

  private readonly api = `${environment.apiUrl}/auth`;

  private readonly tokenState = signal<string | null>(
    this.readToken(),
  );

  private readonly userState = signal<User | null>(
    this.readUser(),
  );

  readonly currentUser = this.userState.asReadonly();

  readonly isAuthenticated = computed(() => {
    return Boolean(
      this.tokenState() &&
      this.userState(),
    );
  });

  readonly isAdmin = computed(() => {
    return this.userState()?.role === 'admin';
  });

  get token(): string | null {
    return this.tokenState();
  }

  login(
    payload: LoginRequest,
  ): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.api}/login`,
        payload,
      )
      .pipe(
        tap((response) => {
          this.persistSession(response);
        }),
      );
  }

  register(
    payload: RegisterRequest,
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.api}/register`,
      payload,
    );
  }

  verifyEmail(
    token: string,
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.api}/verify-email`,
      {
        token,
      },
    );
  }

  resendVerification(
    email: string,
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.api}/resend-verification`,
      {
        email,
      },
    );
  }

  refreshProfile(): Observable<{
    user: User;
  }> {
    return this.http
      .get<{
        user: User;
      }>(`${this.api}/me`)
      .pipe(
        tap(({ user }) => {
          this.setUser(user);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);

    this.tokenState.set(null);
    this.userState.set(null);
  }

  private persistSession(
    response: AuthResponse,
  ): void {
    if (!response.token || !response.user) {
      console.error(
        'AUTH: Login response did not contain a token and user.',
        response,
      );

      return;
    }

    localStorage.setItem(
      this.tokenKey,
      response.token,
    );

    localStorage.setItem(
      this.userKey,
      JSON.stringify(response.user),
    );

    this.tokenState.set(response.token);
    this.userState.set(response.user);
  }

  private setUser(
    user: User,
  ): void {
    localStorage.setItem(
      this.userKey,
      JSON.stringify(user),
    );

    this.userState.set(user);
  }

  private readToken(): string | null {
    try {
      return localStorage.getItem(
        this.tokenKey,
      );
    } catch {
      return null;
    }
  }

  private readUser(): User | null {
    try {
      const stored =
        localStorage.getItem(
          this.userKey,
        );

      if (!stored) {
        return null;
      }

      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem(
        this.userKey,
      );

      return null;
    }
  }
}