import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, firstValueFrom, tap } from 'rxjs';
import { AuthenticatedResponse } from '../interfaces/AuthenticatedResponse.model';
import { UserLoginModel } from '../interfaces/userLoginModel';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly router = inject(Router);
  private readonly loginState = new BehaviorSubject(false);
  private readonly session = signal<AuthenticatedResponse | null>(null);
  private refreshRequest?: Promise<boolean>;
  private sessionVersion = 0;
  private canRestoreSession = true;

  readonly isLoggedIn = this.loginState.asObservable();

  get accessToken(): string | undefined {
    return this.session()?.token;
  }

  get userId(): number | undefined {
    return this.session()?.id;
  }

  get role(): string {
    return this.session()?.role ?? '';
  }

  login(user: UserLoginModel): Observable<AuthenticatedResponse> {
    return this.http.post<AuthenticatedResponse>('/api/User/login', user, { timeout: 15000 }).pipe(
      tap(session => {
        this.sessionVersion++;
        this.canRestoreSession = true;
        this.updateSession(session);
      })
    );
  }

  async ensureSession(rejectedToken?: string): Promise<boolean> {
    const session = this.session();

    if (session && session.token !== rejectedToken && Date.parse(session.expiresAt) > Date.now()) {
      return true;
    }

    if (!this.canRestoreSession) {
      return false;
    }

    if (this.refreshRequest) {
      return this.refreshRequest;
    }

    const version = this.sessionVersion;
    const refresh = async () => {
      if (version !== this.sessionVersion) {
        return false;
      }

      try {
        const session = await firstValueFrom(this.http.post<AuthenticatedResponse>('/api/Token/refresh', {}, { timeout: 15000 }));

        if (version !== this.sessionVersion) {
          return false;
        }

        this.updateSession(session);

        return true;
      } catch {
        if (version === this.sessionVersion) {
          this.updateSession(null);
        }

        return false;
      }
    };

    this.refreshRequest = (typeof navigator.locks === 'undefined'
      ? refresh()
      : navigator.locks.request('fileuploader-session', refresh)).finally(() => this.refreshRequest = undefined);

    return this.refreshRequest;
  }

  async logout(): Promise<void> {
    this.sessionVersion++;
    this.canRestoreSession = false;
    this.updateSession(null);

    try {
      await this.refreshRequest;

      const revoke = () => firstValueFrom(this.http.post<void>('/api/Token/revoke', {}, { timeout: 15000 }));
      await (typeof navigator.locks === 'undefined' ? revoke() : navigator.locks.request('fileuploader-session', revoke));
    } finally {
      await this.router.navigateByUrl('/login');
    }
  }

  isUserAuthenticated(): boolean {
    return this.session() !== null;
  }

  isAdmin(): boolean {
    return this.role === 'Administrator';
  }

  isUser(): boolean {
    return this.role === 'User' || this.isAdmin();
  }

  getLoggedUserName(): string {
    return this.session()?.userName ?? '';
  }

  private updateSession(session: AuthenticatedResponse | null): void {
    this.session.set(session);
    this.loginState.next(session !== null);
  }
}
