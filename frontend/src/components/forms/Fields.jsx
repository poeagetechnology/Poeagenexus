import { useId, useRef, useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';
import { AppLink } from '../AppLink.jsx';

function Field({ label, hint, error, optional, children, className = '' }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="block font-medium">{label}{optional && <span className="font-normal text-[#5b6980]"> (optional)</span>}</label>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-[#5b6980]">{hint}</p>}
      <div className="mt-1.5">{children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}</div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

export function TextField({ form, name, label, hint, optional, className, ...input }) {
  return (
    <Field {...{ label, hint, optional, className }} error={form.errors[name]}>
      {(a) => <input name={name} data-field={name} className="input" onInput={() => form.clearError(name)} {...input} {...a} />}
    </Field>
  );
}

export function TextArea({ form, name, label, hint, optional, className, ...input }) {
  return (
    <Field {...{ label, hint, optional, className }} error={form.errors[name]}>
      {(a) => <textarea name={name} data-field={name} rows={5} className="input" onInput={() => form.clearError(name)} {...input} {...a} />}
    </Field>
  );
}

export function SelectField({ form, name, label, hint, optional, className, options, ...input }) {
  return (
    <Field {...{ label, hint, optional, className }} error={form.errors[name]}>
      {(a) => (
        <select name={name} data-field={name} className="input" onChange={() => form.clearError(name)} {...input} {...a}>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      )}
    </Field>
  );
}

// Free-text tags with suggestions. Submitted as one comma-separated value.
export function TagField({ form, name, label, hint, suggestions = [], className }) {
  const [tags, setTags] = useState([]);
  const [draft, setDraft] = useState('');
  const input = useRef(null);
  const listId = useId();
  const add = (text) => {
    const next = text.split(',').map((t) => t.trim().slice(0, 60)).filter(Boolean);
    if (next.length) {
      setTags((t) => [...t, ...next.filter((n) => !t.some((x) => x.toLowerCase() === n.toLowerCase()))].slice(0, 30));
      form.clearError(name);
    }
    setDraft('');
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && draft.trim()) {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length) setTags(tags.slice(0, -1));
  };
  return (
    <Field {...{ label, hint, className }} error={form.errors[name]}>
      {(a) => (
        <>
          <input ref={input} data-field={name} list={listId} autoComplete="off" className="input" value={draft} onKeyDown={onKeyDown} onBlur={() => add(draft)}
            onChange={(e) => {
              const { value } = e.target;
              if (value.includes(',') || (suggestions.includes(value) && e.nativeEvent.inputType !== 'insertText' && e.nativeEvent.inputType !== 'deleteContentBackward')) add(value);
              else setDraft(value);
            }} {...a} />
          <datalist id={listId}>{suggestions.filter((s) => !tags.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>
          {/* An unfinished entry still counts when the form is submitted. */}
          <input type="hidden" name={name} value={[...tags, draft.trim()].filter(Boolean).join(',')} />
          {/* Phones: datalists are awkward there, so offer the common answers as buttons. */}
          <div role="group" aria-label={`${label}: suggestions`} className="-mx-1 mt-2.5 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] lg:hidden">
            {suggestions.filter((s) => !tags.includes(s)).map((s) => (
              <button key={s} type="button" onClick={() => add(s)} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#b9c8dc] bg-white px-3.5 text-[0.95rem] font-medium active:bg-[#e3ecfb]">
                <Plus aria-hidden="true" className="h-4 w-4 text-electric" />{s}
              </button>
            ))}
          </div>
          {tags.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${label}: added`}>
              {tags.map((tag) => (
                <li key={tag} className="flex items-center rounded bg-[#e3ecfb] pl-2.5 text-[0.95rem] text-navy">
                  {tag}
                  <button type="button" onClick={() => { setTags(tags.filter((t) => t !== tag)); input.current?.focus(); }} className="grid h-9 w-9 place-items-center hover:text-danger">
                    <X aria-hidden="true" className="h-4 w-4" /><span className="sr-only">Remove {tag}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Field>
  );
}

export function CheckboxGroup({ form, name, legend, hint, options, className }) {
  const id = useId();
  const error = form.errors[name];
  return (
    <fieldset className={className} aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined}>
      <legend className="font-medium">{legend}</legend>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-sm text-[#5b6980]">{hint}</p>}
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {options.map(([value, text], i) => (
          <label key={value} className="flex items-start gap-3 py-2">
            <input type="checkbox" name={name} value={value} data-field={i === 0 ? name : undefined} onChange={() => form.clearError(name)} className="mt-1 h-5 w-5 shrink-0 accent-electric" />
            {text}
          </label>
        ))}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}

export function FileField({ form, name, label, hint, accept, className }) {
  const [file, setFile] = useState(null);
  return (
    <Field {...{ label, hint, className }} error={form.errors[name]}>
      {(a) => (
        <div className="relative flex min-h-24 items-center gap-4 rounded-(--radius-control) border border-dashed border-[#8a99ae] bg-white px-4 py-3 focus-within:border-electric focus-within:outline-3 focus-within:outline-electric/25 hover:border-electric">
          <FileText aria-hidden="true" className="h-7 w-7 shrink-0 text-electric" />
          <span className="min-w-0 break-words" aria-live="polite">
            {file ? <><span className="font-medium">{file.name}</span><span className="block text-sm text-[#5b6980]">{Math.max(1, Math.round(file.size / 1024))} KB. Choose again to replace it.</span></> : <><span className="font-medium text-electric">Choose a file</span> or drop it here</>}
          </span>
          <input type="file" name={name} data-field={name} accept={accept} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(e) => { setFile(e.target.files[0] ?? null); form.clearError(name); }} {...a} />
        </div>
      )}
    </Field>
  );
}

export function Consent({ form, children }) {
  const id = useId();
  const error = form.errors.consent;
  return (
    <div>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consent" value="true" data-field="consent" aria-invalid={error ? true : undefined} aria-describedby={error ? id : undefined} onChange={() => form.clearError('consent')} className="mt-1 h-5 w-5 shrink-0 accent-electric" />
        <span className="text-[0.95rem]">{children} I have read the <AppLink to="/privacy-policy" className="link">privacy policy</AppLink>.</span>
      </label>
      {error && <p id={id} className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}

// Hidden from people and assistive technology; only automated form fillers touch it.
export const Honeypot = () => (
  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
    <label>Leave this empty <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
  </div>
);
