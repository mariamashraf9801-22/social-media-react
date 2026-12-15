export const API_BASE = 'https://route-posts.routemisr.com';

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  const token = localStorage.getItem('route_token');
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error('Cannot reach the server. Please check your connection.');
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    // empty response
  }

  if (!response.ok || json?.success === false) {
    const errors = json?.errors;
    const message = Array.isArray(errors) ? errors.join(', ') : errors || json?.message || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return json;
}

export const apiGet = (path) => api(path, { method: 'GET' });
export const apiPost = (path, body, options) => api(path, { ...options, method: 'POST', body });
export const apiPut = (path, body) => api(path, { method: 'PUT', body });
export const apiPatch = (path, body) => api(path, { method: 'PATCH', body });
export const apiDelete = (path) => api(path, { method: 'DELETE' });
