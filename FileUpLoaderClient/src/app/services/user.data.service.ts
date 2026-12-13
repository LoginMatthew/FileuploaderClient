import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PageRequest, PageResult } from '../interfaces/PaginationData';
import { AccountRole, UserModel } from '../interfaces/user.model';

@Injectable({ providedIn: 'root' })
export class UserDataService {
  private readonly url = '/api/User';

  constructor(private http: HttpClient) {}

  registerUser(user: { userName: string; password: string; role: AccountRole }) {
    return this.http.post<UserModel>(this.url + '/registration', user);
  }

  modifyUserData(id: number, role: AccountRole, newPassword?: string) {
    return this.http.put<void>(this.url + '/' + id, { role, newPassword });
  }

  deleteUser(id: number) {
    return this.http.delete<void>(this.url + '/' + id);
  }

  getAllUser(page: PageRequest) {
    return this.http.get<PageResult<UserModel>>(this.url, { params: { ...page } });
  }
}
