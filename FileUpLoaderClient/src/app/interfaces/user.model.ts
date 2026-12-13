import { AuthenticatedResponse } from './AuthenticatedResponse.model';

export type AccountRole = AuthenticatedResponse['role'];

export interface UserModel {
  userName: string;
  roles: AccountRole;
  id: number;
}
