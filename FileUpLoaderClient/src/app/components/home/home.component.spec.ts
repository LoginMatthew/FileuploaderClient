import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AppModule } from '../../app.module';
import { DataFile } from '../../interfaces/datafile.model';
import { AuthenticationService } from '../../services/authentication.service';
import { FileDataService } from '../../services/file-data.service';
import { HomeComponent } from './home.component';

describe('HomeComponent dashboard', () => {
  let loadFiles: jasmine.Spy;
  let canUpload: boolean;
  let isAdmin: boolean;
  const file: DataFile = {
    id: 'report-id', name: 'Monthly report', description: '', uploader: 'member',
    creationDate: '2026-12-17T09:00:00Z', fileType: 'application/pdf', isPrivate: true,
    downloadName: 'report.pdf', canManage: false
  };
  const page = {
    summary: { actualPage: 0, totalCount: 7, totalPages: 2 },
    listOfData: [file]
  };

  beforeEach(() => {
    loadFiles = jasmine.createSpy('getDataFile').and.returnValue(of(page));
    canUpload = true;
    isAdmin = true;
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: FileDataService, useValue: { getDataFile: loadFiles } },
        { provide: AuthenticationService, useValue: { isUser: () => canUpload, isAdmin: () => isAdmin } }
      ]
    });
  });

  it('shows the visible file count and recent files using the paged file endpoint', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const dashboard = fixture.nativeElement as HTMLElement;

    expect(loadFiles).toHaveBeenCalledOnceWith(jasmine.objectContaining({
      sortBy: 'created', isDescendingOrder: true, pageSize: 5, selectedType: 'all'
    }));
    expect(dashboard.querySelector('.overview-count-value')?.textContent?.trim()).toBe('7');
    expect(dashboard.querySelector('.recent-files')?.textContent).toContain(file.name);
    expect(dashboard.querySelector('.recent-files app-download button')).not.toBeNull();
    expect(dashboard.querySelector('[href="/upload"]')).not.toBeNull();
    expect(dashboard.querySelector('[href="/admin"]')).not.toBeNull();
  });

  it('keeps guest navigation available and retries a failed file request', () => {
    loadFiles.and.returnValue(throwError(() => new Error('test network error')));
    canUpload = false;
    isAdmin = false;
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const dashboard = fixture.nativeElement as HTMLElement;

    expect(dashboard.querySelector('[href="/showAllData"]')).not.toBeNull();
    expect(dashboard.querySelector('[href="/profile"]')).not.toBeNull();
    expect(dashboard.querySelector('[href="/upload"]')).toBeNull();
    expect(dashboard.querySelector('[href="/admin"]')).toBeNull();
    expect(dashboard.querySelector('[role="alert"]')).not.toBeNull();

    loadFiles.and.returnValue(of(page));
    dashboard.querySelector<HTMLButtonElement>('.alert + button')?.click();
    fixture.detectChanges();

    expect(dashboard.querySelector('[role="alert"]')).toBeNull();
    expect(dashboard.querySelector('.recent-files')?.textContent).toContain(file.name);
  });
});
