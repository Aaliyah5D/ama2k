/* Ama2K core: helpers, icons, avatars, state, safety and UI primitives. */
import { D } from './demo-data.js';

/* ---------- registries filled by the view modules ---------- */
export const V = {};   // views: name -> (arg) => ({ title, body, wide, after, ... })
export const A = {};   // click actions: data-action
export const F = {};   // form submit handlers: data-form
export const I = {};   // input/change handlers: data-input
export const R = { render: () => {}, hooks: [] };

/* ---------- small helpers ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => Math.random().toString(36).slice(2, 10);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function ago(t) {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (m < 60) return m + 'm';
  const h = Math.round(m / 60);
  return h < 24 ? h + 'h' : Math.round(h / 24) + 'd';
}
export const hrs = (h) => Date.now() - h * 3600e3;
export function route() { return (location.hash.replace(/^#\/?/, '') || '').split('/').map(decodeURIComponent); }
export function go(p) { if (location.hash === '#/' + p) R.render(); else location.hash = '#/' + p; }
export const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n));

/* ---------- icons (line icons, no emojis) ---------- */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.6-5A8 8 0 1 1 21 12z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  support: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  chevron: '<path d="M9 18l6-6-6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  more: '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  block: '<circle cx="12" cy="12" r="10"/><path d="M4.9 4.9l14.2 14.2"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  badge: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-11-8-11-8a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M22 8l-6 4 6 4z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  map: '<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4z"/><path d="M8 2v16M16 6v16"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  pinned: '<path d="M12 17v5M9 3h6l-1 6 4 4H6l4-4z"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  volume: '<path d="M11 5L6 9H2v6h4l5 4zM19 5a9 9 0 0 1 0 14M15.5 8.5a5 5 0 0 1 0 7"/>',
  mute: '<path d="M11 5L6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'
};
export const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.info}</svg>`;

/* ---------- illustrated avatars (cartoon creatures, generated SVG) ---------- */
const AV_BG = [['#FFD3E6', '#F47BB5'], ['#CFE6FD', '#A8D4FA'], ['#FFE6F1', '#FFC1DC'], ['#E3D9FF', '#B9A3E3'], ['#FFF0CC', '#FFD27F'], ['#D7F5EA', '#9FE3C9']];
const AV_BODY = ['#F44D9B', '#7DB4F5', '#F47BB5', '#8E6BD1', '#F7A23B', '#3CBF98', '#FF8CB8', '#5C9BE6'];
export function avatarSVG(n = 0) {
  n = Math.abs(Number(n) || 0) % 16;
  const [b1, b2] = AV_BG[n % AV_BG.length];
  const body = AV_BODY[(n * 3) % AV_BODY.length];
  const shape = n % 4; const face = Math.floor(n / 4) % 2; const id = 'av' + n;
  let s = '';
  if (shape === 0) s = `<path d="M18 26 L14 12 L26 20 Z M46 26 L50 12 L38 20 Z" fill="${body}"/><ellipse cx="32" cy="40" rx="20" ry="19" fill="${body}"/>`;
  else if (shape === 1) s = `<line x1="32" y1="18" x2="32" y2="9" stroke="${body}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="8" r="4" fill="#fff"/><rect x="12" y="18" width="40" height="38" rx="16" fill="${body}"/>`;
  else if (shape === 2) s = `<circle cx="22" cy="36" r="12" fill="${body}"/><circle cx="42" cy="36" r="12" fill="${body}"/><circle cx="32" cy="28" r="14" fill="${body}"/><rect x="12" y="34" width="40" height="22" rx="11" fill="${body}"/>`;
  else s = `<circle cx="18" cy="20" r="7" fill="${body}"/><circle cx="46" cy="20" r="7" fill="${body}"/><circle cx="32" cy="40" r="20" fill="${body}"/>`;
  const eyes = face === 0
    ? `<circle cx="25" cy="38" r="3.4" fill="#382039"/><circle cx="39" cy="38" r="3.4" fill="#382039"/><circle cx="26" cy="37" r="1.1" fill="#fff"/><circle cx="40" cy="37" r="1.1" fill="#fff"/>`
    : `<path d="M21.5 38.5q3.5-4 7 0M35.5 38.5q3.5-4 7 0" stroke="#382039" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${id})"/>${s}${eyes}<circle cx="20" cy="45" r="3" fill="#fff" opacity=".45"/><circle cx="44" cy="45" r="3" fill="#fff" opacity=".45"/><path d="M28 46q4 3.5 8 0" stroke="#382039" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
}
export const avatar = (n, cls = '') => `<span class="avatar ${cls}">${avatarSVG(n)}</span>`;
export const AVATAR_COUNT = 16;

/* ---------- generated illustrations for demo posts (no real photos) ---------- */
const ART = {
  sunrise: ['#FFD3E6', '#FFB38A', '<circle cx="400" cy="330" r="110" fill="#FFF4FA" opacity=".85"/><path d="M0 360 Q200 300 400 350 T800 330 V500 H0z" fill="#F47BB5" opacity=".55"/><path d="M0 410 Q220 360 420 410 T800 400 V500 H0z" fill="#A8D4FA" opacity=".7"/>'],
  court: ['#CFE6FD', '#A8D4FA', '<rect x="120" y="120" width="560" height="300" rx="20" fill="none" stroke="#fff" stroke-width="8"/><line x1="400" y1="120" x2="400" y2="420" stroke="#fff" stroke-width="8"/><circle cx="400" cy="270" r="60" fill="none" stroke="#fff" stroke-width="8"/><circle cx="560" cy="200" r="34" fill="#F44D9B"/>'],
  code: ['#382039', '#5b3560', '<rect x="140" y="110" width="520" height="300" rx="22" fill="#FFF4FA" opacity=".1"/><g fill="#F47BB5"><rect x="180" y="160" width="160" height="16" rx="8"/><rect x="220" y="200" width="240" height="16" rx="8" fill="#A8D4FA"/><rect x="220" y="240" width="180" height="16" rx="8"/><rect x="260" y="280" width="260" height="16" rx="8" fill="#A8D4FA"/><rect x="180" y="320" width="120" height="16" rx="8"/></g>'],
  clouds: ['#A8D4FA', '#E7F2FF', '<g fill="#fff"><circle cx="260" cy="230" r="70"/><circle cx="340" cy="200" r="90"/><circle cx="430" cy="235" r="70"/><rect x="200" y="230" width="300" height="70" rx="35"/><circle cx="600" cy="120" r="30" opacity=".7"/><circle cx="640" cy="120" r="40" opacity=".7"/></g>'],
  dance: ['#F47BB5', '#B9A3E3', '<g fill="#FFF4FA" opacity=".9"><circle cx="200" cy="150" r="20"/><circle cx="600" cy="120" r="14"/><circle cx="680" cy="330" r="22"/><circle cx="130" cy="360" r="12"/></g><path d="M260 380 q60-180 140-60 t140-80" stroke="#FFF4FA" stroke-width="18" fill="none" stroke-linecap="round"/>'],
  paint: ['#FFE1A8', '#F47BB5', '<g opacity=".85"><circle cx="280" cy="230" r="90" fill="#A8D4FA"/><circle cx="440" cy="280" r="110" fill="#F44D9B" opacity=".7"/><circle cx="540" cy="180" r="60" fill="#FFF4FA"/></g>'],
  rain: ['#8E9BC4', '#382039', '<g stroke="#A8D4FA" stroke-width="6" stroke-linecap="round" opacity=".7"><line x1="150" y1="60" x2="130" y2="120"/><line x1="300" y1="140" x2="280" y2="200"/><line x1="480" y1="80" x2="460" y2="140"/><line x1="620" y1="200" x2="600" y2="260"/><line x1="220" y1="300" x2="200" y2="360"/><line x1="540" y1="330" x2="520" y2="390"/></g>'],
  waves: ['#F47BB5', '#A8D4FA', '<path d="M0 260 Q100 200 200 260 T400 260 T600 260 T800 260 V500 H0z" fill="#FFF4FA" opacity=".35"/><path d="M0 330 Q100 270 200 330 T400 330 T600 330 T800 330 V500 H0z" fill="#FFF4FA" opacity=".5"/>'],
  night: ['#382039', '#6a3f70', '<circle cx="600" cy="140" r="60" fill="#FFF4FA" opacity=".9"/><g fill="#FFF4FA"><circle cx="150" cy="100" r="3"/><circle cx="260" cy="180" r="2"/><circle cx="420" cy="90" r="3"/><circle cx="350" cy="260" r="2"/><circle cx="700" cy="300" r="3"/></g><path d="M0 400 Q200 340 400 390 T800 380 V500 H0z" fill="#F47BB5" opacity=".4"/>'],
  hills: ['#FFE6F1', '#A8D4FA', '<path d="M0 340 Q200 220 400 330 T800 300 V500 H0z" fill="#F47BB5" opacity=".45"/><path d="M0 400 Q250 320 500 400 T800 390 V500 H0z" fill="#9FE3C9" opacity=".7"/><circle cx="640" cy="130" r="50" fill="#FFF4FA"/>']
};
export function art(key) {
  const a = ART[key] || ART.waves;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/>${a[2]}</svg>`);
}
export const safeImg = (src) => (typeof src === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : '');

