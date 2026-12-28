import { registerCandidate } from '../services/candidateService.js';
import * as enquiries from '../services/enquiryService.js';
import { findPublishedPost, listPublishedPosts } from '../services/blogService.js';
import { findOpenJob, listOpenJobs } from '../services/jobService.js';
import { prisma } from '../config/prisma.js';
import { HttpError, notFound } from '../utils/errors.js';

const created = (res, reference = null) => res.status(201).json({ ok: true, reference });

export async function health(_req, res) {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
}

export const employerEnquiry = async (req, res) => created(res, (await enquiries.createEmployerEnquiry(req.valid)).reference);
export const hrEnquiry = async (req, res) => created(res, (await enquiries.createHrEnquiry(req.valid)).reference);
export const contact = async (req, res) => created(res, (await enquiries.createContactMessage(req.valid)).reference);
export const candidate = async (req, res) => created(res, (await registerCandidate(req.valid, req.file)).reference);

// The answer is the same whether or not the address was already on the list.
export async function newsletter(req, res) {
  await enquiries.subscribe(req.valid.email);
  created(res);
}

export async function unsubscribe(req, res) {
  if (!(await enquiries.unsubscribe(req.valid.token))) throw new HttpError(404, 'This unsubscribe link is not valid.');
  res.json({ ok: true });
}

const cache = (res) => res.set('Cache-Control', 'public, max-age=60');

export const posts = async (_req, res) => cache(res).json({ items: await listPublishedPosts() });
export async function post(req, res) {
  const item = await findPublishedPost(req.params.slug);
  if (!item) throw notFound('Article');
  cache(res).json({ item });
}

export const jobs = async (_req, res) => cache(res).json({ items: await listOpenJobs() });
export async function job(req, res) {
  const item = await findOpenJob(req.params.slug);
  if (!item) throw notFound('Vacancy');
  cache(res).json({ item });
}
