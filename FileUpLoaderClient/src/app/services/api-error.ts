import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { hasTranslation } from '../shared/translations';

export function apiError(error: unknown, fallback: string): string {
  if (error instanceof TimeoutError) return 'errorTimeout';
  if (!(error instanceof HttpErrorResponse)) return fallback;

  const body = error.error;
  const code = body?.code;
  if (typeof code === 'string' && code.startsWith('error') && hasTranslation(code)) return code;
  if (code === 'errorUploadLimits' || error.status === 413) return 'uploadLimits';

  if (error.status === 0)
    return body?.name === 'TimeoutError' || body?.type === 'timeout' ? 'errorTimeout' : 'errorNetwork';
  if (error.status === 502 || error.status === 503) return 'errorNetwork';
  if (error.status === 504) return 'errorTimeout';
  if (error.status === 401)
    return fallback === 'errorSignIn' ? 'errorInvalidCredentials' : 'errorSessionExpired';
  if (error.status === 403) return 'errorPermission';
  if (error.status === 429) return 'errorTooManyRequests';
  if (body?.errors) return 'errorValidation';
  return fallback;
}
