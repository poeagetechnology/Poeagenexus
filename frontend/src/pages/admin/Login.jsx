import { useEffect, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { TextField } from '../../components/forms/Fields.jsx';
import { api } from '../../services/api.js';
import { useAuth } from './auth.js';

export function Login({ notice }) {
  const { signIn } = useAuth();
  const [state, setState] = useState({ errors: {}, message: notice ?? '', busy: false });
  useEffect(() => {
    document.title = 'Sign in | Poeage Nexus admin';
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState({ errors: {}, message: '', busy: true });
    try {
      signIn(await api('/admin/auth/login', { method: 'POST', body }));
    } catch (err) {
      setState({ errors: err.fields, message: err.message, busy: false });
    }
  };
  const form = { errors: state.errors, clearError: () => {} };
  return (
    <main className="on-dark grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-md rounded-(--radius-panel) bg-white p-7 text-ink sm:p-9">
        <Logo light={false} alt="Poeage Nexus" className="h-16" />
        <h1 className="mt-5 text-3xl">Admin sign-in</h1>
        <form onSubmit={submit} noValidate className="mt-7 grid gap-5">
          <TextField form={form} name="email" label="Email" type="email" autoComplete="username" />
          <TextField form={form} name="password" label="Password" type="password" autoComplete="current-password" />
          <button type="submit" className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
          <p role="alert" className="font-medium text-danger empty:hidden">{state.message}</p>
        </form>
      </div>
    </main>
  );
}
