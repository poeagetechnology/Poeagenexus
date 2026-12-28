import { useState } from 'react';
import { SelectField, TextField } from '../../components/forms/Fields.jsx';
import { api } from '../../services/api.js';
import { titleCase } from '../../utils/format.js';
import { useAuth } from './auth.js';
import { DataTable, dateOnly, dateTime, Drawer, ErrorNote, PageTitle, SaveBar, useEditor, useLoad } from './ui.jsx';

export function Subscribers() {
  const { data, error, loading, reload } = useLoad('/admin/subscribers');
  return (
    <>
      <PageTitle action={data?.total > 0 && <a href="/api/admin/subscribers?format=csv" download className="btn btn-ghost min-h-11">Export CSV</a>}>Subscribers</PageTitle>
      <ErrorNote error={error} retry={reload} />
      <DataTable label="Subscribers" loading={loading} rows={data?.items ?? []} empty="No subscribers yet." columns={[{ title: 'Email', render: (r) => r.email }, { title: 'Consent given', render: (r) => dateOnly(r.consentAt) }]} />
    </>
  );
}

const roles = [['SUPER_ADMIN', 'Super admin: everything'], ['RECRUITER', 'Recruiter: employers, candidates, vacancies'], ['HR_MANAGER', 'HR manager: HR enquiries, messages'], ['EDITOR', 'Editor: articles, subscribers']];

function UserEditor({ user, onClose, onSaved }) {
  const { user: me } = useAuth();
  const self = user?.id === me.id;
  const editor = useEditor({ name: '', email: '', role: 'RECRUITER', password: '', isActive: 'true', ...(user && { name: user.name, email: user.email, role: user.role, isActive: String(user.isActive) }) }, async (v) => {
    if (user) {
      const body = { name: v.name, ...(!self && { role: v.role, isActive: v.isActive === 'true' }), ...(v.password && { password: v.password }) };
      await api(`/admin/users/${user.id}`, { method: 'PATCH', body });
    } else await api('/admin/users', { method: 'POST', body: { name: v.name, email: v.email, role: v.role, password: v.password } });
    onSaved();
    if (!user) onClose();
  });
  const f = (name) => ({ form: editor, ...editor.bind(name) });
  return (
    <Drawer title={user ? user.name : 'New user'} onClose={onClose}>
      <form onSubmit={editor.submit} noValidate className="grid gap-5">
        <TextField {...f('name')} label="Name" autoComplete="off" />
        <TextField {...f('email')} label="Email" type="email" disabled={Boolean(user)} autoComplete="off" />
        <SelectField {...f('role')} label="Role" options={roles} disabled={self} hint={self ? 'You cannot change your own role.' : undefined} />
        {user && !self && <SelectField {...f('isActive')} label="Access" options={[['true', 'Active'], ['false', 'Disabled']]} />}
        <TextField {...f('password')} label={user ? 'New password' : 'Password'} type="password" autoComplete="new-password" hint="At least 12 characters. Share it privately and ask the person to change it." optional={Boolean(user)} />
        <SaveBar editor={editor} />
      </form>
    </Drawer>
  );
}

export function Users() {
  const { data, error, loading, reload } = useLoad('/admin/users');
  const [open, setOpen] = useState(null);
  return (
    <>
      <PageTitle action={<button type="button" className="btn btn-primary min-h-11" onClick={() => setOpen({})}>New user</button>}>Users</PageTitle>
      <ErrorNote error={error} retry={reload} />
      <DataTable label="Users" loading={loading} rows={data?.items ?? []} empty="No users." onOpen={setOpen}
        columns={[{ title: 'Name', render: (r) => r.name }, { title: 'Email', render: (r) => r.email }, { title: 'Role', render: (r) => titleCase(r.role) }, { title: 'Access', render: (r) => (r.isActive ? 'Active' : 'Disabled') }, { title: 'Last sign-in', render: (r) => (r.lastLoginAt ? dateTime(r.lastLoginAt) : 'Never') }]} />
      {open && <UserEditor key={open.id ?? 'new'} user={open.id ? open : null} onClose={() => setOpen(null)} onSaved={reload} />}
    </>
  );
}

export function Account() {
  const { user } = useAuth();
  const editor = useEditor({ currentPassword: '', newPassword: '' }, async (v) => {
    await api('/admin/auth/password', { method: 'POST', body: v });
    editor.setValues({ currentPassword: '', newPassword: '' });
  });
  const f = (name) => ({ form: editor, ...editor.bind(name) });
  return (
    <>
      <PageTitle>My account</PageTitle>
      <div className="max-w-xl rounded-(--radius-panel) bg-white p-6 sm:p-8">
        <p>{user.name}, {user.email}</p>
        <p className="text-[#5b6980]">{titleCase(user.role)}</p>
        <form onSubmit={editor.submit} noValidate className="mt-8 grid gap-5">
          <h2 className="text-xl">Change password</h2>
          <input type="email" autoComplete="username" value={user.email} readOnly hidden />
          <TextField {...f('currentPassword')} label="Current password" type="password" autoComplete="current-password" />
          <TextField {...f('newPassword')} label="New password" type="password" autoComplete="new-password" hint="At least 12 characters. Other sessions will be signed out." />
          <SaveBar editor={editor} label="Change password" />
        </form>
      </div>
    </>
  );
}
