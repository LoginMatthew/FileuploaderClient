import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AppModule } from '../../app.module';
import { SystemService } from '../../services/system.service';
import { UiPreferencesService } from '../../services/ui-preferences.service';
import { AuditLogComponent } from './audit-log.component';

describe('AuditLogComponent query controls', () => {
  it('matches translated action labels and changes direction from the column header', () => {
    const audit = jasmine.createSpy('audit').and.returnValue(of({
      summary: { totalCount: 1, totalPages: 1, actualPage: 0 },
      listOfData: [{ id: 1, occurredAt: '2026-12-17T10:00:00Z', actorName: 'admin',
        action: 'file.upload', target: 'file', fileCount: 1 }]
    }));
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [{ provide: SystemService, useValue: { audit } }]
    });
    const preferences = TestBed.inject(UiPreferencesService);
    preferences.apply('hu', 'light');

    try {
      const fixture = TestBed.createComponent(AuditLogComponent);
      fixture.detectChanges();
      fixture.componentInstance.applyFilter({ search: 'fájlfeltöltés', type: 'all', descending: false });
      expect(audit.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({
        page: 0, filterNameSearch: 'fájlfeltöltés', actionMatches: ['file.upload']
      }));

      const button = fixture.nativeElement.querySelector('thead th:nth-child(3) button') as HTMLButtonElement;
      button.click();
      fixture.detectChanges();
      expect(button.parentElement?.getAttribute('aria-sort')).toBe('ascending');

      button.click();
      fixture.detectChanges();
      expect(button.parentElement?.getAttribute('aria-sort')).toBe('descending');
      expect(audit.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({
        page: 0, sortBy: 'action', isDescendingOrder: true, filterNameSearch: 'fájlfeltöltés'
      }));
    } finally {
      preferences.apply('en', 'light');
    }
  });
});
