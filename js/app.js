/* Ama2K — prototype app. Plain JavaScript, no build step.
   Data is kept only in this browser (localStorage). Ama AI uses /api/chat (see api/chat.js). */
(() => {
  'use strict';
  const D = window.AMA_DATA;
  const KEY = 'ama2k_v2';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const uid = () => Math.random().toString(36).slice(2, 10);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const topic = (id) => D.topics.find((t) => t.id === id) || D.topics[D.topics.length - 1];
  const ago = (t) => {
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return m + 'm ago';
    const h = Math.round(m / 60);
    return h < 24 ? h + 'h ago' : Math.round(h / 24) + 'd ago';
  };

  /* ---------- icons (simple line icons instead of emojis) ---------- */
  const ICONS = {
    play: '<path d="M7 4l13 8-13 8z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.6-5A8 8 0 1 1 21 12z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    support: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    chevron: '<path d="M9 18l6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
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
    eyeoff: '<path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-11-8-11-8a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
    palette: '<circle cx="12" cy="12" r="10"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/><path d="M12 22a3 3 0 0 1 0-6h2a4 4 0 0 0 4-4"/>',
    home: '<path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
    refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M22 8l-6 4 6 4z"/>'
  };
  const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- state ---------- */
  function seed() {
    const now = Date.now();
    return {
      v: 2, account: null, loggedIn: false, aiEnabled: true, mood: null,
      posts: D.posts.map((p) => ({ ...p, comments: p.comments.map((c) => ({ ...c })), liked: false, time: now - p.hoursAgo * 3600e3, visibility: 'everyone', commentsMode: 'everyone' })),
      videos: D.videos.map((v) => ({ ...v, liked: false, comments: [] })),
      groups: JSON.parse(JSON.stringify(D.groups)).map((g) => ({
        ...g, status: 'none', modView: false,
        posts: g.posts.map((p, i) => ({ ...p, id: 'gp-' + g.id + '-' + i, likes: 3 + i * 5, liked: false, time: now - (i + 1) * 5 * 3600e3 }))
      })),
      friends: [], blocked: [], chats: {}, aiIn: {}, ai: [], reports: [], expertRequests: []
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 2) return s; } catch (e) { /* ignore */ }
    return seed();
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Storage is full on this device. Try removing some photos.'); } }
  const A_ = () => S.account;
  const P_ = () => S.account.profile;

  async function hashPw(pw) {
    const data = 'ama2k:' + pw;
    if (window.crypto?.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    }
    let h = 0; for (const c of data) h = (h * 31 + c.charCodeAt(0)) | 0;
    return 'x' + h;
  }

  /* ---------- demo images (generated, no real photos) ---------- */
  function svgImg(a, b) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="300" cy="90" r="50" fill="#fff" opacity=".35"/><path d="M0 240 Q100 190 200 230 T400 220 V300 H0z" fill="#fff" opacity=".3"/></svg>`);
  }
  const DEMO_IMG = { 'demo-sensitive': svgImg('#ff8ac0', '#7db4f5'), 'demo-sunset': svgImg('#ffb38a', '#c58cf0'), 'demo-art': svgImg('#8ce0c4', '#7db4f5') };
  const imgSrc = (k) => DEMO_IMG[k] || (typeof k === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(k) ? k : '');

  /* ---------- safety: hide personal info + blackmail barrier ---------- */
  const PII = [
    { re: /\b\d{13}\b/g, label: 'ID number' },
    { re: /(\+27|\b0)[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g, label: 'phone number' },
    { re: /\+?\d[\d\s-]{8,}\d/g, label: 'phone number' },
    { re: /[\w.+-]+@[\w-]+\.[\w.]+/g, label: 'email address' },
    { re: /\b\d{1,5}\s+[A-Za-z]+(\s[A-Za-z]+)?\s(street|st|road|rd|avenue|ave|drive|dr|lane|ln|crescent|close|way)\b\.?/gi, label: 'home address' },
    { re: /\b[A-Z][\w']*(\s[A-Z][\w']*)*\s(High School|Primary School|Secondary School|Secondary|College|Academy|Hoërskool|Laerskool)\b/g, label: 'school name' },
    { re: /\b(snap|snapchat|insta|ig|whatsapp|tiktok|fb)\s*[:@]\s*\S+/gi, label: 'social media handle' }
  ];
  function redact(text) {
    const found = new Set();
    let out = text;
    PII.forEach(({ re, label }) => { out = out.replace(re, () => { found.add(label); return '•••'; }); });
    const p = S.account?.profile;
    if (p) {
      [p.firstName, p.lastName].filter((n) => n && n.length > 1).forEach((n) => {
        if (new RegExp('\\b' + escRe(n) + '\\b', 'i').test(out)) { found.add('real name'); out = out.replace(new RegExp('\\b' + escRe(n) + '\\b', 'gi'), '•••'); }
      });
    }
    return { text: out, found: [...found] };
  }
  const THREAT = /(send (me )?(more )?(nudes|pics|pictures|photos|naked)|(i'?ll|i will|gonna|going to) (leak|post|share|expose|send|show) (your|ur|them|it)|pay (me|up)|or (else|everyone will see)|i have your (pics|photos|nudes|pictures|videos)|expose you)/i;
  function safeText(raw) {
    const text = raw.trim();
    if (!text) return null;
    if (THREAT.test(text)) {
      modal(`<h2>Blackmail barrier</h2>
        <p>This looks like a threat or a demand for pictures or money, so Ama2K won't send it.</p>
        <div class="note pink">${ic('info')}<span>If someone is doing this to <b>you</b>: don't pay, don't send more, save the chat, then block and report them. You are not in trouble.</span></div>
        <a class="btn block" href="#/resources/help">What to do next</a>
        <button class="btn soft block" style="margin-top:8px" data-action="close">Go back</button>`);
      return null;
    }
    const r = redact(text);
    if (r.found.length) toast('We hid your ' + r.found.join(', ') + ' to keep you safe.');
    return r.text;
  }

  /* ---------- UI primitives ---------- */
  function toast(m, ms = 3200) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = m;
    $('#toast').append(t); setTimeout(() => t.remove(), ms);
  }
  function modal(html) {
    closeModal();
    const w = document.createElement('div'); w.className = 'modal-wrap'; w.id = 'modal';
    w.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    w.addEventListener('click', (e) => { if (e.target === w) closeModal(); });
    document.body.append(w);
  }
  function closeModal() { $('#modal')?.remove(); }

  const INFO = {
    username: 'Your fake name is the only name people see. It protects you from bullies, stalkers and blackmail. Don\'t use your real name, nickname, birthday or school.',
    age: 'Your age keeps you safe: younger members are protected from sensitive content. It is never shown on your profile.',
    password: 'Any password works. Just make sure it\'s something only you know.',
    emergency: 'If you press the panic button, this is the person we help you alert. They never see your posts, groups or chats.',
    private: 'This helps responders identify and find you in an emergency. It is never shown to other users.',
    otp: 'Two-step verification asks for a one-time code when you log in, so nobody can get in with just your password.'
  };
  const infoBtn = (k) => `<button type="button" class="info-btn" data-action="info" data-k="${k}" aria-label="Why do we ask this?">${ic('info')}</button>`;
  function genName() { return pick(D.nameParts.adj) + pick(D.nameParts.noun) + String(Math.floor(Math.random() * 90) + 10); }
  function genCode() {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const r = (n) => Array.from({ length: n }, () => c[Math.floor(Math.random() * c.length)]).join('');
    return `AMA-${r(4)}-${r(2)}`;
  }
  const isBlocked = (n) => S.blocked.some((b) => b.username === n);
  const isFriend = (n) => S.friends.some((f) => f.username === n);
  function completion() {
    const p = P_();
    const items = [!!(p.emName && p.emPhone), !!p.firstName, p.interests.length > 0, !!p.otpOn];
    return { done: items.filter(Boolean).length, total: items.length };
  }

  /* ---------- Ama AI ---------- */
  async function askAI(history) {
    const msgs = history.map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text })).slice(-12);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
      if (!r.ok) throw new Error('status ' + r.status);
      const j = await r.json();
      if (!j.reply) throw new Error('empty');
      return { text: j.reply };
    } catch (e) {
      return { text: pick(D.aiOffline), offline: true };
    }
  }
  let aiBusy = false;

  /* ---------- routing ---------- */
  function route() { return (location.hash.replace(/^#\/?/, '') || (S.loggedIn ? 'feed' : 'welcome')).split('/'); }
  function go(p) { if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; }

  let signupDraft = null;
  let helpSel = { mode: null, topic: null };
  let rooms = {};
  const revealed = new Set();
  const openComments = new Set();
  let feedFilter = 'all';
  let storyFilter = 'all';
  let tempClips = [];

  const NAV = [['feed', 'play', 'Feed'], ['chats', 'chat', 'Chats'], ['groups', 'users', 'Groups'], ['support', 'support', 'Support'], ['me', 'user', 'Me']];
  const NAV_OF = { feed: 'feed', chats: 'chats', chat: 'chats', ai: 'chats', friends: 'chats', groups: 'groups', group: 'groups', support: 'support', help: 'support', room: 'support', vent: 'support', resources: 'support', me: 'me', settings: 'me', complete: 'me' };
  const PUBLIC = ['welcome', 'signup', 'login'];

  function render(keepScroll) {
    const y = window.scrollY;
    const [view, arg] = route();
    if (!S.loggedIn && !PUBLIC.includes(view)) return go(S.account ? 'login' : 'welcome');
    if (S.loggedIn && PUBLIC.includes(view)) return go('feed');
    const v = (VIEWS[view] || VIEWS.feed)(arg);
    const top = v.title === null ? '' : `<header class="topbar">${v.back ? `<button class="icon-btn" data-action="back" aria-label="Go back">${ic('back')}</button>` : ''}${v.logo ? '<div class="logo title">ama<b>2k</b></div>' : `<div class="title ${v.back && v.centered ? 'center' : ''}">${v.title}</div>`}${v.actions || ''}</header>`;
    const nav = !S.loggedIn || v.nav === false ? '' : `<nav class="bottom-nav" aria-label="Main">${NAV.map(([k, i, l]) => `<a href="#/${k}" class="${NAV_OF[view] === k ? 'on' : ''}">${ic(i)}${l}</a>`).join('')}</nav>`;
    const fab = !S.loggedIn || v.fab === false ? '' : `<button class="help-fab" data-action="help-sheet">${ic('alert', 'sm')} Get help</button>`;
    const wm = v.watermark ? `<div class="watermark" aria-hidden="true">${Array(40).fill(esc(A_().username + ' · ' + A_().code + '        ')).join('').replace(/(.{120})/g, '$1\n')}</div>` : '';
    document.body.classList.toggle('feed-mode', v.mode === 'feed');
    document.body.classList.toggle('protect', S.loggedIn);
    $('#app').innerHTML = top + v.body + nav + fab + (v.composer || '') + wm;
    window.scrollTo(0, keepScroll ? y : 0);
    if (v.after) v.after();
  }
  const rerender = () => render(true);

  /* =====================================================================
     VIEWS
     ===================================================================== */
  const VIEWS = {};

  /* ---------- Welcome / sign up / log in ---------- */
  VIEWS.welcome = () => ({
    title: null, nav: false, fab: false,
    body: `<section class="welcome">
      <div class="logo">ama<b>2k</b></div>
      <h1>Your space to chill, create and get support.</h1>
      <p class="muted">Watch, chat and join groups with a fake name. Your real name, photo, school and number are never shown.</p>
      <button class="btn block" data-action="goto" data-to="signup" style="margin-top:18px">Create account</button>
      <button class="btn soft block" data-action="goto" data-to="login" style="margin-top:10px">Log in</button>
      <p class="small muted center" style="margin-top:22px">In danger right now? Call <a href="tel:10111">10111</a> or <a href="tel:112">112</a>. Childline: <a href="tel:116">116</a></p>
    </section>`
  });

  VIEWS.signup = () => {
    if (!signupDraft) signupDraft = { avatar: pick(D.avatars), suggestions: Array.from({ length: 4 }, genName), username: '' };
    const d = signupDraft;
    return {
      title: null, nav: false, fab: false,
      body: `<section style="padding:28px 2px">
        <button class="icon-btn" data-action="goto" data-to="welcome" aria-label="Back">${ic('back')}</button>
        <h1 style="margin-top:18px">Create your account</h1>
        <p class="muted">Takes 30 seconds. You can add the rest later, whenever you want.</p>
        <form data-form="signup" novalidate>
          <label class="field"><span class="field-label">Pick a fake name that doesn't show who you are ${infoBtn('username')}</span>
            <input type="text" name="username" maxlength="20" placeholder="e.g. CosmicMango42" value="${esc(d.username)}" autocomplete="username"></label>
          <div class="row" style="margin:-6px 0 16px"><div class="chips wrap" style="flex:1">${d.suggestions.map((n) => `<button type="button" class="chip" data-action="use-name" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
            <button type="button" class="icon-btn" data-action="more-names" aria-label="More name ideas">${ic('refresh', 'sm')}</button></div>
          <div class="field-label">Choose an avatar</div>
          <div class="avatar-grid" style="margin-bottom:16px">${D.avatars.map((a) => `<button type="button" class="${a === d.avatar ? 'on' : ''}" data-action="pick-avatar" data-a="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
          <label class="field"><span class="field-label">Your age ${infoBtn('age')}</span><input type="number" name="age" min="10" max="99" inputmode="numeric" value="${esc(d.age)}"></label>
          <label class="field"><span class="field-label">Password ${infoBtn('password')}</span>
            <span class="pw"><input type="password" name="password" autocomplete="new-password"><button type="button" data-action="show-pw" aria-label="Show password">${ic('eye')}</button></span></label>
          <div class="err" id="err"></div>
          <button class="btn block" type="submit">Create account</button>
          <p class="center small muted" style="margin-top:14px">Already have an account? <a href="#/login">Log in</a></p>
        </form></section>`
    };
  };

  VIEWS.login = () => ({
    title: null, nav: false, fab: false,
    body: `<section class="welcome" style="justify-content:flex-start;padding-top:28px">
      <button class="icon-btn" data-action="goto" data-to="welcome" aria-label="Back">${ic('back')}</button>
      <h1 style="margin-top:18px">Welcome back</h1>
      <form data-form="login" novalidate>
        <label class="field"><span class="field-label">Your fake name</span><input type="text" name="username" autocomplete="username" value="${esc(S.account?.username || '')}"></label>
        <label class="field"><span class="field-label">Password</span><span class="pw"><input type="password" name="password" autocomplete="current-password"><button type="button" data-action="show-pw" aria-label="Show password">${ic('eye')}</button></span></label>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Log in</button>
        <p class="center small" style="margin-top:14px"><button type="button" class="link" data-action="forgot">Forgot password?</button></p>
        <p class="center small muted">New here? <a href="#/signup">Create an account</a></p>
      </form></section>`
  });

  /* ---------- Feed (short videos) ---------- */
  const allClips = () => [...tempClips, ...S.videos].filter((v) => !isBlocked(v.author));
  const findClip = (id) => allClips().find((v) => v.id === id);
  function reelHTML(v) {
    const src = v.src || `media/${v.file}.mp4`;
    const poster = v.src ? '' : `media/${v.file}.jpg`;
    return `<section class="reel" data-id="${esc(v.id)}">
      <video src="${esc(src)}" ${poster ? `poster="${poster}"` : ''} muted loop playsinline preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback"></video>
      <div class="shade"></div>
      <div class="burst">${ic('heart')}</div>
      <div class="paused hidden">${ic('play')}</div>
      <div class="meta"><div class="who"><div class="avatar">${v.avatar}</div>${esc(v.author)}</div><p>${esc(v.caption)}</p><span class="tag">${esc(v.tag)}</span></div>
      <div class="side">
        <button class="${v.liked ? 'liked' : ''}" data-action="vlike" data-id="${esc(v.id)}" aria-label="Like"><span class="circle">${ic('heart')}</span><span class="n">${v.likes}</span></button>
        <button data-action="vcomments" data-id="${esc(v.id)}" aria-label="Comments"><span class="circle">${ic('chat')}</span><span class="c">${v.comments.length}</span></button>
        <button data-action="vskip" aria-label="Skip"><span class="circle">${ic('down')}</span>Skip</button>
        <button data-action="vmore" data-id="${esc(v.id)}" aria-label="More options"><span class="circle">${ic('more')}</span></button>
      </div></section>`;
  }
  let feedObserver = null;
  VIEWS.feed = () => ({
    title: null, mode: 'feed',
    body: `<div class="feed-top"><div class="logo">ama<b>2k</b></div>
        <label class="icon-btn" aria-label="Post a clip">${ic('plus')}<input type="file" accept="video/*" hidden data-input="clip"></label></div>
      <div class="feed" id="feed">${allClips().map(reelHTML).join('')}
        <section class="end-card"><h2>You're all caught up</h2><p class="muted">Come back later for more, or find your people in Groups.</p>
        <button class="btn" data-action="feed-restart">Watch again</button><a class="btn soft" href="#/groups">Explore groups</a></section></div>`,
    after: () => {
      feedObserver?.disconnect();
      feedObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
        const vid = e.target.querySelector('video'); if (!vid) return;
        if (e.isIntersecting) { vid.play().catch(() => {}); e.target.querySelector('.paused').classList.add('hidden'); } else vid.pause();
      }), { threshold: 0.6 });
      $$('.reel').forEach((r) => feedObserver.observe(r));
      if (A_().firstRun) {
        A_().firstRun = false; save();
        modal(`<h2>Welcome, ${esc(A_().username)}</h2>
          <p class="muted">Swipe up to skip, double-tap to like. When you need support, it's always in the <b>Support</b> tab or the <b>Get help</b> button.</p>
          <div class="note">${ic('user')}<span>You can finish your profile (emergency contact, interests and more) whenever you like in <b>Me</b>.</span></div>
          <button class="btn block" data-action="close">Start watching</button>
          <button class="btn soft block" style="margin-top:8px" data-action="goto" data-to="complete">Finish my profile now</button>`);
      }
    }
  });
  function updateReel(v) {
    const r = $(`.reel[data-id="${CSS.escape(v.id)}"]`); if (!r) return;
    const b = r.querySelector('[data-action=vlike]'); b.classList.toggle('liked', v.liked); b.querySelector('.n').textContent = v.likes;
    r.querySelector('.c').textContent = v.comments.length;
  }
  function likeClip(v, burstEl) {
    if (!v.liked) { v.liked = true; v.likes++; if (burstEl) { burstEl.classList.remove('go'); void burstEl.offsetWidth; burstEl.classList.add('go'); } }
    else if (!burstEl) { v.liked = false; v.likes--; }
    if (!v.temp) save();
    updateReel(v);
  }
  let lastTap = { id: null, t: 0, timer: null };
  function onReelTap(reel) {
    const id = reel.dataset.id; const now = Date.now();
    if (lastTap.id === id && now - lastTap.t < 300) {
      clearTimeout(lastTap.timer); lastTap = { id: null, t: 0 };
      const v = findClip(id); if (v) likeClip(v, reel.querySelector('.burst'));
      return;
    }
    lastTap = { id, t: now, timer: setTimeout(() => {
      const vid = reel.querySelector('video');
      if (vid.paused) { vid.play().catch(() => {}); reel.querySelector('.paused').classList.add('hidden'); } else { vid.pause(); reel.querySelector('.paused').classList.remove('hidden'); }
    }, 300) };
  }
  function clipComments(v) {
    modal(`<h2>Comments</h2>
      ${v.comments.length ? v.comments.map((c) => `<div class="comment"><div class="avatar sm">${c.avatar}</div><div class="bubble"><b>${esc(c.author)}</b>${esc(c.text)}</div></div>`).join('') : '<p class="muted small">No comments yet. Say something nice.</p>'}
      <form class="inline-form" data-form="vcomment" data-id="${esc(v.id)}"><input type="text" name="c" maxlength="300" placeholder="Add a comment…" aria-label="Comment"><button class="btn sm" type="submit">Post</button></form>`);
  }

  /* ---------- Chats + Ama AI ---------- */
  VIEWS.chats = () => {
    const lastAi = S.ai[S.ai.length - 1];
    const rows = S.friends.map((f) => {
      const m = (S.chats[f.username] || []).slice(-1)[0];
      return `<a class="chat-row" href="#/chat/${encodeURIComponent(f.username)}"><div class="avatar">${f.avatar}</div><div class="grow"><b>${esc(f.username)}</b><small>${m ? esc((m.from === 'me' ? 'You: ' : '') + m.text) : 'Say hi'}</small></div>${ic('chevron', 'sm')}</a>`;
    }).join('');
    return {
      title: 'Chats',
      actions: `<button class="icon-btn" data-action="goto" data-to="friends" aria-label="Add a friend">${ic('plus')}</button>`,
      body: `<div class="card" style="padding:4px 16px">
          ${S.aiEnabled ? `<a class="chat-row" href="#/ai"><div class="avatar ai">${ic('sparkle')}</div><div class="grow"><b>Ama AI <span class="tag blue">Optional</span></b><small>${lastAi ? esc(lastAi.text) : 'Chat with an AI any time, or just ignore it'}</small></div>${ic('chevron', 'sm')}</a>` : ''}
          ${rows}
          ${!rows ? `<div class="center" style="padding:22px 6px"><b>No chats yet</b><p class="small muted">Add friends with their unique code or fake name.</p><button class="btn sm" data-action="goto" data-to="friends">Add a friend</button></div>` : ''}
        </div>`
    };
  };

  VIEWS.ai = () => {
    if (!S.aiEnabled) { setTimeout(() => go('chats'), 0); return { title: '', body: '' }; }
    const sugg = ['I\'m stressed about exams', 'Give me a fun challenge', 'How do I handle a mean comment?', 'Recommend a chill song vibe'];
    return {
      title: 'Ama AI', back: true, nav: false, fab: false,
      actions: `<button class="icon-btn" data-action="ai-menu" aria-label="Options">${ic('more')}</button>`,
      body: `<div class="chat" id="chat">
          <div class="note">${ic('sparkle')}<span><b>Ama AI is optional.</b> It's an AI, not a person or a counsellor. Don't share personal details. In danger? Tap Get help.</span></div>
          ${S.ai.length ? '' : `<div class="chips wrap">${sugg.map((s) => `<button class="chip" data-action="ai-suggest" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
          ${S.ai.map((m) => `<div class="msg ${m.from === 'me' ? 'me' : 'ai'}">${esc(m.text)}${m.offline ? '<span class="from" style="margin-top:4px">Offline demo reply</span>' : ''}</div>`).join('')}
          ${aiBusy ? '<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span></div>' : ''}
        </div>`,
      composer: `<form class="composer" data-form="ai"><input type="text" name="m" placeholder="Message Ama AI…" autocomplete="off" maxlength="800" aria-label="Message"><button class="send" type="submit" aria-label="Send">${ic('send', 'sm')}</button></form>`,
      after: scrollChat
    };
  };

  VIEWS.friends = () => ({
    title: 'Add friends', back: true,
    body: `<div class="card center">
        <b>Your unique code</b>
        <div class="code-box" style="margin:10px 0">${esc(A_().code)}</div>
        <div class="row" style="justify-content:center"><button class="btn sm soft" data-action="copy-code">${ic('copy', 'sm')} Copy</button><button class="btn sm" data-action="share-code">${ic('send', 'sm')} Send to a friend</button></div>
        <p class="small muted" style="margin:10px 0 0">People can only find you with this code or your fake name.</p>
      </div>
      <form class="card" data-form="find-friend">
        <h3>Find a friend</h3>
        <div class="row"><input type="text" name="q" placeholder="Fake name or code (AMA-XXXX-XX)" aria-label="Fake name or unique code"><button class="btn sm" type="submit">Find</button></div>
        <div id="friend-result" style="margin-top:8px"></div>
      </form>
      ${S.friends.length ? `<div class="label">Your friends</div><div class="card" style="padding:4px 16px">${S.friends.map((f) => `<div class="list-item"><div class="avatar">${f.avatar}</div><div class="grow"><b>${esc(f.username)}</b><small>${esc(f.code)}</small></div><button class="icon-btn" data-action="user-menu" data-u="${esc(f.username)}" aria-label="Options">${ic('more')}</button></div>`).join('')}</div>`
        : '<p class="small muted center">Demo: try the code <b>AMA-K7Q2-M4</b> or the name <b>SunnyTaco</b>.</p>'}`
  });

  VIEWS.chat = (name) => {
    name = decodeURIComponent(name || '');
    const f = S.friends.find((x) => x.username === name);
    if (!f) { setTimeout(() => go('chats'), 0); return { title: '', body: '' }; }
    const msgs = S.chats[name] || [];
    const aiOn = S.aiEnabled && S.aiIn[name];
    return {
      title: `<span class="row"><span class="avatar sm">${f.avatar}</span>${esc(name)}</span>`, back: true, nav: false, fab: false, watermark: true,
      actions: `<button class="icon-btn" data-action="chat-menu" data-u="${esc(name)}" aria-label="Options">${ic('more')}</button>`,
      body: `<div class="chat" id="chat">
          <div class="msg sys">${ic('lock', 'sm')} Private chat. Personal info is hidden automatically and threats are blocked.</div>
          ${aiOn ? '<div class="msg sys">Ama AI is in this chat. Start a message with <b>@ama</b> to ask it something. It only reads messages that mention it.</div>' : ''}
          ${msgs.map((m) => m.from === 'me' ? `<div class="msg me">${esc(m.text)}</div>` : m.from === 'ai' ? `<div class="msg ai"><span class="from">Ama AI</span>${esc(m.text)}</div>` : m.from === 'sys' ? `<div class="msg sys">${esc(m.text)}</div>` : `<div class="msg them">${esc(m.text)}</div>`).join('')}
          ${aiBusy ? '<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span></div>' : ''}
        </div>`,
      composer: `<form class="composer" data-form="dm" data-u="${esc(name)}"><input type="text" name="m" placeholder="${aiOn ? 'Message… (type @ama to ask the AI)' : 'Message…'}" autocomplete="off" maxlength="600" aria-label="Message"><button class="send" type="submit" aria-label="Send">${ic('send', 'sm')}</button></form>`,
      after: scrollChat
    };
  };
  function scrollChat() { window.scrollTo(0, document.body.scrollHeight); }

  /* ---------- Support hub ---------- */
  function optRow(icon, title, sub, attrs, tint = '') {
    return `<button class="row-opt" ${attrs}><span class="tile ${tint}">${ic(icon)}</span><span class="grow"><b>${title}</b><small>${sub}</small></span><span class="end">${ic('chevron')}</span></button>`;
  }
  VIEWS.support = () => {
    const low = ['😔', '😢', '😡'].includes(S.mood);
    return {
      title: 'Support',
      body: `<div class="hello"><h1>Hey, ${esc(A_().username)}</h1><p class="muted" style="margin:0">How are you feeling today?</p></div>
        <div class="card"><div class="mood">${['😄', '🙂', '😐', '😔', '😢', '😡'].map((m) => `<button class="${S.mood === m ? 'on' : ''}" data-action="mood" data-m="${m}" aria-label="Mood ${m}">${m}</button>`).join('')}</div>
          ${low ? '<p class="small" style="margin:12px 0 0">That sounds hard. Pick something below, we\'re here.</p>' : ''}</div>
        <div class="label">What do you need right now?</div>
        ${optRow('headphones', 'Someone to listen', 'No advice unless you ask', 'data-action="goto" data-to="help/listen"')}
        ${optRow('edit', 'A place to vent', 'Let it out, zero judging', 'data-action="goto" data-to="vent"')}
        ${optRow('chat', 'Talk to someone', 'People who\'ve been there', 'data-action="goto" data-to="help/talk"')}
        ${optRow('badge', 'Talk to an expert', 'Trained listener or counsellor', 'data-action="goto" data-to="help/expert"')}
        <div class="label">More support</div>
        ${optRow('phone', 'Helplines & emergency numbers', 'Free and anonymous lines', 'data-action="goto" data-to="resources/help"', 'blue')}
        ${optRow('pin', 'Find help near you', 'Police, clinics, psychologists', 'data-action="goto" data-to="resources/help"', 'blue')}
        ${optRow('book', 'Stories from others', 'Real experiences, shared anonymously', 'data-action="goto" data-to="resources/stories"', 'blue')}
        ${S.aiEnabled ? optRow('sparkle', 'Chat with Ama AI', 'Optional. An AI, not a person', 'data-action="goto" data-to="ai"', 'mint') : ''}`
    };
  };

  /* ---------- Help Centre ---------- */
  const NEEDS = [['listen', 'headphones', 'Someone to listen', 'They\'ll mostly listen'], ['vent', 'edit', 'Vent it out', 'Let it out, no judging'], ['talk', 'chat', 'Talk to someone', 'Chat with people who\'ve been there'], ['expert', 'badge', 'Talk to an expert', 'Trained listener or counsellor']];
  VIEWS.help = (mode) => {
    if (mode && NEEDS.some((n) => n[0] === mode)) helpSel.mode = mode;
    const step = helpSel.mode ? 2 : 1;
    const bar = `<div class="steps"><i class="on"></i><i class="${step >= 2 ? 'on' : ''}"></i><i></i></div>`;
    const body = step === 1
      ? `${bar}<h1>What do you need?</h1><p class="muted">We'll match you with people going through the same thing.</p>
         ${NEEDS.map(([k, i, t, s]) => `<button class="row-opt" data-action="help-mode" data-k="${k}"><span class="tile">${ic(i)}</span><span class="grow"><b>${t}</b><small>${s}</small></span><span class="radio"></span></button>`).join('')}`
      : `${bar}<h1>What's it about?</h1><p class="muted">We'll match you with people going through the same thing.</p>
         ${D.topics.map((t) => `<button class="row-opt ${helpSel.topic === t.id ? 'sel' : ''}" data-action="help-topic" data-t="${t.id}"><span class="tile">${ic(t.icon)}</span><span class="grow"><b>${t.label}</b><small>${t.sub}</small></span><span class="radio"></span></button>`).join('')}
         <div class="note mint">${ic('lock')}<span>You stay anonymous. Only your fake name and avatar are shown, and personal info is hidden automatically.</span></div>
         <button class="btn block" data-action="match" ${helpSel.topic ? '' : 'disabled'}>Match me</button>
         <p class="center small" style="margin-top:10px"><button class="link" data-action="help-reset">Change what I need</button></p>`;
    return { title: 'Help Centre', back: true, centered: true, body };
  };

  VIEWS.room = (key) => {
    const r = rooms[key];
    if (!r) { setTimeout(() => go('help'), 0); return { title: '', body: '' }; }
    const aiOn = S.aiEnabled && r.ai;
    return {
      title: esc(topic(r.topic).label), back: true, nav: false, fab: false, watermark: true,
      actions: `${S.aiEnabled ? `<button class="icon-btn" data-action="room-ai" aria-label="Ama AI in this chat" style="${aiOn ? 'color:var(--pink)' : ''}">${ic('sparkle')}</button>` : ''}<button class="icon-btn" data-action="report" data-kind="help chat" data-t="${esc(key)}" aria-label="Report">${ic('flag')}</button><button class="icon-btn" data-action="leave-room" aria-label="Leave">${ic('logout')}</button>`,
      body: `<div class="chips wrap" style="margin-bottom:12px">${r.peers.map((p) => `<span class="tag ${p.expert ? 'mint' : 'plum'}">${p.avatar} ${esc(p.name)}${p.expert ? ' · trained' : ''}</span>`).join('')}</div>
        <div class="chat" id="chat">${r.msgs.map((m) => m.from === 'sys' ? `<div class="msg sys">${esc(m.text)}</div>` : m.from === 'me' ? `<div class="msg me">${esc(m.text)}</div>` : m.from === 'ai' ? `<div class="msg ai"><span class="from">Ama AI</span>${esc(m.text)}</div>` : `<div class="msg them"><span class="from">${m.avatar} ${esc(m.from)}</span>${esc(m.text)}</div>`).join('')}
        ${aiBusy ? '<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span></div>' : ''}</div>`,
      composer: `<form class="composer" data-form="room" data-key="${esc(key)}"><input type="text" name="m" placeholder="${aiOn ? 'Type how you feel… (@ama asks the AI)' : 'Type how you feel…'}" autocomplete="off" maxlength="600" aria-label="Message"><button class="send" type="submit" aria-label="Send">${ic('send', 'sm')}</button></form>`,
      after: scrollChat
    };
  };

  /* ---------- Vent Hub ---------- */
  function visiblePosts() {
    return S.posts.filter((p) => !isBlocked(p.author)).filter((p) => p.author === A_().username || p.visibility === 'everyone' || (p.visibility === 'friends' && isFriend(p.author))).sort((a, b) => b.time - a.time);
  }
  let ventPhoto = null;
  VIEWS.vent = () => {
    const posts = visiblePosts().filter((p) => feedFilter === 'all' || p.topic === feedFilter);
    return {
      title: 'Vent Hub', back: true,
      body: `<button class="card row" style="width:100%;text-align:left" data-action="compose"><span class="avatar">${A_().avatar}</span><span class="muted">What's on your mind?</span></button>
        <div class="chips" style="margin-bottom:14px"><button class="chip ${feedFilter === 'all' ? 'on' : ''}" data-action="feed-filter" data-c="all">All</button>${D.topics.map((t) => `<button class="chip ${feedFilter === t.id ? 'on' : ''}" data-action="feed-filter" data-c="${t.id}">${t.label}</button>`).join('')}</div>
        ${posts.length ? posts.map(postCard).join('') : '<div class="card center muted">Nothing here yet.</div>'}`
    };
  };
  function composeModal() {
    ventPhoto = null;
    const st = A_().settings;
    modal(`<h2>Vent it out</h2>
      <form data-form="vent" novalidate>
        <textarea name="text" maxlength="1200" placeholder="What's on your mind?" aria-label="Your post"></textarea>
        <div class="field-label" style="margin-top:12px">What's it about?</div>
        <div class="chips wrap" style="margin-bottom:12px">${D.topics.map((t) => `<label class="chip"><input type="radio" name="topic" value="${t.id}" hidden data-input="chip">${t.label}</label>`).join('')}</div>
        <div class="row" style="margin-bottom:6px"><label class="btn sm soft">${ic('image', 'sm')} Add a picture<input type="file" accept="image/*" hidden data-input="photo" data-target="vent"></label><span class="small muted" id="vent-photo-status"></span></div>
        <div id="vent-photo-rules" class="hidden">
          <label class="check"><input type="checkbox" name="photoOk"> This picture has <b>no faces</b> and isn't someone else's photo.</label>
          <label class="check"><input type="checkbox" name="sensitive"> Blur it, it may be upsetting.</label>
        </div>
        <div class="grid2" style="margin:10px 0">
          <label><span class="field-label small">Who can see</span><select name="visibility"><option value="everyone" ${st.visibility === 'everyone' ? 'selected' : ''}>Everyone</option><option value="friends" ${st.visibility === 'friends' ? 'selected' : ''}>Friends</option><option value="me" ${st.visibility === 'me' ? 'selected' : ''}>Only me</option></select></label>
          <label><span class="field-label small">Comments</span><select name="commentsMode"><option value="everyone" ${st.comments === 'everyone' ? 'selected' : ''}>Everyone</option><option value="friends" ${st.comments === 'friends' ? 'selected' : ''}>Friends</option><option value="off" ${st.comments === 'off' ? 'selected' : ''}>Off</option></select></label>
        </div>
        <label class="row between" style="margin:8px 0"><span><b class="small">Talk to an expert about this</b><br><span class="small muted">Optional. Only a verified counsellor sees it.</span></span><span class="switch"><input type="checkbox" name="expert" data-input="expert"><span></span></span></label>
        <div id="expert-box" class="hidden">
          <label class="field"><span class="field-label small">Anything the expert should know? <span class="opt">(optional)</span></span><textarea name="expertNote" maxlength="600" style="min-height:70px"></textarea></label>
          <label class="field"><span class="field-label small">How should they reach you?</span><select name="expertContact"><option value="inapp">In-app chat only (most private)</option><option value="call">Call me</option></select></label>
        </div>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Post</button>
      </form>`);
  }

  function mediaHTML(img, sensitive, key) {
    const src = imgSrc(img); if (!src) return '';
    if (sensitive && !revealed.has(key)) {
      const minor = Number(A_().age) < 18;
      return `<div class="media blurred"><img class="pic" src="${src}" alt=""><div class="veil">${ic('eyeoff', 'lg')}<b>Sensitive content</b>${minor ? '<span class="small">You can\'t view this at your age.</span>' : `<button class="btn sm soft" data-action="reveal" data-key="${esc(key)}">Tap to view</button>`}</div></div>`;
    }
    return `<div class="media"><img class="pic" src="${src}" alt="Shared picture"></div>`;
  }

  function postCard(p) {
    const mine = p.author === A_().username;
    const t = topic(p.topic);
    const canComment = mine || p.commentsMode === 'everyone' || (p.commentsMode === 'friends' && isFriend(p.author));
    const open = openComments.has(p.id);
    return `<article class="card">
      <div class="post-head"><div class="avatar">${p.avatar}</div>
        <div class="who"><b>${esc(p.author)}</b><small>${ago(p.time)}${mine ? ' · ' + ({ everyone: 'Everyone', friends: 'Friends', me: 'Only me' }[p.visibility]) : ''}</small></div>
        <span class="tag ${p.topic === 'family' || p.topic === 'school' ? 'blue' : ''}">${t.label}</span></div>
      <div class="post-text">${esc(p.text)}</div>
      ${p.image ? mediaHTML(p.image, p.sensitive, p.id) : ''}
      ${mine && p.expert ? '<p style="margin:10px 0 0"><span class="tag mint">An expert will reach out privately</span></p>' : ''}
      <div class="post-actions">
        <button class="act ${p.liked ? 'on' : ''}" data-action="like" data-id="${p.id}" aria-label="Like">${ic('heart', 'sm')} ${p.likes}</button>
        <button class="act" data-action="toggle-comments" data-id="${p.id}" aria-label="Comments">${ic('chat', 'sm')} ${p.comments.length}</button>
        <button class="act" data-action="post-menu" data-id="${p.id}" aria-label="More">${ic('more', 'sm')}</button>
        ${mine ? '' : `<button class="act right" data-action="talk-now" data-c="${p.topic}">Talk now</button>`}
      </div>
      ${open ? `<div>${p.comments.filter((x) => !isBlocked(x.author)).map((x) => `<div class="comment"><div class="avatar sm">${x.avatar}</div><div class="bubble"><b>${esc(x.author)}</b>${esc(x.text)}</div></div>`).join('') || '<p class="small muted" style="margin:10px 0 0">No responses yet.</p>'}
        ${canComment ? `<form class="inline-form" data-form="comment" data-id="${p.id}"><input type="text" name="c" maxlength="400" placeholder="Send some support…" aria-label="Write a response"><button class="btn sm" type="submit">Send</button></form>` : '<p class="small muted">Comments are limited on this post.</p>'}
      </div>` : ''}
    </article>`;
  }

  /* ---------- Resources ---------- */
  VIEWS.resources = (tab = 'help') => {
    let content = '';
    if (tab === 'help') {
      const loc = P_().location;
      content = `<div class="card" style="background:rgba(255,228,236,.9)"><h3>In danger right now?</h3><p class="small muted">These calls are free.</p>
          <div class="row wrap"><a class="btn sm help" href="tel:10111">${ic('phone', 'sm')} Police 10111</a><a class="btn sm help" href="tel:112">112</a><a class="btn sm soft" href="tel:116">Childline 116</a></div></div>
        <div class="label">Helplines</div>
        <div class="card" style="padding:4px 16px">${D.emergency.map((e) => `<div class="list-item"><div class="grow"><b>${esc(e.name)}</b><small>${esc(e.note)} · ${esc(e.tag)}</small></div><a class="btn sm soft" href="tel:${esc(e.number)}">${esc(e.display || e.number)}</a></div>`).join('')}</div>
        <div class="label">Find help near ${loc ? esc(loc) : 'you'}</div>
        ${D.nearby.map((n) => `<button class="row-opt" data-action="nearby" data-q="${esc(n.q)}"><span class="tile blue">${ic(n.icon)}</span><span class="grow"><b>${esc(n.label)}</b><small>Opens a map</small></span><span class="end">${ic('chevron')}</span></button>`).join('')}
        <div class="label">Someone threatening you?</div>
        <div class="card"><ol class="small" style="padding-left:18px;margin:0">
            <li><b>Don't pay</b> and don't send anything more.</li><li><b>Don't delete</b> the chat. Save it as proof.</li>
            <li><b>Block and report</b> them.</li><li><b>Tell an adult you trust</b>, or call Childline <a href="tel:116">116</a>.</li><li>It is <b>not your fault</b>.</li></ol>
          <a class="btn sm" href="#/group/extortion" style="margin-top:12px">Join the support group</a></div>
        <div class="label">Partner</div>
        <div class="card"><b>GRIT — Gender Rights in Tech</b><p class="small muted" style="margin:6px 0 10px">A South African organisation working against gender-based violence, including abuse online. Visit them to see the services and safety tools they offer.</p>
          <a class="btn sm soft" href="https://www.grit.org.za" target="_blank" rel="noopener noreferrer">Visit GRIT</a></div>`;
    } else if (tab === 'stories') {
      const posts = visiblePosts().filter((p) => p.author !== A_().username).filter((p) => storyFilter === 'all' || p.topic === storyFilter);
      content = `<div class="chips" style="margin-bottom:14px"><button class="chip ${storyFilter === 'all' ? 'on' : ''}" data-action="story-filter" data-c="all">All</button>${D.topics.map((t) => `<button class="chip ${storyFilter === t.id ? 'on' : ''}" data-action="story-filter" data-c="${t.id}">${t.label}</button>`).join('')}</div>
        ${posts.map(postCard).join('') || '<div class="card center muted">No stories in this topic yet.</div>'}
        <a class="btn block soft" href="#/vent">Share your own story</a>`;
    } else {
      const liked = visiblePosts().filter((p) => p.liked);
      const clips = S.videos.filter((v) => v.liked);
      content = `${clips.length ? `<div class="card row"><span class="tile" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--tint-pink);color:var(--pink)">${ic('video')}</span><span style="flex:1"><b>${clips.length} liked clip${clips.length > 1 ? 's' : ''}</b><br><span class="small muted">${clips.map((c) => esc(c.tag)).join(', ')}</span></span><a class="btn sm soft" href="#/feed">Watch</a></div>` : ''}
        ${liked.map(postCard).join('') || (clips.length ? '' : '<div class="card center"><b>Your library is empty</b><p class="small muted">Everything you like is saved here, just for you.</p></div>')}`;
    }
    return {
      title: 'Resources', back: true,
      body: `<div class="search">${ic('search', 'sm')}<input type="search" placeholder="Search experiences, help & numbers…" data-input="search" aria-label="Search"></div>
        <div id="search-results"></div>
        <div id="res-main"><div class="tabs" role="tablist">${[['help', 'Get help'], ['stories', 'Stories'], ['library', 'Library']].map(([k, l]) => `<button role="tab" class="${tab === k ? 'on' : ''}" data-action="goto" data-to="resources/${k}">${l}</button>`).join('')}</div>${content}</div>`
    };
  };
  function runSearch(q) {
    const box = $('#search-results'); const main = $('#res-main');
    q = q.trim().toLowerCase();
    if (!q) { box.innerHTML = ''; main.classList.remove('hidden'); return; }
    main.classList.add('hidden');
    const posts = visiblePosts().filter((p) => (p.text + ' ' + topic(p.topic).label).toLowerCase().includes(q));
    const lines = D.emergency.filter((e) => (e.name + ' ' + e.tag + ' ' + e.note).toLowerCase().includes(q));
    const extra = /(blackmail|extort|threat|leak|nude|pics)/.test(q);
    box.innerHTML = `${extra ? `<div class="note pink">${ic('alert')}<span><b>Being blackmailed?</b> Don't pay, save the chat, block & report, and tell someone you trust. <a href="#/group/extortion">Get support</a></span></div>` : ''}
      ${lines.length ? `<div class="card" style="padding:4px 16px">${lines.map((e) => `<div class="list-item"><div class="grow"><b>${esc(e.name)}</b><small>${esc(e.note)}</small></div><a class="btn sm soft" href="tel:${esc(e.number)}">${esc(e.display || e.number)}</a></div>`).join('')}</div>` : ''}
      <div class="label">Experiences (${posts.length})</div>
      ${posts.map(postCard).join('') || '<div class="card muted center">No experiences match that yet.</div>'}`;
  }

  /* ---------- Groups ---------- */
  function checkPending() {
    let changed = false;
    S.groups.forEach((g) => {
      if (g.status === 'pending' && Date.now() - g.pendingAt > 5000) { g.status = 'member'; g.members.push(A_().username); changed = true; toast('A moderator accepted you into ' + g.name); }
    });
    if (changed) save();
  }
  function groupRow(g) {
    const btn = g.status === 'member' ? `<a class="btn sm soft" href="#/group/${g.id}">Open</a>`
      : g.status === 'pending' ? '<span class="tag plum">Requested</span>'
        : `<button class="btn sm" data-action="join" data-g="${g.id}">${g.kind === 'fun' ? 'Join' : 'Request'}</button>`;
    return `<div class="row-opt" style="cursor:default"><span class="tile ${g.kind === 'fun' ? 'blue' : ''}">${ic(g.icon)}</span><span class="grow"><b>${esc(g.name)}</b><small>${g.members.length} members${g.kind === 'support' ? ' · private' : ''}</small></span>${btn}</div>`;
  }
  VIEWS.groups = () => {
    checkPending();
    return {
      title: 'Groups',
      body: `<div class="label" style="margin-top:4px">Fun communities</div>
        ${S.groups.filter((g) => g.kind === 'fun').map(groupRow).join('')}
        <div class="label">Support groups</div>
        <div class="note">${ic('lock')}<span>Only members can see posts. Moderators accept each request. No screenshots or resharing.</span></div>
        ${S.groups.filter((g) => g.kind === 'support').map(groupRow).join('')}`
    };
  };
  function joinGroup(gid) {
    const g = S.groups.find((x) => x.id === gid);
    if (g.kind === 'fun') { g.status = 'member'; g.members.push(A_().username); save(); toast('You joined ' + g.name); rerender(); return; }
    modal(`<h2>Join ${esc(g.name)}</h2><p class="small muted">A moderator reviews every request to keep strangers out. No documents needed.</p>
      <form data-form="join" data-g="${gid}"><div class="card flat"><b class="small">Group rules</b><ol class="small" style="padding-left:18px;margin:8px 0 0">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></div>
        <label class="check"><input type="checkbox" name="agree"> I agree to the rules</label>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Send request</button></form>`);
  }

  let groupPhoto = null;
  VIEWS.group = (gid) => {
    checkPending();
    const g = S.groups.find((x) => x.id === gid);
    if (!g) { setTimeout(() => go('groups'), 0); return { title: '', body: '' }; }
    if (g.status !== 'member') {
      return { title: esc(g.name), back: true,
        body: `<div class="card lock">${ic('lock', 'lg')}<h2 style="margin-top:8px">Members only</h2><p class="muted">Only members can see what's posted here.</p>
          ${g.status === 'pending' ? '<span class="tag plum">Request sent</span>' : `<button class="btn" data-action="join" data-g="${g.id}">${g.kind === 'fun' ? 'Join' : 'Request to join'}</button>`}</div>` };
    }
    const typeLabel = { positive: 'Positive vibes', question: 'Asking for advice', topic: 'Bonding topic' };
    return {
      title: esc(g.name), back: true, watermark: g.kind === 'support',
      actions: `<button class="icon-btn" data-action="group-menu" data-g="${g.id}" aria-label="Group options">${ic('more')}</button>`,
      body: `<p class="small muted" style="margin-top:-4px">${g.members.length} members · No screenshots, recording or resharing</p>
        ${g.modView ? modPanel(g) : ''}
        <form class="card" data-form="group-post" data-g="${g.id}" novalidate>
          <div class="chips wrap" style="margin-bottom:10px">
            <label class="chip on"><input type="radio" name="type" value="positive" checked hidden data-input="chip">Positive picture</label>
            <label class="chip"><input type="radio" name="type" value="question" hidden data-input="chip">Ask for advice</label>
            <label class="chip"><input type="radio" name="type" value="topic" hidden data-input="chip">Bonding topic</label></div>
          <textarea name="text" maxlength="800" placeholder="Share something…" aria-label="Group post" style="min-height:70px"></textarea>
          <div class="row" style="margin:8px 0"><label class="btn sm soft">${ic('image', 'sm')} Picture<input type="file" accept="image/*" hidden data-input="photo" data-target="group"></label><span class="small muted" id="group-photo-status"></span><span style="flex:1"></span><button class="btn sm" type="submit">Post</button></div>
          <div id="group-photo-rules" class="hidden"><label class="check"><input type="checkbox" name="photoOk"> This picture has <b>no faces</b> and isn't someone else's photo.</label></div>
          <div class="err" id="err"></div>
        </form>
        ${g.posts.filter((p) => !isBlocked(p.author)).map((p) => `<article class="card">
          <div class="post-head"><div class="avatar">${p.avatar}</div><div class="who"><b>${esc(p.author)}</b><small>${ago(p.time)}</small></div><span class="tag blue">${typeLabel[p.type] || ''}</span></div>
          <div class="post-text">${esc(p.text)}</div>
          ${p.image ? mediaHTML(p.image, p.sensitive, p.id) : ''}
          <div class="post-actions">
            <button class="act ${p.liked ? 'on' : ''}" data-action="glike" data-g="${g.id}" data-id="${p.id}">${ic('heart', 'sm')} ${p.likes}</button>
            <button class="act" data-action="toggle-comments" data-id="${p.id}">${ic('chat', 'sm')} ${p.comments.length}</button>
            ${p.author !== A_().username ? `<button class="act" data-action="report" data-kind="group post" data-t="${p.id}">${ic('flag', 'sm')}</button>` : ''}
          </div>
          ${openComments.has(p.id) ? `<div>${p.comments.filter((x) => !isBlocked(x.author)).map((x) => `<div class="comment"><div class="avatar sm">${x.avatar}</div><div class="bubble"><b>${esc(x.author)}</b>${esc(x.text)}</div></div>`).join('')}
            <form class="inline-form" data-form="gcomment" data-g="${g.id}" data-id="${p.id}"><input type="text" name="c" maxlength="400" placeholder="Add a comment…" aria-label="Write a comment"><button class="btn sm" type="submit">Send</button></form></div>` : ''}
        </article>`).join('')}`,
      after: () => { groupPhoto = null; }
    };
  };
  function modPanel(g) {
    return `<div class="card"><div class="row between"><h3 style="margin:0">Moderator tools</h3><span class="tag plum">Demo</span></div>
      <div class="label" style="margin-top:12px">Join requests</div>
      ${g.requests.length ? g.requests.map((r) => `<div class="list-item"><div class="avatar sm">${r.avatar}</div><div class="grow"><b>${esc(r.username)}</b></div><button class="btn sm" data-action="mod-accept" data-g="${g.id}" data-u="${esc(r.username)}">Accept</button><button class="btn sm soft" data-action="mod-decline" data-g="${g.id}" data-u="${esc(r.username)}">Decline</button></div>`).join('') : '<p class="small muted">No requests waiting.</p>'}
      <div class="label">Members</div>
      ${g.members.map((m) => `<div class="list-item"><div class="grow"><b>${esc(m)}</b></div>${m === A_().username ? '<span class="tag plum">You</span>' : `<button class="btn sm soft" data-action="mod-remove" data-g="${g.id}" data-u="${esc(m)}">Remove</button>`}</div>`).join('')}
      <div class="label">Group rules</div>
      <form data-form="mod-rules" data-g="${g.id}"><textarea name="rules" rows="5">${esc(g.rules.join('\n'))}</textarea><p class="small muted">One rule per line.</p><button class="btn sm" type="submit">Save rules</button></form></div>`;
  }

  /* ---------- Me / profile ---------- */
  VIEWS.me = () => {
    const a = A_(); const p = a.profile; const c = completion();
    return {
      title: 'Me',
      actions: `<button class="icon-btn" data-action="goto" data-to="settings" aria-label="Settings">${ic('settings')}</button>`,
      body: `<div class="card center">
          <div class="avatar lg" style="margin:4px auto 10px">${a.avatar}</div>
          <h2 style="margin:0">${esc(a.username)}</h2>
          <span class="tag plum" style="margin-top:6px">${esc(a.code)}</span>
          ${p.bio ? `<p style="margin:12px 0 0">${esc(p.bio)}</p>` : ''}
          ${p.interests.length ? `<div class="chips wrap" style="justify-content:center;margin-top:12px">${p.interests.map((i) => `<span class="chip">${esc(i)}</span>`).join('')}</div>` : ''}
        </div>
        ${c.done < c.total ? `<div class="card"><div class="row between"><b>Finish your profile</b><span class="small muted">${c.done} of ${c.total}</span></div>
          <div class="progress"><i style="width:${c.done / c.total * 100}%"></i></div>
          <p class="small muted">Add an emergency contact for the panic button, your interests and more. Only when you're ready.</p>
          <button class="btn sm" data-action="goto" data-to="complete">Continue</button></div>` : ''}
        ${optRow('users', 'Friends & your code', 'Add people with a code or fake name', 'data-action="goto" data-to="friends"', 'blue')}
        ${optRow('bookmark', 'My library', 'Everything you liked', 'data-action="goto" data-to="resources/library"', 'blue')}
        ${optRow('user', 'Edit profile', 'Avatar, interests, bio, emergency contact', 'data-action="goto" data-to="complete"', 'blue')}
        ${optRow('settings', 'Settings & privacy', 'Who sees your posts, blocked accounts', 'data-action="goto" data-to="settings"', 'blue')}
        <button class="btn soft block" data-action="logout" style="margin-top:6px">${ic('logout', 'sm')} Log out</button>`
    };
  };

  let otpDraft = null;
  VIEWS.complete = () => {
    const a = A_(); const p = a.profile;
    const done = (b) => b ? `<span class="tag mint">${ic('check', 'sm')} Done</span>` : '<span class="tag plum">Optional</span>';
    return {
      title: 'Your profile', back: true,
      body: `<p class="muted">Fill in what you want, when you want. Everything here is private unless it says otherwise.</p>
        <form class="card" data-form="p-emergency"><div class="row between"><h3 style="margin:0">Emergency contact ${infoBtn('emergency')}</h3>${done(p.emName && p.emPhone)}</div>
          <p class="small muted">Used by the panic button. Recommended.</p>
          <label class="field"><span class="field-label">Their name</span><input type="text" name="emName" placeholder="e.g. Aunt, Gogo, Coach" value="${esc(p.emName)}"></label>
          <label class="field"><span class="field-label">Their phone number</span><input type="tel" name="emPhone" inputmode="tel" value="${esc(p.emPhone)}"></label>
          <div class="err"></div><button class="btn sm" type="submit">Save</button></form>
        <form class="card" data-form="p-private"><div class="row between"><h3 style="margin:0">About you ${infoBtn('private')}</h3>${done(p.firstName)}</div>
          <p class="small muted">Private. Never shown to anyone.</p>
          <div class="grid2"><label class="field"><span class="field-label">First name</span><input type="text" name="firstName" value="${esc(p.firstName)}"></label>
          <label class="field"><span class="field-label">Last name</span><input type="text" name="lastName" value="${esc(p.lastName)}"></label></div>
          <label class="field"><span class="field-label">Town or suburb</span><input type="text" name="location" placeholder="e.g. Soweto" value="${esc(p.location)}"></label>
          <div class="err"></div><button class="btn sm" type="submit">Save</button></form>
        <form class="card" data-form="p-public"><div class="row between"><h3 style="margin:0">Interests & bio</h3>${done(p.interests.length)}</div>
          <p class="small muted">Shown on your profile.</p>
          <div class="field-label">Avatar</div>
          <div class="avatar-grid" style="margin-bottom:14px">${D.avatars.map((x) => `<button type="button" class="${x === a.avatar ? 'on' : ''}" data-action="edit-avatar" data-a="${x}">${x}</button>`).join('')}</div>
          <input type="hidden" name="avatar" value="${a.avatar}">
          <div class="chips wrap" style="margin-bottom:14px">${D.interests.map((x) => `<label class="chip ${p.interests.includes(x) ? 'on' : ''}"><input type="checkbox" name="interests" value="${esc(x)}" ${p.interests.includes(x) ? 'checked' : ''} hidden data-input="chipcheck">${esc(x)}</label>`).join('')}</div>
          <label class="field"><span class="field-label">Bio</span><textarea name="bio" maxlength="160" style="min-height:70px" placeholder="e.g. Music is my therapy. Always down for memes.">${esc(p.bio)}</textarea></label>
          <div class="err"></div><button class="btn sm" type="submit">Save</button></form>
        <form class="card" data-form="p-otp"><div class="row between"><h3 style="margin:0">Two-step verification ${infoBtn('otp')}</h3>${done(p.otpOn)}</div>
          ${p.otpOn ? `<p class="small muted">On. Codes go to •••${esc((p.otpTarget || '').slice(-3))}.</p><button class="btn sm soft" type="button" data-action="otp-off">Turn off</button>`
          : otpDraft ? `<p class="small muted">Enter the 6-digit code we sent.</p><div class="otp" style="margin-bottom:12px">${Array.from({ length: 6 }, (_, i) => `<input type="text" inputmode="numeric" data-otp="${i}" aria-label="Digit ${i + 1}" ${i === 0 ? 'autocomplete="one-time-code"' : ''}>`).join('')}</div><div class="err"></div><button class="btn sm" type="submit">Verify</button>`
            : `<p class="small muted">Get a one-time code by SMS when you log in.</p><label class="field"><span class="field-label">Phone number</span><input type="tel" name="target" inputmode="tel"></label><div class="err"></div><button class="btn sm" type="submit">Send code</button>`}
        </form>`
    };
  };

  VIEWS.settings = () => {
    const a = A_(); const st = a.settings;
    const opt = (name, val, cur, label) => `<button class="chip ${cur === val ? 'on' : ''}" data-action="setting" data-s="${name}" data-v="${val}">${label}</button>`;
    return {
      title: 'Settings', back: true,
      body: `<div class="card"><h3>Who can see my posts</h3><div class="chips wrap">${opt('visibility', 'everyone', st.visibility, 'Everyone')}${opt('visibility', 'friends', st.visibility, 'Friends')}${opt('visibility', 'me', st.visibility, 'Only me')}</div></div>
        <div class="card"><h3>Who can comment</h3><div class="chips wrap">${opt('comments', 'everyone', st.comments, 'Everyone')}${opt('comments', 'friends', st.comments, 'Friends')}${opt('comments', 'off', st.comments, 'No one')}</div></div>
        <div class="card"><label class="row between"><span><b>Ama AI</b><br><span class="small muted">Show the optional AI chat. Off hides it everywhere.</span></span><span class="switch"><input type="checkbox" data-input="ai-toggle" ${S.aiEnabled ? 'checked' : ''}><span></span></span></label></div>
        <div class="card"><h3>Sensitive content</h3><p class="small muted" style="margin:0">${Number(a.age) < 18 ? 'Sensitive pictures are always blurred and locked for members under 18.' : 'Sensitive pictures are blurred until you tap to view them.'}</p></div>
        <div class="card"><h3>Blocked accounts</h3><p class="small muted">They're never told. They can't see your profile or contact you.</p>
          ${S.blocked.length ? S.blocked.map((b) => `<div class="list-item"><div class="avatar sm">${b.avatar}</div><div class="grow"><b>${esc(b.username)}</b><small>Chat backup: ${b.backup.length} messages</small></div><button class="icon-btn" data-action="download-backup" data-u="${esc(b.username)}" aria-label="Download chat backup">${ic('download', 'sm')}</button><button class="btn sm soft" data-action="unblock" data-u="${esc(b.username)}">Unblock</button></div>`).join('') : '<p class="small muted" style="margin:0">Nobody blocked.</p>'}</div>
        <div class="card"><h3>My reports</h3>${S.reports.length ? S.reports.slice().reverse().map((r) => `<div class="list-item"><div class="grow"><b>${esc(r.reason)}</b><small>${esc(r.kind)} · ${ago(r.at)}</small></div><span class="tag plum">In review</span></div>`).join('') : '<p class="small muted" style="margin:0">No reports yet.</p>'}</div>
        <div class="note">${ic('info')}<span>Prototype: data stays in this browser. Other members, OTP codes and expert matching are simulated.</span></div>
        <button class="btn soft block" data-action="logout">${ic('logout', 'sm')} Log out</button>
        <button class="btn block help" style="margin-top:10px" data-action="delete-data">Delete my account from this device</button>`
    };
  };

  /* =====================================================================
     PANIC + HELP SHEET
     ===================================================================== */
  function helpSheet() {
    modal(`<h2>Get help</h2><p class="small muted">Your identity is never revealed.</p>
      <button class="panic" data-panic aria-label="Panic button: press and hold for 2 seconds"><span class="fill"></span>${ic('alert', 'lg')}<span>Panic button<small>Press and hold for 2 seconds</small></span></button>
      <div class="label">Or talk to someone</div>
      ${NEEDS.map(([k, i, t, s]) => `<button class="row-opt" data-action="goto" data-to="help/${k}"><span class="tile">${ic(i)}</span><span class="grow"><b>${t}</b><small>${s}</small></span><span class="end">${ic('chevron')}</span></button>`).join('')}
      <div class="row wrap"><a class="btn sm soft" href="tel:10111">${ic('phone', 'sm')} Police 10111</a><a class="btn sm soft" href="tel:116">Childline 116</a><a class="btn sm soft" href="#/resources/help">All numbers</a></div>`);
  }
  let panicTimer = null;
  function panicStart(btn) { btn.classList.add('holding'); panicTimer = setTimeout(() => { btn.classList.remove('holding'); activatePanic(); }, 2000); }
  function panicCancel() { clearTimeout(panicTimer); panicTimer = null; $('.panic.holding')?.classList.remove('holding'); }
  function activatePanic() {
    navigator.vibrate?.(300);
    const p = P_(); const hasContact = p.emName && p.emPhone;
    const msg = (loc) => `PANIC ALERT from Ama2K: ${p.firstName || A_().username} needs help now.${loc ? ' Location: ' + loc : ''}`;
    const smsHref = (loc) => `sms:${p.emPhone.replace(/[^\d+]/g, '')}?body=${encodeURIComponent(msg(loc))}`;
    modal(`<h2 style="color:#d93a63">Panic alert</h2><p>Stay where you feel safest. Choose what to do:</p>
      <a class="btn block help" href="tel:10111">${ic('phone', 'sm')} Call police 10111</a>
      ${hasContact ? `<a class="btn block" id="panic-sms" style="margin-top:10px" href="${esc(smsHref(''))}">Alert ${esc(p.emName)}</a><p class="small muted center" id="panic-loc" style="margin:6px 0 0">Getting your location to add to the alert…</p>`
        : `<button class="btn block soft" style="margin-top:10px" data-action="goto" data-to="complete">Add an emergency contact</button>`}
      <div class="row" style="margin-top:10px"><a class="btn soft" style="flex:1" href="tel:112">Call 112</a><a class="btn soft" style="flex:1" href="tel:116">Childline 116</a></div>
      <div class="note" style="margin-top:14px">${ic('info')}<span>Prototype: Ama2K opens your messaging app with the alert ready to send. A live app can send it automatically.</span></div>
      <button class="btn soft block" data-action="close">I'm safe now</button>`);
    if (hasContact && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const loc = `https://maps.google.com/?q=${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
        const a = $('#panic-sms'); if (a) a.href = smsHref(loc);
        const t = $('#panic-loc'); if (t) t.textContent = 'Your location is added to the alert.';
      }, () => { const t = $('#panic-loc'); if (t) t.textContent = 'Location not available. The alert will be sent without it.'; }, { timeout: 8000, maximumAge: 60000 });
    } else { const t = $('#panic-loc'); if (t) t.textContent = ''; }
  }

  /* =====================================================================
     ACTIONS
     ===================================================================== */
  const A = {
    back: () => (history.length > 1 ? history.back() : go('feed')),
    goto: (el) => { closeModal(); go(el.dataset.to); },
    close: () => closeModal(),
    info: (el) => modal(`<h2>Why we ask</h2><p>${esc(INFO[el.dataset.k])}</p><button class="btn block" data-action="close">Got it</button>`),
    'show-pw': (el) => { const i = el.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = ic(i.type === 'password' ? 'eye' : 'eyeoff'); },
    'more-names': () => { keepSignup(); signupDraft.suggestions = Array.from({ length: 4 }, genName); rerender(); },
    'use-name': (el) => { keepSignup(); signupDraft.username = el.dataset.n; rerender(); },
    'pick-avatar': (el) => { keepSignup(); signupDraft.avatar = el.dataset.a; $$('.avatar-grid button').forEach((b) => b.classList.toggle('on', b === el)); },
    forgot: () => modal(`<h2>Forgot password?</h2><p class="muted">In this prototype your account only lives on this device, so it can't be recovered. You can delete it and create a new one.</p><button class="btn block help" data-action="delete-data">Delete and start again</button><button class="btn soft block" style="margin-top:8px" data-action="close">Cancel</button>`),
    logout: () => { S.loggedIn = false; save(); closeModal(); rooms = {}; go('login'); },
    'delete-data': () => modal(`<h2>Delete your account?</h2><p class="muted">This removes everything about you from this device.</p><button class="btn block help" data-action="confirm-delete-data">Delete</button><button class="btn soft block" style="margin-top:8px" data-action="close">Cancel</button>`),
    'confirm-delete-data': () => { localStorage.removeItem(KEY); S = seed(); rooms = {}; signupDraft = null; closeModal(); go('welcome'); },

    'help-sheet': () => helpSheet(),
    mood: (el) => { S.mood = el.dataset.m; save(); rerender(); },
    'help-mode': (el) => { helpSel.mode = el.dataset.k; history.replaceState(null, '', '#/help/' + el.dataset.k); render(); },
    'help-topic': (el) => { helpSel.topic = el.dataset.t; rerender(); },
    'help-reset': () => { helpSel.mode = null; history.replaceState(null, '', '#/help'); render(); },
    'talk-now': (el) => { helpSel = { mode: 'talk', topic: el.dataset.c }; A.match(); },
    match: () => {
      const key = helpSel.mode + '-' + helpSel.topic + '-' + uid().slice(0, 4);
      const peers = helpSel.mode === 'expert' ? [] : D.directory.filter((p) => !isBlocked(p.username)).sort(() => Math.random() - 0.5).slice(0, 3).map((p) => ({ name: p.username, avatar: p.avatar }));
      peers.push({ name: helpSel.mode === 'expert' ? 'Counsellor Thandi' : 'PeerListener', avatar: '💗', expert: true });
      const intro = { listen: 'They\'re here to listen.', vent: 'Let it out, no judging.', talk: 'Everyone here has been through something similar.', expert: 'You\'re talking to someone with training.' }[helpSel.mode];
      rooms[key] = { mode: helpSel.mode, topic: helpSel.topic, peers, ai: false, msgs: [
        { from: 'sys', text: `You're in a private circle about "${topic(helpSel.topic).label}". ${intro} This chat isn't saved after you leave.` },
        { from: 'sys', text: 'Prototype: other members\' replies are simulated.' },
        { from: peers[peers.length - 1].name, avatar: '💗', text: helpSel.mode === 'expert' ? D.peerReplies.expert[0] : 'Hey, welcome. Take your time. What\'s been going on?' }
      ] };
      go('room/' + key);
    },
    'room-ai': () => {
      const [, k] = route(); const r = rooms[k]; if (!r) return;
      r.ai = !r.ai;
      r.msgs.push({ from: 'sys', text: r.ai ? 'You added Ama AI. Mention @ama to ask it something. It only reads messages that mention it.' : 'Ama AI left this chat.' });
      rerender(); scrollChat();
    },
    'leave-room': () => { const [, k] = route(); delete rooms[k]; toast('You left. The chat was not saved.'); go('support'); },

    'feed-filter': (el) => { feedFilter = el.dataset.c; rerender(); },
    'story-filter': (el) => { storyFilter = el.dataset.c; rerender(); },
    compose: () => composeModal(),
    like: (el) => {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      p.liked = !p.liked; p.likes += p.liked ? 1 : -1; save();
      if (p.liked) toast('Saved to your library');
      refreshAfterAction();
    },
    'toggle-comments': (el) => { const id = el.dataset.id; openComments.has(id) ? openComments.delete(id) : openComments.add(id); refreshAfterAction(); },
    reveal: (el) => { revealed.add(el.dataset.key); refreshAfterAction(); },
    'post-menu': (el) => {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      if (p.author === A_().username) modal(`<h2>Your post</h2><button class="row-opt" data-action="confirm-delete" data-id="${p.id}"><span class="tile">${ic('x')}</span><span class="grow"><b>Delete post</b><small>Removed for everyone</small></span></button>`);
      else userMenu(p.author, 'post', p.id);
    },
    'confirm-delete': (el) => { S.posts = S.posts.filter((p) => p.id !== el.dataset.id); save(); closeModal(); rerender(); },

    vlike: (el) => { const v = findClip(el.dataset.id); if (v) likeClip(v); },
    vcomments: (el) => { const v = findClip(el.dataset.id); if (v) clipComments(v); },
    vskip: (el) => { const next = el.closest('.reel').nextElementSibling; next?.scrollIntoView({ behavior: 'smooth' }); },
    vmore: (el) => { const v = findClip(el.dataset.id); if (!v) return; if (v.author === 'Ama2K' || v.temp) modal(`<h2>Clip</h2><button class="row-opt" data-action="report" data-kind="video" data-t="${esc(v.id)}"><span class="tile">${ic('flag')}</span><span class="grow"><b>Report</b><small>Anything that made you uncomfortable</small></span></button>`); else userMenu(v.author, 'video', v.id); },
    'feed-restart': () => { $('#feed').scrollTo({ top: 0, behavior: 'smooth' }); },

    report: (el) => reportModal(el.dataset.kind, el.dataset.t),
    block: (el) => blockModal(el.dataset.u),
    'user-menu': (el) => userMenu(el.dataset.u, 'user', el.dataset.u),
    'confirm-block': (el) => {
      const name = el.dataset.u;
      const who = D.directory.find((d) => d.username === name) || S.friends.find((f) => f.username === name) || { username: name, avatar: '🙂', code: '' };
      if (!isBlocked(name)) S.blocked.push({ username: name, avatar: who.avatar, code: who.code, at: Date.now(), backup: (S.chats[name] || []).slice() });
      S.friends = S.friends.filter((f) => f.username !== name);
      save(); closeModal();
      toast(name + ' is blocked. They won\'t be told. Your chat is backed up.');
      const [view] = route(); if (view === 'chat') go('chats'); else rerender();
    },
    unblock: (el) => { S.blocked = S.blocked.filter((b) => b.username !== el.dataset.u); save(); toast('Unblocked ' + el.dataset.u); rerender(); },
    'download-backup': (el) => {
      const b = S.blocked.find((x) => x.username === el.dataset.u); if (!b) return;
      const lines = ['Ama2K chat backup (evidence)', `With: ${b.username} ${b.code ? '(' + b.code + ')' : ''}`, `Blocked on: ${new Date(b.at).toLocaleString()}`, '',
        ...b.backup.filter((m) => m.from !== 'sys').map((m) => `[${new Date(m.at || b.at).toLocaleString()}] ${m.from === 'me' ? 'Me' : m.from === 'ai' ? 'Ama AI' : b.username}: ${m.text}`)];
      if (!b.backup.length) lines.push('(No messages)');
      const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
      const a = document.createElement('a'); a.href = url; a.download = `ama2k-evidence-${b.username}.txt`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    },
    nearby: (el) => {
      const loc = P_().location ? ' near ' + P_().location : ' near me';
      window.open('https://www.google.com/maps/search/' + encodeURIComponent(el.dataset.q + loc), '_blank', 'noopener');
    },

    join: (el) => joinGroup(el.dataset.g),
    'group-menu': (el) => {
      const g = S.groups.find((x) => x.id === el.dataset.g);
      modal(`<h2>${esc(g.name)}</h2>
        <button class="row-opt" data-action="show-rules" data-g="${g.id}"><span class="tile">${ic('book')}</span><span class="grow"><b>Group rules</b><small>Written by the moderators</small></span></button>
        <button class="row-opt" data-action="mod-toggle" data-g="${g.id}"><span class="tile">${ic('shield')}</span><span class="grow"><b>${g.modView ? 'Hide' : 'Show'} moderator tools</b><small>Demo: accept requests, remove members, edit rules</small></span></button>
        <button class="row-opt" data-action="leave-group" data-g="${g.id}"><span class="tile">${ic('logout')}</span><span class="grow"><b>Leave group</b><small>You can rejoin later</small></span></button>`);
    },
    'show-rules': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); modal(`<h2>Group rules</h2><ol style="padding-left:18px">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol><button class="btn block" data-action="close">Got it</button>`); },
    'leave-group': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.status = 'none'; g.members = g.members.filter((m) => m !== A_().username); save(); closeModal(); go('groups'); },
    'mod-toggle': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.modView = !g.modView; save(); closeModal(); rerender(); },
    'mod-accept': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.requests = g.requests.filter((r) => r.username !== el.dataset.u); g.members.push(el.dataset.u); save(); toast(el.dataset.u + ' accepted'); rerender(); },
    'mod-decline': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.requests = g.requests.filter((r) => r.username !== el.dataset.u); save(); toast('Request declined'); rerender(); },
    'mod-remove': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.members = g.members.filter((m) => m !== el.dataset.u); save(); toast(el.dataset.u + ' was removed'); rerender(); },
    glike: (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); const p = g.posts.find((x) => x.id === el.dataset.id); p.liked = !p.liked; p.likes += p.liked ? 1 : -1; save(); rerender(); },

    'copy-code': async () => { try { await navigator.clipboard.writeText(A_().code); toast('Code copied'); } catch (e) { toast('Your code: ' + A_().code); } },
    'share-code': async () => {
      const text = `Add me on Ama2K. My code is ${A_().code}`;
      if (navigator.share) { try { await navigator.share({ title: 'Ama2K', text }); } catch (e) { /* cancelled */ } } else { try { await navigator.clipboard.writeText(text); toast('Invite copied. Paste it to your friend.'); } catch (e) { toast(text); } }
    },
    'add-friend': (el) => {
      const d = D.directory.find((x) => x.username === el.dataset.u); if (!d || isFriend(d.username)) return;
      S.friends.push({ ...d });
      S.chats[d.username] = S.chats[d.username] || [{ from: 'sys', text: 'You are now friends. (Demo friends don\'t reply in this prototype.)', at: Date.now() }];
      save(); toast(d.username + ' added'); go('chat/' + encodeURIComponent(d.username));
    },
    'chat-menu': (el) => {
      const u = el.dataset.u;
      modal(`<h2>${esc(u)}</h2>
        ${S.aiEnabled ? `<label class="row-opt"><span class="tile mint">${ic('sparkle')}</span><span class="grow"><b>Ama AI in this chat</b><small>Optional. Answers only when you type @ama</small></span><span class="switch"><input type="checkbox" data-input="chat-ai" data-u="${esc(u)}" ${S.aiIn[u] ? 'checked' : ''}><span></span></span></label>` : ''}
        <button class="row-opt" data-action="report" data-kind="user" data-t="${esc(u)}"><span class="tile">${ic('flag')}</span><span class="grow"><b>Report</b><small>Anything that made you uncomfortable</small></span></button>
        <button class="row-opt" data-action="block" data-u="${esc(u)}"><span class="tile">${ic('block')}</span><span class="grow"><b>Block quietly</b><small>They won't know. Your chat is backed up as proof.</small></span></button>`);
    },
    'ai-menu': () => modal(`<h2>Ama AI</h2>
      <button class="row-opt" data-action="ai-clear"><span class="tile">${ic('x')}</span><span class="grow"><b>Clear this chat</b><small>Deletes your messages with Ama AI</small></span></button>
      <button class="row-opt" data-action="ai-off"><span class="tile">${ic('eyeoff')}</span><span class="grow"><b>Turn Ama AI off</b><small>Hides it everywhere. Turn it back on in Settings.</small></span></button>`),
    'ai-clear': () => { S.ai = []; save(); closeModal(); rerender(); },
    'ai-off': () => { S.aiEnabled = false; save(); closeModal(); toast('Ama AI is off. You can turn it on again in Settings.'); go('chats'); },
    'ai-suggest': (el) => sendToAI(el.dataset.t),

    setting: (el) => { A_().settings[el.dataset.s] = el.dataset.v; save(); toast('Saved'); rerender(); },
    'edit-avatar': (el) => { $$('[data-form=p-public] .avatar-grid button').forEach((b) => b.classList.toggle('on', b === el)); $('[data-form=p-public] [name=avatar]').value = el.dataset.a; },
    'otp-off': () => { P_().otpOn = false; save(); rerender(); }
  };

  function keepSignup() { const f = $('[data-form=signup]'); if (f) { signupDraft.username = f.username.value; signupDraft.age = f.age.value; } }
  function refreshAfterAction() { const s = $('[data-input=search]'); if (s && s.value.trim()) runSearch(s.value); else rerender(); }
  function userMenu(name, kind, target) {
    modal(`<h2>${esc(name)}</h2>
      <button class="row-opt" data-action="report" data-kind="${esc(kind)}" data-t="${esc(target)}"><span class="tile">${ic('flag')}</span><span class="grow"><b>Report</b><small>Anything that made you uncomfortable</small></span></button>
      <button class="row-opt" data-action="block" data-u="${esc(name)}"><span class="tile">${ic('block')}</span><span class="grow"><b>Block quietly</b><small>They won't know. Your chat is backed up as proof.</small></span></button>`);
  }
  function reportModal(kind, target) {
    const reasons = ['Hateful comments', 'Bullying or harassment', 'Blackmail or extortion', 'Posted my photo without consent', 'Sexual or explicit content', 'Threats or violence', 'Sharing personal info', 'Something else'];
    modal(`<h2>Report ${esc(kind)}</h2><p class="small muted">Reports are anonymous. Nobody will know it was you.</p>
      <form data-form="report" data-kind="${esc(kind)}" data-t="${esc(target)}">
        ${reasons.map((r, i) => `<label class="check"><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''}> ${esc(r)}</label>`).join('')}
        <label class="field" style="margin-top:10px"><span class="field-label small">Anything else? <span class="opt">(optional)</span></span><textarea name="details" maxlength="500" style="min-height:70px"></textarea></label>
        <button class="btn block" type="submit">Send report</button></form>`);
  }
  function blockModal(name) {
    modal(`<h2>Block ${esc(name)}?</h2>
      <ul class="small" style="padding-left:18px"><li>They <b>won't be told</b>, so there's no drama.</li><li>They can't see your profile or activity, or contact you.</li>
        <li>Your chat is <b>backed up</b> in Settings in case you need proof.</li><li>You can unblock any time.</li></ul>
      <button class="btn block help" data-action="confirm-block" data-u="${esc(name)}">Block</button><button class="btn soft block" style="margin-top:8px" data-action="close">Cancel</button>`);
  }

  /* ---------- AI sending ---------- */
  async function sendToAI(raw) {
    if (aiBusy) return;
    const text = safeText(raw); if (text === null) return;
    S.ai.push({ from: 'me', text }); aiBusy = true; save(); rerender(); scrollChat();
    const r = await askAI(S.ai);
    aiBusy = false; S.ai.push({ from: 'ai', text: r.text, offline: !!r.offline }); save();
    if (route()[0] === 'ai') { rerender(); scrollChat(); }
  }
  async function mentionAI(list, text, after) {
    if (!/@ama\b/i.test(text)) return;
    const q = text.replace(/@ama\b/ig, '').trim() || 'Hi';
    aiBusy = true; after();
    const r = await askAI([{ from: 'me', text: q }]);
    aiBusy = false; list.push({ from: 'ai', text: r.text + (r.offline ? ' (offline demo reply)' : ''), at: Date.now() }); save(); after();
  }

  /* ---------- photos & clips ---------- */
  async function readPhoto(file) {
    if (!file || !/^image\//.test(file.type)) { toast('Please choose a picture.'); return null; }
    if (file.size > 12 * 1024 * 1024) { toast('That picture is too big.'); return null; }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      if ('FaceDetector' in window) {
        try {
          const faces = await new window.FaceDetector({ fastMode: true }).detect(img);
          if (faces.length) { modal('<h2>Faces aren\'t allowed</h2><p>We found a face in this picture. To protect everyone, Ama2K doesn\'t allow photos of people, including you. Try your art, your pet or a sunset instead.</p><button class="btn block" data-action="close">Okay</button>'); return null; }
        } catch (e) { /* fall back to the checkbox pledge */ }
      }
      const sc = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.8); // re-encoding also strips location (EXIF) data
    } catch (e) { toast('Could not read that picture.'); return null; } finally { URL.revokeObjectURL(url); }
  }
  let pendingClip = null;
  function clipModal(file) {
    if (!file || !/^video\//.test(file.type)) return toast('Please choose a video.');
    if (file.size > 60 * 1024 * 1024) return toast('That video is too big (max 60 MB).');
    pendingClip = URL.createObjectURL(file);
    modal(`<h2>Post a clip</h2>
      <form data-form="clip" novalidate>
        <label class="field"><span class="field-label">Caption</span><input type="text" name="caption" maxlength="120" placeholder="Say something about it"></label>
        <div class="chips wrap" style="margin-bottom:12px">${['Fun', 'Music', 'Art', 'Sport', 'Wellbeing'].map((t, i) => `<label class="chip ${i === 0 ? 'on' : ''}"><input type="radio" name="tag" value="${t}" ${i === 0 ? 'checked' : ''} hidden data-input="chip">${t}</label>`).join('')}</div>
        <label class="check"><input type="checkbox" name="ok"> No faces of other people, no school uniforms or badges, no real names or numbers.</label>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Post clip</button>
        <p class="small muted center" style="margin-top:8px">Prototype: your clip only shows on this device until you refresh.</p></form>`);
  }

  /* =====================================================================
     FORMS
     ===================================================================== */
  const F = {
    signup: async (f) => {
      keepSignup();
      const name = (signupDraft.username || '').trim(); const age = Number(f.age.value); const pw = f.password.value;
      let e = '';
      if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) e = 'Your fake name needs 3–20 letters, numbers or _ (no spaces).';
      else if (/\d{4,}/.test(name)) e = 'Avoid long numbers in your name. They could be your birthday or phone number.';
      else if (D.directory.some((d) => d.username.toLowerCase() === name.toLowerCase())) e = 'That name is taken. Try one of the ideas.';
      else if (!age || age < 10 || age > 99) e = 'Please enter your age.';
      else if (age < 13) e = 'Ama2K is for ages 13 and up. You can call Childline on 116 any time, it\'s free.';
      else if (!pw) e = 'Please choose a password.';
      if (e) return err(e, f);
      S.account = {
        username: name, avatar: signupDraft.avatar, age, pw: await hashPw(pw), code: genCode(), createdAt: Date.now(), firstRun: true,
        settings: { visibility: 'everyone', comments: 'everyone' },
        profile: { firstName: '', lastName: '', location: '', emName: '', emPhone: '', interests: [], bio: '', otpOn: false, otpTarget: '' }
      };
      S.loggedIn = true; signupDraft = null; save(); go('feed');
    },
    login: async (f) => {
      const a = S.account;
      if (!a) return err('There\'s no account on this device yet. Create one first.', f);
      if (f.username.value.trim().toLowerCase() !== a.username.toLowerCase() || await hashPw(f.password.value) !== a.pw) return err('That fake name or password doesn\'t match.', f);
      if (a.profile.otpOn) {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        toast('Demo code: ' + code + ' (a live app sends this by SMS)', 9000);
        modal(`<h2>Enter your code</h2><p class="muted small">We sent a code to •••${esc(a.profile.otpTarget.slice(-3))}.</p><form data-form="login-otp" data-code="${code}"><div class="otp" style="margin-bottom:12px">${Array.from({ length: 6 }, (_, i) => `<input type="text" inputmode="numeric" data-otp="${i}" aria-label="Digit ${i + 1}">`).join('')}</div><div class="err" id="err"></div><button class="btn block" type="submit">Log in</button></form>`);
        return;
      }
      S.loggedIn = true; save(); go('feed');
    },
    'login-otp': (f) => {
      const code = $$('[data-otp]', f).map((i) => i.value).join('');
      if (code !== f.dataset.code) return err('That code doesn\'t match.', f);
      closeModal(); S.loggedIn = true; save(); go('feed');
    },

    ai: (f) => { const t = f.m.value; f.m.value = ''; sendToAI(t); },
    dm: (f) => {
      const name = f.dataset.u;
      const text = safeText(f.m.value); if (text === null) return;
      const list = (S.chats[name] = S.chats[name] || []);
      list.push({ from: 'me', text, at: Date.now() });
      f.m.value = ''; save(); rerender(); scrollChat();
      if (S.aiEnabled && S.aiIn[name]) mentionAI(list, text, () => { if (decodeURIComponent(route()[1] || '') === name) { rerender(); scrollChat(); } });
    },
    room: (f) => {
      const key = f.dataset.key; const r = rooms[key]; if (!r) return;
      const text = safeText(f.m.value); if (text === null) return;
      r.msgs.push({ from: 'me', text }); f.m.value = '';
      rerender(); scrollChat();
      if (S.aiEnabled && r.ai && /@ama\b/i.test(text)) { mentionAI(r.msgs, text, () => { if (route()[1] === key) { rerender(); scrollChat(); } }); return; }
      const peer = pick(r.peers.filter((p) => r.mode === 'expert' ? p.expert : true));
      setTimeout(() => {
        if (!rooms[key]) return;
        r.msgs.push({ from: peer.name, avatar: peer.avatar, text: pick(D.peerReplies[r.mode]) });
        if (route()[1] === key) { rerender(); scrollChat(); }
      }, 1200 + Math.random() * 1500);
    },

    vent: (f) => {
      const v = Object.fromEntries(new FormData(f));
      if (!v.text?.trim() && !ventPhoto) return err('Write something or add a picture first.', f);
      if (!v.topic) return err('Pick what it\'s about so the right people can support you.', f);
      if (ventPhoto && !f.photoOk.checked) return err('Please confirm your picture has no faces.', f);
      const text = v.text?.trim() ? safeText(v.text) : '';
      if (text === null) return;
      const p = { id: 'u' + uid(), author: A_().username, avatar: A_().avatar, topic: v.topic, text, time: Date.now(), image: ventPhoto, sensitive: !!f.sensitive?.checked, likes: 0, liked: false, comments: [], visibility: v.visibility, commentsMode: v.commentsMode, expert: !!f.expert.checked };
      S.posts.unshift(p);
      if (p.expert) { S.expertRequests.push({ postId: p.id, note: v.expertNote ? redact(v.expertNote).text : '', contact: v.expertContact, at: Date.now() }); toast('Request sent. A verified expert will reach out privately.'); }
      else toast('Posted. That took courage.');
      save(); ventPhoto = null; feedFilter = 'all'; closeModal(); go('vent');
    },
    comment: (f) => {
      const p = S.posts.find((x) => x.id === f.dataset.id); if (!p) return;
      const text = safeText(f.c.value); if (text === null) return;
      p.comments.push({ author: A_().username, avatar: A_().avatar, text }); save(); refreshAfterAction();
    },
    vcomment: (f) => {
      const v = findClip(f.dataset.id); if (!v) return;
      const text = safeText(f.c.value); if (text === null) return;
      v.comments.push({ author: A_().username, avatar: A_().avatar, text }); if (!v.temp) save();
      updateReel(v); clipComments(v);
    },
    clip: (f) => {
      if (!f.ok.checked) return err('Please confirm the clip follows the rules.', f);
      const caption = f.caption.value.trim() ? safeText(f.caption.value) : '';
      if (caption === null) return;
      tempClips.unshift({ id: 't' + uid(), temp: true, src: pendingClip, author: A_().username, avatar: A_().avatar, tag: new FormData(f).get('tag'), caption, likes: 0, liked: false, comments: [] });
      pendingClip = null; closeModal(); render(); toast('Your clip is posted');
    },
    report: (f) => {
      const v = Object.fromEntries(new FormData(f));
      S.reports.push({ id: uid(), kind: f.dataset.kind, target: f.dataset.t, reason: v.reason, details: v.details ? redact(v.details).text : '', at: Date.now() });
      save(); closeModal(); toast('Report sent anonymously. Our safety team will review it.');
    },
    join: (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      if (!f.agree.checked) return err('Please agree to the group rules.', f);
      g.status = 'pending'; g.pendingAt = Date.now(); save(); closeModal(); toast('Request sent. A moderator will review it.'); rerender();
      setTimeout(() => { checkPending(); if (['groups', 'group'].includes(route()[0])) rerender(); }, 5200);
    },
    'group-post': (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      const v = Object.fromEntries(new FormData(f));
      if (!v.text?.trim() && !groupPhoto) return err('Write something or add a picture.', f);
      if (groupPhoto && !f.photoOk.checked) return err('Please confirm your picture has no faces.', f);
      const text = v.text?.trim() ? safeText(v.text) : '';
      if (text === null) return;
      g.posts.unshift({ id: 'gp-' + uid(), author: A_().username, avatar: A_().avatar, type: v.type, text, image: groupPhoto, likes: 0, liked: false, comments: [], time: Date.now() });
      save(); groupPhoto = null; render(); toast('Posted to the group');
    },
    gcomment: (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g); const p = g.posts.find((x) => x.id === f.dataset.id);
      const text = safeText(f.c.value); if (text === null) return;
      p.comments.push({ author: A_().username, avatar: A_().avatar, text }); save(); rerender();
    },
    'mod-rules': (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      const rules = f.rules.value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (!rules.length) return toast('A group needs at least one rule.');
      g.rules = rules; save(); toast('Rules updated'); rerender();
    },
    'find-friend': (f) => {
      const q = f.q.value.trim(); let html = '';
      if (/\s/.test(q)) html = '<p class="small muted">For your safety, Ama2K never searches by real names. Use a fake name or a code.</p>';
      else if (q) {
        const d = D.directory.find((x) => x.username.toLowerCase() === q.toLowerCase() || x.code.toUpperCase() === q.toUpperCase());
        if (!d || isBlocked(d.username)) html = '<p class="small muted">No one found. Search only works with an exact fake name or code.</p>';
        else if (isFriend(d.username)) html = `<p class="small"><b>${esc(d.username)}</b> is already your friend.</p>`;
        else html = `<div class="list-item"><div class="avatar">${d.avatar}</div><div class="grow"><b>${esc(d.username)}</b><small>${esc(d.code)}</small></div><button type="button" class="btn sm" data-action="add-friend" data-u="${esc(d.username)}">Add</button></div>`;
      }
      $('#friend-result').innerHTML = html;
    },
    'p-emergency': (f) => {
      const name = f.emName.value.trim(); const phone = f.emPhone.value.trim();
      if (!name || !/^[+\d][\d\s-]{8,}$/.test(phone)) return err('Add their name and a valid phone number.', f);
      Object.assign(P_(), { emName: name, emPhone: phone }); save(); toast('Emergency contact saved'); rerender();
    },
    'p-private': (f) => { Object.assign(P_(), { firstName: f.firstName.value.trim(), lastName: f.lastName.value.trim(), location: f.location.value.trim() }); save(); toast('Saved. Only you can see this.'); rerender(); },
    'p-public': (f) => {
      const interests = $$('[name=interests]:checked', f).map((i) => i.value);
      const bio = f.bio.value.trim(); const r = redact(bio);
      if (r.found.length) return err('Your bio has your ' + r.found.join(', ') + '. Please remove it to stay safe.', f);
      Object.assign(P_(), { interests, bio }); A_().avatar = f.avatar.value; save(); toast('Profile updated'); rerender();
    },
    'p-otp': (f) => {
      if (!otpDraft) {
        const t = f.target.value.trim();
        if (!/^[+\d][\d\s-]{8,}$/.test(t)) return err('Please enter a valid phone number.', f);
        otpDraft = { target: t, code: String(Math.floor(100000 + Math.random() * 900000)) };
        toast('Demo code: ' + otpDraft.code + ' (a live app sends this by SMS)', 9000); rerender(); return;
      }
      const code = $$('[data-otp]', f).map((i) => i.value).join('');
      if (code !== otpDraft.code) return err('That code doesn\'t match.', f);
      Object.assign(P_(), { otpOn: true, otpTarget: otpDraft.target }); otpDraft = null; save(); toast('Two-step verification is on'); rerender();
    }
  };
  function err(m, form) {
    const e = (form && form.querySelector('.err')) || $('.modal .err') || $('#err');
    if (e) { e.textContent = m; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else toast(m);
  }

  /* =====================================================================
     EVENTS
     ===================================================================== */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (el && A[el.dataset.action]) { e.preventDefault(); A[el.dataset.action](el, e); return; }
    if (e.target.closest('a[href^="#/"]') && $('#modal')) closeModal();
    const reel = e.target.closest('.reel');
    if (reel && !e.target.closest('button, a, label')) onReelTap(reel);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]');
    if (!f || !F[f.dataset.form]) return;
    e.preventDefault(); F[f.dataset.form](f);
  });
  document.addEventListener('input', async (e) => {
    const t = e.target; const k = t.dataset.input;
    if (t.dataset.otp !== undefined) {
      const digits = t.value.replace(/\D/g, '');
      if (digits.length >= 6) { fillOtp(t.closest('form'), digits); return; }
      t.value = digits.slice(-1);
      if (t.value) t.closest('form').querySelector(`[data-otp="${Number(t.dataset.otp) + 1}"]`)?.focus();
      return;
    }
    if (!k) return;
    if (k === 'chip') $$(`[name="${t.name}"]`, t.form).forEach((r) => r.closest('.chip').classList.toggle('on', r.checked));
    if (k === 'chipcheck') t.closest('.chip').classList.toggle('on', t.checked);
    if (k === 'expert') $('#expert-box').classList.toggle('hidden', !t.checked);
    if (k === 'search') runSearch(t.value);
    if (k === 'ai-toggle') { S.aiEnabled = t.checked; save(); toast(t.checked ? 'Ama AI is on' : 'Ama AI is off'); }
    if (k === 'chat-ai') {
      const u = t.dataset.u; S.aiIn[u] = t.checked;
      (S.chats[u] = S.chats[u] || []).push({ from: 'sys', text: t.checked ? 'You added Ama AI. Type @ama to ask it something.' : 'Ama AI left this chat.', at: Date.now() });
      save(); closeModal(); rerender(); scrollChat();
    }
    if (k === 'clip') { clipModal(t.files[0]); t.value = ''; }
    if (k === 'photo') {
      const which = t.dataset.target; const status = $(`#${which}-photo-status`);
      status.textContent = 'Checking picture…';
      const data = await readPhoto(t.files[0]); t.value = '';
      if (which === 'vent') ventPhoto = data; else groupPhoto = data;
      status.textContent = data ? 'Picture added' : '';
      $(`#${which}-photo-rules`).classList.toggle('hidden', !data);
    }
  });
  function fillOtp(form, digits) {
    const boxes = $$('[data-otp]', form);
    digits.slice(0, 6).split('').forEach((d, i) => { boxes[i].value = d; });
    boxes[Math.min(digits.length, 6) - 1].focus();
  }
  document.addEventListener('paste', (e) => {
    if (e.target.dataset?.otp === undefined) return;
    e.preventDefault(); fillOtp(e.target.closest('form'), (e.clipboardData.getData('text') || '').replace(/\D/g, ''));
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.dataset?.otp !== undefined && e.key === 'Backspace' && !t.value) t.closest('form').querySelector(`[data-otp="${Number(t.dataset.otp) - 1}"]`)?.focus();
    if (e.key === 'Escape') closeModal();
    if (t.matches?.('[data-panic]') && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); panicStart(t); }
  });
  document.addEventListener('keyup', (e) => { if (e.target.matches?.('[data-panic]')) panicCancel(); });
  document.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-panic]'); if (b) { e.preventDefault(); panicStart(b); } });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => document.addEventListener(ev, (e) => { if (panicTimer && (ev !== 'pointerleave' || e.target.closest?.('[data-panic]'))) panicCancel(); }, true));
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-panic]')) e.preventDefault(); });

  /* ---------- privacy protections (deterrents) ----------
     A web page cannot fully stop screenshots or screen recording. These make it harder.
     The native app (see README) can block them for real on Android (FLAG_SECURE). */
  function shield(msg) { $('#shield-msg').textContent = msg || 'Ama2K is hidden while you\'re away, to protect everyone\'s privacy.'; $('#shield').classList.add('on'); }
  function unshield() { $('#shield').classList.remove('on'); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.loggedIn) shield(); });
  window.addEventListener('blur', () => { if (S.loggedIn) shield(); });
  window.addEventListener('focus', () => setTimeout(unshield, 150));
  $('#shield').addEventListener('click', unshield);
  document.addEventListener('contextmenu', (e) => { if (document.body.classList.contains('protect') && !e.target.closest('input, textarea')) e.preventDefault(); });
  ['copy', 'cut', 'dragstart'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (document.body.classList.contains('protect') && !e.target.closest?.('input, textarea')) { e.preventDefault(); toast('Copying and resharing are turned off to protect privacy.'); }
  }));
  document.addEventListener('keyup', (e) => { if (e.key === 'PrintScreen') { navigator.clipboard?.writeText('').catch(() => {}); shield('Screenshots are not allowed in Ama2K.'); } });
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'p') { e.preventDefault(); toast('Printing is turned off.'); }
    if (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) shield('Screenshots are not allowed in Ama2K.');
  });

  window.addEventListener('hashchange', () => { closeModal(); panicCancel(); render(); });
  render();
})();
