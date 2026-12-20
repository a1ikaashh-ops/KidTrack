export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const icons = () => window.lucide && lucide.createIcons();
export const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
export const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
export const STALE_MIN = 15;
export const isStale = c => !c.updated || c.status !== 'online' || (Date.now() - c.updated) / 60000 > STALE_MIN;
export const badge = (t, k = '') => `<span class="badge ${k}">${esc(t)}</span>`;
export const statusBadge = c => c.status === 'online' ? badge('Online', 'ok') : c.status === 'offline' ? badge('Offline', 'bad') : badge('Not paired', 'warn');
export const banner = (t, k = 'warn') => `<div class="banner ${k}" role="status"><i data-lucide="info"></i><span>${t}</span></div>`;
export const DEMO = banner('Demo data: nothing here comes from a real device, and changes are not saved to a server.', 'info');
export const empty = (t, a = '') => `<div class="empty"><p>${t}</p>${a}</div>`;
export const age = d => Math.floor((Date.now() - new Date(d)) / 31557600000);
export function toast(msg, type = 'success') {
  const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; $('#toasts').append(t); setTimeout(() => t.remove(), 3500);
}
export function modal(title, body, { ok = 'Save', onOk, danger = false, cancel = 'Cancel' } = {}) {
  const o = document.createElement('div'); o.className = 'overlay';
  o.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><form novalidate>${body}<footer><button type="button" class="btn" data-x>${cancel}</button>${onOk ? `<button class="btn ${danger ? 'danger' : 'primary'}" type="submit">${ok}</button>` : ''}</footer></form></div>`;
  const close = () => { o.remove(); document.removeEventListener('keydown', esc_); }; const esc_ = e => e.key === 'Escape' && close();
  document.addEventListener('keydown', esc_); $('[data-x]', o).onclick = close; o.onclick = e => e.target === o && close();
  $('form', o).onsubmit = async e => { e.preventDefault(); if (onOk && (await onOk(o, Object.fromEntries(new FormData(e.target)))) !== false) close(); };
  document.body.append(o); icons(); $('input,select,button', o)?.focus(); return o;
}
export const confirmDialog = (msg, onOk) => modal('Please confirm', `<p>${msg}</p>`, { ok: 'Confirm', danger: true, onOk });
export const setErr = (root, name, msg) => { const e = $(`[data-err="${name}"]`, root); if (e) e.textContent = msg || ''; $(`[name="${name}"]`, root)?.classList.toggle('invalid', !!msg); };
export function tabs(root, names, render) {
  root.innerHTML = `<div class="tabs" role="tablist">${names.map((n, i) => `<button role="tab" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div><div id="tab-body"></div>`;
  const go = i => { $$('.tabs button', root).forEach((b, j) => b.classList.toggle('on', i === j)); render(i, $('#tab-body', root)); icons(); }; $$('.tabs button', root).forEach((b, i) => b.onclick = () => go(i)); go(0);
}
