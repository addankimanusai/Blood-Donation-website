// VITE_API_BASE_URL is used by Railway's separate frontend service.
// VITE_API_URL and the local /api fallback preserve local development support.
const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';

export async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const payload = await response.json().catch(() => ({ success: false, message: 'The server returned an unexpected response.' }));
  if (!response.ok || !payload.success) {
    const error = new Error(payload.message || 'Something went wrong.');
    error.details = payload.errors;
    error.status = response.status;
    throw error;
  }
  return payload.data;
}
