/* Resources Centre: search, safety guides, saved library, emergency directory (live OpenStreetMap data) and GRIT. */
import { D } from '../demo-data.js';
import { V, A, I, S, $, esc, ic, me, save, toast, go, R, isSaved, toggleSave, empty, demoFlag, INFO, modal } from '../core.js';
import { getItem, canSeeItem } from '../components.js';

let query = '';
let topicFilter = 'All';
const TOPICS = ['All', ...new Set(D.guides.map((g) => g.cat))];
const SITUATIONS = [
  ['Someone is threatening me', 'threat'], ['I\'m being bullied online', 'bully'], ['I want to protect my accounts', 'privacy'], ['I need someone to talk to', 'talk']
];
const tabs = (on) => `<div class="tabs" role="tablist">${[['resources', 'Discover'], ['directory', 'Directory'], ['grit', 'GRIT'], ['library', 'My library']].map(([k, l]) => `<a role="tab" href="#/${k}" class="${on === k ? 'on' : ''}" aria-selected="${on === k}">${l}</a>`).join('')}</div>`;
const guideCard = (g) => `<a class="tile-card" href="#/guide/${g.id}"><div class="row"><span class="tile">${ic(g.icon)}</span><span class="grow"><span class="tag blue">${esc(g.cat)}</span></span>${isSaved('guide', g.id) ? ic('bookmark', 'sm') : ''}</div><b>${esc(g.title)}</b><small>${esc(g.summary)}</small><small>${g.minutes} min read</small></a>`;
const helplineRow = (h) => `<div class="list-row"><span class="tile blue" style="width:38px;height:38px">${ic('phone', 'sm')}</span><div class="grow"><b>${esc(h.name)}</b><small>${esc(h.note)} · ${esc(h.tag)}</small></div>
  <button class="icon-btn" data-action="save-item" data-type="helpline" data-id="${h.id}" data-label="${esc(h.name)}" aria-label="${isSaved('helpline', h.id) ? 'Remove from library' : 'Save'}" style="${isSaved('helpline', h.id) ? 'color:var(--candy)' : ''}">${ic('bookmark', 'sm')}</button>
  <a class="btn sm soft" href="tel:${h.number}">${esc(h.display || h.number)}</a></div>`;

function results(q) {
  const s = q.toLowerCase();
  const map = { threat: 'threat extortion blackmail', bully: 'cyberbullying bully', privacy: 'privacy online safety', talk: 'help talk' };
  const terms = (map[s] || s).split(/\s+/).filter(Boolean);
  const hit = (txt) => terms.some((t) => txt.toLowerCase().includes(t));
  return {
    guides: D.guides.filter((g) => hit(g.title + ' ' + g.summary + ' ' + g.cat + ' ' + g.sections.map((x) => x.h + (x.p || '') + (x.list || []).join(' ')).join(' '))),
    stories: S.stories.filter(canSeeItem).filter((p) => hit(p.text + ' ' + p.cat)).slice(0, 4),
    lines: D.helplines.filter((h) => hit(h.name + ' ' + h.note + ' ' + h.tag)),
    groups: S.groups.filter((g) => hit(g.name + ' ' + g.desc))
  };
}

