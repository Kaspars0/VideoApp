const API = import.meta.env.VITE_API_URL;

export const getToken = () => localStorage.getItem('token');

async function request(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const searchVideos = (query = '') =>
  request(`/videos/search?query=${encodeURIComponent(query)}`);

export const getVideo = (id) => request(`/videos/${id}/play`);

export const addPlayback = (id) =>
  request(`/videos/${id}/playback_count`, { method: 'PUT' });

export const login = (username, password) =>
  request('/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

export const register = (body) =>
  request('/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const logout = () => request('/users/logout');

export const uploadVideo = (formData) =>
  request('/videos', { method: 'POST', body: formData });

export const deleteVideo = (id) =>
  request(`/videos/${id}`, { method: 'DELETE' });