/* ---------- state ---------- */
const KEY = 'ama2k_v3';
const clone = (x) => JSON.parse(JSON.stringify(x));
function seedComments(list) {
  return (list || []).map((c, i) => ({ ...c, likedBy: [], at: hrs(1 + i * 0.5), replies: (c.replies || []).map((r, j) => ({ ...r, likedBy: [], at: hrs(0.5 + j * 0.2) })) }));
}
function defaultSettings(ageBand) {
  return {
    postAudience: 'everyone', comments: 'everyone', replies: true, filterWords: ['loser', 'ugly'], messages: 'connections', profile: 'everyone',
    blurSensitive: true, ageContent: true, lessOf: [], interestsOnly: false,
    notif: { likes: true, comments: true, messages: true, groups: true, safety: true },
    panicSeconds: 10, voice: false, shake: false, drop: false, minor: ageBand !== '18-24'
  };
}
export function newAccount(base) {
  return {
    username: base.username, role: base.role || 'member', avatar: base.avatar ?? 0, ageBand: base.ageBand, code: base.code || genCode(),
    bio: base.bio || '', interests: base.interests || [], email: base.email || '', emergency: { name: '', phone: '' },
    demo: !!base.demo, pw: base.pw || null, createdAt: Date.now(), firstRun: true,
    saved: [], hidden: [], following: [], blocked: [], connections: base.connections || [], settings: defaultSettings(base.ageBand)
  };
}
export function seed() {
  const s = {
    v: 3, session: null, accounts: {},
    feed: D.feed.map((p) => ({ ...p, likedBy: [], at: hrs(p.hoursAgo), audience: 'everyone', comments: seedComments(p.comments) })),
    stories: D.stories.map((p) => ({ ...p, likedBy: [], at: hrs(p.hoursAgo), audience: 'everyone', commentsMode: 'everyone', replies: true, comments: seedComments(p.comments) })),
    groups: clone(D.groups).map((g) => ({ ...g, pinned: true, suspended: [], requests: g.requests.map((r) => ({ ...r, at: hrs(r.hoursAgo) })),
      posts: g.posts.map((p) => ({ ...p, likedBy: [], at: hrs(p.hoursAgo), locked: false, comments: seedComments(p.comments) })) })),
    reports: D.reports.map((r) => ({ ...r, at: hrs(r.hoursAgo), log: [] })),
    referrals: D.referralRequests.map((r) => ({ ...r, at: hrs(r.hoursAgo) })),
    escalations: [], panicLog: [], convos: {}, notifs: {}
  };
  D.demoAccounts.forEach((d) => {
    const a = newAccount({ ...d, demo: true, connections: d.role === 'member' ? ['MoonlitKoala', 'SunnyTaco'] : [] });
    a.firstRun = false;
    if (d.role === 'member') { a.following = ['GentleNova', 'BoldBeat']; a.emergency = { name: 'Aunt (fictional demo contact)', phone: '000 000 0000' }; }
    s.accounts[d.username.toLowerCase()] = a;
  });
  s.convos.BravePebble = D.conversations.map((c) => ({ id: c.id, kind: 'friend', msgs: c.msgs.map((m) => ({ from: m.from === 'me' ? 'BravePebble' : c.id, text: m.text, at: hrs(m.h) })) }));
  s.notifs.BravePebble = D.notifications.map((n) => ({ ...n, at: hrs(n.h), read: false }));
  return s;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3) return s; } catch (e) { /* ignore */ }
  return seed();
}
export let S = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Storage is full on this device.'); } }
export function resetAll() { localStorage.removeItem(KEY); S = seed(); save(); }
export const me = () => (S.session ? S.accounts[S.session] : null);
export const acct = (name) => S.accounts[String(name || '').toLowerCase()];
export function person(name) {
  const a = acct(name);
  if (a) return { username: a.username, avatar: a.avatar, code: a.code, bio: a.bio, interests: a.interests, role: a.role };
  return D.people.find((p) => p.username === name) || { username: name, avatar: (name || '').length % 16, code: '', bio: '', interests: [] };
}
export const isMod = () => me()?.role === 'moderator';
export const isSupport = () => me()?.role === 'support';
export function blockedBetween(a, b) {
  const A1 = acct(a); const B1 = acct(b);
  return !!(A1?.blocked.some((x) => x.username === b) || B1?.blocked.some((x) => x.username === a));
}
export const hiddenFromMe = (author) => me() && author !== me().username && blockedBetween(me().username, author);
export function notify(user, text, link, kind = 'safety') {
  const a = acct(user); if (!a) return;
  if (a.settings.notif[kind] === false) return;
  (S.notifs[a.username] = S.notifs[a.username] || []).unshift({ text, link, at: Date.now(), read: false });
}
export async function hashPw(pw) {
  const data = new TextEncoder().encode('ama2k:' + pw);
  if (window.crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  let h = 0; for (const c of data) h = (h * 31 + c) | 0; return 'x' + h;
}
export function genCode() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = (n) => Array.from({ length: n }, () => c[Math.floor(Math.random() * c.length)]).join('');
  return `AMA-${r(4)}-${r(2)}`;
}
export function genName() { return pick(D.nameParts.adj) + pick(D.nameParts.noun); }
export const nameTaken = (n) => !!acct(n) || D.people.some((p) => p.username.toLowerCase() === String(n).toLowerCase());
export const isSaved = (type, id) => !!me()?.saved.some((s) => s.type === type && s.id === id);
export function toggleSave(type, id, label) {
  const a = me(); const i = a.saved.findIndex((s) => s.type === type && s.id === id);
  if (i >= 0) { a.saved.splice(i, 1); toast('Removed from your library'); } else { a.saved.unshift({ type, id, label, at: Date.now() }); toast('Saved to your library'); }
  save();
}

