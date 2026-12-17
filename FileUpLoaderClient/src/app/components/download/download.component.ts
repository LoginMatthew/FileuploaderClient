import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { FileService } from 'src/app/services/file.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-download',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './download.component.html',
  styleUrls: ['./download.component.css']
})
export class DownloadComponent {
  @Input() fileId = '';
  @Input() fileName = '';
  @Input() nameOfButton = '';
  downloading = false;

  constructor(private files: FileService, private notifications: NotificationService) {}

  downloadFile(): void {
    if (this.downloading)
      return;

    this.downloading = true;
    this.files.getContent(this.fileId).subscribe({
      next: blob => {
        this.downloading = false;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.fileName;
        document.body.append(link);
        link.click();
        link.remove();
        this.notifications.showInfo('downloadStarted');
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      error: error => {
        this.downloading = false;
        this.notifications.showError(apiError(error, 'errorFileDownload'));
      }
    });
  }
}
