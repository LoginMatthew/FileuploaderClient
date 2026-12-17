import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AppModule } from '../../app.module';
import { AuthenticationService } from '../../services/authentication.service';
import { FileDataService } from '../../services/file-data.service';
import { ShowAllFileComponent } from './show-all-file.component';

describe('ShowAllFileComponent', () => {
  it('places the four media actions together without Bootstrap row wrappers', () => {
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: AuthenticationService, useValue: { isAdmin: () => false } },
        { provide: FileDataService, useValue: {
          getDataFile: () => of({
            summary: { totalCount: 1, totalPages: 1, actualPage: 0 },
            listOfData: [{ id: 'media-1', name: 'Film', fileType: 'video/mp4',
              canManage: true, downloadName: 'Film.mp4' }]
          })
        } }
      ]
    });
    const fixture = TestBed.createComponent(ShowAllFileComponent);
    fixture.detectChanges();

    const footer = fixture.nativeElement.querySelector('.file-card-actions') as HTMLElement;
    expect(footer.classList.contains('flex-wrap')).toBeTrue();
    expect(footer.querySelectorAll('button.btn-sm').length).toBe(4);
    expect(footer.querySelector('.row')).toBeNull();
  });
});
