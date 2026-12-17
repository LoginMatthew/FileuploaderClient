import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { AuthenticationService } from './services/authentication.service';
import { AutoLogoutService } from './services/auto.logout.service';
import { NotificationService } from './services/notification.service';
import { SystemService } from './services/system.service';
import { UiPreferencesService, languages } from './services/ui-preferences.service';
import { UserDataService } from './services/user.data.service';

@Component({
  selector: 'app-root',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  readonly title = 'FileUpLoaderClient';
  readonly languages = languages;
  isCollapsed = true;
  readonly announcement = signal('');

  constructor(private auth: AuthenticationService, autoLogout: AutoLogoutService,
    private notifications: NotificationService, accounts: UserDataService, system: SystemService,
    public preferences: UiPreferencesService) {
    autoLogout.start();
    const destroyRef = inject(DestroyRef);
    system.announcementChanges.pipe(takeUntilDestroyed(destroyRef))
      .subscribe(message => this.announcement.set(message));
    this.auth.isLoggedIn.pipe(
      map(active => active ? this.auth.userId ?? null : null),
      distinctUntilChanged(),
      switchMap(accountId => accountId === null ? of(null) : accounts.getProfile().pipe(catchError(() => of(null)))),
      takeUntilDestroyed(destroyRef)
    ).subscribe(profile => {
      if (profile) this.preferences.apply(profile.language, profile.theme);
    });
    this.auth.isLoggedIn.pipe(
      switchMap(active => active ? system.announcement().pipe(catchError(() => of({ message: '' }))) : of({ message: '' })),
      takeUntilDestroyed(destroyRef)
    ).subscribe(({ message }) => this.announcement.set(message));
  }

  get loggedName(): string { return this.auth.getLoggedUserName(); }
  isUserAuthenticated(): boolean { return this.auth.isUserAuthenticated(); }
  canUpload(): boolean { return this.auth.isUser(); }
  isAdmin(): boolean { return this.auth.isAdmin(); }

  logOut(): void {
    this.isCollapsed = true;
    void this.auth.logout()
      .then(() => this.notifications.showSuccess('signedOut'))
      .catch(() => this.notifications.showError('errorSignOut'));
  }
}
