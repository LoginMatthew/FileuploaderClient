import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AppModule } from '../../app.module';
import { FileDataService } from '../../services/file-data.service';
import { ConfirmActionService } from '../../shared/confirm-action.service';
import { DeleteFileComponent } from './delete-file.component';

describe('DeleteFileComponent', () => {
  it('deletes only after the user confirms the selected file', async () => {
    const confirm = jasmine.createSpy('confirm').and.resolveTo(false);
    const remove = jasmine.createSpy('deleteDataFile').and.returnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: ConfirmActionService, useValue: { confirm } },
        { provide: FileDataService, useValue: { deleteDataFile: remove } }
      ]
    });
    const fixture = TestBed.createComponent(DeleteFileComponent);
    fixture.componentRef.setInput('deleteId', 'file-1');
    fixture.componentRef.setInput('fileName', 'Report');

    await fixture.componentInstance.delete();
    expect(confirm).toHaveBeenCalledOnceWith('file', 'Report');
    expect(remove).not.toHaveBeenCalled();

    confirm.and.resolveTo(true);
    await fixture.componentInstance.delete();
    expect(remove).toHaveBeenCalledOnceWith('file-1');
  });
});
