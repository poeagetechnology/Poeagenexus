import { useState } from 'react';
import { SelectField, TextArea, TextField } from '../../components/forms/Fields.jsx';
import { api } from '../../services/api.js';
import { titleCase } from '../../utils/format.js';
import { useAuth } from './auth.js';
import { DataTable, dateOnly, DeleteButton, Drawer, ErrorNote, PageTitle, Pager, SaveBar, Status, Tags, useEditor, useLoad } from './ui.jsx';

const blank = { title: '', slug: '', hiringOrganization: '', summary: '', description: '', skills: '', employmentType: 'FULL_TIME', workMode: 'ONSITE', city: '', region: '', country: 'IN', experienceMin: '', experienceMax: '', openings: 1, status: 'DRAFT', validThrough: '' };
const pick = (...values) => values.map((v) => [v, titleCase(v)]);
const applicationStatuses = ['RECEIVED', 'IN_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED', 'WITHDRAWN'];

function Applications({ job, onClose }) {
  const { can } = useAuth();
  const { data, error, reload } = useLoad(`/admin/jobs/${job.id}/applications`);
  const [problem, setProblem] = useState(null);
  const change = async (id, status) => {
    try {
      await api(`/admin/applications/${id}`, { method: 'PATCH', body: { status } });
      setProblem(null);
    } catch (err) {
      setProblem(err);
    }
    reload();
  };
  return (
    <Drawer title={`Applications: ${job.title}`} onClose={onClose}>
      <ErrorNote error={error ?? problem} />
      {data?.items.length === 0 && <p className="text-[#5b6980]">No applications yet.</p>}
      <ul>
        {data?.items.map((a) => (
          <li key={a.id} className="border-b border-line py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><a href={`/admin/candidates?open=${a.candidate.id}`} className="link font-medium">{a.candidate.fullName}</a><p className="text-sm text-[#5b6980]">{a.candidate.experienceYears} years, applied {dateOnly(a.createdAt)}</p></div>
              <select aria-label={`Status for ${a.candidate.fullName}`} className="input w-auto" disabled={!can('candidates:write')} value={a.status} onChange={(e) => change(a.id, e.target.value)}>{applicationStatuses.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select>
            </div>
            <div className="mt-2"><Tags items={a.candidate.skills} /></div>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

function Editor({ job, onClose, onSaved }) {
  const [saved, setSaved] = useState(job);
  const initial = job ? { ...job, skills: job.skills.join(', '), validThrough: job.validThrough?.slice(0, 10) ?? '' } : {};
  const editor = useEditor({ ...blank, ...initial }, async (values) => {
    const body = Object.fromEntries(Object.keys(blank).map((k) => [k, values[k] ?? '']));
    // A closing date means the end of that day in India.
    if (body.validThrough) body.validThrough = `${body.validThrough}T23:59:59+05:30`;
    const { item } = await api(saved ? `/admin/jobs/${saved.id}` : '/admin/jobs', { method: saved ? 'PUT' : 'POST', body });
    setSaved(item);
    editor.setValues((v) => ({ ...v, slug: item.slug }));
    onSaved();
  });
  const f = (name) => ({ form: editor, ...editor.bind(name) });
  return (
    <Drawer title={saved ? 'Edit vacancy' : 'New vacancy'} onClose={onClose}>
      <form onSubmit={editor.submit} noValidate className="grid gap-5">
        <TextField {...f('title')} label="Job title" />
        <TextField {...f('hiringOrganization')} label="Hiring organisation" hint="The real employer’s name. If you leave it empty, the vacancy is shown as confidential and is not marked up for Google Jobs." optional />
        <TextArea {...f('summary')} label="Summary" rows={2} />
        <TextArea {...f('description')} label="Description" rows={12} hint="Markdown: ## Heading, - list, **bold**. Include responsibilities, requirements and how to apply." />
        <TextField {...f('skills')} label="Skills" hint="Separate with commas." />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField {...f('employmentType')} label="Employment type" options={pick('FULL_TIME', 'PART_TIME', 'CONTRACTOR', 'TEMPORARY', 'INTERN')} />
          <SelectField {...f('workMode')} label="Working model" options={pick('ONSITE', 'HYBRID', 'REMOTE')} />
          <TextField {...f('city')} label="City" />
          <TextField {...f('region')} label="State or region" optional />
          <TextField {...f('country')} label="Country code" hint="Two letters, for example IN." maxLength={2} />
          <TextField {...f('openings')} label="Openings" type="number" min="1" />
          <TextField {...f('experienceMin')} label="Minimum years" type="number" min="0" optional />
          <TextField {...f('experienceMax')} label="Maximum years" type="number" min="0" optional />
          <TextField {...f('validThrough')} label="Closing date" type="date" optional />
          <SelectField {...f('status')} label="Status" options={pick('DRAFT', 'OPEN', 'CLOSED')} />
        </div>
        <SaveBar editor={editor}>{saved?.status === 'OPEN' && <a href={`/careers/${saved.slug}`} target="_blank" rel="noopener" className="link">View on site</a>}</SaveBar>
      </form>
      {saved && <div className="mt-8"><p className="mb-3 text-sm text-[#5b6980]">Close a vacancy to keep its applications. Deleting removes them too.</p><DeleteButton label="Delete vacancy" onDelete={async () => { await api(`/admin/jobs/${saved.id}`, { method: 'DELETE' }); onSaved(); onClose(); }} /></div>}
    </Drawer>
  );
}

export function Jobs() {
  const { can } = useAuth();
  const [query, setQuery] = useState({ page: 1, status: '' });
  const [open, setOpen] = useState(null);
  const [applications, setApplications] = useState(null);
  const { data, error, loading, reload } = useLoad(`/admin/jobs?page=${query.page}&status=${query.status}`);
  return (
    <>
      <PageTitle action={can('jobs:write') && <button type="button" className="btn btn-primary min-h-11" onClick={() => setOpen({})}>New vacancy</button>}>Vacancies</PageTitle>
      <label className="mb-5 inline-block text-sm font-medium">Status<select className="input mt-1" value={query.status} onChange={(e) => setQuery({ page: 1, status: e.target.value })}><option value="">All</option>{pick('DRAFT', 'OPEN', 'CLOSED').map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      <ErrorNote error={error} retry={reload} />
      <DataTable label="Vacancies" loading={loading} rows={data?.items ?? []} onOpen={setOpen} empty="No vacancies yet. Create one and set it to Open to publish it."
        columns={[
          { title: 'Title', render: (r) => r.title },
          { title: 'Place', render: (r) => [r.city, r.country].filter(Boolean).join(', ') },
          { title: 'Status', render: (r) => <Status value={r.status} /> },
          { title: 'Closing', render: (r) => (r.validThrough ? dateOnly(r.validThrough) : 'No date') },
          { title: 'Applications', render: (r) => can('candidates:read') ? <button type="button" className="link relative z-10" onClick={() => setApplications(r)}>{r._count.applications} {r._count.applications === 1 ? 'application' : 'applications'}</button> : r._count.applications },
        ]} />
      {data && <Pager data={data} onPage={(page) => setQuery({ ...query, page })} />}
      {open && <Editor key={open.id ?? 'new'} job={open.id ? open : null} onClose={() => setOpen(null)} onSaved={reload} />}
      {applications && <Applications job={applications} onClose={() => { setApplications(null); reload(); }} />}
    </>
  );
}
