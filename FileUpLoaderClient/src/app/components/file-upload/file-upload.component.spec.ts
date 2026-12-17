import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FileService } from '../../services/file.service';
import { NotificationService } from '../../services/notification.service';
import { FileUploadComponent } from './file-upload.component';

describe('FileUploadComponent limits', () => {
  const mib = 1024 * 1024;
  let fixture: ComponentFixture<FileUploadComponent>;
  let fileService: jasmine.SpyObj<FileService>;
  let notifications: jasmine.SpyObj<NotificationService>;
  let picker: HTMLInputElement;
  let submit: HTMLButtonElement;

  beforeEach(() => {
    fileService = jasmine.createSpyObj<FileService>('FileService', ['getSizeLimits', 'upload']);
    fileService.getSizeLimits.and.returnValue(of({ maxFileSizeMiB: 1, maxBatchSizeMiB: 2 }));
    notifications = jasmine.createSpyObj<NotificationService>('NotificationService', ['showError', 'showSuccess']);

    TestBed.configureTestingModule({
      imports: [FileUploadComponent],
      providers: [
        provideRouter([]),
        { provide: FileService, useValue: fileService },
        { provide: NotificationService, useValue: notifications }
      ]
    });
    fixture = TestBed.createComponent(FileUploadComponent);
    fixture.detectChanges();

    const form = fixture.nativeElement as HTMLElement;
    picker = form.querySelector<HTMLInputElement>('input[type="file"]')!;
    submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  });

  function selectFiles(...sizes: number[]): void {
    const selection = new DataTransfer();
    sizes.forEach((size, index) => selection.items.add(new File([new Uint8Array(size)], 'file-' + index + '.txt')));
    picker.files = selection.files;
    picker.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('disables submission above either limit and accepts a batch exactly at the limits', () => {
    selectFiles(mib + 1);
    expect(submit.disabled).toBeTrue();
    expect(notifications.showError).toHaveBeenCalledWith('errorConfiguredFileSize');

    fixture.componentInstance.setMode(true, picker);
    fixture.detectChanges();
    selectFiles(mib, mib, 1);
    expect(submit.disabled).toBeTrue();
    expect(notifications.showError).toHaveBeenCalledWith('errorConfiguredBatchSize');
    expect(fileService.upload).not.toHaveBeenCalled();

    fileService.upload.and.returnValue(of([]));
    selectFiles(mib, mib);
    expect(submit.disabled).toBeFalse();
    fixture.componentInstance.upload(picker);
    expect(fileService.upload).toHaveBeenCalledOnceWith(jasmine.any(Array), false, undefined);
    expect(notifications.showSuccess).toHaveBeenCalledOnceWith('batchUploaded');
  });

  it('refreshes the saved limits when the server rejects an outdated selection', () => {
    fileService.getSizeLimits.and.returnValue(of({ maxFileSizeMiB: 1, maxBatchSizeMiB: 1 }));
    fileService.upload.and.returnValue(throwError(() => new HttpErrorResponse({
      status: 413,
      error: { code: 'errorConfiguredBatchSize' }
    })));
    fixture.componentInstance.setMode(true, picker);
    fixture.detectChanges();
    selectFiles(mib, mib);
    expect(submit.disabled).toBeFalse();

    fixture.componentInstance.upload(picker);
    fixture.detectChanges();

    expect(notifications.showError).toHaveBeenCalledOnceWith('errorConfiguredBatchSize');
    expect(fileService.getSizeLimits).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.sizeLimits().maxBatchSizeMiB).toBe(1);
    expect(submit.disabled).toBeTrue();
  });
});
