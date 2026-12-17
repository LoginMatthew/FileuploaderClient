import { HttpErrorResponse } from '@angular/common/http';
import { apiError } from '../../services/api-error';
import { languages } from '../../services/ui-preferences.service';
import { translate, translationKeys } from './index';

describe('Translations', () => {
  it('covers every interface and error key in each selectable language', () => {
    for (const { value: language } of languages) {
      for (const key of translationKeys) {
        const message = translate(language, key);

        expect(message.trim()).withContext(language + ': ' + key).not.toBe('');
        expect(message).withContext(language + ': ' + key).not.toBe(key);
      }
    }
  });

  it('keeps the same substitution fields when translating messages', () => {
    const placeholders = (message: string) => (message.match(/\{[^{}]+\}/g) ?? []).sort();

    for (const { value: language } of languages) {
      for (const key of translationKeys) {
        expect(placeholders(translate(language, key)))
          .withContext(language + ': ' + key)
          .toEqual(placeholders(translate('en', key)));
      }
    }
  });

  it('translates a recognized API error in all five languages', () => {
    const response = new HttpErrorResponse({ status: 413, error: { code: 'errorConfiguredFileSize' } });
    const key = apiError(response, 'uploadFailed');
    const messages = languages.map(({ value }) => translate(value, key));

    expect(key).toBe('errorConfiguredFileSize');
    expect(new Set(messages).size).toBe(5);
  });

  it('returns an unknown translation key as text', () => {
    expect(translate('fr', 'missingLabel')).toBe('missingLabel');
    expect(translate('fr', 'constructor')).toBe('constructor');
  });
});
