import { beforeEach, describe, expect, it } from 'vitest';
import i18n, { LANGUAGE_STORAGE_KEY, applyDocumentLanguage } from '../i18n/index.js';

describe('Nasaq localization', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('switches document language and direction', async () => {
    await i18n.changeLanguage('ar');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');

    await i18n.changeLanguage('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('persists manual language selection', async () => {
    await i18n.changeLanguage('ar');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ar');
  });

  it('provides Arabic and English component metadata', () => {
    expect(i18n.t('names.button', { ns: 'components', lng: 'en' })).toBe('Button');
    expect(i18n.t('names.button', { ns: 'components', lng: 'ar' })).toBe('الزر');
  });

  it('restores LTR through the document helper', () => {
    applyDocumentLanguage('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
