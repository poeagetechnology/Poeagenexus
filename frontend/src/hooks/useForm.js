import { useCallback, useRef, useState } from 'react';
import { trackLead } from '../services/analytics.js';

// Handles submit, field errors and the success state for every public form.
// `send(formData)` returns the API response; `required` maps field names to messages.
export function useForm({ name, required = {}, send }) {
  const formRef = useRef(null);
  const [state, setState] = useState({ status: 'idle', errors: {}, message: '', reference: null });

  const focusFirst = (errors) => {
    const form = formRef.current;
    const first = Object.keys(errors).map((key) => form?.querySelector(`[data-field="${key}"]`)).filter(Boolean)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
    first?.focus();
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (state.status === 'sending') return;
    const data = new FormData(formRef.current);
    const errors = {};
    for (const [key, message] of Object.entries(required)) {
      const value = data.get(key);
      const empty = value instanceof File ? !value.size : !String(value ?? '').trim();
      if (empty) errors[key] = message;
    }
    if (Object.keys(errors).length) {
      setState({ status: 'error', errors, message: 'Please fill in the highlighted fields.', reference: null });
      return focusFirst(errors);
    }
    setState((s) => ({ ...s, status: 'sending', message: '', errors: {} }));
    try {
      const result = await send(data);
      trackLead(name);
      setState({ status: 'success', errors: {}, message: '', reference: result.reference });
    } catch (err) {
      const fields = err.fields ?? {};
      setState({ status: 'error', errors: fields, message: err.message, reference: null });
      focusFirst(fields);
    }
  };

  const clearError = useCallback((key) => setState((s) => (s.errors[key] ? { ...s, errors: { ...s.errors, [key]: undefined } } : s)), []);
  return { ...state, formRef, onSubmit, clearError };
}
