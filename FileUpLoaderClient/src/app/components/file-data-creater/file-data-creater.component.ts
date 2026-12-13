import { Component, OnDestroy } from '@angular/core';
import { FileService } from 'src/app/services/file.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-file-data-creater',
  standalone: false,
  templateUrl: './file-data-creater.component.html',
  styleUrls: ['./file-data-creater.component.css']
})
export class FileDataCreaterComponent implements OnDestroy {
  isCreate = true;
  dFile = { name: '', description: '', isPrivate: false };
  file?: File;
  pictureSrc = '';
  uploading = false;

  constructor(private fileService: FileService, private notifications: NotificationService) {}

  get fileName(): string { return this.file?.name ?? ''; }
  get fileSize(): number { return this.file?.size ?? 0; }
  get fileType(): string { return this.file?.type ?? ''; }
  get isPicture(): boolean { return this.pictureSrc !== ''; }

  onChange(event: Event): void {
    this.clearPreview();
    this.file = (event.target as HTMLInputElement).files?.[0];

    if (this.file && this.file.type.startsWith('image/'))
      this.pictureSrc = URL.createObjectURL(this.file);
  }

  uploadFile(): void {
    if (this.uploading)
      return;

    const files = this.file ? [this.file] : [];
    const invalid = FileService.validateUpload(files);
    if (invalid) {
      this.notifications.showError(invalid);
      return;
    }

    this.uploading = true;
    this.fileService.upload(files, this.dFile.isPrivate, this.dFile).subscribe({
      next: () => {
        this.uploading = false;
        this.isCreate = false;
        this.file = undefined;
        this.clearPreview();
        this.notifications.showSuccess('File uploaded.');
      },
      error: error => {
        this.uploading = false;
        this.notifications.showError(apiError(error, 'The file could not be uploaded.'));
      }
    });
  }

  returnToCreate(): void {
    this.isCreate = true;
    this.dFile = { name: '', description: '', isPrivate: false };
  }

  ngOnDestroy(): void {
    this.clearPreview();
  }

  private clearPreview(): void {
    if (this.pictureSrc)
      URL.revokeObjectURL(this.pictureSrc);

    this.pictureSrc = '';
  }
}
