import { TestBed } from '@angular/core/testing';
import { NgbToastConfig } from '@ng-bootstrap/ng-bootstrap';
import { AppModule } from '../app.module';
import { NotificationService } from '../services/notification.service';
import { NotificationCenterComponent } from './notification-center.component';

describe('NotificationCenterComponent', () => {
  it('shows and dismisses a success toast with the active language', async () => {
    TestBed.configureTestingModule({ imports: [AppModule] });
    TestBed.inject(NgbToastConfig).autohide = false;
    const fixture = TestBed.createComponent(NotificationCenterComponent);
    fixture.autoDetectChanges();
    const notifications = TestBed.inject(NotificationService);

    fixture.ngZone!.runOutsideAngular(() => notifications.showSuccess('signedIn'));
    await fixture.whenStable();

    const page = fixture.nativeElement as HTMLElement;
    const toast = page.querySelector('ngb-toast');
    expect(toast?.textContent).toContain('Signed in.');
    toast?.querySelector<HTMLButtonElement>('button')?.click();
    await fixture.whenStable();

    expect(page.querySelector('ngb-toast')).toBeNull();
  });
});
