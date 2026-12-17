import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';
import { UiPreferencesService } from '../services/ui-preferences.service';
import { translate } from './translations';

@Injectable({ providedIn: 'root' })
export class UiText {
  private readonly preferences = inject(UiPreferencesService);

  text(key: string): string {
    return translate(this.preferences.language(), key);
  }
}

@Pipe({ name: 'uiText', standalone: true, pure: false })
export class UiTextPipe implements PipeTransform {
  private readonly ui = inject(UiText);

  transform(key: string): string {
    return this.ui.text(key);
  }
}
