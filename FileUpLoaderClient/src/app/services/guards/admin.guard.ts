import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../authentication.service';

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthenticationService);
  const router = inject(Router);
  if (!await auth.ensureSession())
    return router.createUrlTree(['/login']);

  return auth.isAdmin() || router.createUrlTree(['/forbidden']);
};
