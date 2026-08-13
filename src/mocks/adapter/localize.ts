import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';

import type { LocalizedText, LocalizedValue } from './fixtures.types';

/**
 * Collapses a multi-locale fixture value to one string, which is the adapter's whole reason for
 * existing between the fixtures and the domain models: a real backend resolves `Accept-Language`
 * before it responds, and nothing downstream should ever see a `{ en, uk }` object.
 */
export function localize(value: LocalizedText, locale: Locale): string {
  // Falls back rather than throwing: a missing translation should degrade to English, not 500.
  return value[locale] || value[routing.defaultLocale];
}

/** Spec values are usually locale-neutral ("6.7″ OLED"); pass those through untouched. */
export function localizeValue(value: LocalizedValue, locale: Locale): string {
  return typeof value === 'string' ? value : localize(value, locale);
}
