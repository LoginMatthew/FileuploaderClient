import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountRole } from 'src/app/interfaces/user.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { NotificationService } from 'src/app/services/notification.service';
import { UserDataService } from 'src/app/services/user.data.service';
import { apiError } from 'src/app/services/api-error';
import { passwordErrors, passwordValidators, passwordsMatch } from 'src/app/services/password-validation';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  isAdmin = false;
  isUser = false;
  isCreatedUser = false;
  errorMessage = '';
  showError = false;
  hidePassword = true;
  hidePassword2 = true;
  saving = false;
  readonly registerForm;
  readonly error_messages = {
    userName: [
      { type: 'required', message: 'Username is required.' },
      { type: 'maxlength', message: 'Use at most 100 characters.' }
    ],
    password: passwordErrors,
    confirmPassword: passwordErrors
  };

  constructor(private auth: AuthenticationService, private router: Router,
    private notifications: NotificationService, private users: UserDataService, formBuilder: FormBuilder) {
    this.registerForm = formBuilder.nonNullable.group({
      userName: ['', [Validators.required, Validators.maxLength(100)]],
      password: ['', passwordValidators],
      confirmPassword: ['', passwordValidators]
    }, { validators: passwordsMatch });
  }

  get isAdminLoggedIn(): boolean { return this.auth.isAdmin(); }

  registerNewUser(): void {
    if (this.registerForm.invalid || this.saving)
      return;

    const { userName, password } = this.registerForm.getRawValue();
    const role: AccountRole = this.isAdminLoggedIn
      ? this.isAdmin ? 'Administrator' : this.isUser ? 'User' : 'Guest'
      : 'Guest';

    this.saving = true;
    this.showError = false;
    this.users.registerUser({ userName, password, role }).subscribe({
      next: () => {
        this.saving = false;
        this.isCreatedUser = true;
        this.registerForm.reset();
        this.isAdmin = this.isUser = false;
        this.hidePassword = this.hidePassword2 = true;
        this.notifications.showSuccess('User created.');
        if (!this.auth.isUserAuthenticated())
          void this.router.navigate(['/login']);
      },
      error: error => {
        this.saving = false;
        this.errorMessage = apiError(error, 'The user could not be created.');
        this.showError = true;
      }
    });
  }

  togglePassword(): void { this.hidePassword = !this.hidePassword; }
  togglePassword2(): void { this.hidePassword2 = !this.hidePassword2; }
}
