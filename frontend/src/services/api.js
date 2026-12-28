// Thin wrapper around fetch. Everything goes to /api on the same origin.
export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

let csrfToken = null;
export const setCsrfToken = (token) => {
  csrfToken = token;
};

export async function api(path, { method = 'GET', body, signal } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (csrfToken && method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, signal, credentials: 'same-origin', body: isForm || !body ? body : JSON.stringify(body) });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('We could not reach the server. Check your connection and try again. Nothing you typed has been lost.', 0);
  }
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;
  if (!res.ok || !isJson) throw new ApiError(data?.error ?? 'The service is not available right now. Please try again in a few minutes.', res.ok ? 502 : res.status, data?.fields);
  return data;
}
