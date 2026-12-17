import { UploadSizeLimits } from './upload-size-limits';

export interface SystemSettings extends UploadSizeLimits {
  announcement: string;
  blockedExtensions: string;
  hourlyUploadLimit: number;
  dailyUploadLimit: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}
