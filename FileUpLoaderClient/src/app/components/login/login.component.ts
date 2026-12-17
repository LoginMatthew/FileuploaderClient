import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { NotificationService } from 'src/app/services/notification.service';
import { UserLoginModel } from 'src/app/interfaces/userLoginModel';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-login',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  invalidLogin = false;
  errorMessage = '';
  showError = false;
  hidePassword = true;
  user: UserLoginModel = { UserName: '', Password: '' };
  signingIn = false;

  constructor(private router: Router, private auth: AuthenticationService,
    private notifications: NotificationService) {}

  login(form: NgForm): void {
    if (!form.valid || this.signingIn)
      return;

    this.signingIn = true;
    this.showError = false;
    this.auth.login(this.user).subscribe({
      next: () => {
        this.signingIn = false;
        this.notifications.showSuccess('signedIn');
        void this.router.navigate(['/home']);
      },
      error: error => {
        this.signingIn = false;
        this.invalidLogin = true;
        this.errorMessage = apiError(error, 'errorSignIn');
        this.showError = true;
        this.notifications.showError(this.errorMessage);
      }
    });
  }

  togglePassword(): void { this.hidePassword = !this.hidePassword; }
}
