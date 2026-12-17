import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Language, Profile, Theme } from 'src/app/interfaces/user.model';
import { UserDataService } from 'src/app/services/user.data.service';
import { UiPreferencesService, languages } from 'src/app/services/ui-preferences.service';
import { apiError } from 'src/app/services/api-error';
import { NotificationService } from 'src/app/services/notification.service';

@Component({
  selector: 'app-profile',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  readonly languages = languages;
  readonly form;
  profile?: Profile;
  loading = true;
  saving = false;
  saved = false;
  error = '';

  constructor(private accounts: UserDataService, private preferences: UiPreferencesService,
    private notifications: NotificationService, fb: FormBuilder) {
    this.form = fb.nonNullable.group({
      displayName: ['', Validators.maxLength(100)],
      birthName: ['', Validators.maxLength(100)],
      language: fb.nonNullable.control<Language>('en'),
      theme: fb.nonNullable.control<Theme>('light')
    });
  }

  ngOnInit(): void {
    this.accounts.getProfile().subscribe({
      next: profile => {
        this.profile = profile;
        this.form.setValue({ displayName: profile.displayName ?? '', birthName: profile.birthName ?? '',
          language: profile.language, theme: profile.theme });
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.error = apiError(error, 'errorProfileLoad');
      }
    });
  }

  save(): void {
    if (this.form.invalid || this.saving || !this.profile)
      return;

    const profile = this.form.getRawValue();
    this.saving = true;
    this.saved = false;
    this.error = '';
    this.accounts.updateProfile(profile).subscribe({
      next: () => {
        this.saving = false;
        this.preferences.apply(profile.language, profile.theme);
        this.saved = true;
        this.notifications.showSuccess('profileSaved');
      },
      error: error => {
        this.saving = false;
        this.error = apiError(error, 'errorProfileSave');
        this.notifications.showError(this.error);
      }
    });
  }
}
