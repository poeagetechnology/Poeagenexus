import { Router } from 'express';
import * as c from '../controllers/publicController.js';
import { formLimiter, honeypot } from '../middleware/security.js';
import { resumeUpload } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import * as v from '../validators/public.js';

export const publicRoutes = Router();
const form = (schema) => [formLimiter, honeypot, validateBody(schema)];

publicRoutes.get('/health', c.health);
publicRoutes.post('/enquiries/employer', form(v.employerEnquirySchema), c.employerEnquiry);
publicRoutes.post('/enquiries/hr-outsourcing', form(v.hrEnquirySchema), c.hrEnquiry);
publicRoutes.post('/contact', form(v.contactSchema), c.contact);
publicRoutes.post('/candidates', formLimiter, resumeUpload, honeypot, validateBody(v.candidateSchema), c.candidate);
publicRoutes.post('/newsletter', form(v.newsletterSchema), c.newsletter);
publicRoutes.post('/newsletter/unsubscribe', formLimiter, validateBody(v.unsubscribeSchema), c.unsubscribe);
publicRoutes.get('/blog', c.posts);
publicRoutes.get('/blog/:slug', c.post);
publicRoutes.get('/jobs', c.jobs);
publicRoutes.get('/jobs/:slug', c.job);
