import { api } from './api.js';
import { $, DEMO, banner, icons } from './ui.js';
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
export function chart(canvas, type, labels, data, label, color = '#2563EB') {
  Chart.defaults.color = css('--muted'); Chart.defaults.borderColor = css('--border');
  return new Chart(canvas, { type, data: { labels, datasets: [{ label, data, backgroundColor: color, borderColor: color, borderRadius: 6, tension: .3 }] }, options: { responsive: true, plugins: { legend: { display: false } } } });
}
export async function activity(v) {
  const [a, kids] = [await api.activity(), await api.list('children')]; const c = kids[0];
  v.innerHTML = `<div class="page-head"><div><h1>Activity</h1><p class="muted">Steps, distance and active time</p></div></div>${DEMO}${banner('Sample data: values below are demonstrations, not real device measurements.')}
  <div class="grid g3"><div class="card stat"><span class="muted">Steps today (sample)</span><b>${c.steps.toLocaleString()}</b></div><div class="card stat"><span class="muted">Distance (sample)</span><b>${c.distanceKm} km</b></div><div class="card stat"><span class="muted">Active time (sample)</span><b>${c.activeMin} min</b></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h2>Weekly steps</h2><canvas id="c1"></canvas></div><div class="card"><h2>Weekly active minutes</h2><canvas id="c2"></canvas></div></div>`;
  chart($('#c1'), 'bar', a.days, a.steps, 'Steps'); chart($('#c2'), 'line', a.days, a.activeMin, 'Minutes', '#16A34A');
}
export async function sleep(v) {
  const s = await api.sleep(); const avg = (s.reduce((t, x) => t + x.hours, 0) / s.length).toFixed(1); const last = s[s.length - 1];
  v.innerHTML = `<div class="page-head"><div><h1>Sleep</h1><p class="muted">Sleep duration and schedule</p></div></div>${DEMO}
  <div class="grid g3"><div class="card stat"><span class="muted">Last night (sample)</span><b>${last.hours} h</b></div><div class="card stat"><span class="muted">Bedtime / wake-up</span><b>${last.bed} / ${last.wake}</b></div><div class="card stat"><span class="muted">7-day average</span><b>${avg} h</b></div></div>
  <div class="grid split" style="margin-top:16px"><div class="card"><h2>Weekly sleep</h2><canvas id="c1"></canvas></div><div class="card"><h2>Daily history</h2><ul class="list">${s.map(x => `<li><span>${x.day}</span><span class="muted">${x.bed} → ${x.wake}</span><b>${x.hours} h</b></li>`).join('')}</ul></div></div>`;
  chart($('#c1'), 'bar', s.map(x => x.day), s.map(x => x.hours), 'Hours', '#2563EB'); icons();
}
