import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap , map} from 'rxjs';

import { API_KEY, API_URL } from '../api.config';

import {
  ApiResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  VerifyEmailRequest
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private headers = new HttpHeaders({
    'X-STEP-KEY': API_KEY
  });

  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';

  private accessToken = signal<string | null>(
    sessionStorage.getItem(this.ACCESS_TOKEN_KEY)
  );

  isAuthenticated = computed(() => !!this.accessToken());

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${API_URL}/auth/register`,
      data,
      { headers: this.headers }
    );
  }

login(data: LoginRequest): Observable<LoginResponse> {
  const headers = this.headers.set('Accept', 'text/plain');

  return this.http.post<ApiResponse<LoginResponse>>(
    `${API_URL}/auth/login`,
    data,
    { headers }
  ).pipe(
    map(response => response.data),
    tap(response => {
      if (response.isVerified) {
        this.saveTokens(response);
      }
    })
  );
}
verifyEmail(data: VerifyEmailRequest): Observable<LoginResponse> {
  return this.http.put<ApiResponse<LoginResponse>>(
    `${API_URL}/auth/verify-email`,
    data,
    { headers: this.headers }
  ).pipe(
    map(response => response.data),
    tap(response => {
      if (response.isVerified) {
        this.saveTokens(response);
      }
    })
  );
}

  private saveTokens(response: LoginResponse): void {
    sessionStorage.setItem(this.ACCESS_TOKEN_KEY, response.accessToken);
    sessionStorage.setItem(this.REFRESH_TOKEN_KEY, response.refreshToken);

    this.accessToken.set(response.accessToken);
  }

  logout(): void {
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);

    this.accessToken.set(null);
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }
}