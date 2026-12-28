import { prisma } from '../config/prisma.js';
import { can } from '../config/permissions.js';
import { resources } from './recordService.js';

const DAYS = 30;
const DAY = 86_400_000;
const IST_OFFSET = 5.5 * 3_600_000; // days start at midnight in India, not in UTC
const tables = {
  'employer-enquiries': 'employer_enquiries',
  'hr-enquiries': 'hr_outsource_enquiries',
  candidates: 'candidates',
  'contact-messages': 'contact_messages',
};

// Only counts the areas this role may read.
export async function dashboard(role) {
  const visible = Object.entries(resources).filter(([, r]) => can(role, `${r.area}:read`));
  const today = Math.floor((Date.now() + IST_OFFSET) / DAY) * DAY;
  const days = Array.from({ length: DAYS }, (_, i) => new Date(today - (DAYS - 1 - i) * DAY).toISOString().slice(0, 10));
  const since = new Date(today - (DAYS - 1) * DAY - IST_OFFSET);

  const areas = await Promise.all(
    visible.map(async ([key, { model, statuses }]) => {
      const [groups, perDay] = await Promise.all([
        prisma[model].groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.$queryRawUnsafe(
          `SELECT to_char(created_at + interval '330 minutes', 'YYYY-MM-DD') AS day, count(*)::int AS n FROM "${tables[key]}" WHERE created_at AT TIME ZONE 'UTC' >= $1 GROUP BY 1`, since,
        ),
      ]);
      const byStatus = Object.fromEntries(statuses.map((s) => [s, 0]));
      for (const g of groups) byStatus[g.status] = g._count._all;
      const counts = Object.fromEntries(perDay.map((r) => [r.day, r.n]));
      return [key, {
        total: Object.values(byStatus).reduce((a, b) => a + b, 0),
        byStatus,
        daily: days.map((d) => counts[d] ?? 0),
      }];
    }),
  );

  const topTechnologies = can(role, 'employers:read')
    ? await prisma.$queryRaw`SELECT tag AS name, count(*)::int AS count FROM employer_enquiries, unnest(technologies) AS tag GROUP BY tag ORDER BY count DESC, tag LIMIT 8`
    : [];
  const openJobs = can(role, 'jobs:read') ? await prisma.jobVacancy.count({ where: { status: 'OPEN' } }) : null;
  return { days, areas: Object.fromEntries(areas), topTechnologies, openJobs };
}
