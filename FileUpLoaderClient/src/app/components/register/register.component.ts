import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountRole } from 'src/app/interfaces/user.model';
import { NotificationService } from 'src/app/services/notification.service';
import { UserDataService } from 'src/app/services/user.data.service';
import { apiError } from 'src/app/services/api-error';
import { passwordValidators, passwordsMatch } from 'src/app/services/password-validation';

@Component({
  selector: 'app-register',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  readonly adminMode: boolean;
  readonly registerForm;
  awaitingApproval = false;
  errorMessage = '';
  saving = false;

  constructor(route: ActivatedRoute, private router: Router, private notifications: NotificationService,
    private users: UserDataService, formBuilder: FormBuilder) {
    this.adminMode = route.snapshot.data['admin'] === true;
    this.registerForm = formBuilder.nonNullable.group({
      userName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      password: ['', passwordValidators],
      confirmPassword: ['', passwordValidators],
      role: formBuilder.nonNullable.control<AccountRole>('Guest')
    }, { validators: passwordsMatch });
  }

  registerNewUser(): void {
    if (this.registerForm.invalid || this.saving)
      return;

    const { userName, email, password, role } = this.registerForm.getRawValue();
    this.saving = true;
    this.errorMessage = '';
    this.users.registerUser({ userName, email, password, role: this.adminMode ? role : 'Guest' }).subscribe({
      next: account => {
        this.saving = false;
        this.registerForm.reset();
        this.awaitingApproval = account.isApproved === false;
        this.notifications.showSuccess(this.awaitingApproval ? 'registerPending' : 'userCreated');
        if (this.adminMode) {
          void this.router.navigate(['/showUser']);
        }
      },
      error: error => {
        this.saving = false;
        this.errorMessage = apiError(error, 'errorRegistration');
        this.notifications.showError(this.errorMessage);
      }
    });
  }
}
