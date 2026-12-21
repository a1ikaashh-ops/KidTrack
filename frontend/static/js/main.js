import { api } from './api.js';
import { $, $$, esc, icons, toast, confirmDialog, setErr, banner, initials } from './ui.js';
import * as dash from './dashboard.js';
import * as loc from './location.js';
import * as ch from './charts.js';
import { notifications } from './notifications.js';

const NAV = {
  parent: [['overview', 'Overview', 'layout-dashboard'], ['children', 'My Children', 'users'], ['location', 'Live Location', 'map-pin'], ['zones', 'Safe Zones', 'shield'], ['routes', 'Route History', 'route'], ['activity', 'Activity', 'footprints'], ['sleep', 'Sleep', 'moon'], ['messages', 'Messages', 'message-circle'], ['sos', 'SOS Alerts', 'siren'], ['notifications', 'Notifications', 'bell'], ['settings', 'Settings', 'settings']],
  child: [['home', 'Home', 'house'], ['profile', 'My Profile', 'user'], ['contacts', 'Contacts', 'phone'], ['messages', 'Messages', 'message-circle'], ['sos', 'SOS', 'siren'], ['device', 'Device Status', 'watch']],
  admin: [['dashboard', 'Dashboard', 'layout-dashboard'], ['users', 'Users', 'users'], ['support', 'Support', 'life-buoy']],
};
const BASE = { parent: '/parent/', child: '/child/', admin: '/admin-panel/' };
const VIEWS = {
  parent: { overview: dash.overview, children: dash.children, location: loc.location, zones: loc.zones, routes: loc.routes, activity: ch.activity, sleep: ch.sleep, messages: dash.messages, sos: dash.sos, notifications, settings: dash.settings },
  child: { ...dash.child, messages: dash.messages }, admin: dash.adminPages,
};
const setTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('kt_theme', t); };

async function shell(role, page) {
  const nav = NAV[role]; const unread = role === 'parent' ? (await api.list('notifications')).filter(n => !n.read).length : 0;
  $('#app').innerHTML = `<aside class="sidebar" id="sb"><a class="brand" href="${BASE[role]}${nav[0][0]}/"><i data-lucide="shield-check"></i>KidTrack</a>${nav.map(([k, l, i]) => `<a href="${BASE[role]}${k}/" ${k === page ? 'class="active" aria-current="page"' : ''}><i data-lucide="${i}"></i>${l}</a>`).join('')}<span class="spacer"></span><button class="nav-btn" id="lo"><i data-lucide="log-out"></i>Logout</button></aside>
  <div class="main"><header class="topbar"><button class="icon-btn menu-btn" id="mb" aria-label="Open menu"><i data-lucide="menu"></i></button><input class="search" id="sq" type="search" placeholder="Search pages…" aria-label="Search pages" list="pg"><datalist id="pg">${nav.map(n => `<option value="${n[1]}">`).join('')}</datalist><span style="flex:1"></span>
  <button class="icon-btn" id="th" aria-label="Toggle theme"><i data-lucide="moon"></i></button>${role === 'parent' ? `<a class="icon-btn" href="/parent/notifications/" aria-label="Notifications"><i data-lucide="bell"></i>${unread ? `<span class="dot">${unread}</span>` : ''}</a>` : ''}
  <div class="dropdown"><button class="icon-btn" id="av" aria-haspopup="true" aria-expanded="false"><span class="avatar">${role === 'admin' ? 'AD' : role === 'child' ? 'AB' : 'M'}</span></button><div class="dd-menu" id="dd" hidden><button id="dp"><i data-lucide="user"></i>Profile</button><button id="dt"><i data-lucide="sun-moon"></i>Switch theme</button><button id="dl"><i data-lucide="log-out"></i>Logout</button></div></div></header><main id="view" tabindex="-1"></main></div>`;
  const out = () => confirmDialog('Log out of KidTrack?', () => {
  const form = document.querySelector('#logout-form');
  if (!form) {
    toast('Logout form not found', 'error');
    return false;
  }

  HTMLFormElement.prototype.submit.call(form);
  return false;
});
  $('#lo').onclick = $('#dl').onclick = out; $('#mb').onclick = () => $('#sb').classList.toggle('open');
  $('#th').onclick = $('#dt').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#av').onclick = () => { const d = $('#dd'); d.hidden = !d.hidden; $('#av').setAttribute('aria-expanded', !d.hidden); }; document.addEventListener('click', e => { if (!e.target.closest('.dropdown')) $('#dd').hidden = true; });
  $('#dp').onclick = () => location.href = role === 'parent' ? '/parent/settings/' : role === 'child' ? '/child/profile/' : '/admin-panel/users/';
  $('#sq').onchange = e => { const m = nav.find(n => n[1].toLowerCase().includes(e.target.value.toLowerCase())); m ? location.href = BASE[role] + m[0] + '/' : toast('No matching page', 'error'); };
}
async function mount(role, page) {
  await shell(role, page); const v = $('#view'); const fn = VIEWS[role][page];
  const run = async () => { v.innerHTML = '<div class="grid g3"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>'; try { await fn(v); } catch (e) { console.error(e); v.innerHTML = `${banner('Something went wrong while loading this page. Check your connection and try again.', 'bad')}<button class="btn" id="rt">Try again</button>`; $('#rt').onclick = run; } icons(); };
  run();
}
function auth(page) {
  const f = $('#auth-form'); if (!f) return; icons();
  f.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); let ok = true; const bad = (n, m) => { setErr(f, n, m); if (m) ok = false; };
    if ('email' in d) bad('email', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email) ? '' : 'Enter a valid email address.');
    if ('name' in d) bad('name', d.name.trim().length >= 2 ? '' : 'Enter your full name.');
    if ('password' in d) bad('password', page === 'login' ? (d.password ? '' : 'Enter your password.') : d.password.length >= 8 ? '' : 'Use at least 8 characters.');
    if ('confirm' in d) bad('confirm', d.confirm === d.password ? '' : 'Passwords do not match.');
    if (page === 'register') bad('terms', d.terms ? '' : 'You must accept the Terms and Privacy Policy.');
    if (!ok) return; toast(page === 'login' ? 'Signed in (demo)' : 'Done (simulated, nothing was sent)');
    setTimeout(() => location.href = page === 'login' ? (d.email.includes('admin') ? '/admin-panel/dashboard/' : d.email.includes('child') ? '/child/home/' : '/parent/overview/') : '/auth/login/', 700); };
}
const { role, page } = document.body.dataset;
role ? mount(role, page) : icons();
