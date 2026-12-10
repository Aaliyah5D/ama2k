/* Ama2K app shell: layout, navigation, routing, theme and event wiring. */
import { D } from './demo-data.js';
import { V, A, F, I, R, S, $, $$, esc, ic, avatar, me, save, toast, modal, closeModal, closeMenu, go, route, ago, INFO, isMod, isSupport, art, fmt } from './core.js';
import { communityCard } from './components.js';
import './views/auth.js';
import './views/home.js';
import './views/vent.js';
import './views/communities.js';
import './views/messages.js';
import './views/help.js';
import './views/resources.js';
import './views/panic.js';
import './views/myspace.js';
import './views/dashboards.js';

/* ---------- theme ---------- */
const THEME_KEY = 'ama2k_theme';
export function applyTheme(t) {
  const theme = t === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#1b0f1e' : '#FFF4FA');
}
const themePref = () => localStorage.getItem(THEME_KEY) || 'light';
applyTheme(themePref());
A['theme-toggle'] = () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem(THEME_KEY, next); applyTheme(next); R.render(true); };
A['theme-set'] = (el) => { localStorage.setItem(THEME_KEY, el.dataset.v); applyTheme(el.dataset.v); R.render(true); };
R.themePref = themePref;

/* ---------- navigation ---------- */
function unreadMsgs() { return (S.convos[me().username] || []).filter((c) => c.unread).length; }
function modCount() { return S.reports.filter((r) => r.status === 'open').length + S.groups.reduce((n, g) => n + g.requests.length, 0); }
function supportCount() { return S.referrals.filter((r) => r.status === 'new').length + S.escalations.filter((e) => e.status === 'new').length + S.panicLog.filter((p) => p.status === 'new').length; }
function navItems() {
  const items = [
    ['home', 'home', 'Home'], ['vent', 'edit', 'Vent Hub'], ['communities', 'users', 'Communities'], ['messages', 'chat', 'Messages', unreadMsgs()],
    ['sep', 'Support'], ['help', 'support', 'Help Centre'], ['resources', 'book', 'Resources'],
    ['sep', 'You'], ['myspace', 'user', 'My Space'], ['control', 'sliders', 'Control Centre']
  ];
  if (isMod()) items.push(['sep', 'Team'], ['moderation', 'shield', 'Moderation', modCount()]);
  if (isSupport()) items.push(['sep', 'Team'], ['support-desk', 'dashboard', 'Support desk', supportCount()]);
  return items;
}
const SECTION = { home: 'home', reels: 'home', vent: 'vent', communities: 'communities', community: 'communities', messages: 'messages', help: 'help', resources: 'resources', guide: 'resources', grit: 'resources', directory: 'resources', library: 'resources', myspace: 'myspace', profile: 'myspace', control: 'control', safety: 'control', moderation: 'moderation', 'support-desk': 'support-desk' };

let notifOpen = false;
function notifPanel() {
  const list = S.notifs[me().username] || [];
  return `<div class="popover" role="dialog" aria-label="Notifications"><div class="row between" style="padding:6px 8px 10px"><b>Notifications</b>${list.length ? '<button class="link-btn small" data-action="notif-read">Mark all read</button>' : ''}</div>
    ${list.length ? list.slice(0, 20).map((n, i) => `<a class="notif ${n.read ? '' : 'unread'}" href="#/${esc(n.link || 'home')}" data-action="notif-open" data-i="${i}" style="color:inherit">${ic('bell', 'sm')}<span class="grow">${esc(n.text)}<br><span class="tiny muted">${ago(n.at)} ago</span></span></a>`).join('') : '<p class="small muted center" style="padding:20px">No notifications yet.</p>'}</div>`;
}

function rightPanel() {
  const u = me().username;
  const suggest = S.groups.filter((g) => !g.members.includes(u)).slice(0, 3);
  const tip = D.tips[new Date().getDate() % D.tips.length];
  return `<aside class="right" aria-label="Highlights">
    <div class="card"><div class="card-title"><span class="tile" style="width:32px;height:32px;border-radius:10px">${ic('activity', 'sm')}</span><h3>Trending</h3></div>
      ${D.trending.map((t) => `<a class="trend" href="#/${t.link}"><span>${esc(t.label)}</span><span class="tiny muted">${t.count}</span></a>`).join('')}</div>
    ${suggest.length ? `<div class="card"><div class="card-title"><span class="tile blue" style="width:32px;height:32px;border-radius:10px">${ic('users', 'sm')}</span><h3>Suggested communities</h3></div>
      ${suggest.map((g) => `<a class="list-row" href="#/community/${g.id}"><span class="tile" style="width:38px;height:38px">${ic(g.icon, 'sm')}</span><span class="grow"><b>${esc(g.name)}</b><small>${fmt(g.members.length + g.extraCount)} members</small></span>${ic('chevron', 'sm')}</a>`).join('')}</div>` : ''}
    <div class="card"><div class="card-title"><span class="tile" style="width:32px;height:32px;border-radius:10px">${ic('sparkle', 'sm')}</span><h3>Safety tip</h3></div><p class="small mt0" style="margin:0">${esc(tip)}</p></div>
    <div class="card"><div class="card-title"><span class="tile plum" style="width:32px;height:32px;border-radius:10px">${ic('phone', 'sm')}</span><h3>Need help now?</h3></div>
      <p class="small muted mt0">Free emergency numbers. Ama2K is not an emergency service.</p>
      <div class="row wrap"><a class="btn sm soft" href="tel:10111">Police 10111</a><a class="btn sm soft" href="tel:112">112</a><a class="btn sm soft" href="tel:116">Childline 116</a></div></div>
    <p class="tiny muted center">Ama2K prototype · Demo data only · <a href="#/control">Privacy & safety</a></p>
  </aside>`;
}

