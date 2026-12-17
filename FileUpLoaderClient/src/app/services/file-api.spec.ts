import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileService } from './file.service';

describe('FileService API contract', () => {
  let files: FileService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    files = TestBed.inject(FileService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends one multipart request with private visibility and custom metadata', () => {
    const file = new File(['report'], 'report.txt', { type: 'text/plain' });
    const details = { name: ' Report ', description: ' Monthly summary ' };
    files.upload([file], true, details).subscribe();

    const call = http.expectOne({ method: 'POST', url: '/api/File' });
    expect(call.request.body.getAll('files')).toEqual([file]);
    expect(call.request.body.get('isPrivate')).toBe('true');
    expect(call.request.body.get('name')).toBe('Report');
    expect(call.request.body.get('description')).toBe('Monthly summary');
    expect(call.request.headers.has('Content-Type')).toBeFalse();
    call.flush([{ id: 'stored-id' }]);
  });

  it('passes multiple files without single-file metadata and downloads by response id', () => {
    const first = new File(['first'], 'first.txt');
    const second = new File(['second'], 'second.txt');
    const result = jasmine.createSpy('download');
    files.upload([first, second], false).subscribe(uploaded =>
      files.getContent(uploaded[0].id).subscribe(result));

    const upload = http.expectOne({ method: 'POST', url: '/api/File' });
    expect(upload.request.body.getAll('files')).toEqual([first, second]);
    expect(upload.request.body.get('isPrivate')).toBe('false');
    expect(upload.request.body.has('name')).toBeFalse();
    expect(upload.request.body.has('description')).toBeFalse();
    upload.flush([{ id: 'stored-id' }]);

    const download = http.expectOne({ method: 'GET', url: '/api/File/stored-id/content?preview=false' });
    expect(download.request.responseType).toBe('blob');
    const content = new Blob(['first'], { type: 'application/octet-stream' });
    download.flush(content);
    expect(result).toHaveBeenCalledOnceWith(content);
  });
});
