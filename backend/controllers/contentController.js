import { prisma } from '../config/prisma.js';
import { audit } from '../services/auditService.js';
import { savePost } from '../services/blogService.js';
import { saveJob } from '../services/jobService.js';
import { applicationStatuses } from '../services/recordService.js';
import { idParam, jobSchema, listQuery, postSchema } from '../validators/admin.js';
import { parse } from '../middleware/validate.js';
import { HttpError, notFound } from '../utils/errors.js';

async function find(model, value) {
  const key = idParam.safeParse(value);
  const item = key.success ? await prisma[model].findUnique({ where: { id: key.data } }) : null;
  if (!item) throw notFound();
  return item;
}

async function list(model, req, { fields, include }) {
  const query = parse(listQuery, req.query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.q) where.OR = fields.map((f) => ({ [f]: { contains: query.q, mode: 'insensitive' } }));
  const [items, total] = await Promise.all([
    prisma[model].findMany({ where, include, orderBy: { createdAt: 'desc' }, skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    prisma[model].count({ where }),
  ]);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

const statusGuard = (allowed) => (req, _res, next) => {
  if (req.query.status && !allowed.includes(req.query.status)) throw new HttpError(422, 'Unknown status.');
  next();
};

export const posts = {
  guard: statusGuard(['DRAFT', 'PUBLISHED']),
  list: async (req, res) => res.json(await list('blogPost', req, { fields: ['title', 'excerpt', 'category'] })),
  get: async (req, res) => res.json({ item: await find('blogPost', req.params.id) }),
  async create(req, res) {
    const item = await savePost(parse(postSchema, req.body), req.admin.id);
    await audit(req.admin.id, 'post.created', 'blog_posts', item.id);
    res.status(201).json({ item });
  },
  async update(req, res) {
    const existing = await find('blogPost', req.params.id);
    const item = await savePost(parse(postSchema, req.body), req.admin.id, existing);
    await audit(req.admin.id, 'post.updated', 'blog_posts', item.id);
    res.json({ item });
  },
  async remove(req, res) {
    const existing = await find('blogPost', req.params.id);
    await prisma.blogPost.delete({ where: { id: existing.id } });
    await audit(req.admin.id, 'post.deleted', 'blog_posts', existing.id);
    res.json({ ok: true });
  },
};

export const jobs = {
  guard: statusGuard(['DRAFT', 'OPEN', 'CLOSED']),
  list: async (req, res) =>
    res.json(await list('jobVacancy', req, { fields: ['title', 'summary', 'city', 'hiringOrganization'], include: { _count: { select: { applications: true } } } })),
  get: async (req, res) => res.json({ item: await find('jobVacancy', req.params.id) }),
  async create(req, res) {
    const item = await saveJob(parse(jobSchema, req.body));
    await audit(req.admin.id, 'job.created', 'job_vacancies', item.id);
    res.status(201).json({ item });
  },
  async update(req, res) {
    const existing = await find('jobVacancy', req.params.id);
    const item = await saveJob(parse(jobSchema, req.body), existing);
    await audit(req.admin.id, 'job.updated', 'job_vacancies', item.id);
    res.json({ item });
  },
  async remove(req, res) {
    const existing = await find('jobVacancy', req.params.id);
    await prisma.jobVacancy.delete({ where: { id: existing.id } });
    await audit(req.admin.id, 'job.deleted', 'job_vacancies', existing.id);
    res.json({ ok: true });
  },
  async applications(req, res) {
    const vacancy = await find('jobVacancy', req.params.id);
    const items = await prisma.jobApplication.findMany({
      where: { vacancyId: vacancy.id },
      include: { candidate: { select: { id: true, fullName: true, email: true, experienceYears: true, skills: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    res.json({ items });
  },
};

export async function updateApplication(req, res) {
  if (!applicationStatuses.includes(req.body?.status)) throw new HttpError(422, 'Unknown status.');
  const existing = await find('jobApplication', req.params.id);
  const item = await prisma.jobApplication.update({ where: { id: existing.id }, data: { status: req.body.status } });
  await audit(req.admin.id, 'application.updated', 'job_applications', item.id);
  res.json({ item });
}

export async function subscribers(req, res) {
  const items = await prisma.newsletterSubscriber.findMany({
    where: { status: 'SUBSCRIBED' }, select: { id: true, email: true, consentAt: true }, orderBy: { createdAt: 'desc' },
  });
  if (req.query.format !== 'csv') return res.json({ items, total: items.length });
  await audit(req.admin.id, 'subscribers.exported', 'newsletter_subscribers');
  // A leading =, +, - or @ would run as a formula in a spreadsheet.
  const cell = (v) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const rows = items.map((s) => [s.email, s.consentAt.toISOString()].map(cell).join(','));
  res.attachment('subscribers.csv').type('text/csv').send(['email,consented_at', ...rows].join('\r\n'));
}
