import { Component, input } from '@angular/core';
import { UiTextPipe } from './ui-text.pipe';

@Component({
  selector: 'app-loading-indicator',
  imports: [UiTextPipe],
  template: `
    <span class="d-inline-flex align-items-center gap-2" role="status">
      <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
      {{ label() | uiText }}
    </span>
  `
})
export class LoadingIndicatorComponent {
  readonly label = input('loading');
}
