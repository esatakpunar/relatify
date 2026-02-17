import en from './dictionaries/en.json';
import tr from './dictionaries/tr.json';
import de from './dictionaries/de.json';
import es from './dictionaries/es.json';

export type Locale = 'en' | 'tr' | 'de' | 'es';

export type Dictionary = typeof en;

const dictionaries = {
  en,
  tr,
  de,
  es,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] || dictionaries.en;
}

export function getNestedTranslation(
  dict: Dictionary,
  key: string
): string {
  const keys = key.split('.');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let value: any = dict;

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }

  return typeof value === 'string' ? value : key;
}
