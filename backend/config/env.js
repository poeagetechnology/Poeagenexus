import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const list = z
  .string()
  .default('')
  .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean));

// Vercel has no permanent disk and puts exactly one proxy in front of the API.
const onVercel = Boolean(process.env.VERCEL);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default(onVercel ? 'production' : 'development'),
    PORT: z.coerce.number().int().default(4000),
    DATABASE_URL: z.string({ error: 'required: connect a PostgreSQL database' }).min(1, 'required: connect a PostgreSQL database'),
    DATABASE_URL_POOLED: z.string().default(''),
    SITE_ORIGINS: list,
    TRUST_PROXY: z.coerce.number().int().min(0).default(onVercel ? 1 : 0),
    SESSION_HOURS: z.coerce.number().positive().max(72).default(8),
    RESUME_STORAGE: z.enum(['local', 's3', 'blob']).default(onVercel ? 'blob' : 'local'),
    RESUME_DIR: z.string().default('./uploads'),
    BLOB_STORE_ID: z.string().default(''),
    BLOB_READ_WRITE_TOKEN: z.string().default(''),
    S3_ENDPOINT: z.string().default(''),
    S3_REGION: z.string().default('auto'),
    S3_BUCKET: z.string().default(''),
    S3_ACCESS_KEY_ID: z.string().default(''),
    S3_SECRET_ACCESS_KEY: z.string().default(''),
    SMTP_HOST: z.string().default(''),
    SMTP_PORT: z.coerce.number().int().default(587),
    SMTP_USER: z.string().default(''),
    SMTP_PASS: z.string().default(''),
    MAIL_FROM: z.string().default(''),
    NOTIFY_EMAILS: list,
    RATE_LIMIT_DISABLED: z.enum(['true', 'false']).default('false'),
  })
  .superRefine((v, ctx) => {
    const need = (cond, key, message) => {
      if (cond) ctx.addIssue({ code: 'custom', path: [key], message });
    };
    need(v.NODE_ENV === 'production' && !v.SITE_ORIGINS.length, 'SITE_ORIGINS', 'required in production');
    need(v.NODE_ENV === 'production' && v.RATE_LIMIT_DISABLED === 'true', 'RATE_LIMIT_DISABLED', 'cannot be used in production');
    need(v.SMTP_HOST && !v.MAIL_FROM, 'MAIL_FROM', 'required when SMTP_HOST is set');
    need(onVercel && v.RESUME_STORAGE === 'local', 'RESUME_STORAGE', 'files on disk are lost on Vercel; use blob or s3');
    need(v.RESUME_STORAGE === 'blob' && !v.BLOB_STORE_ID && !v.BLOB_READ_WRITE_TOKEN, 'BLOB_STORE_ID', 'required for résumés: connect a private Blob store');
    if (v.RESUME_STORAGE === 's3') {
      for (const key of ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']) {
        need(!v[key], key, 'required when RESUME_STORAGE=s3');
      }
    }
  });

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  console.error(`Invalid environment configuration:\n${lines.join('\n')}`);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
  resumeDir: path.resolve(backendRoot, parsed.data.RESUME_DIR),
};
