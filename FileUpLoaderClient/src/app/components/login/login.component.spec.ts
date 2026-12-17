import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { Subject } from 'rxjs';
import { AppModule } from '../../app.module';
import { AuthenticatedResponse } from '../../interfaces/AuthenticatedResponse.model';
import { AuthenticationService } from '../../services/authentication.service';
import { UiPreferencesService } from '../../services/ui-preferences.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  it('clears the sign-in spinner and displays the localized approval error', async () => {
    const response = new Subject<AuthenticatedResponse>();
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: AuthenticationService, useValue: { login: () => response } }]
    });
    const preferences = TestBed.inject(UiPreferencesService);
    preferences.apply('hu', 'light');
    try {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.autoDetectChanges();

      fixture.ngZone!.run(() => fixture.componentInstance.login({ valid: true } as NgForm));
      await fixture.whenStable();
      const page = fixture.nativeElement as HTMLElement;
      expect(page.querySelector('app-loading-indicator')).not.toBeNull();

      fixture.ngZone!.run(() => response.error(new HttpErrorResponse({
        status: 403, error: { code: 'errorApprovalRequired' }
      })));
      await fixture.whenStable();

      expect(page.querySelector('app-loading-indicator')).toBeNull();
      expect(page.querySelector('[role="alert"]')?.textContent).toContain('adminisztrátori jóváhagyás');
    } finally {
      preferences.apply('en', 'light');
    }
  });
});
