import { Pipe, PipeTransform, inject } from '@angular/core';
import { UiPreferencesService } from '../services/ui-preferences.service';

@Pipe({ name: 'uiDate', standalone: true, pure: false })
export class UiDatePipe implements PipeTransform {
  private readonly preferences = inject(UiPreferencesService);
  private language?: string;
  private format?: Intl.DateTimeFormat;

  transform(value: string | Date | null | undefined): string {
    if (!value) return '';
    const language = this.preferences.language();
    if (!this.format || this.language !== language) {
      this.format = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'UTC' });
      this.language = language;
    }
    const timestamp = typeof value === 'string' && !/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value + 'Z' : value;
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? '' : this.format.format(date);
  }
}
