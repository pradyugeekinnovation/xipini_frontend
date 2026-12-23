import { restore } from './session';

export const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export async function api(path, { method = 'GET', body, signal, file = false } = {}) {
  const multipart = body instanceof FormData;
  const send = () => fetch(apiBase + path, {
    method, signal, credentials: 'include', cache: 'no-store',
    headers: multipart ? { 'X-Xipini-Request': '1' } : body ? { 'Content-Type': 'application/json' } : {},
    body: multipart ? body : JSON.stringify(body),
  });
  let response = await send();
  if (response.status === 401 && (await restore()).ok) response = await send();
  if (response.status === 204) return null;
  if (file && response.ok) return response.blob();
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !('data' in result)) {
    const err = new Error(result.error || 'Unable to reach the server. Try again.');
    err.status = response.status;
    throw err;
  }
  return result;
}
