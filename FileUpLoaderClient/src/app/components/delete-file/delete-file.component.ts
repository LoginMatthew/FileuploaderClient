import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FileDataService } from 'src/app/services/file-data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';
import { ConfirmActionService } from 'src/app/shared/confirm-action.service';

@Component({
  selector: 'app-delete-file',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './delete-file.component.html',
  styleUrls: ['./delete-file.component.css']
})
export class DeleteFileComponent {
  @Input() deleteId = '';
  @Input() fileName = '';
  @Output() readonly isDeleted = new EventEmitter<boolean>();
  deleting = false;

  constructor(private files: FileDataService, private notifications: NotificationService,
    private confirm: ConfirmActionService) {}

  async delete(): Promise<void> {
    if (this.deleting)
      return;

    this.deleting = true;
    if (!await this.confirm.confirm('file', this.fileName)) {
      this.deleting = false;
      return;
    }
    this.files.deleteDataFile(this.deleteId).subscribe({
      next: () => {
        this.deleting = false;
        this.notifications.showSuccess('fileDeleted');
        this.isDeleted.emit(true);
      },
      error: error => {
        this.deleting = false;
        this.notifications.showError(apiError(error, 'errorFileDelete'));
        this.isDeleted.emit(false);
      }
    });
  }
}
