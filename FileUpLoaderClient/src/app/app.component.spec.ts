import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';
import { AuthenticationService } from './services/authentication.service';
import { SystemService } from './services/system.service';
import { UserDataService } from './services/user.data.service';

describe('AppComponent account navigation', () => {
  let loggedIn: BehaviorSubject<boolean>;
  const signedIn = signal(false);
  const admin = signal(false);

  beforeEach(() => {
    loggedIn = new BehaviorSubject(false);
    signedIn.set(false);
    admin.set(false);
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: AuthenticationService, useValue: {
          isLoggedIn: loggedIn, isUserAuthenticated: signedIn, userId: 1,
          isUser: admin, isAdmin: admin, getLoggedUserName: () => 'tester'
        } },
        { provide: UserDataService, useValue: { getProfile: () => of({language: 'en', theme: 'light'}) } },
        { provide: SystemService, useValue: { announcement: () => of({message: ''}), announcementChanges: EMPTY } }
      ]
    });
  });

  it('shows sign-in and public registration when signed out', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.title).toBe('FileUpLoaderClient');
    expect(page.querySelector('a[href="/login"]')).not.toBeNull();
    expect(page.querySelector('a[href="/register"]')).not.toBeNull();
  });

  it('hides public registration for signed-in accounts and exposes system settings to admins', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    signedIn.set(true);
    loggedIn.next(true);
    fixture.detectChanges();
    expect(page.querySelector('a[href="/register"]')).toBeNull();
    expect(page.querySelector('a[href="/admin"]')).toBeNull();
    admin.set(true);
    fixture.detectChanges();
    expect(page.querySelector('a[href="/admin"]')).not.toBeNull();
  });
  it('keeps quick language and theme changes during token refresh', () => {
    const fixture = TestBed.createComponent(AppComponent);
    signedIn.set(true);
    loggedIn.next(true);
    fixture.detectChanges();
    const preferences = fixture.componentInstance.preferences;
    preferences.apply('de', 'dark');
    loggedIn.next(true);
    expect(preferences.language()).toBe('de');
    expect(preferences.theme()).toBe('dark');
    preferences.apply('en', 'light');
  });
});
