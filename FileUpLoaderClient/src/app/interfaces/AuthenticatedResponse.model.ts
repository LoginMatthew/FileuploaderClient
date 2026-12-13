export interface AuthenticatedResponse {
  token: string;
  expiresAt: string;
  id: number;
  userName: string;
  role: 'Guest' | 'User' | 'Administrator';
}
