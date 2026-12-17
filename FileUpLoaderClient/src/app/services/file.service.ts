import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { timeout } from 'rxjs';
import { DataFile } from '../interfaces/datafile.model';
import { UploadSizeLimits } from '../interfaces/upload-size-limits';

@Injectable({ providedIn: 'root' })
export class FileService {
  private readonly url = '/api/File';

  constructor(private http: HttpClient) {}

  upload(files: readonly File[], isPrivate: boolean, details?: { name: string; description: string }) {
    const form = new FormData();
    files.forEach(file => form.append('files', file));
    form.append('isPrivate', String(isPrivate));

    if (details) {
      if (details.name.trim())
        form.append('name', details.name.trim());

      if (details.description.trim())
        form.append('description', details.description.trim());
    }

    return this.http.post<DataFile[]>(this.url, form);
  }

  getContent(id: string, preview = false) {
    return this.http.get(this.url + '/' + encodeURIComponent(id) + '/content', {
      params: { preview },
      responseType: 'blob'
    });
  }

  getSizeLimits() {
    return this.http.get<UploadSizeLimits>('/api/System/upload-limits').pipe(timeout({ first: 15000 }));
  }
}
