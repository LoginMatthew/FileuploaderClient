import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { AppModule } from '../../app.module';
import { PageResult } from '../../interfaces/PaginationData';
import { AuditEntry } from '../../interfaces/audit-entry.model';
import { SystemSettings } from '../../interfaces/system-settings.model';
import { SystemService } from '../../services/system.service';
import { UiPreferencesService } from '../../services/ui-preferences.service';
import { AdminComponent } from './admin.component';

describe('AdminComponent asynchronous requests', () => {
  let settings: Subject<SystemSettings>;
  let audit: Subject<PageResult<AuditEntry>>;
  let getSettings: jasmine.Spy;
  const configured: SystemSettings = {
    announcement: 'Testing', blockedExtensions: 'exe', hourlyUploadLimit: 2, dailyUploadLimit: 10,
    maxFileSizeMiB: 5, maxBatchSizeMiB: 20
  };

  beforeEach(() => {
    settings = new Subject<SystemSettings>();
    audit = new Subject<PageResult<AuditEntry>>();
    getSettings = jasmine.createSpy('getSettings').and.returnValue(settings);
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: SystemService, useValue: { getSettings, audit: () => audit } }]
    });
  });

  afterEach(() => TestBed.inject(UiPreferencesService).apply('en', 'light'));

  it('renders the settings and translated audit row after asynchronous responses', async () => {
    TestBed.inject(UiPreferencesService).apply('hu', 'light');
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('app-loading-indicator').length).toBe(2);

    await fixture.ngZone!.run(async () => {
      await Promise.resolve();
      settings.next(configured);
      settings.complete();
      audit.next({
        summary: { totalCount: 1, totalPages: 1, actualPage: 0 },
        listOfData: [{ id: 1, action: 'file.restored', actorName: 'admin',
          occurredAt: '2026-12-13T12:00:00Z', target: 'file-1', fileCount: 0 }]
      });
      audit.complete();
    });
    await fixture.whenStable();

    expect(page.querySelector('app-loading-indicator')).toBeNull();
    expect(page.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe('Testing');
    expect(page.querySelector<HTMLInputElement>('[formControlName="maxFileSizeMiB"]')?.value).toBe('5');
    expect(page.querySelector<HTMLInputElement>('[formControlName="maxBatchSizeMiB"]')?.value).toBe('20');
    expect(page.querySelector('tbody')?.textContent).toContain('Fájl visszaállítva');
  });

  it('exits the loading state and can retry a failed settings request', async () => {
    TestBed.inject(UiPreferencesService).apply('hu', 'light');
    const fixture = TestBed.createComponent(AdminComponent);
    fixture.autoDetectChanges();

    await fixture.ngZone!.run(async () => {
      await Promise.resolve();
      settings.error(new HttpErrorResponse({ status: 0 }));
    });
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('A szerver nem érhető el.');

    getSettings.and.returnValue(of(configured));
    page.querySelector<HTMLButtonElement>('section button')?.click();
    await fixture.whenStable();

    expect(getSettings).toHaveBeenCalledTimes(2);
    expect(page.querySelector('textarea')).not.toBeNull();
  });
});
