import { api } from './api.js';
import { $, $$, esc, ago, age, initials, isStale, statusBadge, badge, banner, DEMO, toast, modal, confirmDialog, setErr, tabs, empty, icons } from './ui.js';
import { makeMap, marker } from './location.js';
import { chart } from './charts.js';

export async function overview(v) {
  const [kids, zones, notes, sos] = await Promise.all([api.list('children'), api.list('zones'), api.list('notifications'), api.list('sos')]);
  v.innerHTML = `<div class="page-head"><div><h1>Welcome back, Malika</h1><p class="muted">Here is what is happening with your family.</p></div></div>${DEMO}
  <div class="grid g4"><div class="card stat"><span class="muted">Children</span><b>${kids.length}</b></div><div class="card stat"><span class="muted">Devices online</span><b>${kids.filter(c => c.status === 'online').length}/${kids.filter(c => c.paired).length}</b></div><div class="card stat"><span class="muted">Safe zones</span><b>${zones.length}</b></div><div class="card stat"><span class="muted">Unread notifications</span><b>${notes.filter(n => !n.read).length}</b></div></div>
  <div class="grid split" style="margin-top:16px"><div><h2>Location overview</h2><div id="map" class="map sm"></div></div><div class="card"><h2>Children</h2><ul class="list">${kids.map(c => `<li><div class="row"><span class="avatar">${initials(c.name)}</span><div><b>${esc(c.name)}</b><br><span class="muted">${c.updated ? ago(c.updated) : 'No data'}</span></div></div>${statusBadge(c)}</li>`).join('')}</ul></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h2>Recent activity</h2><ul class="list">${kids.filter(c => c.paired).map(c => `<li><span>${esc(c.name)}</span><span class="muted">${c.steps.toLocaleString()} steps (sample) · ${c.activeMin} min</span></li>`).join('')}</ul></div>
  <div class="card"><h2>Recent alerts</h2><ul class="list">${notes.slice(0, 4).map(n => `<li><span>${esc(n.title)}</span><span class="muted">${ago(n.time)}</span></li>`).join('')}</ul></div></div>`;
  const map = makeMap('map'); kids.filter(c => c.lat).forEach(c => marker(map, c));
}

export async function children(v) {
  let list = await api.list('children');
  v.innerHTML = `<div class="page-head"><div><h1>My children</h1></div><button class="btn primary" id="add"><i data-lucide="plus"></i>Add child</button></div>${DEMO}<div class="grid g3" id="cl"></div>`;
  const draw = () => { $('#cl').innerHTML = list.length ? list.map(c => `<article class="card"><div class="row"><span class="avatar">${initials(c.name)}</span><div><b>${esc(c.name)}</b><br><span class="muted">${age(c.dob)} years old</span></div></div><p>${statusBadge(c)} ${c.device ? `<span class="muted">${esc(c.device)}</span>` : ''}</p><div class="row"><button class="btn sm" data-v="${c.id}">Details</button><button class="btn sm" data-e="${c.id}">Edit</button><button class="btn sm danger" data-d="${c.id}">Remove</button></div></article>`).join('') : empty('No children added yet.');
    $$('[data-v]').forEach(b => b.onclick = () => { const c = list.find(x => x.id == b.dataset.v); modal(c.name, `<ul class="list"><li>Date of birth<b>${c.dob}</b></li><li>Device<b>${esc(c.device || 'None')}</b></li><li>Pairing<span>${statusBadge(c)}</span></li><li>Battery<b>${c.paired ? c.battery + '%' : '—'}</b></li></ul><h3>Emergency contacts</h3>${c.contacts.length ? `<ul class="list">${c.contacts.map(x => `<li>${esc(x.name)}<span class="muted">${esc(x.phone)}</span></li>`).join('')}</ul>` : '<p class="muted">None added.</p>'}`, { cancel: 'Close' }); });
    $$('[data-e]').forEach(b => b.onclick = () => form(list.find(x => x.id == b.dataset.e)));
    $$('[data-d]').forEach(b => b.onclick = () => confirmDialog('Remove this child profile?', async () => { await api.remove('children', +b.dataset.d); list = list.filter(x => x.id != b.dataset.d); draw(); toast('Child removed (simulated)'); })); };
  const form = c => { const n = !c; c = c || { name: '', dob: '', device: '', contacts: [], paired: false, status: 'unpaired', battery: 0, steps: 0, distanceKm: 0, activeMin: 0 };
    modal(n ? 'Add child' : 'Edit child', `<div class="field"><label>Full name</label><input name="name" value="${esc(c.name)}"><small class="err" data-err="name"></small></div><div class="field"><label>Date of birth</label><input name="dob" type="date" value="${c.dob}"><small class="err" data-err="dob"></small></div><div class="field"><label>Profile photo</label><input name="photo" type="file" accept="image/*"></div><div class="field"><label>Device name (optional)</label><input name="device" value="${esc(c.device)}"></div><div class="field"><label>Emergency contact phone</label><input name="phone" value="${esc(c.contacts[0]?.phone || '')}"><small class="err" data-err="phone"></small></div>`, { onOk: async (o, d) => {
      setErr(o, 'name', d.name.trim().length >= 2 ? '' : 'Enter the child’s name.'); setErr(o, 'dob', d.dob && new Date(d.dob) < new Date() ? '' : 'Enter a valid past date.'); setErr(o, 'phone', !d.phone || /^\+?[\d\s-]{7,}$/.test(d.phone) ? '' : 'Enter a valid phone number.');
      if ($$('.invalid', o).length) return false;
      const s = await api.save('children', { ...c, name: d.name.trim(), dob: d.dob, device: d.device, contacts: d.phone ? [{ name: 'Emergency contact', phone: d.phone }] : [], lat: c.lat ?? null, lng: c.lng ?? null });
      n ? list.push(s) : list.splice(list.findIndex(x => x.id === c.id), 1, s); draw(); toast('Saved (simulated, this session only)'); } }); };
  $('#add').onclick = () => form(); draw();
}

