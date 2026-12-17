import { Injectable, effect, inject } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { UiPreferencesService } from '../services/ui-preferences.service';
import { UiText } from './ui-text.pipe';

@Injectable()
export class LocalizedPaginator extends MatPaginatorIntl {
  private readonly ui = inject(UiText);
  private readonly preferences = inject(UiPreferencesService);

  constructor() {
    super();
    effect(() => {
      this.itemsPerPageLabel = this.ui.text('itemsPerPage');
      this.nextPageLabel = this.ui.text('nextPage');
      this.previousPageLabel = this.ui.text('previousPage');
      this.firstPageLabel = this.ui.text('firstPage');
      this.lastPageLabel = this.ui.text('lastPage');
      this.changes.next();
    });
  }

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    const number = new Intl.NumberFormat(this.preferences.language());
    const first = pageSize > 0 && length > 0 ? Math.min(page * pageSize + 1, length) : 0;
    const last = Math.min(first + pageSize - 1, length);
    const range = first ? number.format(first) + '–' + number.format(last) : number.format(0);
    return this.ui.text('pageRange').replace('{range}', range).replace('{total}', number.format(length));
  };
}
