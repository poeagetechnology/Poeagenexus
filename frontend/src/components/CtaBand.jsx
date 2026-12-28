import { AppLink } from './AppLink.jsx';

const presets = {
  hire: ['Tell us who you need', 'Send the requirement as it stands today. A rough draft is enough to start the conversation.', '/hire-talent', 'Request hiring support', '/recruitment-process', 'See how we recruit'],
  hr: ['Which HR tasks take up your week?', 'List them for us. We will suggest what to hand over first and what should stay with you.', '/services/hr-outsourcing#consultation', 'Request a consultation', '/services/hr-operations', 'Look at HR operations'],
  career: ['Looking for your next role?', 'Browse open vacancies, or register your profile so a recruiter can contact you.', '/careers', 'Explore opportunities', '/insights/technology-cv-recruiters-read', 'Improve your CV first'],
};

export function CtaBand({ kind = 'hire' }) {
  const [title, body, to, label, to2, label2] = presets[kind];
  return (
    <section className="on-dark">
      <div className="wrap flex flex-col gap-7 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20">
        <div>
          <h2 className="h-section max-w-[20ch]">{title}</h2>
          <p className="lead mt-4 max-w-[52ch]">{body}</p>
        </div>
        <div className="grid gap-3 sm:flex sm:gap-4">
          <AppLink to={to} className="btn btn-primary">{label}</AppLink>
          <AppLink to={to2} className="btn btn-ghost">{label2}</AppLink>
        </div>
      </div>
    </section>
  );
}
