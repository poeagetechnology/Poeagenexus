import { prisma } from '../config/prisma.js';
import { randomToken, reference } from '../utils/crypto.js';
import { acknowledge, notifyTeam, welcomeSubscriber } from './mailService.js';

// The first enquiry creates the employer record. Later ones link to it but never overwrite it:
// the form is public, so an email address alone is not proof of identity.
const connectEmployer = ({ companyName, contactPerson, email, phone, country }) => ({
  connectOrCreate: { where: { email }, create: { companyName, contactPerson, email, phone, country } },
});

export async function createEmployerEnquiry({ consent: _c, country, ...data }) {
  const record = await prisma.employerEnquiry.create({
    data: { ...data, reference: reference('EMP'), consentAt: new Date(), employer: connectEmployer({ ...data, country }) },
  });
  notifyTeam(`New hiring enquiry ${record.reference}: ${record.companyName}`, [
    `Company: ${record.companyName}`, `Contact: ${record.contactPerson}`, `Email: ${record.email}`, `Phone: ${record.phone}`,
    `Vacancies: ${record.vacancies}`, `Technologies: ${record.technologies.join(', ')}`, '', record.hiringRequirements,
  ], record.email);
  acknowledge(record.email, record.contactPerson, {
    subject: 'We have received your hiring enquiry',
    body: 'Thank you for contacting Poeage Nexus. A recruiter will read your requirement and reply to discuss it.',
    reference: record.reference,
  });
  return record;
}

export async function createHrEnquiry({ consent: _c, ...data }) {
  const record = await prisma.hROutsourceEnquiry.create({
    data: { ...data, reference: reference('HRO'), consentAt: new Date(), employer: connectEmployer(data) },
  });
  notifyTeam(`New HR outsourcing enquiry ${record.reference}: ${record.companyName}`, [
    `Company: ${record.companyName}`, `Contact: ${record.contactPerson}`, `Email: ${record.email}`, `Phone: ${record.phone}`,
    `Employees: ${record.employeeCount}`, `Services: ${record.services.join(', ')}`, '', record.requirements,
  ], record.email);
  acknowledge(record.email, record.contactPerson, {
    subject: 'We have received your HR consultation request',
    body: 'Thank you for contacting Poeage Nexus. We will review the services you selected and reply to arrange a conversation.',
    reference: record.reference,
  });
  return record;
}

export async function createContactMessage({ consent: _c, ...data }) {
  const record = await prisma.contactMessage.create({ data: { ...data, reference: reference('MSG'), consentAt: new Date() } });
  notifyTeam(`New message ${record.reference}: ${record.subject}`, [
    `Name: ${record.name}`, record.company && `Company: ${record.company}`, `Email: ${record.email}`,
    record.phone && `Phone: ${record.phone}`, '', record.message,
  ], record.email);
  acknowledge(record.email, record.name, {
    subject: 'We have received your message',
    body: 'Thank you for contacting Poeage Nexus. We will read your message and reply by email.',
    reference: record.reference,
  });
  return record;
}

export async function subscribe(emailAddress) {
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: emailAddress } });
  if (existing?.status === 'SUBSCRIBED') return;
  const fresh = { status: 'SUBSCRIBED', consentAt: new Date(), unsubscribedAt: null, unsubscribeToken: randomToken() };
  await prisma.newsletterSubscriber.upsert({ where: { email: emailAddress }, update: fresh, create: { email: emailAddress, ...fresh } });
  welcomeSubscriber(emailAddress, fresh.unsubscribeToken);
}

export async function unsubscribe(token) {
  const { count } = await prisma.newsletterSubscriber.updateMany({
    where: { unsubscribeToken: token },
    data: { status: 'UNSUBSCRIBED', unsubscribedAt: new Date() },
  });
  return count > 0;
}
