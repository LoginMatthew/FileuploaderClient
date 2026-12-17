import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { defaultUploadSizeLimits } from '../../interfaces/upload-size-limits';
import { apiError } from '../../services/api-error';
import { FileService } from '../../services/file.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingIndicatorComponent } from '../../shared/loading-indicator.component';
import { UiTextPipe } from '../../shared/ui-text.pipe';
import { maxUploadFileCount, validateUpload } from './upload-validation';

@Component({
  selector: 'app-file-upload',
  imports: [DecimalPipe, FormsModule, RouterLink, LoadingIndicatorComponent, UiTextPipe],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './file-upload.component.html'
})
export class FileUploadComponent implements OnInit, OnDestroy {
  multiple = inject(ActivatedRoute).snapshot.queryParamMap.get('mode') === 'multiple';
  files: File[] = [];
  isPrivate = false;
  details = { name: '', description: '' };
  preview = '';
  uploading = false;
  uploaded = false;
  error = '';
  readonly sizeLimits = signal(defaultUploadSizeLimits);
  readonly limitsLoading = signal(true);
  readonly limitsError = signal('');
  readonly maxFileCount = maxUploadFileCount;
  private readonly destroyRef = inject(DestroyRef);

  constructor(private fileService: FileService, private notifications: NotificationService) {}

  get canUpload(): boolean {
    return !this.uploading && !this.limitsLoading() && !validateUpload(this.files, this.sizeLimits());
  }

  ngOnInit(): void {
    this.loadSizeLimits();
  }

  setMode(multiple: boolean, picker: HTMLInputElement): void {
    if (this.uploading || this.multiple === multiple) {
      return;
    }

    this.multiple = multiple;
    picker.value = '';
    this.selectFiles(picker);
  }

  selectFiles(picker: HTMLInputElement): void {
    this.clearPreview();
    this.details = { name: '', description: '' };
    this.uploaded = false;
    this.files = Array.from(picker.files ?? []);
    this.error = this.files.length ? validateUpload(this.files, this.sizeLimits()) ?? '' : '';

    if (this.error) {
      this.notifications.showError(this.error);
    }

    if (!this.error && this.files.length === 1 && this.files[0].type.startsWith('image/')) {
      this.preview = URL.createObjectURL(this.files[0]);
    }
  }

  upload(picker: HTMLInputElement): void {
    if (this.uploading || this.limitsLoading()) {
      return;
    }

    const validationError = validateUpload(this.files, this.sizeLimits());

    if (validationError) {
      if (this.error !== validationError) {
        this.notifications.showError(validationError);
      }
      this.error = validationError;

      return;
    }

    this.error = '';
    this.uploading = true;

    const singleFile = this.files.length === 1;
    const metadata = singleFile ? this.details : undefined;
    this.fileService.upload(this.files, this.isPrivate, metadata).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.uploading = false)
    ).subscribe({
      next: () => {
        picker.value = '';
        this.selectFiles(picker);
        this.uploaded = true;
        this.notifications.showSuccess(singleFile ? 'uploaded' : 'batchUploaded');
      },
      error: error => {
        this.error = apiError(error, 'uploadFailed');
        this.notifications.showError(this.error);

        if (this.error === 'errorConfiguredFileSize' || this.error === 'errorConfiguredBatchSize') {
          this.loadSizeLimits();
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.clearPreview();
  }

  private loadSizeLimits(): void {
    this.limitsLoading.set(true);
    this.limitsError.set('');
    this.fileService.getSizeLimits().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.limitsLoading.set(false))
    ).subscribe({
      next: limits => this.sizeLimits.set(limits),
      error: error => this.limitsError.set(apiError(error, 'errorUploadLimitsLoad'))
    });
  }

  private clearPreview(): void {
    if (this.preview) {
      URL.revokeObjectURL(this.preview);
    }
    this.preview = '';
  }
}
