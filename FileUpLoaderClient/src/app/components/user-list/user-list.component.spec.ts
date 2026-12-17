import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NEVER, Subject, of, throwError } from 'rxjs';
import { PageResult } from '../../interfaces/PaginationData';
import { UserModel } from '../../interfaces/user.model';
import { AuthenticationService } from '../../services/authentication.service';
import { UserDataService } from '../../services/user.data.service';
import { AppModule } from '../../app.module';
import { ConfirmActionService } from '../../shared/confirm-action.service';
import { UserListComponent } from './user-list.component';

describe('UserListComponent', () => {
  let admin: boolean;
  let getUsers: jasmine.Spy;
  let approveUser: jasmine.Spy;
  let restoreUser: jasmine.Spy;
  let confirm: jasmine.Spy;
  const summary = { totalCount: 1, totalPages: 1, actualPage: 0 };
  const entry = { id: 2, userName: 'other', displayName: null, roles: null, isApproved: null };

  beforeEach(() => {
    admin = false;
    getUsers = jasmine.createSpy('getAllUser').and.returnValue(of({ summary, listOfData: [entry] }));
    approveUser = jasmine.createSpy('approveUser').and.returnValue(of(undefined));
    restoreUser = jasmine.createSpy('restoreUser').and.returnValue(of(undefined));
    confirm = jasmine.createSpy('confirm').and.resolveTo(false);
    TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        { provide: AuthenticationService, useValue: { isAdmin: () => admin, userId: 1 } },
        { provide: UserDataService, useValue: { getAllUser: getUsers, approveUser, restoreUser } },
        { provide: ConfirmActionService, useValue: { confirm } }
      ]
    });
  });

  it('preserves hidden roles and suppresses role filtering for ordinary accounts', () => {
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    fixture.componentInstance.applyFilter({ type: 'Administrator', search: '', descending: false });
    expect(getUsers.calls.mostRecent().args[0].selectedType).toBe('all');
    expect(fixture.componentInstance.users[0].roles).toBeNull();
    fixture.componentInstance.approve({ ...entry, isApproved: false });
    expect(approveUser).not.toHaveBeenCalled();
  });

  it('sorts from a column header, retains the filter and returns to the first page', () => {
    admin = true;
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.applyFilter({ type: 'Pending', search: 'other', descending: false });
    component.handlePageEvent({ pageIndex: 2, pageSize: 1, length: 10 });
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('thead th:nth-child(3)') as HTMLTableCellElement;
    const button = header.querySelector('button')!;
    button.click();
    fixture.detectChanges();
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(getUsers.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({
      page: 0, sortBy: 'status', isDescendingOrder: false, selectedType: 'Pending', filterNameSearch: 'other'
    }));

    button.click();
    fixture.detectChanges();
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(getUsers.calls.mostRecent().args[0].isDescendingOrder).toBeTrue();
  });

  it('lets an administrator approve a pending account and reloads the list', () => {
    admin = true;
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    fixture.componentInstance.approve({ ...entry, isApproved: false });
    expect(approveUser).toHaveBeenCalledOnceWith(2);
    expect(getUsers.calls.count()).toBe(2);
  });

  it('sends the deleted filter and restores only after administrator confirmation', async () => {
    admin = true;
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const deleted = { ...entry, deletedAt: '2026-12-13T12:00:00Z' };

    component.applyFilter({ type: 'all', search: 'other', descending: false, deletedOnly: true });
    expect(getUsers.calls.mostRecent().args[0].deletedOnly).toBeTrue();
    await component.changeDeletion(deleted, true);
    expect(confirm).toHaveBeenCalledOnceWith('account', 'other', true);
    expect(restoreUser).not.toHaveBeenCalled();

    confirm.and.resolveTo(true);
    await component.changeDeletion(deleted, true);
    expect(restoreUser).toHaveBeenCalledOnceWith(deleted.id);
  });

  it('renders rows from an asynchronous request and removes the spinner', async () => {
    const response = new Subject<PageResult<UserModel>>();
    getUsers.and.returnValue(response);
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.autoDetectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-loading-indicator')).not.toBeNull();

    fixture.ngZone!.runOutsideAngular(() => {
      response.next({ summary, listOfData: [entry] });
      response.complete();
    });
    await fixture.whenStable();

    expect(page.querySelector('app-loading-indicator')).toBeNull();
    expect(page.querySelector('tbody')?.textContent).toContain('other');
  });

  it('ends a stalled request and lets the user retry', fakeAsync(() => {
    getUsers.and.returnValue(NEVER);
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    tick(15000);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('too long');

    getUsers.and.returnValue(of({ summary, listOfData: [entry] }));
    page.querySelector<HTMLButtonElement>('.alert + button')?.click();
    fixture.detectChanges();

    expect(page.querySelector('tbody')?.textContent).toContain('other');
  }));

  it('shows a load failure separately from an empty list', () => {
    getUsers.and.returnValue(throwError(() => ({ status: 500 })));
    const fixture = TestBed.createComponent(UserListComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be loaded');
  });
});
