import { api } from '../../services/api.js';
import { technologySuggestions } from '../../data/technology.js';
import { useForm } from '../../hooks/useForm.js';
import { FormShell } from './FormShell.jsx';
import { Consent, FileField, TagField, TextField } from './Fields.jsx';

const MAX = 4 * 1024 * 1024;

export function CandidateForm({ job }) {
  const form = useForm({
    name: job ? 'job_application' : 'candidate_registration',
    required: {
      fullName: 'Enter your full name.', email: 'Enter your email address.', phone: 'Enter a phone number.', skills: 'Add at least one skill.', experienceYears: 'Enter your years of experience. Use 0 if you are starting out.',
      preferredRole: 'Enter the role you are looking for.', resume: 'Attach your résumé.', consent: 'Please confirm that you agree.',
    },
    send: async (data) => {
      if (data.get('resume').size > MAX) throw Object.assign(new Error('Please check the highlighted fields.'), { fields: { resume: 'The résumé must be 4 MB or smaller.' } });
      if (job) data.set('jobSlug', job.slug);
      return api('/candidates', { method: 'POST', body: data });
    },
  });
  return (
    <FormShell form={form} label={job ? 'Job application' : 'Candidate registration'} submit={job ? 'Send application' : 'Register my profile'}
      success={job
        ? { title: 'Your application has been sent', body: `We have received your application for ${job.title}. A recruiter will review it and contact you if your experience matches.` }
        : { title: 'Your profile is registered', body: 'A recruiter can now find you when a role matches your skills. You can send a new résumé at any time with the same email address.' }}>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField form={form} name="fullName" label="Full name" autoComplete="name" />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        <TextField form={form} name="phone" label="Phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
        <TextField form={form} name="location" label="Current location" autoComplete="address-level2" optional />
        <TextField form={form} name="preferredRole" label="Preferred role" defaultValue={job?.title} />
        <TextField form={form} name="experienceYears" label="Experience in years" type="number" min="0" max="60" inputMode="numeric" />
      </div>
      <TagField form={form} name="skills" label="Technical skills" hint="Type a skill and press Enter." suggestions={technologySuggestions} />
      <FileField form={form} name="resume" label="Résumé" hint="PDF or Word (.docx), up to 4 MB." accept=".pdf,.docx" />
      <Consent form={form}>Poeage Nexus may store my details and contact me about suitable roles.</Consent>
    </FormShell>
  );
}
