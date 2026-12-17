import { Component } from '@angular/core';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-notification-center',
  standalone: false,
  styles: `
    .notifications {
      inset-block-start: 4.25rem;
      inset-inline-end: 0;
      width: min(24rem, 100%);
    }

    ngb-toast {
      width: 100%;
      box-shadow: var(--bs-box-shadow);
    }
  `,
  template: `
    <div class="notifications toast-container position-fixed p-3">
      @for (notice of notifications.messages(); track notice.id) {
        <ngb-toast
          class="bg-body border-start border-4 mb-2"
          [class.border-success]="notice.style === 'success'"
          [class.border-danger]="notice.style === 'danger'"
          [class.border-info]="notice.style === 'info'"
          [delay]="notice.style === 'danger' ? 10000 : 5500"
          (hidden)="notifications.dismiss(notice.id)">
          <div class="d-flex align-items-start gap-3">
            <i class="bi" [class.bi-check-circle-fill]="notice.style === 'success'"
              [class.text-success]="notice.style === 'success'"
              [class.bi-exclamation-circle-fill]="notice.style === 'danger'"
              [class.text-danger]="notice.style === 'danger'"
              [class.bi-info-circle-fill]="notice.style === 'info'"
              [class.text-primary]="notice.style === 'info'" aria-hidden="true"></i>
            <div class="flex-grow-1 text-break" [attr.role]="notice.style === 'danger' ? 'alert' : 'status'">
              <strong class="d-block mb-1">{{ notice.title | uiText }}</strong>
              {{ notice.message | uiText }}
            </div>
            <button type="button" class="btn-close flex-shrink-0"
              [attr.aria-label]="'close' | uiText" (click)="notifications.dismiss(notice.id)"></button>
          </div>
        </ngb-toast>
      }
    </div>
  `
})
export class NotificationCenterComponent {
  constructor(public notifications: NotificationService) {}
}
