import { Component, OnDestroy, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { UserModel } from 'src/app/interfaces/user.model';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { UserDataService } from 'src/app/services/user.data.service';
import { NotificationService } from 'src/app/services/notification.service';
import { apiError } from 'src/app/services/api-error';

@Component({
  selector: 'app-user-list',
  standalone: false,
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit, OnDestroy {
  readonly displayedColumns = ['UserName', 'Roles', 'options'];
  users: UserModel[] = [];
  filterName = 'All Users';
  userNameSearch = '';
  isDescendingOrder = false;
  totalCount = 0;
  currentPage = 0;
  pageSize = 10;
  private selectedType = 'all';
  private request?: Subscription;

  constructor(private auth: AuthenticationService, private accounts: UserDataService,
    private notifications: NotificationService) {}

  get isAdmin(): boolean { return this.auth.isAdmin(); }

  ngOnInit(): void { this.loadUsers(); }
  ngOnDestroy(): void { this.request?.unsubscribe(); }

  getAllData(): void { this.getFilterTypeUser('all'); }

  getFilterTypeUser(role: string): void {
    this.selectedType = role;
    this.filterName = role === 'all' ? 'All Users' : role;
    this.getFilterNameData();
  }

  getFilterNameData(): void {
    this.currentPage = 0;
    this.loadUsers();
  }

  setSort(descending: boolean): void {
    this.isDescendingOrder = descending;
    this.getFilterNameData();
  }

  handlePageEvent(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadUsers();
  }

  canDelete(user: UserModel): boolean {
    return this.isAdmin && user.id !== this.auth.userId;
  }

  deleteUser(user: UserModel): void {
    if (!this.canDelete(user) || !window.confirm('Delete the account for ' + user.userName + '?'))
      return;

    this.accounts.deleteUser(user.id).subscribe({
      next: () => {
        this.notifications.showSuccess('User deleted.');
        this.loadUsers();
      },
      error: error => this.notifications.showError(apiError(error, 'The user could not be deleted.'))
    });
  }

  updateAfterModification(updated: boolean): void {
    if (updated)
      this.loadUsers();
  }

  private loadUsers(): void {
    this.request?.unsubscribe();
    this.request = this.accounts.getAllUser({
      page: this.currentPage,
      pageSize: this.pageSize,
      selectedType: this.selectedType,
      isDescendingOrder: this.isDescendingOrder,
      filterNameSearch: this.userNameSearch.trim()
    }).subscribe({
      next: result => {
        this.totalCount = result.summary.totalCount;
        const lastPage = Math.max(0, result.summary.totalPages - 1);
        if (this.currentPage > lastPage) {
          this.currentPage = lastPage;
          queueMicrotask(() => this.loadUsers());
        }
        else {
          this.users = result.listOfData;
        }
      },
      error: error => this.notifications.showError(apiError(error, 'The users could not be loaded.'))
    });
  }
}