export async function messages(v) {
  const t = await api.list('messages'); let cur = t[0];
  v.innerHTML = `<div class="page-head"><div><h1>Messages</h1></div><button class="btn" id="vc"><i data-lucide="video"></i>Video call</button></div>${banner('Demonstration chat: messages stay in this browser and are not sent to anyone.', 'info')}<div class="chat"><div class="card"><ul class="list" id="cts"></ul></div><div class="card"><h2 id="who"></h2><div class="msgs" id="ms"></div><form id="mf" class="row" style="margin-top:8px"><input name="m" placeholder="Type a message" aria-label="Message" style="flex:1"><button class="btn primary">Send</button></form></div></div>`;
  const draw = () => { $('#cts').innerHTML = t.map(c => `<li><button class="btn sm ${c === cur ? 'primary' : ''}" data-c="${c.id}" style="width:100%">${esc(c.name)}</button></li>`).join(''); $('#who').textContent = cur.name;
    $('#ms').innerHTML = cur.thread.map(m => `<div class="bubble ${m.me ? 'me' : ''}">${esc(m.text)}<small>${m.time}${m.me ? ' · ' + m.status : ''}</small></div>`).join(''); $('#ms').scrollTop = 1e6;
    $$('[data-c]').forEach(b => b.onclick = () => { cur = t.find(c => c.id == b.dataset.c); draw(); }); };
  $('#mf').onsubmit = e => { e.preventDefault(); const x = e.target.m.value.trim(); if (!x) return; cur.thread.push({ me: true, text: x, time: new Date().toTimeString().slice(0, 5), status: 'simulated – not sent' }); api.replaceAll('messages', t); e.target.reset(); draw(); };
  $('#vc').onclick = () => modal('Video call', '<div class="empty"><i data-lucide="video-off"></i><p>Video calling is a placeholder. No call is placed in this demo.</p></div>', { cancel: 'Close' }); draw();
}

