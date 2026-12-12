// In production the app talks to /api on its own domain (Vercel forwards it to the backend, see vercel.json).
// For local development it defaults to the backend on port 4000. Override with VITE_API_URL if needed.
const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api');

export class ApiError extends Error {
  constructor(message, { status = 0, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function send(path, { method = 'GET', body, signal, headers = {} } = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      signal,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Network error — please check your connection and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty or non-JSON body */ }
  if (!res.ok) throw new ApiError(data?.message || `Request failed (${res.status}).`, { status: res.status, data });
  return { data, headers: res.headers };
}

const request = async (path, options) => (await send(path, options)).data;

/**
 * Loads every page of a list endpoint (the server returns at most 200 rows per page and reports
 * the page count in the X-Page-Count header). Returns one combined array.
 */
async function getAll(path, { signal, pageSize = 200, maxPages = 50 } = {}) {
  const sep = path.includes('?') ? '&' : '?';
  let all = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const { data, headers } = await send(`${path}${sep}limit=${pageSize}&page=${page}`, { signal });
    if (!Array.isArray(data)) return data;
    all = all.concat(data);
    const pages = headers.get('X-Page-Count');
    if (pages === null ? data.length < pageSize : page >= Number(pages)) break;
  }
  return all;
}

export const api = {
  get: (p, o) => request(p, o),
  getAll,
  post: (p, b, o) => request(p, { ...o, method: 'POST', body: b }),
  patch: (p, b, o) => request(p, { ...o, method: 'PATCH', body: b }),
  delete: (p, o) => request(p, { ...o, method: 'DELETE' }),
};
