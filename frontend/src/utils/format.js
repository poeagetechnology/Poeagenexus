// A fixed locale and time zone, so server-rendered and browser-rendered dates are identical.
const long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
export const formatDate = (iso) => long.format(new Date(iso));
export const titleCase = (value) => value.toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const modes = { ONSITE: 'On site', HYBRID: 'Hybrid', REMOTE: 'Remote' };
const types = { FULL_TIME: 'Full time', PART_TIME: 'Part time', CONTRACTOR: 'Contract', TEMPORARY: 'Temporary', INTERN: 'Internship' };
export const jobFacts = (job) => ({
  place: [job.city, job.region, regions.of(job.country)].filter(Boolean).join(', '),
  mode: modes[job.workMode],
  type: types[job.employmentType],
  experience:
    job.experienceMin == null && job.experienceMax == null ? null
      : job.experienceMax == null ? `${job.experienceMin}+ years`
      : job.experienceMin == null ? `Up to ${job.experienceMax} years`
      : `${job.experienceMin} to ${job.experienceMax} years`,
});
export const readingMinutes = (text) => Math.max(1, Math.round(text.split(/\s+/).length / 220));