V.resources = () => {
  const q = query.trim();
  const r = q ? results(q) : null;
  const guides = D.guides.filter((g) => topicFilter === 'All' || g.cat === topicFilter);
  return {
    title: 'Resources', wide: true, noRight: true,
    body: `<section class="hero"><h1>Resources Centre</h1><p class="muted mt0">Guides, helplines and places that can help, all in one place.</p>
        <div class="search mt" style="margin-bottom:0">${ic('search')}<input type="search" placeholder="What are you looking for?" aria-label="What are you looking for?" value="${esc(query)}" data-input="res-search" data-live="1"></div></section>
      ${tabs('resources')}
      <div class="chips wrap mb">${SITUATIONS.map(([l, k]) => `<button class="chip" data-action="res-situation" data-q="${k}" data-l="${esc(l)}">${esc(l)}</button>`).join('')}</div>
      <div id="res-results">${r ? resultsHTML(r) : `
        <div class="chips mb" aria-label="Filter guides by topic">${TOPICS.map((t) => `<button class="chip ${topicFilter === t ? 'on' : ''}" data-action="res-topic" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <div class="tile-grid">${guides.map(guideCard).join('')}</div>
        <div class="section-title"><h2>Emergency numbers</h2><a class="small" href="#/directory">Full directory</a></div>
        <div class="card tight">${D.helplines.slice(0, 4).map(helplineRow).join('')}</div>`}</div>`
  };
};
function resultsHTML(r) {
  const n = r.guides.length + r.stories.length + r.lines.length + r.groups.length;
  if (!n) return empty('search', 'No results', 'Try different words, or pick one of the situations above.');
  return `${r.guides.length ? `<div class="section-title"><h2>Guides</h2></div><div class="tile-grid">${r.guides.map(guideCard).join('')}</div>` : ''}
    ${r.lines.length ? `<div class="section-title"><h2>Helplines</h2></div><div class="card tight">${r.lines.map(helplineRow).join('')}</div>` : ''}
    ${r.groups.length ? `<div class="section-title"><h2>Communities</h2></div><div class="card tight">${r.groups.map((g) => `<a class="list-row" href="#/community/${g.id}"><span class="tile" style="width:38px;height:38px">${ic(g.icon, 'sm')}</span><span class="grow"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></span>${ic('chevron', 'sm')}</a>`).join('')}</div>` : ''}
    ${r.stories.length ? `<div class="section-title"><h2>Peer experiences</h2></div><div class="card tight">${r.stories.map((p) => `<a class="list-row" href="#/vent"><span class="tile" style="width:38px;height:38px">${ic('book', 'sm')}</span><span class="grow"><b>${esc(p.author)}</b><small class="clamp2">${esc(p.text)}</small></span></a>`).join('')}</div>` : ''}`;
}

V.guide = (id) => {
  const g = D.guides.find((x) => x.id === id);
  if (!g) { setTimeout(() => go('resources'), 0); return { title: '', body: '' }; }
  const saved = isSaved('guide', g.id);
  return {
    title: esc(g.title), back: true,
    body: `<article class="card"><div class="row wrap"><span class="tile">${ic(g.icon)}</span><span class="tag blue">${esc(g.cat)}</span><span class="tiny muted">${g.minutes} min read</span><span class="grow"></span>
        <button class="btn sm ${saved ? '' : 'soft'}" data-action="save-item" data-type="guide" data-id="${g.id}" data-label="${esc(g.title)}" aria-pressed="${saved}">${ic('bookmark', 'sm')} ${saved ? 'Saved' : 'Save guide'}</button></div>
      <h1 class="mt">${esc(g.title)}</h1><p class="muted">${esc(g.summary)}</p>
      <div class="guide-body">${g.sections.map((s) => `<h3>${esc(s.h)}</h3>${s.p ? `<p>${esc(s.p)}</p>` : ''}${s.list ? `<ul>${s.list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`).join('')}</div>
      <p class="tiny muted mt">Written for this prototype. Content should be reviewed by GRIT and qualified experts before launch.</p></article>
      <div class="grid2"><a class="tile-card" href="#/help"><span class="tile">${ic('support')}</span><b>Talk to someone</b><small>Peers or trained support</small></a><a class="tile-card" href="#/directory"><span class="tile blue">${ic('phone')}</span><b>Helplines & services</b><small>Free numbers and places near you</small></a></div>`
  };
};

/* ---------- Directory ---------- */
let geo = { state: 'idle', lat: null, lon: null, type: 'police', places: [], view: 'list', error: '' };
V.directory = () => ({
  title: 'Directory', wide: true, noRight: true,
  body: `${tabs('directory')}
    <div class="section-title"><h2>Helplines & emergency contacts</h2><span class="verify-flag">Verify before launch</span></div>
    <div class="card tight">${D.helplines.map(helplineRow).join('')}</div>
    <p class="tiny muted">${esc(D.helplineSource)}</p>
    <div class="section-title"><h2>Find help near you</h2></div>
    <div class="card">
      <div class="chips wrap mb">${D.placeTypes.map((t) => `<button class="chip ${geo.type === t.id ? 'on' : ''}" data-action="geo-type" data-t="${t.id}">${ic(t.icon, 'sm')}${t.label}</button>`).join('')}</div>
      ${geo.state === 'idle' || geo.state === 'denied' ? `<div class="note">${ic('pin')}<span>${esc(INFO.location)} Your approximate location (rounded to about 1 km) is sent to OpenStreetMap's public search service to find places.</span></div>
        ${geo.state === 'denied' ? `<p class="err">${esc(geo.error)}</p>` : ''}<button class="btn" data-action="geo-start">${ic('pin', 'sm')} Use my location</button>`
      : geo.state === 'loading' ? `<div class="center" style="padding:20px"><span class="typing"><i></i><i></i><i></i></span><p class="small muted">Searching nearby…</p></div>`
      : `<div class="row between wrap mb"><span class="small muted">${geo.places.length} places within 8 km</span><div class="seg"><button class="${geo.view === 'list' ? 'on' : ''}" data-action="geo-view" data-v="list">${ic('list', 'sm')} List</button><button class="${geo.view === 'map' ? 'on' : ''}" data-action="geo-view" data-v="map">${ic('map', 'sm')} Map</button></div></div>
        ${geo.view === 'map' ? `<iframe class="map-frame" title="Map of your area" loading="lazy" referrerpolicy="no-referrer" src="https://www.openstreetmap.org/export/embed.html?bbox=${geo.lon - 0.06},${geo.lat - 0.04},${geo.lon + 0.06},${geo.lat + 0.04}&layer=mapnik&marker=${geo.lat},${geo.lon}"></iframe>` : ''}
        ${geo.error ? `<div class="note warn">${ic('info')}<span>${esc(geo.error)}</span></div>` : ''}
        ${geo.places.length ? `<div class="mt">${geo.places.map((p) => `<div class="list-row"><span class="tile blue" style="width:38px;height:38px">${ic('pin', 'sm')}</span><div class="grow"><b>${esc(p.name)}</b><small>${p.km.toFixed(1)} km away${p.phone ? ' · ' + esc(p.phone) : ''}</small></div>
          ${p.phone ? `<a class="btn sm soft" href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${ic('phone', 'sm')}</a>` : ''}<a class="btn sm soft" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/directions?to=${p.lat},${p.lon}">Directions</a></div>`).join('')}</div>`
          : !geo.error ? '<p class="small muted">No places of this type were found nearby in OpenStreetMap.</p>' : ''}
        <div class="row wrap mt"><a class="btn sm soft" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(D.placeTypes.find((t) => t.id === geo.type).label)}#map=13/${geo.lat}/${geo.lon}">${ic('external', 'sm')} Open full map</a><button class="btn sm ghost" data-action="geo-clear">Stop using my location</button></div>
        <p class="tiny muted">Place data © OpenStreetMap contributors. It's community data: call ahead to check details before you go.</p>`}
    </div>`
});
async function loadPlaces() {
  const t = D.placeTypes.find((x) => x.id === geo.type);
  geo.state = 'loading'; geo.error = ''; R.render(true);
  const q = `[out:json][timeout:20];(node${t.q}(around:8000,${geo.lat},${geo.lon});way${t.q}(around:8000,${geo.lat},${geo.lon}););out center 30;`;
  try {
    const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    geo.places = j.elements.map((e) => {
      const lat = e.lat ?? e.center?.lat; const lon = e.lon ?? e.center?.lon;
      const km = Math.hypot((lat - geo.lat) * 111, (lon - geo.lon) * 111 * Math.cos(geo.lat * Math.PI / 180));
      return { name: e.tags?.name || t.label.replace(/s$/, '') + ' (unnamed)', phone: e.tags?.phone || e.tags?.['contact:phone'] || '', lat, lon, km };
    }).filter((p) => p.lat).sort((a, b) => a.km - b.km).slice(0, 15);
  } catch (e) {
    geo.places = []; geo.error = 'Couldn\'t reach the map search right now. Use "Open full map" instead, or call a helpline above.';
  }
  geo.state = 'ready'; R.render(true);
}

/* ---------- GRIT ---------- */
V.grit = () => ({
  title: 'GRIT', wide: true, noRight: true,
  body: `${tabs('grit')}
    <section class="hero"><span class="tag plum">Partner organisation</span><h1 class="mt">GRIT — Gender Rights in Tech</h1><p style="max-width:640px">${esc(D.grit.about)}</p>
      <a class="btn mt" href="${D.grit.url}" target="_blank" rel="noopener noreferrer">${ic('external', 'sm')} Visit the official GRIT website</a></section>
    <div class="note">${ic('info')}<span>Ama2K is not integrated with GRIT's internal systems. This section links to GRIT's public information. Service details below are placeholders to be confirmed with GRIT before launch.</span></div>
    <div class="tile-grid">${D.grit.sections.map((s) => `<a class="tile-card" href="${D.grit.url}" target="_blank" rel="noopener noreferrer"><span class="tile">${ic(s.icon)}</span><b>${esc(s.title)}</b><small>${esc(s.text)}</small><small class="row" style="gap:4px">${ic('external', 'sm')} grit-gbv.org</small></a>`).join('')}</div>
    <div class="section-title"><h2>Ideas from GRIT in this prototype</h2></div>
    <div class="grid2"><a class="tile-card" href="#/control"><span class="tile blue">${ic('sliders')}</span><b>Control Centre</b><small>Manage comments, content and privacy settings in one place.</small></a>
      <a class="tile-card" href="#/messages"><span class="tile blue">${ic('shield')}</span><b>Second Thought</b><small>Check a message before sending it. Only runs when you ask.</small></a></div>`
});

/* ---------- Library ---------- */
const LIB_TYPES = { feed: ['Posts', 'play'], story: ['Stories', 'edit'], 'group-post': ['Community posts', 'users'], comment: ['Helpful comments', 'chat'], guide: ['Safety guides', 'book'], helpline: ['Resources & helplines', 'phone'] };
function libLink(s) {
  if (s.type === 'guide') return '#/guide/' + s.id;
  if (s.type === 'helpline') return '#/directory';
  if (s.type === 'story') return '#/vent';
  if (s.type === 'group-post') { const g = S.groups.find((x) => x.posts.some((p) => p.id === s.id)); return g ? '#/community/' + g.id : '#/communities'; }
  if (s.type === 'comment') { const [k] = s.id.split(':'); return k === 'story' ? '#/vent' : k === 'group' ? '#/communities' : '#/home'; }
  return '#/home';
}
V.library = () => {
  const saved = me().saved;
  return {
    title: 'My library', wide: true, noRight: true,
    body: `${tabs('library')}<p class="muted">Everything you save is kept here, just for you.</p>
      ${saved.length ? Object.entries(LIB_TYPES).map(([t, [label, icon]]) => { const items = saved.filter((s) => s.type === t); return items.length ? `<div class="section-title"><h2>${label}</h2><span class="tiny muted">${items.length}</span></div>
        <div class="card tight">${items.map((s) => `<div class="list-row"><span class="tile" style="width:38px;height:38px">${ic(icon, 'sm')}</span><a class="grow" href="${libLink(s)}" style="color:inherit"><b class="clamp2">${esc(s.label || 'Saved item')}</b><small>Saved ${new Date(s.at).toLocaleDateString()}</small></a>
          <button class="btn sm ghost" data-action="lib-remove" data-type="${s.type}" data-id="${esc(s.id)}">${ic('trash', 'sm')} Remove</button></div>`).join('')}</div>` : ''; }).join('')
      : empty('bookmark', 'Your library is empty', 'Tap Save on posts, stories, comments, guides and helplines to keep them here.', '<a class="btn soft" href="#/resources">Browse guides</a>')}`
  };
};

Object.assign(A, {
  'res-topic': (el) => { topicFilter = el.dataset.t; R.render(true); },
  'res-situation': (el) => { query = el.dataset.l; R.render(true); $('#res-results').innerHTML = resultsHTML(results(el.dataset.q)); },
  'lib-remove': (el) => { toggleSave(el.dataset.type, el.dataset.id); R.render(true); },
  'geo-type': (el) => { geo.type = el.dataset.t; if (geo.lat != null) loadPlaces(); else R.render(true); },
  'geo-view': (el) => { geo.view = el.dataset.v; R.render(true); },
  'geo-clear': () => { geo = { state: 'idle', lat: null, lon: null, type: geo.type, places: [], view: 'list', error: '' }; R.render(true); toast('Location cleared'); },
  'geo-start': () => {
    if (!navigator.geolocation) { geo.state = 'denied'; geo.error = 'Location isn\'t available on this device.'; R.render(true); return; }
    geo.state = 'loading'; R.render(true);
    navigator.geolocation.getCurrentPosition((pos) => {
      geo.lat = Math.round(pos.coords.latitude * 100) / 100; geo.lon = Math.round(pos.coords.longitude * 100) / 100; loadPlaces();
    }, () => { geo.state = 'denied'; geo.error = 'Location permission was not given. You can still call the helplines above.'; R.render(true); }, { timeout: 10000, maximumAge: 300000 });
  }
});
I['res-search'] = (t) => {
  query = t.value;
  const box = $('#res-results'); if (!box) return;
  if (!query.trim()) { R.render(true); $('[data-input=res-search]')?.focus(); return; }
  box.innerHTML = resultsHTML(results(query.trim()));
};
