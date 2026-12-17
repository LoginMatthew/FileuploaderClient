import type { Language } from '../../interfaces/user.model';
import { de } from './de';
import { en } from './en';
import type { TranslationCatalog, TranslationKey } from './en';
import { fr } from './fr';
import { hu } from './hu';
import { ja } from './ja';

const catalogs = { en, hu, de, ja, fr } satisfies Record<Language, TranslationCatalog>;

export const translationKeys: readonly string[] = Object.keys(en);

export function hasTranslation(key: string): key is TranslationKey {
  return Object.hasOwn(en, key);
}

export function translate(language: Language, key: string): string {
  return hasTranslation(key) ? catalogs[language][key] : key;
}
