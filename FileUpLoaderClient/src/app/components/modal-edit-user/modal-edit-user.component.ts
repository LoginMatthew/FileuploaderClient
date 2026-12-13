import { Component, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AccountRole, UserModel } from 'src/app/interfaces/user.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { NotificationService } from 'src/app/services/notification.service';
import { UserDataService } from 'src/app/services/user.data.service';
import { apiError } from 'src/app/services/api-error';
import { passwordErrors, passwordValidators, passwordsMatch } from 'src/app/services/password-validation';

@Component({
  selector: 'app-modal-edit-user',
  standalone: false,
  templateUrl: './modal-edit-user.component.html',
  styleUrls: ['./modal-edit-user.component.css']
})
export class ModalEditUserComponent {
  @Input({ required: true }) inputUser!: UserModel;
  @Output() readonly isUserModified = new EventEmitter<boolean>();
  isAdmin = false;
  isUser = false;
  isPasswordEdit = false;
  hidePassword = true;
  hidePassword2 = true;
  saving = false;
  readonly passwordModify;
  readonly error_messages = { password: passwordErrors, confirmPassword: passwordErrors };
  private modal?: NgbModalRef;

  constructor(private modalService: NgbModal, private auth: AuthenticationService,
    private notifications: NotificationService, private users: UserDataService, formBuilder: FormBuilder) {
    this.passwordModify = formBuilder.nonNullable.group({
      password: ['', passwordValidators],
      confirmPassword: ['', passwordValidators]
    }, { validators: passwordsMatch });
  }

  get isAllowedToEdit(): boolean {
    return this.auth.isAdmin();
  }

  get canChangeRole(): boolean {
    return this.auth.isAdmin() && this.inputUser?.id !== this.auth.userId;
  }

  open(content: TemplateRef<unknown>): void {
    this.isUser = this.inputUser.roles === 'User';
    this.isAdmin = this.inputUser.roles === 'Administrator';
    this.isPasswordEdit = false;
    this.hidePassword = this.hidePassword2 = true;
    this.passwordModify.reset();
    this.modal = this.modalService.open(content, { ariaLabelledBy: 'user-edit-title' });
  }

  edit(): void {
    if (this.saving || (this.isPasswordEdit && this.passwordModify.invalid))
      return;

    const role: AccountRole = this.canChangeRole
      ? this.isAdmin ? 'Administrator' : this.isUser ? 'User' : 'Guest'
      : this.inputUser.roles;
    const newPassword = this.isPasswordEdit ? this.passwordModify.getRawValue().password : undefined;
    this.saving = true;
    this.users.modifyUserData(this.inputUser.id, role, newPassword).subscribe({
      next: () => {
        this.saving = false;
        this.modal?.close();
        this.notifications.showSuccess('User updated.');
        this.isUserModified.emit(true);
      },
      error: error => {
        this.saving = false;
        this.notifications.showError(apiError(error, 'The user could not be updated.'));
      }
    });
  }

  togglePassword(): void { this.hidePassword = !this.hidePassword; }
  togglePassword2(): void { this.hidePassword2 = !this.hidePassword2; }
}
