import { Component } from '@angular/core';
import { FileService } from 'src/app/services/file.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-multiple-file-upload',
  standalone: false,
  templateUrl: './multiple-file-upload.component.html',
  styleUrls: ['./multiple-file-upload.component.css']
})
export class MultipleFileUploadComponent {
  status: 'initial' | 'uploading' | 'success' | 'fail' = 'initial';
  files: File[] = [];
  isPrivate = false;

  constructor(private fileService: FileService, private notifications: NotificationService) {}

  onChange(event: Event): void {
    this.files = Array.from((event.target as HTMLInputElement).files ?? []);
    this.status = 'initial';
  }

  onUpload(): void {
    if (this.status === 'uploading')
      return;

    const invalid = FileService.validateUpload(this.files);
    if (invalid) {
      this.notifications.showError(invalid);
      return;
    }

    this.status = 'uploading';
    this.fileService.upload(this.files, this.isPrivate).subscribe({
      next: () => {
        this.status = 'success';
        this.notifications.showSuccess('Files uploaded.');
      },
      error: error => {
        this.status = 'fail';
        this.notifications.showError(apiError(error, 'The files could not be uploaded.'));
      }
    });
  }
}
