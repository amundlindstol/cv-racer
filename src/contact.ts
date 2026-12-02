/**
 * Contact details, kept out of the HTML, the sitemap and the structured data.
 *
 * They are stored scrambled (XOR with a key, hex) so the email address and the
 * phone number never appear as plain text in the source or the built bundle,
 * and they only become links after a real click. This stops simple scrapers
 * and search engines; a person with a browser sees them as normal.
 */
const KEY = 'lindstol-dev';
const EMAIL = '0d05070a17071b034124021b0d00024a101b02';
const PHONE = '475d5950444c5f5519535c';

const decode = (hex: string) =>
  hex
    .match(/../g)!
    .map((h, i) => String.fromCharCode(parseInt(h, 16) ^ KEY.charCodeAt(i % KEY.length)))
    .join('');

export interface Contact {
  email: string;
  phone: string;
  /** Phone number grouped for reading. */
  phoneLabel: string;
}

/** Only call this from a click handler. */
export function revealContact(e: Event): Contact | null {
  if (!e.isTrusted) return null; // scripted clicks get nothing
  const phone = decode(PHONE);
  return {
    email: decode(EMAIL),
    phone,
    phoneLabel: phone.replace(/^(\+47)(\d{3})(\d{2})(\d{3})$/, '$1 $2 $3 $4'),
  };
}

export const PUBLIC_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/potet/' },
  { label: 'GitHub', href: 'https://github.com/amundlindstol' },
] as const;
