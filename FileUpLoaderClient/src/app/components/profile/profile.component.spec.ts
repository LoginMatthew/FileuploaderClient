import { TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { AppModule } from '../../app.module';
import { Profile } from '../../interfaces/user.model';
import { UiPreferencesService } from '../../services/ui-preferences.service';
import { UserDataService } from '../../services/user.data.service';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent preferences', () => {
  const account: Profile = {
    id: 8, userName: 'member', role: 'User', email: 'member@example.test',
    displayName: 'Member', birthName: null, language: 'en', theme: 'light'
  };
  let saved: Subject<void>;
  let update: jasmine.Spy;
  let preferences: UiPreferencesService;

  beforeEach(() => {
    saved = new Subject<void>();
    update = jasmine.createSpy('updateProfile').and.returnValue(saved);
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: UserDataService, useValue: { getProfile: () => of(account), updateProfile: update } }]
    });
    preferences = TestBed.inject(UiPreferencesService);
    preferences.apply('en', 'light');
  });

  afterEach(() => preferences.apply('en', 'light'));

  it('loads the account and applies language and theme after a successful save', () => {
    const fixture = TestBed.createComponent(ProfileComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.form.controls.displayName.value).toBe('Member');

    component.form.patchValue({ displayName: 'New name', birthName: 'Optional', language: 'hu', theme: 'dark' });
    component.save();
    component.save();
    expect(update).toHaveBeenCalledOnceWith({
      displayName: 'New name', birthName: 'Optional', language: 'hu', theme: 'dark'
    });
    expect(preferences.language()).toBe('en');

    saved.next();
    fixture.detectChanges();
    expect(document.documentElement.lang).toBe('hu');
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark');
    expect(localStorage.getItem('fileuploader.language')).toBe('hu');
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('Mentve.');
  });

  it('keeps preferences and reports a failed save', () => {
    const fixture = TestBed.createComponent(ProfileComponent);
    fixture.detectChanges();
    fixture.componentInstance.form.patchValue({ language: 'fr', theme: 'dark' });
    fixture.componentInstance.save();
    saved.error({ status: 500 });
    fixture.detectChanges();

    expect(preferences.language()).toBe('en');
    expect(preferences.theme()).toBe('light');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    expect(fixture.componentInstance.saving).toBeFalse();
  });
});
