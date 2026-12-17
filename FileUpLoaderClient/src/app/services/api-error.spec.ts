import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { apiError } from './api-error';

describe('apiError', () => {
  it('distinguishes quota and permission failures from timeouts and network errors', () => {
    expect(apiError(new HttpErrorResponse({ status: 429, error: { code: 'errorDailyQuota' } }), 'uploadFailed'))
      .toBe('errorDailyQuota');
    expect(apiError(new HttpErrorResponse({ status: 403 }), 'uploadFailed')).toBe('errorPermission');
    expect(apiError(new HttpErrorResponse({ status: 0 }), 'errorSignIn')).toBe('errorNetwork');
    expect(apiError(new TimeoutError(), 'errorSettingsLoad')).toBe('errorTimeout');
  });

  it('shows a translated fallback in place of arbitrary backend text', () => {
    const error = new HttpErrorResponse({ status: 500, error: { detail: 'Internal exception detail' } });
    expect(apiError(error, 'errorAuditLoad')).toBe('errorAuditLoad');
  });
});
