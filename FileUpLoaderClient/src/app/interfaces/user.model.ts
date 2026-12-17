import { AuthenticatedResponse } from './AuthenticatedResponse.model';

export type AccountRole = AuthenticatedResponse['role'];
export type Language = 'en' | 'hu' | 'de' | 'ja' | 'fr';
export type Theme = 'light' | 'dark';

export interface UserModel {
  id: number;
  userName: string;
  roles: AccountRole | null;
  displayName: string | null;
  isApproved: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface ProfilePreferences {
  displayName: string | null;
  birthName: string | null;
  language: Language;
  theme: Theme;
}

export interface Profile extends ProfilePreferences {
  id: number;
  userName: string;
  role: AccountRole;
  email: string | null;
}
