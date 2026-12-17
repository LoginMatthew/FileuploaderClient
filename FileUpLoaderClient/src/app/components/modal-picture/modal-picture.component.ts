import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { FileService } from 'src/app/services/file.service';

@Component({
  selector: 'app-modal-picture',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './modal-picture.component.html',
  styleUrls: ['./modal-picture.component.css']
})
export class ModalPictureComponent implements OnChanges, OnDestroy {
  @Input() fileId = '';
  @Input() nameOfPicture = '';
  @Input() description = '';
  imgSrcURL = '';
  private preview?: Subscription;

  constructor(private modal: NgbModal, private files: FileService) {}

  ngOnChanges(): void {
    this.clearPreview();
    if (this.fileId) {
      this.preview = this.files.getContent(this.fileId, true).subscribe({
        next: image => this.imgSrcURL = URL.createObjectURL(image),
        error: () => this.imgSrcURL = ''
      });
    }
  }

  open(content: TemplateRef<unknown>): void {
    this.modal.open(content, { ariaLabelledBy: 'picture-title' });
  }

  ngOnDestroy(): void {
    this.clearPreview();
  }

  private clearPreview(): void {
    this.preview?.unsubscribe();
    if (this.imgSrcURL)
      URL.revokeObjectURL(this.imgSrcURL);

    this.imgSrcURL = '';
  }
}
