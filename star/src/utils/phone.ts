import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/max';
import type { CountryCode } from 'libphonenumber-js/max';
import examples from 'libphonenumber-js/mobile/examples';
import type { Lang } from '../i18n/lang';

/**
 * The phone number asked at sign-up, for every account type: a country picker
 * (its calling code) beside the number, checked against that country's own
 * numbering plan — Egypt 010/011/012/015, Saudi 05x, the Emirates 05x, and so
 * on for every country. The API runs the same check (Google's libphonenumber
 * data, full set) and stores the number in international form.
 */

/** Countries Nagm serves first, then the rest of the Gulf and the region. */
const FIRST: CountryCode[] = ['EG', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO'];

/** A time zone tells where most people are without asking the network. */
const ZONE_COUNTRY: Record<string, CountryCode> = {
  'Africa/Cairo': 'EG', 'Asia/Riyadh': 'SA', 'Asia/Dubai': 'AE', 'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA',
  'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Baghdad': 'IQ',
  'Africa/Casablanca': 'MA', 'Africa/Tunis': 'TN', 'Africa/Algiers': 'DZ', 'Africa/Tripoli': 'LY', 'Africa/Khartoum': 'SD',
};

export const isPhoneCountry = (c: string): c is CountryCode => (getCountries() as string[]).includes(c);

/** The country to pre-select: from the browser's time zone, then its language region, else Egypt. */
export function guessPhoneCountry(): CountryCode {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone && ZONE_COUNTRY[zone]) return ZONE_COUNTRY[zone];
  } catch {
    // An old browser: fall through.
  }
  if (typeof navigator !== 'undefined') {
    for (const tag of navigator.languages ?? [navigator.language]) {
      const region = String(tag || '').split('-')[1]?.toUpperCase();
      if (region && isPhoneCountry(region)) return region;
    }
  }
  return 'EG';
}

const regionNames = (lang: Lang) => {
  try {
    return new Intl.DisplayNames([lang === 'ar' ? 'ar' : 'en'], { type: 'region' });
  } catch {
    return null;
  }
};

/** A country's name in the page language. */
export function countryName(code: CountryCode, lang: Lang): string {
  return regionNames(lang)?.of(code) ?? code;
}

export interface PhoneCountryOption { code: CountryCode; dial: string; name: string }

/** Every country with its calling code: ours first, then A–Z in the page language. */
export function phoneCountryOptions(lang: Lang): PhoneCountryOption[] {
  const names = regionNames(lang);
  const all = getCountries().map((code) => ({ code, dial: `+${getCountryCallingCode(code)}`, name: names?.of(code) ?? code }));
  const head = FIRST.map((c) => all.find((o) => o.code === c)!).filter(Boolean);
  const tail = all.filter((o) => !FIRST.includes(o.code)).sort((a, b) => a.name.localeCompare(b.name, lang));
  return [...head, ...tail];
}

/** "+20" for EG. */
export const dialCode = (code: CountryCode) => `+${getCountryCallingCode(code)}`;

/** A mobile number of that country as people write it at home ("010 01234567"), for the placeholder. */
export function phoneExample(code: CountryCode): string {
  try {
    return getExampleNumber(code, examples)?.formatNational() ?? '';
  } catch {
    return '';
  }
}

/** "+201012345678" as Egypt writes it: "010 12345678". */
export function nationalFormat(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatNational() ?? '';
}

const NOT_A_PERSON = new Set(['PREMIUM_RATE', 'TOLL_FREE', 'SHARED_COST', 'PAGER', 'UAN', 'VOICEMAIL']);

export type PhoneCheck =
  | { ok: true; e164: string; country: CountryCode }
  | { ok: false; issue: 'missing' | 'invalid' };

/**
 * The number as the chosen country reads it. One typed with + or 00 carries its
 * own country. Same rules as the API (backend/src/utils/contact.ts parseSignupPhone).
 */
/** Arabic-Indic and Persian digits to 0-9, direction marks dropped (as the API does, sheet #200). */
export const toLatinPhone = (value: string): string =>
  (value || '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim();

export function checkPhone(value: string, country: CountryCode): PhoneCheck {
  const raw = toLatinPhone(value);
  if (!raw) return { ok: false, issue: 'missing' };
  if (raw.length > 32 || /[A-Za-z]/.test(raw)) return { ok: false, issue: 'invalid' };
  const intl = /^(\+|00)/.test(raw);
  const p = parsePhoneNumberFromString(raw.replace(/^00/, '+'), intl ? undefined : country);
  if (!p || !p.isValid()) return { ok: false, issue: 'invalid' };
  const type = p.getType();
  if (type && NOT_A_PERSON.has(type)) return { ok: false, issue: 'invalid' };
  return { ok: true, e164: p.number, country: (p.country ?? country) as CountryCode };
}
