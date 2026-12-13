import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface Notification {
  id: number;
  title: string;
  message: string;
  style: 'success' | 'danger' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly state = new BehaviorSubject<Notification[]>([]);
  private nextId = 0;
  readonly messages = this.state.asObservable();

  showSuccess(message: string): void { this.show(message, 'Success', 'success'); }
  showError(message: string): void { this.show(message, 'Error', 'danger'); }
  showInfo(message: string): void { this.show(message, 'Info', 'info'); }

  dismiss(id: number): void {
    this.state.next(this.state.value.filter(message => message.id !== id));
  }

  private show(message: string, title: string, style: Notification['style']): void {
    this.state.next([...this.state.value.slice(-3), { id: ++this.nextId, message, title, style }]);
  }
}
