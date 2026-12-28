import { z } from 'zod';

// Control characters have no place in form input; keep tab/newline in long text.
/* eslint-disable no-control-regex */
const stripAll = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim() : v);
const stripKeepLines = (v) =>
  typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim() : v;
/* eslint-enable no-control-regex */

export const line = (label, { min = 1, max = 160 } = {}) =>
  z.preprocess(
    stripAll,
    z
      .string({ error: `${label} is required.` })
      .min(min, min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`)
      .max(max, `${label} must be ${max} characters or fewer.`),
  );

export const text = (label, { min = 1, max = 5000 } = {}) =>
  z.preprocess(
    stripKeepLines,
    z
      .string({ error: `${label} is required.` })
      .min(min, min <= 1 ? `${label} is required.` : `${label} needs a little more detail (at least ${min} characters).`)
      .max(max, `${label} must be ${max} characters or fewer.`),
  );

const emptyToUndefined = (v) => (v === '' || v === null ? undefined : v);
export const optional = (schema) => z.preprocess(emptyToUndefined, schema.optional());
// For admin edits: an empty value clears the column.
export const nullable = (schema) => z.preprocess((v) => (v === '' ? null : v), schema.nullable().optional());

export const email = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
  z.string({ error: 'Email is required.' }).min(1, 'Email is required.').max(254).pipe(z.email('Enter a valid email address.')),
);

export const phone = z.preprocess(
  stripAll,
  z
    .string({ error: 'Phone number is required.' })
    .min(1, 'Phone number is required.')
    .max(32, 'Enter a valid phone number.')
    .regex(/^\+?[\d\s().-]+$/, 'Enter a valid phone number.')
    .refine((v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15;
    }, 'Enter a valid phone number, including the country code.'),
);

// Accepts an array, repeated fields or a comma-separated string.
export const tags = (label, { min = 0, max = 30 } = {}) =>
  z.preprocess(
    (v) => {
      const raw = Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [];
      return [...new Set(raw.map((s) => stripAll(String(s))).filter(Boolean))];
    },
    z.array(z.string().max(60, `Each entry in ${label.toLowerCase()} must be 60 characters or fewer.`))
      .min(min, `${label} is required.`)
      .max(max, `Add at most ${max} entries.`),
  );

export const consent = z.preprocess(
  (v) => v === true || v === 'true' || v === 'on',
  z.literal(true, { error: 'Please confirm that you agree to the privacy policy.' }),
);

export const wholeNumber = (label, { min, max }) =>
  z.preprocess(
    (v) => (v === '' || v === null ? undefined : v),
    z.coerce
      .number({ error: `${label} is required.` })
      .int(`${label} must be a whole number.`)
      .min(min, `${label} must be ${min} or more.`)
      .max(max, `${label} must be ${max} or fewer.`),
  );
