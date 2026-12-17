import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FilterOption, ListFilter } from './list-filter.model';

@Component({
  selector: 'app-list-filter',
  standalone: false,
  templateUrl: './list-filter.component.html'
})
export class ListFilterComponent {
  @Input() searchLabel = 'search';
  @Input() options: readonly FilterOption[] = [];
  @Input() sortLabel = 'sort';
  @Input() showSort = true;
  @Input() sortOptions: readonly FilterOption[] = [];
  @Input() allowDeleted = false;
  @Output() readonly filterChanged = new EventEmitter<ListFilter>();

  search = '';
  type = 'all';
  descending = false;
  sortBy = '';
  deletedOnly = false;

  apply(): void {
    this.filterChanged.emit({
      search: this.search.trim(),
      type: this.type,
      descending: this.descending,
      ...(this.allowDeleted ? { deletedOnly: this.deletedOnly } : {}),
      ...(this.sortOptions.length ? { sortBy: this.sortBy || this.sortOptions[0].value } : {})
    });
  }
}
