import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription, finalize, map, of, switchMap, throwIfEmpty, timeout } from 'rxjs';
import { ConfirmActionService } from 'src/app/shared/confirm-action.service';
import { UserModel } from 'src/app/interfaces/user.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UserDataService } from 'src/app/services/user.data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';
import { FilterOption, ListFilter } from 'src/app/shared/list-filter/list-filter.model';

type UserColumn = 'name' | 'role' | 'status' | 'updated';

@Component({
  selector: 'app-user-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-list.component.html'
})
export class UserListComponent implements OnInit, OnDestroy {
  readonly roleFilters: FilterOption[] = [
    { value: 'all', label: 'all' },
    { value: 'Pending', label: 'pending' },
    { value: 'Guest', label: 'guest' },
    { value: 'User', label: 'member' },
    { value: 'Administrator', label: 'administrator' }
  ];
  readonly noRoleFilters: FilterOption[] = [];
  currentPage = 0;
  pageSize = 10;
  sortBy: UserColumn = 'name';
  descending = false;
  workingOn: number | null = null;

  private readonly directory = signal({ users: [] as UserModel[], totalCount: 0, loading: true, error: '' });
  private filter: ListFilter = { search: '', type: 'all', descending: false };
  private request?: Subscription;

  constructor(
    private auth: AuthenticationService,
    private accounts: UserDataService,
    private notifications: NotificationService,
    private confirm: ConfirmActionService
  ) {}

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }
  get users(): UserModel[] {
    return this.directory().users;
  }
  get totalCount(): number {
    return this.directory().totalCount;
  }
  get loading(): boolean {
    return this.directory().loading;
  }
  get error(): string {
    return this.directory().error;
  }

  ngOnInit(): void {
    this.loadUsers();
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  applyFilter(filter: ListFilter): void {
    this.filter = filter;
    this.currentPage = 0;
    this.loadUsers();
  }

  changeSort(column: UserColumn): void {
    this.descending = this.sortBy === column ? !this.descending : column === 'updated';
    this.sortBy = column;
    this.currentPage = 0;
    this.loadUsers();
  }

  handlePageEvent(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadUsers();
  }

  canDelete(user: UserModel): boolean {
    return this.isAdmin && !user.deletedAt && user.id !== this.auth.userId;
  }

  approve(user: UserModel): void {
    if (!this.isAdmin || user.deletedAt || user.isApproved !== false || this.workingOn !== null) {
      return;
    }

    this.workingOn = user.id;
    this.accounts.approveUser(user.id).subscribe({
      next: () => {
        this.workingOn = null;
        this.notifications.showSuccess('userApproved');
        this.loadUsers();
      },
      error: error => {
        this.workingOn = null;
        this.notifications.showError(apiError(error, 'errorUserApprove'));
      }
    });
  }

  async changeDeletion(user: UserModel, restore = false): Promise<void> {
    if (this.workingOn !== null) {
      return;
    }

    const canChange = restore ? this.isAdmin && Boolean(user.deletedAt) : this.canDelete(user);

    if (!canChange) {
      return;
    }

    this.workingOn = user.id;

    if (!await this.confirm.confirm('account', user.userName, restore)) {
      this.workingOn = null;

      return;
    }

    const request = restore ? this.accounts.restoreUser(user.id) : this.accounts.deleteUser(user.id);
    request.pipe(finalize(() => this.workingOn = null)).subscribe({
      next: () => {
        this.notifications.showSuccess(restore ? 'userRestored' : 'userDeleted');
        this.loadUsers();
      },
      error: error => this.notifications.showError(apiError(error, restore ? 'errorUserRestore' : 'errorUserDelete'))
    });
  }

  updateAfterModification(updated: boolean): void {
    if (updated) {
      this.loadUsers();
    }
  }

  loadUsers(): void {
    this.request?.unsubscribe();
    this.directory.update(state => ({ ...state, loading: true, error: '' }));
    this.request = this.readPage(this.currentPage).pipe(
      switchMap(result => {
        const lastPage = Math.max(0, result.summary.totalPages - 1);

        if (this.currentPage <= lastPage) {
          return of(result);
        }

        this.currentPage = lastPage;

        return this.readPage(lastPage);
      }),
      timeout({ first: 15000 }),
      throwIfEmpty()
    ).subscribe({
      next: result => this.directory.set({
        users: result.listOfData,
        totalCount: result.summary.totalCount,
        loading: false,
        error: ''
      }),
      error: error => {
        const message = apiError(error, 'errorUsersLoad');
        this.directory.set({ users: [], totalCount: 0, loading: false, error: message });
        this.notifications.showError(message);
      }
    });
  }

  private readPage(page: number) {
    return this.accounts.getAllUser({
      page,
      pageSize: this.pageSize,
      selectedType: this.isAdmin ? this.filter.type : 'all',
      sortBy: this.sortBy,
      isDescendingOrder: this.descending,
      filterNameSearch: this.filter.search,
      deletedOnly: this.isAdmin && (this.filter.deletedOnly ?? false)
    }).pipe(map(result => {
      if (!Array.isArray(result?.listOfData) || !Number.isInteger(result?.summary?.totalPages)
        || !Number.isInteger(result?.summary?.totalCount)) {
        throw new Error('Invalid user directory response');
      }

      return result;
    }));
  }
}
