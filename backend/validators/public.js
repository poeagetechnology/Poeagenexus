import { z } from 'zod';
import { consent, email, line, optional, phone, tags, text, wholeNumber } from './common.js';

export const employerEnquirySchema = z.object({
  companyName: line('Company name'),
  contactPerson: line('Contact person', { max: 120 }),
  email,
  phone,
  country: optional(line('Country', { max: 80 })),
  hiringRequirements: text('Hiring requirements', { min: 20 }),
  technologies: tags('Technology requirements', { min: 1 }),
  vacancies: wholeNumber('Number of vacancies', { min: 1, max: 1000 }),
  engagementType: optional(z.enum(['permanent', 'contract', 'rpo', 'not-sure'], { error: 'Choose an option from the list.' })),
  consent,
});

export const hrServices = [
  'hr-administration', 'payroll-administration', 'employee-lifecycle', 'recruitment-coordination',
  'hr-documentation', 'hr-reporting', 'employee-onboarding', 'hr-process-support',
];

export const hrEnquirySchema = z.object({
  companyName: line('Company name'),
  contactPerson: line('Contact person', { max: 120 }),
  email,
  phone,
  employeeCount: wholeNumber('Number of employees', { min: 1, max: 500000 }),
  services: tags('HR services', { min: 1 }).pipe(z.array(z.enum(hrServices, { error: 'Choose services from the list.' }))),
  requirements: text('Business requirements', { min: 20 }),
  consent,
});

export const candidateSchema = z.object({
  fullName: line('Full name', { max: 120 }),
  email,
  phone,
  location: optional(line('Location', { max: 120 })),
  skills: tags('Technical skills', { min: 1 }),
  experienceYears: wholeNumber('Experience', { min: 0, max: 60 }),
  preferredRole: line('Preferred role', { max: 120 }),
  jobSlug: optional(z.string().max(120).regex(/^[a-z0-9-]+$/)),
  consent,
});

export const contactSchema = z.object({
  name: line('Name', { max: 120 }),
  email,
  phone: optional(phone),
  company: optional(line('Company')),
  subject: line('Subject'),
  message: text('Message', { min: 10 }),
  consent,
});

export const newsletterSchema = z.object({ email, consent });
export const unsubscribeSchema = z.object({ token: z.string().min(20).max(100) });
