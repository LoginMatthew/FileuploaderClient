import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../authentication.service';

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthenticationService);
  const router = inject(Router);
  return !await auth.ensureSession() || router.createUrlTree(['/home']);
};
