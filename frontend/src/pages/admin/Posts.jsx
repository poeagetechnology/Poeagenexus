import { useState } from 'react';
import { SelectField, TextArea, TextField } from '../../components/forms/Fields.jsx';
import { Markdown } from '../../components/RichText.jsx';
import { api } from '../../services/api.js';
import { useAuth } from './auth.js';
import { DataTable, dateTime, DeleteButton, Drawer, ErrorNote, PageTitle, Pager, SaveBar, Status, useEditor, useLoad } from './ui.jsx';

const categories = ['IT Recruitment Trends', 'HR Outsourcing', 'Talent Acquisition', 'Workforce Management', 'Technology Careers'].map((c) => [c, c]);
const blank = { title: '', slug: '', excerpt: '', body: '', category: 'IT Recruitment Trends', metaTitle: '', metaDescription: '', authorName: '', authorTitle: '', authorUrl: '', status: 'DRAFT' };

function Editor({ post, onClose, onSaved }) {
  const [saved, setSaved] = useState(post);
  const [preview, setPreview] = useState(false);
  const editor = useEditor({ ...blank, ...post }, async (values) => {
    const body = Object.fromEntries(Object.keys(blank).map((k) => [k, values[k] ?? '']));
    const { item } = await api(saved ? `/admin/posts/${saved.id}` : '/admin/posts', { method: saved ? 'PUT' : 'POST', body });
    setSaved(item);
    editor.setValues((v) => ({ ...v, slug: item.slug }));
    onSaved();
  });
  const f = (name) => ({ form: editor, ...editor.bind(name) });
  return (
    <Drawer title={saved ? 'Edit article' : 'New article'} onClose={onClose}>
      <form onSubmit={editor.submit} noValidate className="grid gap-5">
        <TextField {...f('title')} label="Title" />
        <TextArea {...f('excerpt')} label="Summary" rows={2} hint="Shown in lists and at the top of the article." />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField {...f('category')} label="Category" options={categories} />
          <SelectField {...f('status')} label="Status" options={[['DRAFT', 'Draft'], ['PUBLISHED', 'Published']]} />
        </div>
        <div>
          <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className="link float-right text-sm">{preview ? 'Back to editing' : 'Preview'}</button>
          {preview ? <div className="clear-both rounded-lg border border-line p-5"><Markdown source={editor.values.body || 'Nothing written yet.'} /></div>
            : <TextArea {...f('body')} label="Article" rows={18} hint="Markdown: ## Heading, ### Subheading, - list, 1. list, **bold**, [link](https://…)" />}
        </div>
        <details className="rounded-lg border border-line p-4">
          <summary className="font-medium">Search engines and web address</summary>
          <div className="mt-4 grid gap-5">
            <TextField {...f('slug')} label="Web address" hint="Leave empty to create it from the title. Changing it after publishing breaks existing links." optional />
            <TextField {...f('metaTitle')} label="Search title" hint="Up to 70 characters." optional />
            <TextArea {...f('metaDescription')} label="Search description" rows={2} hint="Up to 170 characters." optional />
          </div>
        </details>
        <details className="rounded-lg border border-line p-4">
          <summary className="font-medium">Author</summary>
          <p className="mt-3 text-sm text-[#5b6980]">Name a real person only. Leave this empty to publish as Poeage Nexus.</p>
          <div className="mt-4 grid gap-5">
            <TextField {...f('authorName')} label="Name" optional />
            <TextField {...f('authorTitle')} label="Job title" optional />
            <TextField {...f('authorUrl')} label="Profile link" type="url" optional />
          </div>
        </details>
        <SaveBar editor={editor}>{saved?.status === 'PUBLISHED' && <a href={`/insights/${saved.slug}`} target="_blank" rel="noopener" className="link">View on site</a>}</SaveBar>
      </form>
      {saved && <div className="mt-8"><DeleteButton label="Delete article" onDelete={async () => { await api(`/admin/posts/${saved.id}`, { method: 'DELETE' }); onSaved(); onClose(); }} /></div>}
    </Drawer>
  );
}

export function Posts() {
  const { can } = useAuth();
  const [query, setQuery] = useState({ page: 1, status: '' });
  const [open, setOpen] = useState(null);
  const { data, error, loading, reload } = useLoad(`/admin/posts?page=${query.page}&status=${query.status}`);
  return (
    <>
      <PageTitle action={can('blog:write') && <button type="button" className="btn btn-primary min-h-11" onClick={() => setOpen({})}>New article</button>}>Articles</PageTitle>
      <label className="mb-5 inline-block text-sm font-medium">Status<select className="input mt-1" value={query.status} onChange={(e) => setQuery({ page: 1, status: e.target.value })}><option value="">All</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>
      <ErrorNote error={error} retry={reload} />
      <DataTable label="Articles" loading={loading} rows={data?.items ?? []} empty="No articles yet." onOpen={setOpen}
        columns={[{ title: 'Title', render: (r) => r.title }, { title: 'Category', render: (r) => r.category }, { title: 'Status', render: (r) => <Status value={r.status} /> }, { title: 'Updated', render: (r) => dateTime(r.updatedAt) }]} />
      {data && <Pager data={data} onPage={(page) => setQuery({ ...query, page })} />}
      {open && <Editor key={open.id ?? 'new'} post={open.id ? open : null} onClose={() => setOpen(null)} onSaved={reload} />}
    </>
  );
}