/* ---------- safety: hide personal info + blackmail barrier ---------- */
const PII = [
  { re: /\b\d{13}\b/g, label: 'ID number' },
  { re: /(\+27|\b0)[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g, label: 'phone number' },
  { re: /\+?\d[\d\s-]{8,}\d/g, label: 'phone number' },
  { re: /[\w.+-]+@[\w-]+\.[\w.]+/g, label: 'email address' },
  { re: /\b\d{1,5}\s+[A-Za-z]+(\s[A-Za-z]+)?\s(street|st|road|rd|avenue|ave|drive|dr|lane|ln|crescent|close|way)\b\.?/gi, label: 'home address' },
  { re: /\b[A-Z][\w']*(\s[A-Z][\w']*)*\s(High School|Primary School|Secondary School|College|Academy|Hoërskool|Laerskool)\b/g, label: 'school name' },
  { re: /\b(snap|snapchat|insta|ig|whatsapp|tiktok|fb)\s*[:@]\s*\S+/gi, label: 'social media handle' }
];
export function redact(text) {
  const found = new Set(); let out = text;
  PII.forEach(({ re, label }) => { out = out.replace(re, () => { found.add(label); return '•••'; }); });
  return { text: out, found: [...found] };
}
export const THREAT = /(send (me )?(more )?(nudes|pics|pictures|photos|naked)|(i'?ll|i will|gonna|going to) (leak|post|share|expose|send|show) (your|ur|them|it)|pay (me|up)|or (else|everyone will see)|i have your (pics|photos|nudes|pictures|videos)|expose you)/i;
export function safeText(raw) {
  const text = String(raw || '').trim(); if (!text) return null;
  if (THREAT.test(text)) {
    modal(`<h2>Blackmail barrier</h2><p>This looks like a threat or a demand for pictures or money, so Ama2K won't send it.</p>
      <div class="note pink">${ic('info')}<span>If someone is doing this to <b>you</b>: don't pay, don't send more, keep the chat, then block and report them. You are not in trouble.</span></div>
      <div class="row wrap mt"><a class="btn" href="#/guide/extortion">What to do next</a><button class="btn soft" data-action="close">Go back</button></div>`);
    return null;
  }
  const r = redact(text);
  if (r.found.length) toast('We hid your ' + r.found.join(', ') + ' to keep you safe.');
  return r.text;
}
export function filtered(text, owner) {
  const words = acct(owner)?.settings.filterWords || [];
  return words.some((w) => w && new RegExp('\\b' + escRe(w) + '\\b', 'i').test(text));
}

/* ---------- UI primitives ---------- */
export function toast(m, ms = 3200) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `${ic('check', 'sm')}<span>${esc(m)}</span>`;
  $('#toast').append(t); setTimeout(() => t.remove(), ms);
}
let lastFocus = null;
export function modal(html, cls = '') {
  closeModal(true); lastFocus = document.activeElement;
  const w = document.createElement('div'); w.className = 'modal-wrap'; w.id = 'modal';
  w.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" tabindex="-1"><button class="icon-btn modal-close" data-action="close" aria-label="Close">${ic('x')}</button>${html}</div>`;
  w.addEventListener('mousedown', (e) => { if (e.target === w) closeModal(); });
  document.body.append(w);
  const first = w.querySelector('input:not([type=hidden]), textarea, select'); (first || w.querySelector('.modal')).focus({ preventScroll: true });
}
export function closeModal(silent) { const m = $('#modal'); if (!m) return; m.remove(); if (!silent && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true }); }
export function menu(anchor, items) {
  closeMenu();
  const m = document.createElement('div'); m.className = 'menu'; m.id = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = items.map((it) => `<button role="menuitem" class="${it.danger ? 'danger' : ''}" data-action="${it.action}" ${Object.entries(it.data || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')}>${ic(it.icon)}${esc(it.label)}</button>`).join('');
  document.body.append(m);
  const r = anchor.getBoundingClientRect(); const w = 240;
  m.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
  const top = r.bottom + 6; m.style.top = (top + m.offsetHeight > window.innerHeight ? Math.max(8, r.top - m.offsetHeight - 6) : top) + 'px';
  m.querySelector('button')?.focus();
}
export function closeMenu() { $('#menu')?.remove(); }

