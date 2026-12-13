import { Injectable } from '@angular/core';
import { Router, UrlTree } from '@angular/router';
import { AuthenticationService } from '../authentication.service';

@Injectable({ providedIn: 'root' })
export class UserGuard {
  constructor(private auth: AuthenticationService, private router: Router) {}

  async canActivate(): Promise<boolean | UrlTree> {
    if (!await this.auth.ensureSession())
      return this.router.createUrlTree(['/login']);

    return this.auth.isUser() || this.router.createUrlTree(['/forbidden']);
  }
}
