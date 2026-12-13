import { Component } from '@angular/core';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-notification-center',
  standalone: false,
  template: `
    <div class="toast-container position-fixed bottom-0 start-0 p-3">
      @for (notice of notifications.messages | async; track notice.id) {
        <ngb-toast
          [header]="notice.title"
          [class]="'text-bg-' + notice.style"
          [delay]="4000"
          (hidden)="notifications.dismiss(notice.id)">
          {{ notice.message }}
        </ngb-toast>
      }
    </div>
  `
})
export class NotificationCenterComponent {
  constructor(public notifications: NotificationService) {}
}
