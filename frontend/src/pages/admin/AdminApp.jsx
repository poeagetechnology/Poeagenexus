import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, Route, Routes, useLocation } from 'react-router';
import { Menu } from 'lucide-react';
import { Logo } from '../../components/Logo.jsx';
import { api, setCsrfToken } from '../../services/api.js';
import { AuthContext, useAuth } from './auth.js';
import { Login } from './Login.jsx';
import { Dashboard } from './Dashboard.jsx';
import { Records } from './Records.jsx';
import { Posts } from './Posts.jsx';
import { Jobs } from './Jobs.jsx';
import { Account, Subscribers, Users } from './People.jsx';

const sections = [
  { path: '', label: 'Dashboard', permission: 'dashboard:read', element: <Dashboard /> },
  { path: 'employer-enquiries', label: 'Employer enquiries', permission: 'employers:read', element: <Records key="e" kind="employer-enquiries" /> },
  { path: 'hr-enquiries', label: 'HR enquiries', permission: 'hr:read', element: <Records key="h" kind="hr-enquiries" /> },
  { path: 'candidates', label: 'Candidates', permission: 'candidates:read', element: <Records key="c" kind="candidates" /> },
  { path: 'jobs', label: 'Vacancies', permission: 'jobs:read', element: <Jobs /> },
  { path: 'contact-messages', label: 'Messages', permission: 'contact:read', element: <Records key="m" kind="contact-messages" /> },
  { path: 'posts', label: 'Articles', permission: 'blog:read', element: <Posts /> },
  { path: 'subscribers', label: 'Subscribers', permission: 'subscribers:read', element: <Subscribers /> },
  { path: 'users', label: 'Users', permission: 'users:manage', element: <Users /> },
  { path: 'account', label: 'My account', element: <Account /> },
];

function Shell({ allowed }) {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState(pathname);
  if (last !== pathname) {
    setLast(pathname);
    setOpen(false);
  }
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[16rem_1fr]">
      <header className="on-dark flex flex-col p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:p-5">
        <div className="flex items-center justify-between">
          <a href="/" aria-label="Poeage Nexus website"><Logo /></a>
          <button type="button" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center lg:hidden"><Menu aria-hidden="true" /><span className="sr-only">Menu</span></button>
        </div>
        <nav id="admin-nav" aria-label="Admin" className={`${open ? 'block' : 'hidden'} mt-4 lg:mt-8 lg:block`}>
          <ul className="grid gap-0.5">
            {allowed.map((s) => <li key={s.path}><NavLink to={s.path ? `/admin/${s.path}` : '/admin'} end className={({ isActive }) => `block rounded px-3 py-2.5 ${isActive ? 'bg-[#143158] font-medium text-white' : 'text-[#c3d1e6] hover:bg-white/5'}`}>{s.label}</NavLink></li>)}
          </ul>
        </nav>
        <div className={`${open ? 'block' : 'hidden'} rule mt-6 border-t pt-4 lg:mt-auto lg:block`}>
          <p className="font-medium">{user.name}</p>
          <p className="muted truncate text-sm">{user.email}</p>
          <button type="button" onClick={signOut} className="link mt-2 text-sm">Sign out</button>
        </div>
      </header>
      <main className="min-w-0 p-4 sm:p-6 lg:p-10"><Outlet /></main>
    </div>
  );
}

export function Component() {
  const [session, setSession] = useState({ status: 'loading', user: null });
  const apply = ({ user, csrfToken }) => {
    setCsrfToken(csrfToken);
    setSession({ status: 'in', user });
  };
  useEffect(() => {
    api('/admin/auth/me').then(apply).catch((err) => setSession({ status: 'out', user: null, notice: err.status === 401 ? '' : err.message }));
    return () => setCsrfToken(null);
  }, []);

  const auth = useMemo(() => ({
    user: session.user,
    can: (permission) => session.user?.permissions.includes(permission) ?? false,
    signIn: apply,
    async signOut() {
      await api('/admin/auth/logout', { method: 'POST' }).catch(() => {});
      setCsrfToken(null);
      setSession({ status: 'out', user: null });
    },
  }), [session.user]);

  if (session.status === 'loading') return <p role="status" className="grid min-h-dvh place-items-center">Loading…</p>;
  const allowed = sections.filter((s) => !s.permission || auth.can(s.permission));
  return (
    <AuthContext value={auth}>
      {session.status === 'out' ? <Login notice={session.notice} /> : (
        <Routes>
          <Route element={<Shell allowed={allowed} />}>
            {allowed.map((s) => <Route key={s.path} {...(s.path ? { path: s.path } : { index: true })} element={s.element} />)}
            <Route path="*" element={allowed[0].element} />
          </Route>
        </Routes>
      )}
    </AuthContext>
  );
}
