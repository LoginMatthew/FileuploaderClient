import { HttpErrorResponse } from '@angular/common/http';

export function apiError(error: HttpErrorResponse, fallback: string): string {
  if (error.status === 413)
    return 'Maximum 10 files, 25 MiB per file and 100 MiB per upload.';

  if (error.status === 429)
    return 'Too many requests. Please try again in a minute.';

  if (error.status === 403)
    return 'You do not have permission for this action.';

  const validation = error.error?.errors as Record<string, string[]> | undefined;
  return error.error?.detail ?? (validation && Object.values(validation)[0]?.[0]) ?? error.error?.title ?? fallback;
}
