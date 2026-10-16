import { parseDateMention, type DateLocale } from '@echodump/core';
import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import type { When } from '../repository';

export interface ParsedWhen extends When {
  /** The words read as the date, as typed. */
  text: string;
}

const toDateLocale = (language: string): DateLocale => (language.startsWith('en') ? 'en' : 'pt-BR');

/** Reads dates typed in the app's language and the account's timezone (scheduling rule 3). */
export function useDateParser() {
  const { i18n } = useTranslation();
  const timeZone = useUserTimeZone();
  const locale = toDateLocale(i18n.language);
  return {
    timeZone,
    parse: (text: string): ParsedWhen | undefined =>
      parseDateMention(text, { locale, now: new Date(), timeZone }),
  };
}
