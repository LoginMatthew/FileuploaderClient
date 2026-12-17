import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageEvent } from '@angular/material/paginator';
import { Subscription, finalize } from 'rxjs';
import { apiError } from '../../services/api-error';
import { AuditEntry } from '../../interfaces/audit-entry.model';
import { SystemService } from '../../services/system.service';
import { ListFilter } from '../../shared/list-filter/list-filter.model';
import { translationKeys } from '../../shared/translations';
import { UiText } from '../../shared/ui-text.pipe';

const columns = [
  { key: 'time', label: 'time' },
  { key: 'actor', label: 'actor' },
  { key: 'action', label: 'actions' },
  { key: 'target', label: 'target' },
  { key: 'files', label: 'fileCount' }
] as const;
type AuditColumn = (typeof columns)[number]['key'];
const actionKeys = translationKeys.filter(key => key.includes('.'));

@Component({
  selector: 'app-audit-log',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './audit-log.component.html'
})
export class AuditLogComponent implements OnInit {
  readonly columns = columns;
  sortBy: AuditColumn = 'time';
  descending = true;
  search = '';
  error = '';
  loading = false;
  entries: AuditEntry[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  private request?: Subscription;
  private readonly destroyRef = inject(DestroyRef);

  constructor(private system: SystemService, private ui: UiText) {}

  ngOnInit(): void {
    this.load();
  }

  applyFilter(filter: ListFilter): void {
    this.search = filter.search;
    this.loadFirstPage();
  }

  changeSort(column: AuditColumn): void {
    this.descending = this.sortBy === column ? !this.descending : column === 'time';
    this.sortBy = column;
    this.loadFirstPage();
  }

  changePage(event: PageEvent): void {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.load();
  }

  loadFirstPage(): void {
    this.page = 0;
    this.load();
  }

  load(): void {
    this.request?.unsubscribe();
    this.error = '';
    this.loading = true;

    const search = this.search.toLowerCase();
    const actionMatches = search
      ? actionKeys.filter(key => this.ui.text(key).toLowerCase().includes(search))
      : [];

    this.request = this.system.audit({
      page: this.page,
      pageSize: this.pageSize,
      sortBy: this.sortBy,
      isDescendingOrder: this.descending,
      filterNameSearch: this.search,
      actionMatches
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading = false)
    ).subscribe({
      next: result => {
        this.entries = result.listOfData;
        this.total = result.summary.totalCount;
      },
      error: error => {
        this.error = apiError(error, 'errorAuditLoad');
        this.entries = [];
        this.total = 0;
      }
    });
  }
}
