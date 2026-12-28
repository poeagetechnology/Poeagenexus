import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Seo } from '../seo/Seo.jsx';
import { PageHero } from '../components/PageHero.jsx';
import { api } from '../services/api.js';

export function Component() {
  const [params] = useSearchParams();
  const [state, setState] = useState({ status: 'idle', message: '' });
  const stop = async () => {
    setState({ status: 'sending', message: '' });
    try {
      await api('/newsletter/unsubscribe', { method: 'POST', body: { token: params.get('token') ?? '' } });
      setState({ status: 'done', message: 'You are unsubscribed. We will not send you any more articles.' });
    } catch (err) {
      setState({ status: 'error', message: err.status === 422 ? 'This unsubscribe link is not valid.' : err.message });
    }
  };
  return (
    <>
      <Seo path="/unsubscribe" title="Unsubscribe" description="Stop receiving articles from Poeage Nexus by email." noindex />
      <PageHero title="Unsubscribe from our articles" lead="Confirm below and we will stop sending them.">
        {state.status !== 'done' && <button type="button" onClick={stop} disabled={state.status === 'sending'} className="btn btn-light">Unsubscribe</button>}
        <p role="status">{state.message}</p>
      </PageHero>
    </>
  );
}
