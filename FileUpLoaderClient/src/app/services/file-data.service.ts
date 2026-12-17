import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { DataFile } from '../interfaces/datafile.model';
import { PageRequest, PageResult } from '../interfaces/PaginationData';

@Injectable({ providedIn: 'root' })
export class FileDataService {
  private readonly url = '/api/File';

  constructor(private http: HttpClient) {}

  getDataFile(page: PageRequest) {
    return this.http.get<PageResult<DataFile>>(this.url, { params: { ...page } });
  }

  editDataFile(file: DataFile) {
    const { name, description, isPrivate } = file;
    return this.http.put<void>(this.url + '/' + encodeURIComponent(file.id), { name, description, isPrivate });
  }

  restoreDataFile(id: string) {
    return this.http.post<void>(this.url + '/' + encodeURIComponent(id) + '/restore', {});
  }

  deleteDataFile(id: string) {
    return this.http.delete<void>(this.url + '/' + encodeURIComponent(id));
  }
}
