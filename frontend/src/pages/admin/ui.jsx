import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../services/api.js';
import { titleCase } from '../../utils/format.js';

export const dateTime = (iso) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
export const dateOnly = (iso) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(iso));

// Loads JSON for the current path and offers `reload` after changes.
export function useLoad(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => error.name !== 'AbortError' && setState({ data: null, error, loading: false }));
    return () => controller.abort();
  }, [path, version]);
  return { ...state, reload: useCallback(() => setVersion((v) => v + 1), []) };
}

export function PageTitle({ children, action }) {
  useEffect(() => {
    document.title = `${children} | Poeage Nexus admin`;
  }, [children]);
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl">{children}</h1>{action}</div>;
}

const tones = {
  NEW: 'bg-[#dbe7ff] text-[#173b91]', OPEN: 'bg-[#d5f3f8] text-[#0b5566]', PUBLISHED: 'bg-[#d5f3f8] text-[#0b5566]', RECEIVED: 'bg-[#dbe7ff] text-[#173b91]',
  WON: 'bg-[#d9f2e1] text-[#17603a]', PLACED: 'bg-[#d9f2e1] text-[#17603a]', HIRED: 'bg-[#d9f2e1] text-[#17603a]',
  LOST: 'bg-[#e9edf3] text-[#475467]', ARCHIVED: 'bg-[#e9edf3] text-[#475467]', CLOSED: 'bg-[#e9edf3] text-[#475467]', DRAFT: 'bg-[#e9edf3] text-[#475467]', REJECTED: 'bg-[#e9edf3] text-[#475467]', WITHDRAWN: 'bg-[#e9edf3] text-[#475467]', ON_HOLD: 'bg-[#e9edf3] text-[#475467]',
};
export const Status = ({ value }) => <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-medium ${tones[value] ?? 'bg-[#e6eaff] text-[#33348e]'}`}>{titleCase(value)}</span>;

export const ErrorNote = ({ error, retry }) => error ? <p role="alert" className="mb-4 rounded-lg bg-[#fdecea] px-4 py-3 text-danger">{error.message} {retry && <button type="button" onClick={retry} className="font-medium underline">Try again</button>}</p> : null;

// A table that turns into stacked cards on narrow screens.
export function DataTable({ columns, rows, onOpen, empty, loading, label }) {
  if (!rows.length) return <p className="rounded-(--radius-panel) bg-white p-8 text-[#5b6980]">{loading ? 'Loading…' : empty}</p>;
  return (
    <div className={`overflow-x-auto rounded-(--radius-panel) bg-white ${loading ? 'opacity-60' : ''}`}>
      <table className="w-full text-left text-[0.95rem]" aria-label={label}>
        <thead className="hidden md:table-header-group"><tr className="border-b border-line">{columns.map((c) => <th key={c.title} scope="col" className="px-4 py-3 text-sm font-medium text-[#5b6980]">{c.title}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="relative block border-b border-line px-1 py-3 last:border-0 hover:bg-mist md:table-row md:py-0">
              {columns.map((c, i) => (
                <td key={c.title} className="block px-4 py-0.5 md:table-cell md:py-3 md:align-top">
                  {i === 0 && onOpen ? <button type="button" onClick={() => onOpen(row)} className="text-left font-medium text-electric underline-offset-4 after:absolute after:inset-0 hover:underline">{c.render(row)}</button> : c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ data, onPage }) {
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <div className="mt-4 flex items-center justify-between gap-4 text-sm">
      <p className="text-[#5b6980]">{data.total} {data.total === 1 ? 'record' : 'records'}</p>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-ghost min-h-10 px-4 py-2" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>Previous</button>
          <span>Page {data.page} of {pages}</span>
          <button type="button" className="btn btn-ghost min-h-10 px-4 py-2" disabled={data.page >= pages} onClick={() => onPage(data.page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

// Side panel built on <dialog>: focus trapping and Escape come from the browser.
export function Drawer({ title, onClose, children }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-2xl bg-white text-ink backdrop:bg-navy/50">
      <div className="min-h-full p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={id} className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="-mt-2 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded hover:bg-mist"><X aria-hidden="true" /><span className="sr-only">Close</span></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Facts({ items }) {
  return <dl>{items.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => <div key={k} className="grid gap-0.5 border-b border-line py-3 sm:grid-cols-[10rem_1fr]"><dt className="text-[#5b6980]">{k}</dt><dd className="min-w-0 break-words whitespace-pre-line">{v}</dd></div>)}</dl>;
}

export const Tags = ({ items }) => <span className="flex flex-wrap gap-1.5">{items.map((t) => <span key={t} className="rounded bg-[#e3ecfb] px-2 py-0.5 text-sm">{t}</span>)}</span>;

// Asks for a second click instead of a browser pop-up.
export function DeleteButton({ onDelete, label = 'Delete' }) {
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState(null);
  const click = async () => {
    if (!armed) return setArmed(true);
    try {
      await onDelete();
    } catch (err) {
      setError(err);
      setArmed(false);
    }
  };
  return (
    <div>
      <button type="button" onClick={click} onBlur={() => setArmed(false)} className={`btn min-h-11 px-4 py-2 ${armed ? 'bg-danger text-white' : 'border border-danger/40 text-danger hover:bg-[#fdecea]'}`}>{armed ? 'Click again to delete permanently' : label}</button>
      <ErrorNote error={error} />
    </div>
  );
}

// Form state for admin editors, with server-side field errors.
export function useEditor(initial, save) {
  const [values, setValues] = useState(initial);
  const [state, setState] = useState({ errors: {}, message: '', saving: false });
  const bind = (name) => ({ name, value: values[name] ?? '', onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })) });
  const submit = async (event) => {
    event.preventDefault();
    setState({ errors: {}, message: '', saving: true });
    try {
      await save(values);
      setState({ errors: {}, message: 'Saved.', saving: false });
    } catch (err) {
      setState({ errors: err.fields ?? {}, message: err.message, saving: false });
    }
  };
  return { values, setValues, bind, submit, ...state, clearError: () => {} };
}

export function SaveBar({ editor, label = 'Save', children }) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
      <button type="submit" className="btn btn-primary min-h-11" disabled={editor.saving}>{editor.saving ? 'Saving…' : label}</button>
      {children}
      <p role="status" className={Object.keys(editor.errors).length || (editor.message && editor.message !== 'Saved.') ? 'font-medium text-danger' : 'text-[#17603a]'}>{editor.message}</p>
    </div>
  );
}
