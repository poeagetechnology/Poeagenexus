import { recruitmentServices } from './recruitment.js';
import { hrServices } from './hr.js';
import { globalServices } from './global.js';

export const services = [...recruitmentServices, ...hrServices, ...globalServices];
export const serviceBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
export const servicePath = (slug) => `/services/${slug}`;
export const serviceGroups = ['Recruitment', 'HR Outsourcing', 'Global & Advisory'].map((name) => ({
  name,
  services: services.filter((s) => s.group === name),
}));
