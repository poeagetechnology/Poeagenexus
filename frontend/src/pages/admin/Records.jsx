import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../services/api.js';
import { titleCase } from '../../utils/format.js';
import { useAuth } from './auth.js';
import { DataTable, dateTime, DeleteButton, Drawer, ErrorNote, Facts, PageTitle, Pager, Status, Tags, useLoad } from './ui.jsx';

const lead = ['NEW', 'CONTACTED', 'QUALIFIED', 'IN_PROGRESS', 'WON', 'LOST', 'ARCHIVED'];
const person = (r) => <>{r.contactPerson}<span className="block text-sm text-[#5b6980]">{r.email}</span></>;
const mail = (v) => <a href={`mailto:${v}`} className="link">{v}</a>;
const tel = (v) => v && <a href={`tel:${v.replace(/[^\d+]/g, '')}`} className="link">{v}</a>;
const status = { title: 'Status', render: (r) => <Status value={r.status} /> };
const received = { title: 'Received', render: (r) => <span className="whitespace-nowrap">{dateTime(r.createdAt)}</span> };

const kinds = {
  'employer-enquiries': {
    title: 'Employer enquiries', area: 'employers', statuses: lead, search: 'Company, contact, technology, reference', name: (r) => r.companyName,
    columns: [{ title: 'Company', render: (r) => r.companyName }, { title: 'Contact', render: person }, { title: 'Technologies', render: (r) => <Tags items={r.technologies.slice(0, 4)} /> }, { title: 'Vacancies', render: (r) => <><span className="md:hidden">Vacancies: </span>{r.vacancies}</> }, status, received],
    facts: (r) => [['Reference', r.reference], ['Contact', r.contactPerson], ['Email', mail(r.email)], ['Phone', tel(r.phone)], ['Vacancies', r.vacancies], ['Type', r.engagementType && titleCase(r.engagementType.replace('-', ' '))], ['Technologies', <Tags key="t" items={r.technologies} />], ['Requirements', r.hiringRequirements], ['Received', dateTime(r.createdAt)]],
  },
  'hr-enquiries': {
    title: 'HR enquiries', area: 'hr', statuses: lead, search: 'Company, contact, requirement, reference', name: (r) => r.companyName,
    columns: [{ title: 'Company', render: (r) => r.companyName }, { title: 'Contact', render: person }, { title: 'Employees', render: (r) => <><span className="md:hidden">Employees: </span>{r.employeeCount}</> }, { title: 'Services', render: (r) => <Tags items={r.services.slice(0, 3).map((s) => titleCase(s.replace(/-/g, ' ')))} /> }, status, received],
    facts: (r) => [['Reference', r.reference], ['Contact', r.contactPerson], ['Email', mail(r.email)], ['Phone', tel(r.phone)], ['Employees', r.employeeCount], ['Services', <Tags key="t" items={r.services.map((s) => titleCase(s.replace(/-/g, ' ')))} />], ['Requirements', r.requirements], ['Received', dateTime(r.createdAt)]],
  },
  candidates: {
    title: 'Candidates', area: 'candidates', statuses: ['NEW', 'SCREENING', 'SHORTLISTED', 'INTERVIEWING', 'PLACED', 'ON_HOLD', 'ARCHIVED'], search: 'Name, role, skill, location', name: (r) => r.fullName, experience: true,
    columns: [{ title: 'Name', render: (r) => r.fullName }, { title: 'Preferred role', render: (r) => <>{r.preferredRole}<span className="block text-sm text-[#5b6980]">{r.experienceYears} years{r.location && `, ${r.location}`}</span></> }, { title: 'Skills', render: (r) => <Tags items={r.skills.slice(0, 5)} /> }, status, received],
    facts: (r) => [['Email', mail(r.email)], ['Phone', tel(r.phone)], ['Location', r.location], ['Preferred role', r.preferredRole], ['Experience', `${r.experienceYears} years`], ['Skills', <Tags key="t" items={r.skills} />], ['Applications', r.applications.length ? <ul key="a">{r.applications.map((a) => <li key={a.id}>{a.vacancy.title}: {titleCase(a.status)}</li>)}</ul> : null], ['Consent given', dateTime(r.consentAt)], ['Registered', dateTime(r.createdAt)]],
  },
  'contact-messages': {
    title: 'Messages', area: 'contact', statuses: lead, search: 'Name, subject, message, reference', name: (r) => r.subject,
    columns: [{ title: 'Subject', render: (r) => r.subject }, { title: 'From', render: (r) => <>{r.name}<span className="block text-sm text-[#5b6980]">{r.email}</span></> }, status, received],
    facts: (r) => [['Reference', r.reference], ['Name', r.name], ['Company', r.company], ['Email', mail(r.email)], ['Phone', tel(r.phone)], ['Message', r.message], ['Received', dateTime(r.createdAt)]],
  },
};

