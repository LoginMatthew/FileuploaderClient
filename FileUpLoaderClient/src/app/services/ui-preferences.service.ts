import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Language, Theme } from '../interfaces/user.model';

export const languages: ReadonlyArray<{value: Language; label: string}> = [
  {value: 'en', label: 'English'}, {value: 'hu', label: 'Magyar'},
  {value: 'de', label: 'Deutsch'}, {value: 'ja', label: '日本語'}, {value: 'fr', label: 'Français'}
];

@Injectable({ providedIn: 'root' })
export class UiPreferencesService {
  private readonly document = inject(DOCUMENT);
  private readonly currentLanguage = signal<Language>('en');
  private readonly currentTheme = signal<Theme>('light');
  readonly language = this.currentLanguage.asReadonly();
  readonly theme = this.currentTheme.asReadonly();
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    this.apply(localStorage.getItem('fileuploader.language'), localStorage.getItem('fileuploader.theme'));
  }

  apply(language: string | null, theme: string | null): void {
    this.setLanguage(languages.find(option => option.value === language)?.value ?? 'en');
    this.setTheme(theme === 'dark' ? 'dark' : 'light');
  }

  setLanguage(language: Language): void {
    this.currentLanguage.set(language);
    this.document.documentElement.lang = language;
    localStorage.setItem('fileuploader.language', language);
  }

  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    this.document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('fileuploader.theme', theme);
  }
}