export async function sos(v) {
  const [list, kids] = [await api.list('sos'), await api.list('children')];
  v.innerHTML = `<div class="page-head"><div><h1>SOS alerts</h1></div></div>${banner('Simulated events are labelled SIMULATED. Real emergencies: call your local emergency number (112 in Kyrgyzstan).', 'bad')}<div class="grid g2" id="al"></div>`;
  const draw = () => { $('#al').innerHTML = list.length ? list.map(a => { const c = kids.find(k => k.id === a.childId) || {}; return `<article class="card"><div class="row">${badge(a.simulated ? 'SIMULATED' : 'REAL', a.simulated ? 'warn' : 'bad')}${badge(a.status, a.status === 'new' ? 'bad' : 'ok')}</div><h2>${esc(c.name)}</h2><p class="muted">${ago(a.time)} · Last available location: ${c.lat ? c.lat.toFixed(4) + ', ' + c.lng.toFixed(4) + ` (${ago(c.updated)})` : 'unknown'}</p><p>${esc(a.note || '')}</p><div class="row"><button class="btn primary sm" data-a="${a.id}" ${a.status !== 'new' ? 'disabled' : ''}>Acknowledge</button><button class="btn sm" data-p="${a.id}">Contact options</button></div></article>`; }).join('') : empty('No SOS alerts.');
    $$('[data-a]').forEach(b => b.onclick = () => { list.find(a => a.id == b.dataset.a).status = 'acknowledged'; api.replaceAll('sos', list); draw(); toast('Acknowledged (simulated)'); });
    $$('[data-p]').forEach(b => b.onclick = () => { const c = kids.find(k => k.id === list.find(a => a.id == b.dataset.p).childId); modal('Contact options', `<ul class="list">${c.contacts.map(x => `<li>${esc(x.name)}<a class="btn sm" href="tel:${esc(x.phone)}">Call ${esc(x.phone)}</a></li>`).join('') || '<li class="muted">No contacts</li>'}</ul>`, { cancel: 'Close' }); }); }; draw();
}

export async function settings(v) {
  v.innerHTML = `<div class="page-head"><h1>Settings</h1></div>${DEMO}<div class="card" id="st"></div>`;
  const tg = (l, on = true) => `<div class="toggle"><label>${l}</label><input type="checkbox" ${on ? 'checked' : ''}></div>`;
  tabs($('#st'), ['My Profile', 'Account', 'Security', 'Devices', 'Notifications', 'Privacy', 'Data'], async (i, b) => {
    const kids = await api.list('children');
    b.innerHTML = [`<div class="field"><label>Full name</label><input value="Malika"></div><div class="field"><label>Email</label><input value="malika@example.com" type="email"></div>`,
      `<div class="field"><label>Language</label><select><option>English</option><option>Русский</option></select></div><div class="field"><label>Theme</label><select id="th"><option value="light">Light</option><option value="dark">Dark</option></select></div>`,
      `<div class="field"><label>Current password</label><input type="password"></div><div class="field"><label>New password</label><input type="password"></div>${tg('Two-factor authentication', false)}`,
      `<ul class="list">${kids.filter(c => c.paired).map(c => `<li>${esc(c.name)} · ${esc(c.device)}${statusBadge(c)}</li>`).join('')}</ul>`,
      tg('SOS alerts') + tg('Safe zone alerts') + tg('Device disconnected') + tg('Messages') + tg('Activity updates', false),
      tg('Allow location sharing from child devices') + tg('Share sleep data') + tg('Share activity data') + '<p class="muted">Each child can see what is shared with you on their Device page.</p>',
      `<p>Export or delete your data. In this demo, nothing is exported or deleted.</p><div class="row"><button type="button" class="btn" id="ex">Export my data</button><button type="button" class="btn danger" id="del">Delete account</button></div>`][i] + (i === 6 ? '' : '<button type="button" class="btn primary" id="sv" style="margin-top:12px">Save changes</button>');
    $('#sv', b)?.addEventListener('click', () => toast('Saved (simulated, not sent to a server)')); const th = $('#th', b); if (th) { th.value = document.documentElement.dataset.theme; th.onchange = () => { document.documentElement.dataset.theme = th.value; localStorage.setItem('kt_theme', th.value); }; }
    $('#ex', b)?.addEventListener('click', () => toast('Export is simulated in demo mode')); $('#del', b)?.addEventListener('click', () => confirmDialog('Delete your account? (Demo: nothing is deleted.)', () => toast('Simulated only')));
  });
}

