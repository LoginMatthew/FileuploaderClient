import { Injectable, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmActionComponent } from './confirm-action.component';

@Injectable({ providedIn: 'root' })
export class ConfirmActionService {
  private readonly modal = inject(NgbModal);

  confirm(kind: 'file' | 'account', name: string, restore = false): Promise<boolean> {
    const ref = this.modal.open(ConfirmActionComponent, {
      ariaLabelledBy: 'confirm-action-title',
      ariaDescribedBy: 'confirm-action-details'
    });
    const dialog = ref.componentInstance as ConfirmActionComponent;
    dialog.name = name;
    dialog.title = restore ? 'restore' : 'remove';
    dialog.message = restore
      ? (kind === 'file' ? 'confirmRestoreFile' : 'confirmRestoreAccount')
      : (kind === 'file' ? 'confirmDeleteFile' : 'confirmDeleteAccount');
    dialog.action = dialog.title;
    dialog.destructive = !restore;
    return ref.result.then(result => result === true, () => false);
  }
}
