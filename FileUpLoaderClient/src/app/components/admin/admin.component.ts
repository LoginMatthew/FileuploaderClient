import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder } from '@angular/forms';
import { finalize } from 'rxjs';
import { defaultUploadSizeLimits } from '../../interfaces/upload-size-limits';
import { apiError } from '../../services/api-error';
import { NotificationService } from '../../services/notification.service';
import { SystemService } from '../../services/system.service';
import { AuditLogComponent } from './audit-log.component';
import { createSystemSettingsForm } from './system-settings.form';

@Component({
  selector: 'app-admin',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './admin.component.html'
})
export class AdminComponent implements OnInit {
  readonly form;
  readonly uploadSizeCaps = defaultUploadSizeLimits;
  settingsReady = false;
  settingsLoading = false;
  saving = false;
  settingsError = '';
  settingsUpdatedAt?: string | null;

  @ViewChild(AuditLogComponent) private auditLog?: AuditLogComponent;
  private readonly destroyRef = inject(DestroyRef);

  constructor(private system: SystemService, private notifications: NotificationService, formBuilder: FormBuilder) {
    this.form = createSystemSettingsForm(formBuilder);
  }

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    if (this.settingsLoading) {
      return;
    }

    this.settingsLoading = true;
    this.settingsError = '';

    this.system.getSettings().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.settingsLoading = false)
    ).subscribe({
      next: settings => {
        this.form.patchValue(settings);
        this.settingsUpdatedAt = settings.updatedAt;
        this.settingsReady = true;
      },
      error: error => this.settingsError = apiError(error, 'errorSettingsLoad')
    });
  }

  save(): void {
    if (!this.settingsReady || this.form.invalid || this.saving) {
      return;
    }

    this.saving = true;
    this.settingsError = '';

    this.system.saveSettings(this.form.getRawValue()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.saving = false)
    ).subscribe({
      next: () => {
        this.notifications.showSuccess('saved');
        this.loadSettings();
        this.auditLog?.loadFirstPage();
      },
      error: error => {
        this.settingsError = apiError(error, 'errorSettingsSave');
        this.notifications.showError(this.settingsError);
      }
    });
  }
}
