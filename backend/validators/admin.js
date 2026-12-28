import { z } from 'zod';
import { email, line, nullable, optional, tags, text, wholeNumber } from './common.js';

const slug = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.').max(120);
const httpsUrl = z.url({ protocol: /^https$/, error: 'Enter a full https:// address.' }).max(300);

export const password = z
  .string({ error: 'Password is required.' })
  .min(12, 'Use at least 12 characters.')
  .max(200, 'Use 200 characters or fewer.');

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required.').max(200) });
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1, 'Enter your current password.').max(200), newPassword: password });

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).default(''),
  status: z.string().trim().max(40).default(''),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  from: optional(z.coerce.date()),
  to: optional(z.coerce.date()),
  minExperience: optional(z.coerce.number().int().min(0).max(60)),
  vacancyId: optional(z.uuid()),
});

export const leadUpdate = (statuses) =>
  z
    .object({
      status: z.enum(statuses, { error: 'Unknown status.' }).optional(),
      notes: nullable(text('Notes', { min: 0, max: 10000 })),
    })
    .refine((v) => v.status !== undefined || v.notes !== undefined, 'Nothing to update.');

export const postSchema = z.object({
  title: line('Title', { max: 160 }),
  slug: optional(slug),
  excerpt: line('Summary', { min: 20, max: 320 }),
  body: text('Article', { min: 50, max: 60000 }),
  category: z.enum(['IT Recruitment Trends', 'HR Outsourcing', 'Talent Acquisition', 'Workforce Management', 'Technology Careers'], {
    error: 'Choose a category.',
  }),
  metaTitle: nullable(line('Search title', { max: 70 })),
  metaDescription: nullable(line('Search description', { max: 170 })),
  authorName: nullable(line('Author name', { max: 120 })),
  authorTitle: nullable(line('Author title', { max: 120 })),
  authorUrl: nullable(httpsUrl),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

export const jobSchema = z
  .object({
    title: line('Job title', { max: 160 }),
    slug: optional(slug),
    hiringOrganization: nullable(line('Hiring organisation')),
    summary: line('Summary', { min: 20, max: 320 }),
    description: text('Description', { min: 50, max: 30000 }),
    skills: tags('Skills', { min: 1 }),
    employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACTOR', 'TEMPORARY', 'INTERN']).default('FULL_TIME'),
    workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('ONSITE'),
    city: nullable(line('City', { max: 120 })),
    region: nullable(line('State or region', { max: 120 })),
    country: z.string({ error: 'Country is required.' }).trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Use a two-letter country code, for example IN.'),
    experienceMin: nullable(wholeNumber('Minimum experience', { min: 0, max: 60 })),
    experienceMax: nullable(wholeNumber('Maximum experience', { min: 0, max: 60 })),
    openings: wholeNumber('Openings', { min: 1, max: 1000 }).default(1),
    status: z.enum(['DRAFT', 'OPEN', 'CLOSED']).default('DRAFT'),
    validThrough: nullable(z.coerce.date({ error: 'Enter a valid closing date.' })),
  })
  .superRefine((v, ctx) => {
    if (v.workMode !== 'REMOTE' && !v.city) ctx.addIssue({ code: 'custom', path: ['city'], message: 'City is required unless the role is remote.' });
    if (v.experienceMin != null && v.experienceMax != null && v.experienceMax < v.experienceMin) {
      ctx.addIssue({ code: 'custom', path: ['experienceMax'], message: 'Maximum must not be lower than the minimum.' });
    }
  });

const role = z.enum(['SUPER_ADMIN', 'RECRUITER', 'HR_MANAGER', 'EDITOR'], { error: 'Choose a role.' });
export const createUserSchema = z.object({ name: line('Name', { max: 120 }), email, role, password });
export const updateUserSchema = z.object({
  name: line('Name', { max: 120 }).optional(),
  role: role.optional(),
  isActive: z.boolean().optional(),
  password: password.optional(),
});
export const idParam = z.uuid();