// ---------- Child interface ----------
const kid = async () => (await api.list('children'))[0];
export const child = {
  async home(v) { const c = await kid(); v.innerHTML = `<h1>Hi, ${esc(c.name.split(' ')[0])}!</h1>${DEMO}<div class="grid g3"><div class="card center"><h2>Steps today</h2><b style="font-size:2rem">${c.steps.toLocaleString()}</b></div><div class="card center"><h2>Battery</h2><b style="font-size:2rem">${c.battery}%</b></div><div class="card center"><h2>Need help?</h2><a class="btn danger" href="/child/sos/">Go to SOS</a></div></div>`; },
  async profile(v) { const c = await kid(); v.innerHTML = `<h1>My profile</h1><div class="card"><div class="row"><span class="avatar">${initials(c.name)}</span><div><b>${esc(c.name)}</b><br><span class="muted">${age(c.dob)} years old</span></div></div></div>`; },
  async contacts(v) { const c = await kid(); v.innerHTML = `<h1>My contacts</h1><div class="card"><ul class="list">${c.contacts.map(x => `<li><b>${esc(x.name)}</b><a class="btn sm" href="tel:${esc(x.phone)}">Call</a></li>`).join('')}</ul></div>`; },
  async device(v) { const c = await kid(); v.innerHTML = `<h1>My device</h1><div class="card"><ul class="list"><li>Device<b>${esc(c.device)}</b></li><li>Status${statusBadge(c)}</li><li>Battery<b>${c.battery}%</b></li></ul></div><div class="card" style="margin-top:16px"><h2>What your parents can see</h2><ul><li>Where your device is (location)</li><li>Your steps and sleep</li><li>When you press SOS</li></ul><p class="muted">They cannot see your messages with friends or your photos.</p></div>`; },
  sos(v) {
    v.innerHTML = `<div class="center"><h1>SOS</h1>${banner('Demo only: no real alert is sent. For a real emergency call 112.', 'bad')}<button class="sos-btn" id="b" aria-label="Send SOS">SOS</button><p id="s" class="muted" role="status">Press the button if you need help.</p><div id="c"></div></div>`;
    $('#b').onclick = () => modal('Send SOS?', '<p>This would alert your parents and emergency contacts (simulated).</p>', { ok: 'Yes, send SOS', danger: true, onOk: () => { let n = 10; $('#s').textContent = 'Sending (simulated)…'; $('#c').innerHTML = '<button class="btn" id="x">Cancel – false alarm</button>'; const t = setInterval(() => { $('#s').textContent = `Simulated alert sent. You can cancel for ${--n}s.`; if (!n) { clearInterval(t); $('#c').innerHTML = ''; $('#s').textContent = 'Simulated alert delivered. Help is on the way (demo).'; } }, 1000);
      $('#x').onclick = () => { clearInterval(t); $('#c').innerHTML = ''; $('#s').textContent = 'Cancelled. Marked as a false alarm.'; }; } });
  },
};

// ---------- Admin ----------
export const adminPages = {
  async dashboard(v) { const a = await api.one('admin'); v.innerHTML = `<h1>Admin dashboard</h1>${DEMO}<div class="grid g4">${[['Total users', a.stats.users], ['Parent accounts', a.stats.parents], ['Child profiles', a.stats.children], ['Connected devices', a.stats.devices]].map(([l, n]) => `<div class="card stat"><span class="muted">${l}</span><b>${n.toLocaleString()}</b></div>`).join('')}</div><div class="card" style="margin-top:16px"><h2>New users per month (sample)</h2><canvas id="c"></canvas></div>`; chart($('#c'), 'line', ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], a.growth, 'Users'); },
  async users(v) { const a = await api.one('admin'); v.innerHTML = `<div class="page-head"><h1>User management</h1><input id="q" placeholder="Search users" aria-label="Search users" style="max-width:260px"></div>${DEMO}<div class="card table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody id="tb"></tbody></table></div>`;
    const d = () => { const q = $('#q').value.toLowerCase(); $('#tb').innerHTML = a.users.filter(u => (u.name + u.email).toLowerCase().includes(q)).map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td>${badge(u.status, u.status === 'active' ? 'ok' : 'bad')}</td></tr>`).join('') || `<tr><td colspan=4 class="empty">No users found.</td></tr>`; }; $('#q').oninput = d; d(); },
  async support(v) { const a = await api.one('admin'); v.innerHTML = `<h1>Support requests</h1>${DEMO}<div class="card"><ul class="list">${a.tickets.map(t => `<li><div><b>#${t.id} ${esc(t.subject)}</b><br><span class="muted">${esc(t.user)}</span></div>${badge(t.status, t.status === 'open' ? 'warn' : 'ok')}</li>`).join('')}</ul></div>`; },
};
