import { Injectable, signal } from '@angular/core';

interface Notification {
  id: number;
  title: string;
  message: string;
  style: 'success' | 'danger' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly state = signal<Notification[]>([]);
  private nextId = 0;
  readonly messages = this.state.asReadonly();

  showSuccess(message: string): void { this.show(message, 'operationSuccess', 'success'); }
  showError(message: string): void { this.show(message, 'operationError', 'danger'); }
  showInfo(message: string): void { this.show(message, 'operationInfo', 'info'); }

  dismiss(id: number): void {
    this.state.update(messages => messages.filter(message => message.id !== id));
  }

  private show(message: string, title: string, style: Notification['style']): void {
    const notice = { id: ++this.nextId, message, title, style };
    this.state.update(messages => [...messages.slice(-3), notice]);
  }
}