export const INFO = {
  username: 'This is the only name people see. Pick something that doesn\'t include your real name, birthday, school or area. It protects you from bullies, stalkers and blackmail.',
  age: 'Your age band decides which content and safety settings you get. Members under 18 have sensitive content locked. It\'s never shown on your profile.',
  password: 'Any password works. Pick something only you know.',
  email: 'Optional. Only used to help you get back into your account. Never shown to anyone. In this prototype, use a made-up email.',
  interests: 'Helps us show you posts and communities you\'ll enjoy. Shown on your profile, and you can change them any time.',
  avatar: 'Illustrated avatars mean you never need to show your real face.',
  bio: 'A short line about you. Don\'t include your school, area or contact details.',
  emergency: 'If you use the Panic Button, this is who Ama2K would alert. In this prototype nothing is actually sent, so please use fictional details.',
  voice: 'When on, Ama2K listens for "Ama2K, I need help" or "Send emergency alert" only while the app is open in this tab. Your browser asks for microphone permission. Audio is processed by your browser\'s speech service.',
  location: 'Your location is only used when you tap a button that needs it, and is never stored by Ama2K.'
};
export const infoBtn = (k) => `<button type="button" class="info-btn" data-action="info" data-k="${k}" aria-label="Why do we ask this?">${ic('info')}</button>`;
export const demoFlag = (t = 'Demo') => `<span class="demo-flag">${ic('info', 'sm')}${esc(t)}</span>`;
export function empty(icon, title, text, cta = '') {
  return `<div class="card empty"><div class="empty-art">${ic(icon, 'lg')}</div><h3>${esc(title)}</h3><p class="muted small">${text}</p>${cta}</div>`;
}
export function skeleton(n = 3) {
  return Array.from({ length: n }, () => `<div class="card" aria-hidden="true"><div class="row"><span class="skel circle"></span><div class="grow"><div class="skel line" style="width:40%"></div><div class="skel line" style="width:25%"></div></div></div><div class="skel line" style="width:90%"></div><div class="skel line" style="width:70%"></div><div class="skel block"></div></div>`).join('');
}
const seen = new Set();
/* Show a short loading skeleton the first time a list view opens in a session. */
export function firstLoad(key, n = 3) {
  if (seen.has(key)) return null;
  seen.add(key); setTimeout(() => R.render(true), 450);
  return skeleton(n);
}
export function seg(name, value, options) {
  return `<div class="seg" role="radiogroup">${options.map(([v, l]) => `<button type="button" role="radio" aria-checked="${v === value}" class="${v === value ? 'on' : ''}" data-action="setting" data-s="${name}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
}
export const sw = (input, checked, extra = '') => `<span class="switch"><input type="checkbox" data-input="${input}" ${checked ? 'checked' : ''} ${extra}><span></span></span>`;
