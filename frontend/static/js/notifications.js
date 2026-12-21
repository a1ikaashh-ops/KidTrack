import { api } from './api.js';
import { $, $$, esc, ago, badge, toast, empty, icons } from './ui.js';
const TYPES = ['SOS Alert', 'Safe Zone Alert', 'Location Update', 'Device Disconnected', 'Activity Update', 'New Message'];
export async function notifications(v) {
  let list = await api.list('notifications');
  v.innerHTML = `<div class="page-head"><div><h1>Notifications</h1></div><button class="btn" id="all"><i data-lucide="check-check"></i>Mark all as read</button></div>
  <div class="row" style="margin-bottom:12px"><select id="ft" aria-label="Type" style="width:210px"><option value="">All types</option>${TYPES.map(t => `<option>${t}</option>`).join('')}</select><select id="fd" aria-label="Date" style="width:170px"><option value="">Any date</option><option value="1">Last 24 hours</option><option value="7">Last 7 days</option></select></div><div class="card" id="nl"></div>`;
  const draw = () => { const t = $('#ft').value, d = +$('#fd').value; const f = list.filter(n => (!t || n.type === t) && (!d || Date.now() - n.time < d * 864e5));
    $('#nl').innerHTML = f.length ? `<ul class="list">${f.map(n => `<li class="${n.read ? '' : 'unread'}"><div>${badge(n.type, n.type === 'SOS Alert' ? 'bad' : n.type === 'Device Disconnected' ? 'warn' : 'info')} <b>${esc(n.title)}</b><br><span class="muted">${ago(n.time)}</span></div>${n.read ? '' : `<button class="btn sm" data-r="${n.id}">Mark as read</button>`}</li>`).join('')}</ul>` : empty('No notifications match these filters.');
    $$('[data-r]').forEach(b => b.onclick = () => { list.find(n => n.id == b.dataset.r).read = true; api.replaceAll('notifications', list); draw(); }); };
  $('#ft').onchange = $('#fd').onchange = draw; $('#all').onclick = () => { list.forEach(n => n.read = true); api.replaceAll('notifications', list); draw(); toast('All marked as read'); }; draw();
}
