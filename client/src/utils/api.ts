import type { AppData } from '../types';

const TOKEN = 'gullak365:token';
export const getToken = () => localStorage.getItem(TOKEN) ?? sessionStorage.getItem(TOKEN);
export const setRemember = (on: boolean) => localStorage.setItem('gullak365:remember', on ? 'on' : 'off');
export const clearSession = () => { localStorage.removeItem(TOKEN); sessionStorage.removeItem(TOKEN); localStorage.removeItem('gullak365:v1'); };

const routes = {
  register: ['POST', '/api/auth/register'],
  login: ['POST', '/api/auth/login'],
  logout: ['POST', '/api/auth/logout'],
  me: ['GET', '/api/me'],
  log: ['PUT', '/api/entries/today'],
} as const;

export async function api(action: keyof typeof routes, body: object = {}): Promise<AppData> {
  const [method, url] = routes[action];
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken() ?? ''}` },
    body: method === 'GET' ? undefined : JSON.stringify(body),
  }).catch(() => { throw new Error('No connection. Nothing was saved.'); });
  const json = await res.json().catch(() => ({ error: 'Server error. Is the API running?' }));
  if (res.status === 401 && getToken()) { clearSession(); location.reload(); }
  if (!res.ok) throw new Error(json.error ?? 'Server error');
  if (json.token) (localStorage.getItem('gullak365:remember') === 'off' ? sessionStorage : localStorage).setItem(TOKEN, json.token);
  return json.data;
}
