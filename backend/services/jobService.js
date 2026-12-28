import { prisma } from '../config/prisma.js';
import { slugify } from '../utils/slug.js';
import { HttpError } from '../utils/errors.js';

export const openVacancyWhere = () => ({ status: 'OPEN', OR: [{ validThrough: null }, { validThrough: { gt: new Date() } }] });

const publicFields = {
  id: true, slug: true, title: true, hiringOrganization: true, summary: true, description: true, skills: true,
  employmentType: true, workMode: true, city: true, region: true, country: true, experienceMin: true,
  experienceMax: true, openings: true, publishedAt: true, validThrough: true, updatedAt: true,
};

export const listOpenJobs = () =>
  prisma.jobVacancy.findMany({ where: openVacancyWhere(), select: publicFields, orderBy: { publishedAt: 'desc' }, take: 200 });

export const findOpenJob = (slug) => prisma.jobVacancy.findFirst({ where: { slug, ...openVacancyWhere() }, select: publicFields });

export async function uniqueSlug(model, wanted, exceptId) {
  const base = slugify(wanted);
  if (!base) throw new HttpError(422, 'Please check the highlighted fields.', { fields: { slug: 'Enter a web address for this page.' } });
  for (let n = 1; n < 50; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await prisma[model].findUnique({ where: { slug }, select: { id: true } });
    if (!taken || taken.id === exceptId) return slug;
  }
  throw new HttpError(409, 'Choose a different web address.');
}

export async function saveJob(data, existing) {
  const slug = await uniqueSlug('jobVacancy', data.slug ?? existing?.slug ?? data.title, existing?.id);
  const publishedAt = existing?.publishedAt ?? (data.status === 'OPEN' ? new Date() : null);
  const values = { ...data, slug, publishedAt };
  return existing ? prisma.jobVacancy.update({ where: { id: existing.id }, data: values }) : prisma.jobVacancy.create({ data: values });
}
