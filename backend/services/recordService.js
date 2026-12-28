// One implementation of list / read / update / delete for every inbox in the admin area.
import { prisma } from '../config/prisma.js';
import { notFound } from '../utils/errors.js';
import { deleteCandidateFiles } from './candidateService.js';

export const leadStatuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'IN_PROGRESS', 'WON', 'LOST', 'ARCHIVED'];
export const candidateStatuses = ['NEW', 'SCREENING', 'SHORTLISTED', 'INTERVIEWING', 'PLACED', 'ON_HOLD', 'ARCHIVED'];
export const applicationStatuses = ['RECEIVED', 'IN_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED', 'WITHDRAWN'];

export const resources = {
  'employer-enquiries': {
    model: 'employerEnquiry', area: 'employers', statuses: leadStatuses,
    search: ['companyName', 'contactPerson', 'email', 'reference', 'hiringRequirements'], tagField: 'technologies',
  },
  'hr-enquiries': {
    model: 'hROutsourceEnquiry', area: 'hr', statuses: leadStatuses,
    search: ['companyName', 'contactPerson', 'email', 'reference', 'requirements'],
  },
  'contact-messages': {
    model: 'contactMessage', area: 'contact', statuses: leadStatuses,
    search: ['name', 'email', 'company', 'subject', 'message', 'reference'],
  },
  candidates: {
    model: 'candidate', area: 'candidates', statuses: candidateStatuses,
    search: ['fullName', 'email', 'preferredRole', 'location'], tagField: 'skills',
    include: {
      resumes: { select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true }, orderBy: { createdAt: 'desc' } },
      applications: { select: { id: true, status: true, createdAt: true, vacancy: { select: { id: true, title: true } } } },
    },
    beforeDelete: deleteCandidateFiles,
  },
};

export async function listRecords(resource, query) {
  const { model, search, tagField, include } = resource;
  const where = { AND: [] };
  if (query.status && resource.statuses.includes(query.status)) where.AND.push({ status: query.status });
  if (query.q) {
    const or = search.map((field) => ({ [field]: { contains: query.q, mode: 'insensitive' } }));
    if (tagField) or.push({ [tagField]: { hasSome: await matchingTags(model, tagField, query.q) } });
    where.AND.push({ OR: or });
  }
  if (query.from) where.AND.push({ createdAt: { gte: query.from } });
  if (query.to) where.AND.push({ createdAt: { lt: new Date(query.to.getTime() + 86_400_000) } });
  if (query.minExperience != null && model === 'candidate') where.AND.push({ experienceYears: { gte: query.minExperience } });

  const [items, total] = await Promise.all([
    prisma[model].findMany({
      where, include, orderBy: { createdAt: query.sort === 'oldest' ? 'asc' : 'desc' },
      skip: (query.page - 1) * query.pageSize, take: query.pageSize,
    }),
    prisma[model].count({ where }),
  ]);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

// Array columns only match whole values, so first find the stored tags that contain the search text.
async function matchingTags(model, field, q) {
  const table = { candidate: 'candidates', employerEnquiry: 'employer_enquiries' }[model];
  const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const rows = await prisma.$queryRawUnsafe(
    `SELECT DISTINCT tag FROM "${table}", unnest("${field}") AS tag WHERE tag ILIKE $1 LIMIT 50`, pattern,
  );
  return rows.map((r) => r.tag);
}

export async function getRecord(resource, id) {
  const record = await prisma[resource.model].findUnique({ where: { id }, include: resource.include });
  if (!record) throw notFound();
  return record;
}

export const updateRecord = (resource, id, data) => prisma[resource.model].update({ where: { id }, data, include: resource.include });

export async function deleteRecord(resource, id) {
  await getRecord(resource, id);
  await resource.beforeDelete?.(id);
  await prisma[resource.model].delete({ where: { id } });
}
