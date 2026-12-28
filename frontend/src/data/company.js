// Facts about the company, in one place. Contact details come from environment
// variables so that nothing unverified is ever published: a value that is not
// set simply does not appear on the site.
const env = import.meta.env;
const value = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

export const company = {
  name: 'Poeage Nexus',
  parent: 'Poeage Technology Private Limited',
  founder: { title: 'Mr.', name: 'Gowrishankar Gunasekarn', role: 'Founder' },
  tagline: 'Connecting Talent. Empowering Businesses.',
  description:
    'Poeage Nexus provides technology-driven IT recruitment, talent acquisition, staffing and integrated HR outsourcing solutions to help businesses identify, attract and manage skilled professionals.',
  email: value(env.VITE_CONTACT_EMAIL),
  phone: value(env.VITE_CONTACT_PHONE),
  address: value(env.VITE_CONTACT_ADDRESS),
  whatsapp: value(env.VITE_WHATSAPP_NUMBER)?.replace(/\D/g, '') || null,
  social: [
    ['Facebook', value(env.VITE_FACEBOOK_URL)],
    ['Instagram', value(env.VITE_INSTAGRAM_URL)],
    ['X', value(env.VITE_X_URL)],
    ['LinkedIn', value(env.VITE_LINKEDIN_URL)],
    ['YouTube', value(env.VITE_YOUTUBE_URL)],
  ].filter(([, url]) => url?.startsWith('https://')),
};

export const whatsappLink = (message) =>
  company.whatsapp ? `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}` : null;

export const values = [
  ['Trust', 'We tell you what we can and cannot do before work begins, and we keep client and candidate information confidential.'],
  ['Innovation', 'We use technology to search more widely and organise work better. People still make every judgement about people.'],
  ['Professionalism', 'Every conversation is prepared for, followed up and written down.'],
  ['Transparency', 'You can see where each role stands, what has slowed it down and what we suggest changing.'],
  ['Quality', 'We would rather send three profiles worth an interview than twenty that need sorting.'],
  ['Business growth', 'A hire or an HR process matters because of what it lets your business do next.'],
];
