import { DestroyRef, Injectable, NgZone, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, interval, merge } from 'rxjs';
import { AuthenticationService } from './authentication.service';

@Injectable({ providedIn: 'root' })
export class AutoLogoutService {
  private readonly auth = inject(AuthenticationService);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private lastAction = Date.now();
  private active = false;
  private started = false;

  start(): void {
    if (this.started)
      return;

    this.started = true;
    this.auth.isLoggedIn.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(active => {
      if (active && !this.active)
        this.lastAction = Date.now();

      this.active = active;
    });

    this.zone.runOutsideAngular(() => {
      merge(fromEvent(document, 'pointerdown'), fromEvent(document, 'keydown'))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.lastAction = Date.now());

      interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        if (this.active && Date.now() - this.lastAction >= 5 * 60 * 1000)
          this.zone.run(() => void this.auth.logout().catch(() => undefined));
      });
    });
  }
}
