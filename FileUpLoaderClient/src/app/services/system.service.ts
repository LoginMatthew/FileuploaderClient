import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject, tap, timeout } from 'rxjs';
import { PageResult } from '../interfaces/PaginationData';
import { AuditEntry } from '../interfaces/audit-entry.model';
import { SystemSettings } from '../interfaces/system-settings.model';

@Injectable({ providedIn: 'root' })
export class SystemService {
  private readonly url = '/api/System';
  private readonly responseTimeout = 15000;
  private readonly savedAnnouncement = new Subject<string>();
  readonly announcementChanges = this.savedAnnouncement.asObservable();

  constructor(private http: HttpClient) {}

  announcement() {
    return this.http.get<{ message: string }>(this.url + '/announcement').pipe(timeout(this.responseTimeout));
  }

  getSettings() {
    return this.http.get<SystemSettings>(this.url + '/settings').pipe(timeout(this.responseTimeout));
  }

  saveSettings(settings: SystemSettings) {
    return this.http.put<void>(this.url + '/settings', settings).pipe(
      timeout(this.responseTimeout),
      tap(() => this.savedAnnouncement.next(settings.announcement.trim()))
    );
  }

  audit(params: {
    page: number;
    pageSize: number;
    filterNameSearch: string;
    sortBy: string;
    isDescendingOrder: boolean;
    actionMatches: readonly string[];
  }) {
    return this.http.get<PageResult<AuditEntry>>(this.url + '/audit', { params })
      .pipe(timeout(this.responseTimeout));
  }
}
