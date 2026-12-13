import { Component } from '@angular/core';
import { AuthenticationService } from './services/authentication.service';
import { AutoLogoutService } from './services/auto.logout.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  readonly title = 'FileUpLoaderClient';
  isCollapsed = true;

  constructor(private auth: AuthenticationService, autoLogout: AutoLogoutService,
    private notifications: NotificationService) {
    autoLogout.start();
  }

  get loggedName(): string {
    return this.auth.getLoggedUserName() + ' (' + this.auth.role + ') Log Out';
  }

  isUserAuthenticated(): boolean { return this.auth.isUserAuthenticated(); }

  canUpload(): boolean { return this.auth.isUser(); }

  logOut(): void {
    void this.auth.logout().catch(() => this.notifications.showError('The server session could not be revoked.'));
  }
}