function shell(view, v) {
  const sec = SECTION[view] || 'home';
  const a = me();
  const unreadN = (S.notifs[a.username] || []).filter((n) => !n.read).length;
  const side = `<nav class="sidebar" aria-label="Main navigation">
    <a class="brand" href="#/home"><span class="brand-mark">2K</span><span>ama<b>2k</b></span></a>
    ${navItems().map((n) => n[0] === 'sep' ? `<div class="nav-label">${n[1]}</div>` : `<a class="nav-link ${sec === n[0] ? 'on' : ''}" href="#/${n[0]}" ${sec === n[0] ? 'aria-current="page"' : ''}>${ic(n[1])}<span>${n[2]}</span>${n[3] ? `<span class="badge">${n[3]}</span>` : ''}</a>`).join('')}
    <div class="side-foot">
      <button class="panic-pill" data-action="panic" aria-label="Panic Button: get emergency help">${ic('shield', 'sm')}<span class="txt">Panic Button</span><span class="pulse"></span></button>
      <a class="me-chip" href="#/myspace">${avatar(a.avatar, 'sm')}<span class="grow"><b class="small">${esc(a.username)}</b><small>${a.demo ? 'Demo · ' : ''}${a.role === 'member' ? 'Member' : a.role === 'moderator' ? 'Moderator' : 'Support team'}</small></span></a>
    </div></nav>`;
  const top = `<header class="topbar">
    ${v.back ? `<button class="icon-btn" data-action="back" aria-label="Go back">${ic('back')}</button>` : ''}
    <a class="brand" href="#/home"><span class="brand-mark">2K</span><span>ama<b>2k</b></span></a>
    <div class="page-title">${v.title || ''}</div>
    <a class="icon-btn mobile-only" href="#/help" aria-label="Help Centre">${ic('support')}</a>
    <a class="icon-btn" href="#/resources" aria-label="Search resources">${ic('search')}</a>
    ${a.settings.voice ? `<button class="icon-btn mic-btn ${R.listening ? 'listening' : ''}" data-action="voice-toggle" aria-label="Voice activation ${R.listening ? 'listening' : 'paused'}">${ic('mic')}</button>` : ''}
    <button class="icon-btn desk-only" data-action="theme-toggle" aria-label="Switch to ${document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'} mode">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
    <div class="rel"><button class="icon-btn" data-action="notif-toggle" aria-label="Notifications${unreadN ? ', ' + unreadN + ' unread' : ''}" aria-expanded="${notifOpen}">${ic('bell')}${unreadN ? '<span class="dot"></span>' : ''}</button>${notifOpen ? notifPanel() : ''}</div>
    <button class="panic-pill" data-action="panic" aria-label="Panic Button: get emergency help">${ic('shield', 'sm')}<span class="desk-only">Panic</span><span class="pulse"></span></button>
  </header>`;
  const bottom = `<nav class="bottom-nav" aria-label="Main navigation">${[['home', 'home', 'Home'], ['vent', 'edit', 'Vent'], ['communities', 'users', 'Groups'], ['messages', 'chat', 'Messages'], ['myspace', 'user', 'Me']]
    .map(([k, i, l]) => `<a href="#/${k}" class="${sec === k ? 'on' : ''}">${ic(i)}${l}</a>`).join('')}</nav>`;
  const wm = v.watermark ? `<div class="watermark" aria-hidden="true">${Array(60).fill(esc(a.username + ' · ' + a.code + '      ')).join('').replace(/(.{140})/g, '$1\n')}</div>` : '';
  return `<a class="skip-link" href="#main-content">Skip to content</a><div class="shell${v.noRight ? ' no-right' : ''}">${side}
    <main class="main ${v.wide ? 'wide' : ''}" id="main-content" tabindex="-1">${top}<div class="content ${v.protect ? 'protected' : ''}">${v.body}</div></main>
    ${v.noRight ? '' : rightPanel()}</div>${bottom}${wm}`;
}

