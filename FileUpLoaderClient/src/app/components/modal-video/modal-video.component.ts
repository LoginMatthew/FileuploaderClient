import { ChangeDetectionStrategy, Component, Input, OnDestroy, TemplateRef } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Subscription, take } from 'rxjs';
import { FileService } from 'src/app/services/file.service';

@Component({
  selector: 'app-modal-video',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './modal-video.component.html',
  styleUrls: ['./modal-video.component.css']
})
export class ModalVideoComponent implements OnDestroy {
  @Input() fileId = '';
  @Input() videoType = '';
  @Input() nameOfVideo = '';
  videoSrcURL = '';
  previewError = false;
  private preview?: Subscription;
  private modal?: NgbModalRef;

  constructor(private modalService: NgbModal, private files: FileService) {}

  open(content: TemplateRef<unknown>): void {
    if (this.modal)
      return;

    this.previewError = false;
    this.modal = this.modalService.open(content, { ariaLabelledBy: 'media-title' });
    this.modal.hidden.pipe(take(1)).subscribe(() => {
      this.modal = undefined;
      this.clearPreview();
    });
    this.preview = this.files.getContent(this.fileId, true).subscribe({
      next: media => this.videoSrcURL = URL.createObjectURL(media),
      error: () => this.previewError = true
    });
  }

  ngOnDestroy(): void {
    this.modal?.close();
    this.clearPreview();
  }

  private clearPreview(): void {
    this.preview?.unsubscribe();
    if (this.videoSrcURL)
      URL.revokeObjectURL(this.videoSrcURL);

    this.videoSrcURL = '';
  }
}
