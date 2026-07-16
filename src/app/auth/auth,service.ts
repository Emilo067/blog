import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthTokens } from './auth.interface';
import { catchError, tap, throwError } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor() {
    const tokenFromCookie = this.cookie.get('token');
    if (tokenFromCookie) {
      this.tokenSignal.set(tokenFromCookie);
    }
    const refreshFromCookie = this.cookie.get('refresh');
    if (refreshFromCookie) {
      this.refreshSignal.set(refreshFromCookie);
    }
  }


  private router = inject(Router)
  private http = inject(HttpClient);
  private baseURL = 'https://icherniakov.ru/yt-course/auth';
  private cookie = inject(CookieService);

  private tokenSignal = signal<string | null>(null);
  private refreshSignal = signal<string | null>(null);

  public readonly token = this.tokenSignal.asReadonly();
  public readonly refresh = this.refreshSignal.asReadonly();

  isAuth = computed(() => !!this.tokenSignal());

  login(payload: { username: string; password: string }) {
    const fb = new FormData();

    fb.append('username', payload.username);
    fb.append('password', payload.password);

    return this.http.post<AuthTokens>(`${this.baseURL}/token`, fb).pipe(
      tap((res) => {
        this.saveTokens(res)
      }),
    );
  }

  refreshAuthToken() {
    return this.http.post<AuthTokens>(`${this.baseURL}/refresh`, { refresh_token: this.refresh() }).pipe(
      tap(res => {
        this.saveTokens(res)
      }),
      catchError(err => {
        this.logout()
        return throwError(err);
      })
    );
  }


  logout () {
    this.cookie.deleteAll()
    this.tokenSignal.set(null)
    this.refreshSignal.set(null)
    this.router.navigate(['login'])
  }

  saveTokens(res: AuthTokens) {
    const access = res.access_token;
    const refresh = res.refresh_token;

    this.tokenSignal.set(access);
    this.refreshSignal.set(refresh);

    if (access && refresh) {
      this.cookie.set('token', access);
      this.cookie.set('refresh', refresh);
    }
  }
}