/* ---------- render ---------- */
let lastView = '';

function render(keep) {
  const y = window.scrollY;
  R.cleanup?.(); R.cleanup = null;
  let [view, ...args] = route();
  if (!me()) { if (!['login', 'signup'].includes(view)) { if (view) history.replaceState(null, '', '#/login'); view = 'login'; } }
  else if (!view || ['login', 'signup'].includes(view)) { history.replaceState(null, '', '#/home'); view = 'home'; args = []; }
  if (!V[view]) view = 'home';
  const v = V[view](...args);
  document.body.classList.toggle('reels-mode', !!v.reels);
  $('#app').innerHTML = v.auth || v.reels ? v.body : shell(view, v.noRight === undefined && v.wide ? { ...v, noRight: true } : v);
  document.title = (v.title ? v.title.replace(/<[^>]+>/g, '') + ' · ' : '') + 'Ama2K';
  if (keep && view === lastView) window.scrollTo(0, y); else { window.scrollTo(0, 0); if (lastView && view !== lastView) $('#main-content')?.focus({ preventScroll: true }); }
  lastView = view;
  v.after?.();
  R.hooks.forEach((h) => h());
}
R.render = render;

/* ---------- global actions ---------- */
Object.assign(A, {
  close: () => closeModal(),
  back: () => (history.length > 1 ? history.back() : go('home')),
  info: (el) => modal(`<h2>Why we ask</h2><p>${esc(INFO[el.dataset.k] || '')}</p><div class="note small">${ic('lock', 'sm')}<span>Ama2K never shows your real name, photo, ID, school, phone number or address publicly.</span></div><button class="btn block" data-action="close">Got it</button>`),
  'notif-toggle': () => { notifOpen = !notifOpen; render(true); },
  'notif-read': () => { (S.notifs[me().username] || []).forEach((n) => { n.read = true; }); save(); render(true); },
  'notif-open': (el, e) => { const n = (S.notifs[me().username] || [])[el.dataset.i]; if (n) n.read = true; save(); notifOpen = false; go(n?.link || 'home'); },
  logout: () => { S.session = null; save(); closeModal(); go('login'); toast('Logged out. Your data stays on this device.'); }
});
A.setting = (el) => {
  const a = me(); const k = el.dataset.s; let v = el.dataset.v;
  if (v === 'true' || v === 'false') v = v === 'true'; else if (/^\d+$/.test(v)) v = Number(v);
  a.settings[k] = v; save(); toast('Saved'); render(true);
};

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  if (!e.target.closest('.menu')) closeMenu();
  if (notifOpen && !e.target.closest('.popover, [data-action=notif-toggle]')) { notifOpen = false; render(true); }
  const el = e.target.closest('[data-action]');
  if (el && A[el.dataset.action]) { e.preventDefault(); A[el.dataset.action](el, e); return; }
  if (e.target.closest('a[href^="#/"]') && $('#modal')) closeModal(true);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f || !F[f.dataset.form]) return;
  e.preventDefault(); F[f.dataset.form](f, e);
});
function onInput(e) {
  const t = e.target; const k = t.dataset?.input; if (!k) return;
  if (k === 'chip') {
    if (t.type === 'radio') $$(`[name="${t.name}"]`, t.form || document).forEach((r) => r.closest('.chip')?.classList.toggle('on', r.checked));
    else t.closest('.chip')?.classList.toggle('on', t.checked);
    return;
  }
  I[k]?.(t, e);
}
document.addEventListener('change', onInput);
document.addEventListener('input', (e) => { if (e.target.dataset?.live) onInput(e); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('#menu')) closeMenu(); else if ($('#modal')) closeModal(); else if (notifOpen) { notifOpen = false; render(true); } else A['escape']?.(); }
  if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'p') { e.preventDefault(); toast('Printing is turned off to protect members\' privacy.'); }
});
/* Privacy deterrents in private spaces. These don't stop OS screenshots: see README. */
['copy', 'cut', 'contextmenu', 'dragstart'].forEach((ev) => document.addEventListener(ev, (e) => {
  if (e.target.closest?.('.protected') && !e.target.closest('input, textarea')) { e.preventDefault(); if (ev !== 'contextmenu') toast('Copying and resharing are off in private spaces.'); }
}));
I['post-replies'] = (t) => { const { getItem } = R.components; const p = getItem(t.dataset.kind, t.dataset.id, t.dataset.gid); p.replies = t.checked; save(); toast('Saved'); };
import('./components.js').then((m) => { R.components = m; });

window.addEventListener('hashchange', () => { closeModal(true); closeMenu(); notifOpen = false; render(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (themePref() === 'system') applyTheme('system'); });
render();
R.started?.();
