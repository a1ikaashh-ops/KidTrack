// Central API service. Set window.KIDTRACK_USE_MOCK=false to call Django REST Framework.
import * as M from './mock-data.js';
export const API_BASE_URL = window.KIDTRACK_API_BASE_URL || '/api/v1';
export const USE_MOCK = window.KIDTRACK_USE_MOCK !== false;
// Future DRF endpoints (see README):
const ENDPOINTS = { children: '/children/', zones: '/safe-zones/', notifications: '/notifications/', messages: '/messages/', sos: '/sos-alerts/', admin: '/admin/overview/' };
const wait = ms => new Promise(r => setTimeout(r, ms));
const csrf = () => (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
async function request(path, opts = {}) {
  const res = await fetch(API_BASE_URL + path, { credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf() }, ...opts });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}
const store = k => JSON.parse(sessionStorage.getItem('kt_' + k) || 'null');
const put = (k, v) => sessionStorage.setItem('kt_' + k, JSON.stringify(v));
export const api = {
  async list(key) {
    if (!USE_MOCK) return request(ENDPOINTS[key]);
    await wait(150); return store(key) ?? structuredClone(M[key]);
  },
  async save(key, item) { // simulated: kept only in this browser session
    if (!USE_MOCK) return request(ENDPOINTS[key] + (item.id ? item.id + '/' : ''), { method: item.id ? 'PUT' : 'POST', body: JSON.stringify(item) });
    await wait(150); const list = await this.list(key);
    if (item.id) list[list.findIndex(x => x.id === item.id)] = item; else { item.id = Date.now(); list.push(item); }
    put(key, list); return item;
  },
  async remove(key, id) {
    if (!USE_MOCK) return request(ENDPOINTS[key] + id + '/', { method: 'DELETE' });
    await wait(100); put(key, (await this.list(key)).filter(x => x.id !== id));
  },
  async replaceAll(key, list) { if (USE_MOCK) put(key, list); else await request(ENDPOINTS[key] + 'bulk/', { method: 'PUT', body: JSON.stringify(list) }); },
  async one(key) { return USE_MOCK ? (await wait(150), structuredClone(M[key])) : request(ENDPOINTS[key]); },
  routePoints: async (childId, daysAgo) => USE_MOCK ? M.routePoints(childId, daysAgo) : request(`/routes/?child=${childId}&days_ago=${daysAgo}`),
  activity: async () => USE_MOCK ? M.activityWeek : request('/activity/'),
  sleep: async () => USE_MOCK ? M.sleepWeek : request('/sleep/'),
};
