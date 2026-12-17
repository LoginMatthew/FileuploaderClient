import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription, finalize } from 'rxjs';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { NotificationService } from 'src/app/services/notification.service';
import { ConfirmActionService } from 'src/app/shared/confirm-action.service';
import { DataFile } from 'src/app/interfaces/datafile.model';
import { FileDataService } from 'src/app/services/file-data.service';
import { apiError } from 'src/app/services/api-error';
import { FilterOption, ListFilter } from 'src/app/shared/list-filter/list-filter.model';

@Component({
  selector: 'app-show-all-file',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './show-all-file.component.html'
})
export class ShowAllFileComponent implements OnInit, OnDestroy {
  readonly fileFilters: FilterOption[] = [
    { value: 'all', label: 'all' },
    { value: 'image', label: 'images' },
    { value: 'video', label: 'videos' },
    { value: 'audio', label: 'audio' }
  ];
  readonly fileSortOptions: FilterOption[] = [
    { value: 'name', label: 'name' },
    { value: 'uploader', label: 'uploader' },
    { value: 'created', label: 'createdAt' },
    { value: 'updated', label: 'updatedAt' },
    { value: 'type', label: 'type' },
    { value: 'visibility', label: 'visibility' }
  ];
  visibleFiles: DataFile[] = [];
  totalCount = 0;
  currentPage = 0;
  pageSize = 5;
  loading = true;
  error = '';
  restoringId: string | null = null;

  private filter: ListFilter = { search: '', type: 'all', descending: false };
  private request?: Subscription;

  constructor(
    private files: FileDataService,
    private auth: AuthenticationService,
    private notifications: NotificationService,
    private confirm: ConfirmActionService
  ) {}

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  ngOnInit(): void {
    this.loavisibleFiles();
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  applyFilter(filter: ListFilter): void {
    this.filter = filter;
    this.currentPage = 0;
    this.loavisibleFiles();
  }

  handlePageEvent(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loavisibleFiles();
  }

  updateAfterModification(updated: boolean): void {
    if (updated) {
      this.loavisibleFiles();
    }
  }

  async restore(file: DataFile): Promise<void> {
    if (!this.isAdmin || !file.deletedAt || this.restoringId !== null) {
      return;
    }

    this.restoringId = file.id;

    if (!await this.confirm.confirm('file', file.name, true)) {
      this.restoringId = null;

      return;
    }

    this.files.restoreDataFile(file.id).pipe(finalize(() => this.restoringId = null)).subscribe({
      next: () => {
        this.notifications.showSuccess('fileRestored');
        this.loavisibleFiles();
      },
      error: error => this.notifications.showError(apiError(error, 'errorFileRestore'))
    });
  }

  loavisibleFiles(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.request = this.files.getDataFile({
      page: this.currentPage,
      pageSize: this.pageSize,
      selectedType: this.filter.type,
      sortBy: this.filter.sortBy ?? 'name',
      isDescendingOrder: this.filter.descending,
      filterNameSearch: this.filter.search,
      deletedOnly: this.isAdmin && (this.filter.deletedOnly ?? false)
    }).subscribe({
      next: result => {
        this.totalCount = result.summary.totalCount;

        const lastPage = Math.max(0, result.summary.totalPages - 1);

        if (this.currentPage > lastPage) {
          this.currentPage = lastPage;
          queueMicrotask(() => this.loavisibleFiles());

          return;
        }

        this.visibleFiles = result.listOfData;
        this.loading = false;
      },
      error: error => {
        this.visibleFiles = [];
        this.totalCount = 0;
        this.loading = false;
        this.error = apiError(error, 'errorFilesLoad');
      }
    });
  }
}
