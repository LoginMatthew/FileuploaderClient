import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthenticationService } from './authentication.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/'))
    return next(request);

  const auth = inject(AuthenticationService);
  const router = inject(Router);
  const registration = request.url === '/api/User/registration';
  if (registration && !auth.isUserAuthenticated())
    return next(request);

  return from(auth.ensureSession()).pipe(switchMap(active => {
    if (!active)
      return signedOut();

    const sentToken = auth.accessToken;
    return next(withToken(sentToken)).pipe(catchError((error: HttpErrorResponse) => {
      if (error.status !== 401)
        return throwError(() => error);

      return from(auth.ensureSession(sentToken)).pipe(switchMap(refreshed =>
        refreshed ? next(withToken(auth.accessToken)) : signedOut()));
    }));
  }));

  function withToken(token: string | undefined) {
    return request.clone({ setHeaders: { Authorization: 'Bearer ' + token } });
  }

  function signedOut() {
    void router.navigateByUrl('/login');
    return throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Session expired' }));
  }
};