function Detail({ kind, id, onClose, onChanged }) {
  const config = kinds[kind];
  const { can } = useAuth();
  const { data, error } = useLoad(`/admin/${kind}/${id}`);
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState({ text: '', bad: false });
  const item = data?.item;
  useEffect(() => {
    if (item) setForm({ status: item.status, notes: item.notes ?? '' });
  }, [item]);
  const save = async (e) => {
    e.preventDefault();
    try {
      await api(`/admin/${kind}/${id}`, { method: 'PATCH', body: form });
      setMessage({ text: 'Saved.', bad: false });
      onChanged();
    } catch (err) {
      setMessage({ text: err.message, bad: true });
    }
  };
  const editable = can(`${config.area}:write`);
  return (
    <Drawer title={item ? config.name(item) : 'Loading…'} onClose={onClose}>
      <ErrorNote error={error} />
      {item && form && (
        <>
          <Facts items={config.facts(item)} />
          {kind === 'candidates' && (
            <section className="mt-6">
              <h3 className="text-lg">Résumés</h3>
              {can('resumes:read') ? (
                <>
                  <ul className="mt-2">{item.resumes.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2.5"><span className="min-w-0 break-words">{r.originalName}<span className="block text-sm text-[#5b6980]">{Math.max(1, Math.round(r.sizeBytes / 1024))} KB, {dateTime(r.createdAt)}</span></span><a href={`/api/admin/candidates/${id}/resumes/${r.id}`} download className="link font-medium">Download</a></li>)}</ul>
                  <p className="mt-2 text-sm text-[#5b6980]">Each download is recorded with your name.</p>
                </>
              ) : <p className="mt-1 text-[#5b6980]">Your role does not include résumé access.</p>}
            </section>
          )}
          <form onSubmit={save} className="mt-8 grid gap-4">
            <label className="font-medium">Status
              <select className="input mt-1.5 font-normal" value={form.status} disabled={!editable} onChange={(e) => setForm({ ...form, status: e.target.value })}>{config.statuses.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select>
            </label>
            <label className="font-medium">Internal notes
              <textarea className="input mt-1.5 font-normal" rows={5} value={form.notes} disabled={!editable} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
            {editable && <div className="flex items-center gap-4"><button type="submit" className="btn btn-primary min-h-11">Save changes</button><p role="status" className={message.bad ? 'text-danger' : 'text-[#17603a]'}>{message.text}</p></div>}
          </form>
          {can('records:delete') && (
            <div className="mt-10 border-t border-line pt-6">
              <p className="mb-3 text-sm text-[#5b6980]">Deleting removes the record{kind === 'candidates' && ' and every stored résumé'} for good. Use it for data deletion requests.</p>
              <DeleteButton onDelete={async () => { await api(`/admin/${kind}/${id}`, { method: 'DELETE' }); onChanged(); onClose(); }} />
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}

export function Records({ kind }) {
  const config = kinds[kind];
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(params.get('q') ?? '');
  const open = params.get('open');
  const query = new URLSearchParams([...params].filter(([k, v]) => k !== 'open' && v));
  const { data, error, loading, reload } = useLoad(`/admin/${kind}?${query}`);
  const set = (changes) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (!('page' in changes) && !('open' in changes)) next.delete('page');
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    return next;
  }, { replace: true });
  const filter = (name) => ({ value: params.get(name) ?? '', onChange: (e) => set({ [name]: e.target.value }) });
  const filtered = ['q', 'status', 'from', 'to', 'minExperience'].some((k) => params.get(k));
  return (
    <>
      <PageTitle>{config.title}</PageTitle>
      <form role="search" onSubmit={(e) => { e.preventDefault(); set({ q: draft.trim() }); }} className="mb-5 flex flex-wrap items-end gap-3 text-sm">
        <label className="min-w-56 grow font-medium">Search<input type="search" className="input mt-1" placeholder={config.search} value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
        <label className="font-medium">Status<select className="input mt-1" {...filter('status')}><option value="">All</option>{config.statuses.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select></label>
        {config.experience && <label className="w-28 font-medium">Min. years<input type="number" min="0" max="60" className="input mt-1" {...filter('minExperience')} /></label>}
        <label className="font-medium">From<input type="date" className="input mt-1" {...filter('from')} /></label>
        <label className="font-medium">To<input type="date" className="input mt-1" {...filter('to')} /></label>
        <button type="submit" className="btn btn-primary min-h-11.5 px-5 py-2">Search</button>
        {filtered && <button type="button" className="link min-h-11.5" onClick={() => { setDraft(''); setParams({}, { replace: true }); }}>Clear</button>}
      </form>
      <ErrorNote error={error} retry={reload} />
      <DataTable label={config.title} columns={config.columns} rows={data?.items ?? []} loading={loading} onOpen={(r) => set({ open: r.id })} empty={filtered ? 'Nothing matches these filters.' : 'Nothing here yet. New submissions from the website appear automatically.'} />
      {data && <Pager data={data} onPage={(p) => set({ page: String(p) })} />}
      {open && <Detail key={open} kind={kind} id={open} onClose={() => set({ open: '' })} onChanged={reload} />}
    </>
  );
}
