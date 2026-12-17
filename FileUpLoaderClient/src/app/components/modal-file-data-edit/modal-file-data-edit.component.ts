import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DataFile } from 'src/app/interfaces/datafile.model';
import { FileDataService } from 'src/app/services/file-data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-modal-file-data-edit',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './modal-file-data-edit.component.html',
  styleUrls: ['./modal-file-data-edit.component.css']
})
export class ModalFileDataEditComponent {
  @Input({ required: true }) dataFile!: DataFile;
  @Output() readonly isDataModified = new EventEmitter<boolean>();
  modifiedFile?: DataFile;
  saving = false;
  private modal?: NgbModalRef;

  constructor(private modalService: NgbModal, private files: FileDataService, private notifications: NotificationService) {}

  open(content: TemplateRef<unknown>): void {
    this.modifiedFile = { ...this.dataFile };
    this.modal = this.modalService.open(content, { ariaLabelledBy: 'file-edit-title' });
  }

  edit(): void {
    if (!this.modifiedFile?.name.trim() || this.saving)
      return;

    this.saving = true;
    this.files.editDataFile(this.modifiedFile).subscribe({
      next: () => {
        this.saving = false;
        this.modal?.close();
        this.notifications.showSuccess('fileEdited');
        this.isDataModified.emit(true);
      },
      error: error => {
        this.saving = false;
        this.notifications.showError(apiError(error, 'fileEditFailed'));
      }
    });
  }
}
