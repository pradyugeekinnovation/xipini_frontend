const base = (import.meta.env.VITE_API_BASE_URL || '/api') + '/auth';

export async function request(path, body) {
  const multipart = body instanceof FormData;
  try {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      credentials: 'include',
      headers: multipart ? { 'X-Xipini-Request': '1' } : { 'Content-Type': 'application/json' },
      body: multipart ? body : JSON.stringify(body),
    });
    if (response.status === 204) return { ok: true };
    const payload = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: payload.error || 'Request failed.' };
    if (!payload.data?.user?.id) throw new Error();
    return { ok: true, user: payload.data.user };
  } catch {
    return { ok: false, error: 'Cannot reach the sign-in service. Please try again.' };
  }
}

let restoring;
export function restore() {
  if (!restoring) {
    restoring = request('/me').then(async result => {
      if (result.status !== 401) return result;
      const refreshed = await request('/refresh', {});
      // Another tab may have already rotated the shared refresh cookie.
      return refreshed.status === 401 ? request('/me') : refreshed;
    }).finally(() => { restoring = null; });
  }
  return restoring;
}

