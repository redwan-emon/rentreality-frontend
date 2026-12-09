
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  user_id: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  user_id: string;
  username: string;
  email: string;
}

export interface UserProfile {
  user_id: string;
  username: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://127.0.0.1:5000/api/v1.0/auth';

  private readonly storageKey = 'rentreality_access_token';

  private readonly tokenState = signal<string | null>(
    sessionStorage.getItem(this.storageKey)
  );

  readonly isLoggedIn = computed(
    () => this.tokenState() !== null
  );

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        sessionStorage.setItem(
          this.storageKey,
          response.access_token
        );

        this.tokenState.set(response.access_token);
      })
    );
  }

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      `${this.apiUrl}/me`
    );
  }

  getToken(): string | null {
    return this.tokenState();
  }

  logout(): void {
    sessionStorage.removeItem(this.storageKey);
    this.tokenState.set(null);
  }
}
