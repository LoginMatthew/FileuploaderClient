import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DataFile } from '../interfaces/datafile.model';

export const uploadLimits = {
  fileBytes: 25 * 1024 * 1024,
  batchBytes: 100 * 1024 * 1024,
  fileCount: 10
};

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

  static validateUpload(files: readonly File[]): string | undefined {
    if (files.length === 0)
      return 'Choose at least one file.';

    if (files.some(file => file.size === 0))
      return 'Empty files cannot be uploaded.';

    if (files.length > uploadLimits.fileCount || files.some(file => file.size > uploadLimits.fileBytes)
      || files.reduce((sum, file) => sum + file.size, 0) > uploadLimits.batchBytes)
      return 'Maximum 10 files, 25 MiB per file and 100 MiB per upload.';

    return undefined;
  }
}
