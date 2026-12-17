import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PageRequest, PageResult } from '../interfaces/PaginationData';
import { AccountRole, Profile, ProfilePreferences, UserModel } from '../interfaces/user.model';

@Injectable({ providedIn: 'root' })
export class UserDataService {
  private readonly url = '/api/User';

  constructor(private http: HttpClient) {}

  registerUser(user: { userName: string; email: string; password: string; role: AccountRole }) {
    return this.http.post<UserModel>(this.url + '/registration', user);
  }

  modifyUserData(id: number, role: AccountRole | null, newPassword?: string) {
    return this.http.put<void>(this.url + '/' + id, { role, newPassword });
  }

  deleteUser(id: number) {
    return this.http.delete<void>(this.url + '/' + id);
  }

  restoreUser(id: number) {
    return this.http.post<void>(this.url + '/' + id + '/restore', {});
  }

  approveUser(id: number) {
    return this.http.post<void>(this.url + '/' + id + '/approve', {});
  }

  getProfile() {
    return this.http.get<Profile>(this.url + '/me');
  }

  updateProfile(profile: ProfilePreferences) {
    return this.http.put<void>(this.url + '/me', profile);
  }

  getAllUser(page: PageRequest) {
    return this.http.get<PageResult<UserModel>>(this.url, { params: { ...page } });
  }
}
