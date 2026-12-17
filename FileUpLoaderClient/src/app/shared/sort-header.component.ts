import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiTextPipe } from './ui-text.pipe';

@Component({
  selector: 'th[appSortHeader]',
  imports: [UiTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    scope: 'col',
    '[attr.aria-sort]': 'active() ? (descending() ? "descending" : "ascending") : null'
  },
  template: `
    <button type="button" class="btn btn-link p-0 text-body text-decoration-none text-start fw-semibold d-inline-flex align-items-center gap-2"
      (click)="sortRequested.emit()">
      {{ label() | uiText }}
      <i class="bi" [class.bi-arrow-down-up]="!active()"
        [class.bi-arrow-up]="active() && !descending()" [class.bi-arrow-down]="active() && descending()"
        [class.text-body-secondary]="!active()" aria-hidden="true"></i>
    </button>
  `
})
export class SortHeaderComponent {
  readonly label = input.required<string>();
  readonly active = input(false);
  readonly descending = input(false);
  readonly sortRequested = output<void>();
}
