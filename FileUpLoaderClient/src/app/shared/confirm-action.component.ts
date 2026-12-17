import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UiTextPipe } from './ui-text.pipe';

@Component({
  selector: 'app-confirm-action',
  imports: [UiTextPipe],
  template: `
    <div class="modal-header">
      <h2 class="h5 mb-0" id="confirm-action-title">{{ title | uiText }}</h2>
      <button type="button" class="btn-close" [attr.aria-label]="'close' | uiText" (click)="modal.dismiss()"></button>
    </div>
    <div class="modal-body" id="confirm-action-details">
      <p>{{ message | uiText }}</p>
      <p class="fw-semibold text-break mb-0">{{ name }}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline-secondary" ngbAutofocus (click)="modal.dismiss()">
        {{ 'cancel' | uiText }}
      </button>
      <button type="button" class="btn" [class.btn-danger]="destructive" [class.btn-primary]="!destructive"
        (click)="modal.close(true)">{{ action | uiText }}</button>
    </div>
  `
})
export class ConfirmActionComponent {
  readonly modal = inject(NgbActiveModal);
  name = '';
  title = '';
  message = '';
  action = '';
  destructive = false;
}
