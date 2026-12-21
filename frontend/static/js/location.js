import { api } from './api.js';
import { $, $$, esc, ago, isStale, statusBadge, banner, DEMO, toast, modal, confirmDialog, setErr, empty, icons } from './ui.js';

export function makeMap(id, c = [42.8746, 74.5698], z = 13) {
  const m = L.map(id).setView(c, z);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    referrerPolicy: 'strict-origin-when-cross-origin'
  }).addTo(m);

  return m;
}

export function marker(map, c) {
  const stale = isStale(c);
  return L.circleMarker([c.lat, c.lng], { radius: 9, color: stale ? '#64748B' : '#2563EB', fillOpacity: .8 }).addTo(map).bindPopup(`<b>${esc(c.name)}</b><br>${stale ? 'Last known position (not live)' : 'Recent position'} · ${ago(c.updated)}`);
}
const options = (kids, sel) => kids.map(c => `<option value="${c.id}" ${c.id == sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
export async function location(v) {
  const kids = (await api.list('children')).filter(c => c.lat);
  if (!kids.length) return v.innerHTML = empty('No paired devices yet. Pair a device from My Children.');
  v.innerHTML = `<div class="page-head"><div><h1>Live location</h1><p class="muted">Authorized devices only</p></div><select id="sel" aria-label="Select child" style="width:220px">${options(kids)}</select></div>${DEMO}<div class="grid split"><div id="map" class="map"></div><div class="card" id="info"></div></div>`;
  const map = makeMap('map'); const markers = kids.map(c => marker(map, c));
  const show = id => { const c = kids.find(k => k.id == id); const stale = isStale(c); map.setView([c.lat, c.lng], 15); markers[kids.indexOf(c)].openPopup();
    $('#info').innerHTML = `<h2>${esc(c.name)}</h2>${stale ? banner(`Not live. Last known position from ${ago(c.updated)}. The device is ${c.status}.`, 'bad') : ''}<ul class="list"><li><span class="muted">Status</span>${statusBadge(c)}</li><li><span class="muted">Coordinates</span><span>${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}</span></li><li><span class="muted">Last update</span><span>${ago(c.updated)}</span></li><li><span class="muted">Accuracy</span><span>±${c.accuracy} m</span></li><li><span class="muted">Battery</span><span>${c.battery}%</span></li></ul>`; icons(); };
  $('#sel').onchange = e => show(e.target.value); show(kids[0].id);
}
export async function zones(v) {
  const [kids, list] = [await api.list('children'), await api.list('zones')];
  v.innerHTML = `<div class="page-head"><div><h1>Safe zones</h1><p class="muted">Get notified when a child enters or leaves a place</p></div><button class="btn primary" id="add"><i data-lucide="plus"></i>Add safe zone</button></div>${DEMO}<div class="grid split"><div id="map" class="map"></div><div class="card" id="zl"></div></div>`;
  const map = makeMap('map'); let layer = L.layerGroup().addTo(map);
  const draw = () => { layer.clearLayers(); $('#zl').innerHTML = list.length ? `<ul class="list">${list.map(z => `<li><div><b>${esc(z.name)}</b><br><span class="muted">${esc(z.address)} · ${z.radius} m · ${esc(kids.find(k => k.id == z.childId)?.name || 'Unassigned')}</span></div><div class="row"><button class="btn sm" data-e="${z.id}">Edit</button><button class="btn sm danger" data-d="${z.id}">Delete</button></div></li>`).join('')}</ul>` : empty('No safe zones yet.');
    list.forEach(z => L.circle([z.lat, z.lng], { radius: z.radius, color: '#16A34A' }).addTo(layer).bindTooltip(z.name));
    $$('[data-e]').forEach(b => b.onclick = () => form(list.find(z => z.id == b.dataset.e))); $$('[data-d]').forEach(b => b.onclick = () => confirmDialog('Delete this safe zone?', async () => { await api.remove('zones', +b.dataset.d); list.splice(list.findIndex(z => z.id == b.dataset.d), 1); draw(); toast('Safe zone deleted (simulated)'); })); };
  const form = z => { const n = !z; z = z || { name: '', address: '', radius: 150, childId: kids[0]?.id, entry: true, exit: true };
    modal(n ? 'Add safe zone' : 'Edit safe zone', `<div class="field"><label>Zone name</label><input name="name" value="${esc(z.name)}"><small class="err" data-err="name"></small></div><div class="field"><label>Address</label><input name="address" value="${esc(z.address)}"><small class="err" data-err="address"></small></div><div class="field"><label>Radius (m)</label><input name="radius" type="number" value="${z.radius}"><small class="err" data-err="radius"></small></div><div class="field"><label>Assigned child</label><select name="childId">${options(kids, z.childId)}</select></div><div class="field check"><label><input type="checkbox" name="entry" ${z.entry ? 'checked' : ''}> Notify on entry</label></div><div class="field check"><label><input type="checkbox" name="exit" ${z.exit ? 'checked' : ''}> Notify on exit</label></div>${n ? '<p class="muted">New zones are placed at the map centre. Address lookup needs the backend.</p>' : ''}`, { onOk: async (o, d) => {
      setErr(o, 'name', d.name.trim() ? '' : 'Enter a zone name.'); setErr(o, 'address', d.address.trim() ? '' : 'Enter an address.'); setErr(o, 'radius', d.radius >= 50 && d.radius <= 2000 ? '' : 'Radius must be 50–2000 m.');
      if ($$('.invalid', o).length) return false; const c = map.getCenter();
      const saved = await api.save('zones', { ...z, name: d.name.trim(), address: d.address.trim(), radius: +d.radius, childId: +d.childId, entry: !!d.entry, exit: !!d.exit, lat: z.lat ?? c.lat, lng: z.lng ?? c.lng });
      n ? list.push(saved) : list.splice(list.findIndex(x => x.id === z.id), 1, saved); draw(); toast('Safe zone saved (simulated, this session only)'); } }); };
  $('#add').onclick = () => form(); draw(); if (list[0]) map.setView([list[0].lat, list[0].lng], 15);
}
export async function routes(v) {
  const kids = (await api.list('children')).filter(c => c.paired);
  const days = [0, 1, 2, 3, 4, 5, 6].map(d => { const t = new Date(Date.now() - d * 864e5); return `<option value="${d}">${t.toDateString()}</option>`; }).join('');
  v.innerHTML = `<div class="page-head"><div><h1>Route history</h1><p class="muted">Recorded positions by day</p></div><div class="row"><select id="rc" aria-label="Child">${options(kids)}</select><select id="rd" aria-label="Date">${days}</select></div></div>${DEMO}<div class="grid split"><div id="map" class="map"></div><div class="card table-wrap" id="pts"></div></div>`;
  const map = makeMap('map'); let layer = L.layerGroup().addTo(map);
  const load = async () => { layer.clearLayers(); const p = await api.routePoints(+$('#rc').value, +$('#rd').value);
    if (!p.length) return $('#pts').innerHTML = empty('No route recorded for this child on this date.');
    L.polyline(p.map(x => [x.lat, x.lng]), { color: '#2563EB' }).addTo(layer); p.forEach(x => L.circleMarker([x.lat, x.lng], { radius: 5 }).addTo(layer).bindTooltip(x.time)); map.fitBounds(p.map(x => [x.lat, x.lng]));
    $('#pts').innerHTML = `<table><thead><tr><th>#</th><th>Time</th><th>Coordinates</th></tr></thead><tbody>${p.map((x, i) => `<tr><td>${i + 1}</td><td>${x.time}</td><td>${x.lat.toFixed(4)}, ${x.lng.toFixed(4)}</td></tr>`).join('')}</tbody></table>`; };
  $('#rc').onchange = $('#rd').onchange = load; load();
}
