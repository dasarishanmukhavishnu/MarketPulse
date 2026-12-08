export async function api(path, options = {}) {
  const response = await fetch(path.startsWith('/api') ? path : `/api${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  let payload;
  try { payload = await response.json(); } catch { payload = null; }
  if (!response.ok) {
    const error = new Error(payload?.message || 'The request could not be completed.');
    error.status = response.status;
    error.errors = payload?.errors || [];
    throw error;
  }
  return payload?.data;
}
