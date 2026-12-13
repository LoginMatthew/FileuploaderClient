import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FileDataService } from 'src/app/services/file-data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-delete-file',
  standalone: false,
  templateUrl: './delete-file.component.html',
  styleUrls: ['./delete-file.component.css']
})
export class DeleteFileComponent {
  @Input() deleteId = '';
  @Output() readonly isDeleted = new EventEmitter<boolean>();
  deleting = false;

  constructor(private files: FileDataService, private notifications: NotificationService) {}

  delete(): void {
    if (this.deleting)
      return;

    this.deleting = true;
    this.files.deleteDataFile(this.deleteId).subscribe({
      next: () => {
        this.deleting = false;
        this.notifications.showSuccess('File deleted.');
        this.isDeleted.emit(true);
      },
      error: error => {
        this.deleting = false;
        this.notifications.showError(apiError(error, 'The file could not be deleted.'));
        this.isDeleted.emit(false);
      }
    });
  }
}
