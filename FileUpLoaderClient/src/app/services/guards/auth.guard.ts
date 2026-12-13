import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { AuthenticationService } from '../authentication.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard {
  constructor(private auth: AuthenticationService, private router: Router) {}

  async canActivate(): Promise<boolean | UrlTree> {
    return await this.auth.ensureSession() || this.router.createUrlTree(['/login']);
  }
}
