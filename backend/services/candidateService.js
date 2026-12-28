import { prisma } from '../config/prisma.js';
import { reference, sha256 } from '../utils/crypto.js';
import { HttpError, notFound } from '../utils/errors.js';
import { audit } from './auditService.js';
import { openVacancyWhere } from './jobService.js';
import { acknowledge, notifyTeam } from './mailService.js';
import { inspectResume } from './resumeFile.js';
import { newResumeKey, storage } from './storageService.js';

export async function registerCandidate({ consent: _c, jobSlug, ...profile }, file) {
  const resume = inspectResume(file);
  const vacancy = jobSlug ? await prisma.jobVacancy.findFirst({ where: { slug: jobSlug, ...openVacancyWhere() } }) : null;
  if (jobSlug && !vacancy) throw new HttpError(409, 'This vacancy is no longer open. You can still register your profile on the careers page.');

  const storageKey = newResumeKey(resume.extension);
  await storage.put(storageKey, resume.buffer, resume.mimeType);
  try {
    await prisma.$transaction(async (tx) => {
      const data = { ...profile, consentAt: new Date() };
      const candidate = await tx.candidate.upsert({ where: { email: profile.email }, update: data, create: data });
      const saved = await tx.candidateResume.create({
        data: {
          candidateId: candidate.id, storageKey, originalName: resume.originalName,
          mimeType: resume.mimeType, sizeBytes: resume.sizeBytes, sha256: sha256(resume.buffer),
        },
      });
      if (vacancy) {
        await tx.jobApplication.upsert({
          where: { vacancyId_candidateId: { vacancyId: vacancy.id, candidateId: candidate.id } },
          update: { resumeId: saved.id },
          create: { vacancyId: vacancy.id, candidateId: candidate.id, resumeId: saved.id },
        });
      }
      await tx.auditLog.create({ data: { action: 'candidate.submitted', entityType: 'candidates', entityId: candidate.id } });
    });
  } catch (err) {
    await storage.remove(storageKey).catch(() => {});
    throw err;
  }

  const ref = reference('CAN');
  notifyTeam(`New candidate ${vacancy ? `for ${vacancy.title}` : 'profile'}: ${profile.fullName}`, [
    `Name: ${profile.fullName}`, `Email: ${profile.email}`, `Phone: ${profile.phone}`, `Preferred role: ${profile.preferredRole}`,
    `Experience: ${profile.experienceYears} years`, `Skills: ${profile.skills.join(', ')}`, 'The résumé is available in the admin area.',
  ], profile.email);
  acknowledge(profile.email, profile.fullName, {
    subject: vacancy ? `We have received your application: ${vacancy.title}` : 'We have received your profile',
    body: vacancy
      ? 'Thank you for applying. A recruiter will review your application and contact you if it matches the requirement.'
      : 'Thank you for registering with Poeage Nexus. We will contact you when a role matches your skills and preferences.',
    reference: ref,
  });
  return { reference: ref };
}

export async function openResume(adminUserId, candidateId, resumeId) {
  const resume = await prisma.candidateResume.findFirst({ where: { id: resumeId, candidateId } });
  if (!resume) throw notFound('Résumé');
  const buffer = await storage.get(resume.storageKey);
  await audit(adminUserId, 'resume.downloaded', 'candidates', candidateId);
  return { resume, buffer };
}

export async function deleteCandidateFiles(candidateId) {
  const resumes = await prisma.candidateResume.findMany({ where: { candidateId } });
  await Promise.all(resumes.map((r) => storage.remove(r.storageKey)));
}
