/* Ama2K — prototype app. Plain JavaScript, no build step.
   Data is kept only in this browser (localStorage). See README for what a real launch needs. */
(() => {
  'use strict';
  const D = window.AMA_DATA;
  const KEY = 'ama2k_v1';

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const uid = () => Math.random().toString(36).slice(2, 10);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cat = (id) => D.categories.find((c) => c.id === id) || D.categories[D.categories.length - 1];
  const ago = (t) => {
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return m + 'm ago';
    const h = Math.round(m / 60);
    return h < 24 ? h + 'h ago' : Math.round(h / 24) + 'd ago';
  };

  /* ---------- state ---------- */
  function seed() {
    const now = Date.now();
    return {
      v: 1,
      user: null,
      posts: D.posts.map((p) => ({ ...p, comments: p.comments.map((c) => ({ ...c })), liked: false, time: now - p.hoursAgo * 3600e3, visibility: 'everyone', commentsMode: 'everyone' })),
      groups: JSON.parse(JSON.stringify(D.groups)).map((g) => ({
        ...g, status: 'none', modView: false,
        posts: g.posts.map((p, i) => ({ ...p, id: 'gp-' + g.id + '-' + i, likes: Math.floor(Math.random() * 20) + 2, liked: false, time: now - (i + 1) * 5 * 3600e3 }))
      })),
      friends: [], blocked: [], chats: {}, reports: [], expertRequests: [], mood: null
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* ignore */ }
    return seed();
  }
  let S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Storage is full on this device. Try removing some photos.'); }
  }

  /* ---------- demo images (generated, no real photos) ---------- */
  function svgImg(a, b, e) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="310" cy="80" r="52" fill="#fff" opacity=".25"/><text x="200" y="185" font-size="96" text-anchor="middle">${e}</text></svg>`);
  }
  const DEMO_IMG = { 'demo-sensitive': svgImg('#ff5fa2', '#8b5cf6', '🙈'), 'demo-sunset': svgImg('#ff8a5c', '#8b5cf6', '🌅'), 'demo-art': svgImg('#2de2b0', '#3a86ff', '🎨') };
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
    const u = S.user;
    if (u) {
      [u.firstName, u.lastName].filter((n) => n && n.length > 1).forEach((n) => {
        const r = new RegExp('\\b' + escRe(n) + '\\b', 'gi');
        if (new RegExp('\\b' + escRe(n) + '\\b', 'i').test(out)) { found.add('real name'); out = out.replace(r, '•••'); }
      });
    }
    return { text: out, found: [...found] };
  }
  const THREAT = /(send (me )?(more )?(nudes|pics|pictures|photos|naked)|(i'?ll|i will|gonna|going to) (leak|post|share|expose|send|show) (your|ur|them|it)|pay (me|up)|or (else|everyone will see)|i have your (pics|photos|nudes|pictures|videos)|expose you)/i;

  /** Clean text before it is posted or sent. Returns cleaned text, or null if it must be blocked. */
  function safeText(raw) {
    const text = raw.trim();
    if (!text) return null;
    if (THREAT.test(text)) {
      modal(`<h2>🛑 Blackmail barrier</h2>
        <p>This message looks like a threat or a demand for pictures or money. Ama2K doesn't send messages like this.</p>
        <p class="muted small">If someone is doing this to <b>you</b>: don't pay, don't send more, save the chat, block and report them. You are not in trouble.</p>
        <div class="row"><a class="btn block" href="#/resources/help" data-action="close">See what to do</a><button class="btn ghost block" data-action="close">Go back</button></div>`);
      return null;
    }
    const r = redact(text);
    if (r.found.length) toast('🔒 We hid your ' + r.found.join(', ') + ' to keep you safe.');
    return r.text;
  }

  /* ---------- UI primitives ---------- */
  function toast(m, ms = 3400) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = m;
    $('#toast').append(t);
    setTimeout(() => t.remove(), ms);
  }
  function modal(html) {
    closeModal();
    const w = document.createElement('div');
    w.className = 'modal-wrap'; w.id = 'modal';
    w.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    w.addEventListener('click', (e) => { if (e.target === w) closeModal(); });
    document.body.append(w);
    const f = w.querySelector('input, textarea, button'); if (f) f.focus();
  }
  function closeModal() { $('#modal')?.remove(); }

  const INFO = {
    firstName: 'We ask for your real first name only to confirm you are a real person and to help you in an emergency. It is NEVER shown to anyone in Ama2K.',
    lastName: 'Your last name helps emergency services or your emergency contact identify you if you are in danger. It is never shown to other users.',
    age: 'Your age keeps you safe: younger members are protected from sensitive content and placed in age-appropriate spaces. Your age is never shown on your profile.',
    location: 'Your town or suburb lets us show help near you (police, clinics, psychologists) and helps responders reach you in an emergency. It is never shown on your profile.',
    id: 'Optional. Verifying your ID keeps groups free of fake accounts and adults pretending to be teens. No documents? No problem, you can still use Ama2K and get help. A birth certificate also works for groups.',
    password: 'A strong password stops anyone from getting into your account and reading your private chats. Use at least 10 characters with capitals, small letters, a number and a symbol.',
    emergency: 'If you are ever in danger and ask for help, this is the person we can contact. They never see your posts, groups or chats.',
    otp: 'Two-step verification means that even if someone steals your password, they can\'t log in without the one-time code (OTP) sent to you.',
    username: 'Your fake name is the only name people see. It protects you from bullies, stalkers and blackmail. Don\'t use your real name, nickname, birthday or school.'
  };
  const infoBtn = (k) => `<button type="button" class="info-btn" data-action="info" data-k="${k}" aria-label="Why do we ask this?">i</button>`;

  function genName() { return pick(D.nameParts.adj) + pick(D.nameParts.noun) + String(Math.floor(Math.random() * 90) + 10); }
  function genCode() {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const r = (n) => Array.from({ length: n }, () => c[Math.floor(Math.random() * c.length)]).join('');
    return `AMA-${r(4)}-${r(2)}`;
  }
  const isBlocked = (name) => S.blocked.some((b) => b.username === name);
  const isFriend = (name) => S.friends.some((f) => f.username === name);

  /* ---------- routing ---------- */
  function route() { return (location.hash.replace(/^#\/?/, '') || (S.user ? 'home' : 'welcome')).split('/'); }
  function go(p) { if (location.hash === '#/' + p) render(); else location.hash = '#/' + p; }

  let draft = null;      // sign-up in progress (memory only)
  let helpSel = { mode: 'listen', cat: null };
  let rooms = {};        // help-centre rooms live in memory only: they vanish when you leave
  const revealed = new Set();
  const openComments = new Set();
  let feedFilter = 'all';
  let storyFilter = 'all';

  const NAV = [
    { k: 'home', i: '🏠', l: 'Home' },
    { k: 'vent', i: '🌋', l: 'Vent Hub' },
    { k: 'groups', i: '🫂', l: 'Groups' },
    { k: 'resources', i: '🧭', l: 'Resources' },
    { k: 'profile', i: '😎', l: 'Me' }
  ];
  const NAV_OF = { home: 'home', vent: 'vent', groups: 'groups', group: 'groups', resources: 'resources', profile: 'profile', settings: 'profile', friends: 'profile', chat: 'profile', help: 'home', room: 'home' };

  function render(keepScroll) {
    const y = window.scrollY;
    const [view, arg] = route();
    if (!S.user && !['welcome', 'signup'].includes(view)) return go('welcome');
    if (S.user && ['welcome', 'signup'].includes(view) && !(draft && draft.step === 5)) return go('home');
    const fn = VIEWS[view] || VIEWS.home;
    const v = fn(arg);
    const top = v.title === null ? '' : `<header class="topbar">${v.back ? '<button class="icon-btn" data-action="back" aria-label="Go back">←</button>' : ''}${v.logo ? '<div class="logo title">Ama<span>2K</span></div>' : `<div class="title">${v.title}</div>`}${v.actions || ''}</header>`;
    const nav = v.nav === false ? '' : `<nav class="bottom-nav" aria-label="Main">${NAV.map((n) => `<a href="#/${n.k}" class="${NAV_OF[view] === n.k ? 'on' : ''}"><span class="i">${n.i}</span>${n.l}</a>`).join('')}</nav>`;
    const fab = v.fab === false || !S.user ? '' : '<button class="help-fab" data-action="help-sheet" aria-label="Get help now">🆘 Help</button>';
    const wm = v.watermark && S.user ? `<div class="watermark" aria-hidden="true">${Array(40).fill(esc(S.user.username + ' · ' + S.user.code + '        ')).join('').replace(/(.{120})/g, '$1\n')}</div>` : '';
    $('#app').innerHTML = top + v.body + nav + fab + (v.composer || '') + wm;
    document.body.classList.toggle('protect', !!S.user);
    window.scrollTo(0, keepScroll ? y : 0);
    if (v.after) v.after();
  }
  const rerender = () => render(true);

  /* =====================================================================
     VIEWS
     ===================================================================== */
  const VIEWS = {};

  /* ---------- Welcome ---------- */
  VIEWS.welcome = () => ({
    title: null, nav: false, fab: false,
    body: `<section class="hero">
      <div class="bigmoji">🦊💬🌈</div>
      <h1>Ama<span>2K</span></h1>
      <p class="muted">A safe space to vent, get help and find your people.<br>Always anonymous. Always kind.</p>
      <div class="feature-list">
        <div><span>🆘</span><b>Talk to someone</b>&nbsp;who's been through it</div>
        <div><span>🌋</span><b>Vent Hub</b>&nbsp;— post your thoughts, get support</div>
        <div><span>🫂</span><b>Private groups</b>&nbsp;for bullying, extortion & family</div>
        <div><span>🔒</span>Your real name, photo, school & number are <b>never shown</b></div>
      </div>
      <button class="btn block" data-action="start-signup">Join Ama2K ✨</button>
      <p class="small muted" style="margin-top:14px">In danger right now? Call <a href="tel:10111">10111</a> or <a href="tel:112">112</a>. Childline: <a href="tel:116">116</a></p>
    </section>`
  });

  /* ---------- Sign up ---------- */
  VIEWS.signup = () => {
    if (!draft) draft = { step: 1, interests: [], personality: [], avatar: pick(D.avatars), suggestions: Array.from({ length: 6 }, genName) };
    const d = draft;
    const steps = `<div class="steps">${[1, 2, 3, 4].map((i) => `<i class="${i <= d.step ? 'on' : ''}"></i>`).join('')}</div>`;
    let body = '';
    if (d.step === 1) {
      body = `${steps}<h1>Let's keep you safe 💜</h1>
      <p class="muted">This info is <b>private</b>. Nobody in the app will ever see it. Tap <b>i</b> to see why we ask.</p>
      <form data-form="signup1" novalidate>
        <label class="field"><span class="field-label">First name ${infoBtn('firstName')}</span><input type="text" name="firstName" autocomplete="given-name" value="${esc(d.firstName)}" required></label>
        <label class="field"><span class="field-label">Last name ${infoBtn('lastName')}</span><input type="text" name="lastName" autocomplete="family-name" value="${esc(d.lastName)}" required></label>
        <label class="field"><span class="field-label">Age ${infoBtn('age')}</span><input type="number" name="age" min="10" max="99" inputmode="numeric" value="${esc(d.age)}" required></label>
        <label class="field"><span class="field-label">Your location (town or suburb) ${infoBtn('location')}</span><input type="text" name="location" placeholder="e.g. Soweto, Johannesburg" value="${esc(d.location)}" required></label>
        <label class="field"><span class="field-label">ID number <span class="opt">(optional)</span> ${infoBtn('id')}</span><input type="text" name="idNumber" inputmode="numeric" maxlength="13" placeholder="13 digits" ${d.noDocs ? 'disabled' : ''}></label>
        <label class="check"><input type="checkbox" name="noDocs" ${d.noDocs ? 'checked' : ''} data-input="nodocs"> I don't have access to my documents right now. That's okay, you can still get help.</label>
        <p class="small muted">🔐 In this prototype your ID number is checked for format only and is never saved.</p>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Next →</button>
      </form>`;
    } else if (d.step === 2) {
      body = `${steps}<h1>Lock it down 🔐</h1>
      <form data-form="signup2" novalidate>
        <label class="field"><span class="field-label">Create a strong password ${infoBtn('password')}</span>
          <input type="password" name="password" autocomplete="new-password" data-input="pw" required>
          <div class="meter"><i id="pw-meter"></i></div>
          <ul class="pw-rules" id="pw-rules"></ul>
        </label>
        <label class="field"><span class="field-label">Confirm password</span><input type="password" name="password2" autocomplete="new-password" required></label>
        <h3 style="margin-top:18px">Emergency contact ${infoBtn('emergency')}</h3>
        <label class="field"><span class="field-label">Their name</span><input type="text" name="emName" placeholder="e.g. Aunt, Gogo, Coach" value="${esc(d.emName)}" required></label>
        <label class="field"><span class="field-label">Their phone number</span><input type="tel" name="emPhone" inputmode="tel" value="${esc(d.emPhone)}" required></label>
        <h3 style="margin-top:18px">Second check (OTP) ${infoBtn('otp')}</h3>
        <div class="chips" style="margin-bottom:10px">
          <label class="chip ${d.otpMethod !== 'email' ? 'on' : ''}"><input type="radio" name="otpMethod" value="sms" ${d.otpMethod !== 'email' ? 'checked' : ''} hidden data-input="otpm">📱 SMS</label>
          <label class="chip ${d.otpMethod === 'email' ? 'on' : ''}"><input type="radio" name="otpMethod" value="email" ${d.otpMethod === 'email' ? 'checked' : ''} hidden data-input="otpm">✉️ Email</label>
        </div>
        <label class="field"><span class="field-label" id="otp-label">${d.otpMethod === 'email' ? 'Your email' : 'Your phone number'}</span><input type="${d.otpMethod === 'email' ? 'email' : 'tel'}" name="otpTarget" value="${esc(d.otpTarget)}" required></label>
        <div class="err" id="err"></div>
        <div class="row"><button type="button" class="btn ghost" data-action="signup-back">←</button><button class="btn" style="flex:1" type="submit">Send my code →</button></div>
      </form>`;
    } else if (d.step === 3) {
      const t = d.otpTarget || '';
      body = `${steps}<h1>Enter your code 📩</h1>
      <p class="muted">We sent a 6-digit code to <b>•••${esc(t.slice(-3))}</b>.</p>
      <form data-form="signup3" novalidate>
        <div class="otp">${Array.from({ length: 6 }, (_, i) => `<input type="text" inputmode="numeric" data-otp="${i}" aria-label="Digit ${i + 1}" ${i === 0 ? 'autocomplete="one-time-code"' : ''}>`).join('')}</div>
        <div class="err center" id="err"></div>
        <button class="btn block" type="submit" style="margin-top:18px">Verify ✓</button>
        <p class="center small"><button type="button" class="act" data-action="resend-otp">Resend code</button></p>
      </form>`;
    } else if (d.step === 4) {
      body = `${steps}<h1>Your secret identity 🦸</h1>
      <form data-form="signup4" novalidate>
        <label class="field"><span class="field-label">Pick a fake name that does not show who you are ${infoBtn('username')}</span>
          <input type="text" name="username" maxlength="20" placeholder="e.g. CosmicMango42" value="${esc(d.username)}" required></label>
        <div class="row between" style="margin:-4px 0 8px"><span class="small muted">Ideas for you:</span><button type="button" class="act" data-action="more-names">🎲 More ideas</button></div>
        <div class="chips" style="margin-bottom:18px">${d.suggestions.map((n) => `<button type="button" class="chip" data-action="use-name" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <div class="field-label">Pick an avatar (never a real photo)</div>
        <div class="avatar-grid" style="margin-bottom:18px">${D.avatars.map((a) => `<button type="button" class="${a === d.avatar ? 'on' : ''}" data-action="pick-avatar" data-a="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
        <div class="field-label">What are you into?</div>
        <div class="chips" style="margin-bottom:18px">${D.interests.map((x) => `<button type="button" class="chip ${d.interests.includes(x) ? 'on' : ''}" data-action="toggle-interest" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div>
        <div class="field-label">What kind of person are you?</div>
        <div class="chips" style="margin-bottom:18px">${D.personality.map((x) => `<button type="button" class="chip mint ${d.personality.includes(x) ? 'on' : ''}" data-action="toggle-persona" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div>
        <label class="field"><span class="field-label">Short bio <span class="opt">(optional)</span></span><textarea name="bio" maxlength="160" placeholder="e.g. Music is my therapy 🎧 Always down for memes.">${esc(d.bio)}</textarea></label>
        <div class="card warn small"><b>Never shown on Ama2K:</b>
          <ul class="never"><li>Your real name</li><li>A real photo of you</li><li>Your school name</li><li>Your ID number</li><li>Your phone number</li><li>Your home address</li></ul></div>
        <div class="err" id="err"></div>
        <div class="row"><button type="button" class="btn ghost" data-action="signup-back">←</button><button class="btn" style="flex:1" type="submit">Create my account 🚀</button></div>
      </form>`;
    } else {
      body = `<section class="hero" style="padding-top:30px">
        <div class="avatar lg" style="margin:0 auto">${S.user.avatar}</div>
        <h1>Welcome, <span>${esc(S.user.username)}</span>!</h1>
        <p class="muted">This is your unique code. Share it <b>only</b> with friends you trust so they can add you.</p>
        <div class="code-box">${esc(S.user.code)}</div>
        <p class="small muted" style="margin-top:10px">Nobody can find you by your real name, ever.</p>
        <button class="btn block" data-action="finish-signup">Let's go →</button>
      </section>`;
    }
    return { title: null, nav: false, fab: false, body: `<div style="padding-top:22px"><div class="logo" style="margin-bottom:14px">Ama<span>2K</span></div>${body}</div>`, after: d.step === 2 ? updatePw : d.step === 3 ? () => $('[data-otp="0"]')?.focus() : null };
  };

  function pwChecks(p) {
    return [['10+ characters', p.length >= 10], ['A capital letter', /[A-Z]/.test(p)], ['A small letter', /[a-z]/.test(p)], ['A number', /\d/.test(p)], ['A symbol (!@#…)', /[^A-Za-z0-9]/.test(p)]];
  }
  function updatePw() {
    const inp = $('[name=password]'); if (!inp) return;
    const c = pwChecks(inp.value);
    const n = c.filter((x) => x[1]).length;
    const m = $('#pw-meter');
    m.style.width = (n / 5 * 100) + '%';
    m.style.background = n <= 2 ? 'var(--danger)' : n <= 4 ? 'var(--sun)' : 'var(--mint)';
    $('#pw-rules').innerHTML = c.map(([l, ok]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${l}</li>`).join('');
  }
  function sendOtp() {
    draft.otp = String(Math.floor(100000 + Math.random() * 900000));
    toast('📩 Demo OTP: ' + draft.otp + ' (a live app sends this by ' + (draft.otpMethod === 'email' ? 'email' : 'SMS') + ')', 9000);
  }

  /* ---------- Home ---------- */
  VIEWS.home = () => {
    const u = S.user;
    const moods = ['😄', '🙂', '😐', '😔', '😢', '😡'];
    const low = ['😔', '😢', '😡'].includes(S.mood);
    const latest = visiblePosts().slice(0, 2);
    return {
      logo: true,
      actions: '<a class="icon-btn" href="#/friends" aria-label="Friends">👥</a><a class="icon-btn" href="#/settings" aria-label="Settings">⚙️</a>',
      body: `<div class="card glow">
          <div class="row"><div class="avatar">${u.avatar}</div><div><b>Hey ${esc(u.username)} 👋</b><div class="small muted">How are you feeling right now?</div></div></div>
          <div class="mood" style="margin-top:12px">${moods.map((m) => `<button class="${S.mood === m ? 'on' : ''}" data-action="mood" data-m="${m}" aria-label="Mood ${m}">${m}</button>`).join('')}</div>
          ${low ? `<div class="card soft" style="margin:12px 0 0"><b>That sounds hard. Want to talk about it? 💜</b><div class="row" style="margin-top:10px"><a class="btn sm" href="#/help/listen">Someone to listen</a><a class="btn sm ghost" href="#/vent">Vent it out</a></div></div>` : ''}
        </div>
        <div class="section-title"><h2>What do you need right now?</h2></div>
        ${helpOptions()}
        <div class="section-title"><h2>Explore</h2></div>
        <div class="grid2">
          <a class="tile t-pink" href="#/vent"><span class="emoji">🌋</span><div><b>Vent Hub</b><br><small>Post it. Get support.</small></div></a>
          <a class="tile t-violet" href="#/groups"><span class="emoji">🫂</span><div><b>Groups</b><br><small>Private & verified</small></div></a>
          <a class="tile t-mint" href="#/resources"><span class="emoji">🧭</span><div><b>Resources</b><br><small>Help near you</small></div></a>
          <a class="tile t-sun" href="#/friends"><span class="emoji">👥</span><div><b>Friends</b><br><small>Add by code only</small></div></a>
        </div>
        <div class="section-title"><h2>Latest stories</h2><a href="#/vent" class="small">See all →</a></div>
        ${latest.map(postCard).join('')}`
    };
  };

  function helpOptions(sel) {
    const opts = [
      ['listen', '👂', 'Do you need someone to listen?', 'They\'ll just listen, no advice unless you ask'],
      ['vent', '🌋', 'Do you need to vent?', 'Let it all out, zero judging'],
      ['talk', '💬', 'Do you want to speak to someone?', 'Chat with people who\'ve been there'],
      ['expert', '🧑‍⚕️', 'Talk to someone with experience', 'A trained peer listener or counsellor']
    ];
    return opts.map(([k, e, t, s]) => `<button class="option ${sel === k ? 'on' : ''}" data-action="${sel !== undefined ? 'help-mode' : 'goto'}" data-to="help/${k}" data-k="${k}"><span class="e">${e}</span><span><b>${t}</b><br><span class="small muted">${s}</span></span></button>`).join('');
  }

  /* ---------- Help Centre ---------- */
  VIEWS.help = (mode) => {
    if (mode) helpSel.mode = mode;
    return {
      title: '🆘 Help Centre', back: true,
      body: `<p class="muted">We'll group you with people who are going through something similar, so you never feel alone.</p>
        <h3>1. What do you need?</h3>
        ${helpOptions(helpSel.mode)}
        <h3 style="margin-top:18px">2. What's it about?</h3>
        <div class="chips">${D.categories.map((c) => `<button class="chip ${helpSel.cat === c.id ? 'on' : ''}" data-action="help-cat" data-c="${c.id}">${c.emoji} ${c.label}</button>`).join('')}</div>
        <div class="card mint" style="margin-top:18px">
          <b>🔒 You stay anonymous</b>
          <p class="small muted" style="margin:6px 0 0">Only your fake name and avatar are shown. The Help button never reveals your personal information. Phone numbers, addresses, ID numbers, school names and real names are hidden automatically, and this chat is not saved after you leave.</p>
        </div>
        <button class="btn block" data-action="match" ${helpSel.cat ? '' : 'disabled'}>Match me with people 🤝</button>
        <p class="small muted center" style="margin-top:12px">In danger right now? <a href="tel:10111">Call 10111</a> · <a href="tel:116">Childline 116</a></p>`
    };
  };

  VIEWS.room = (key) => {
    const r = rooms[key];
    if (!r) { setTimeout(() => go('help'), 0); return { title: '', body: '' }; }
    const c = cat(r.cat);
    const modeLabel = { listen: 'Listening circle', vent: 'Vent circle', talk: 'Talk circle', expert: 'Talk to someone experienced' }[r.mode];
    return {
      title: `${c.emoji} ${modeLabel}`, back: true, nav: false, fab: false, watermark: true,
      actions: `<button class="icon-btn" data-action="report" data-kind="help chat" data-t="${esc(key)}" aria-label="Report">🚩</button><button class="icon-btn" data-action="leave-room" aria-label="Leave">🚪</button>`,
      body: `<div class="chips" style="margin-bottom:12px">${r.peers.map((p) => `<span class="tag ${p.expert ? 'mint' : 'violet'}">${p.avatar} ${esc(p.name)}${p.expert ? ' ✓ experienced' : ''}</span>`).join('')}</div>
        <div class="chat" id="chat">${r.msgs.map(msgHTML).join('')}</div>`,
      composer: `<form class="composer" data-form="room" data-key="${esc(key)}"><input type="text" name="m" placeholder="Type how you feel…" autocomplete="off" maxlength="600" aria-label="Message"><button class="btn sm" type="submit">Send</button></form>`,
      after: scrollChat
    };
  };
  function msgHTML(m) {
    if (m.from === 'sys') return `<div class="msg sys">${esc(m.text)}</div>`;
    if (m.from === 'me') return `<div class="msg me">${esc(m.text)}</div>`;
    return `<div class="msg them"><span class="from">${esc(m.avatar || '')} ${esc(m.from)}</span>${esc(m.text)}</div>`;
  }
  function scrollChat() { window.scrollTo(0, document.body.scrollHeight); const i = $('.composer input'); if (i) i.focus(); }

  /* ---------- Vent Hub ---------- */
  function visiblePosts() {
    return S.posts.filter((p) => !isBlocked(p.author)).filter((p) => p.author === S.user.username || p.visibility === 'everyone' || (p.visibility === 'friends' && isFriend(p.author))).sort((a, b) => b.time - a.time);
  }
  let ventPhoto = null;
  VIEWS.vent = () => {
    const posts = visiblePosts().filter((p) => feedFilter === 'all' || p.category === feedFilter);
    const st = S.user.settings;
    return {
      title: '🌋 Vent Hub',
      body: `<form class="card glow" data-form="vent" novalidate>
          <textarea name="text" maxlength="1200" placeholder="What's on your mind? Let it out… 💭" aria-label="Your vent"></textarea>
          <div class="chips" style="margin:10px 0">${D.categories.map((c) => `<label class="chip"><input type="radio" name="category" value="${c.id}" hidden data-input="chip">${c.emoji} ${c.label}</label>`).join('')}</div>
          <div class="row" style="margin-bottom:8px">
            <label class="btn sm ghost">📷 Add a picture<input type="file" accept="image/*" hidden data-input="photo" data-target="vent"></label>
            <span class="small muted" id="vent-photo-status"></span>
          </div>
          <div id="vent-photo-rules" class="hidden">
            <label class="check"><input type="checkbox" name="photoOk"> This picture has <b>no faces</b> (not mine, not anyone else's) and it is not someone else's photo.</label>
            <label class="check"><input type="checkbox" name="sensitive"> Blur it: this picture may be sensitive or upsetting.</label>
          </div>
          <div class="grid2" style="margin:8px 0">
            <label><span class="field-label small">👀 Who can see</span><select name="visibility"><option value="everyone" ${st.visibility === 'everyone' ? 'selected' : ''}>Everyone</option><option value="friends" ${st.visibility === 'friends' ? 'selected' : ''}>Friends only</option><option value="me" ${st.visibility === 'me' ? 'selected' : ''}>Only me</option></select></label>
            <label><span class="field-label small">💬 Comments</span><select name="commentsMode"><option value="everyone" ${st.comments === 'everyone' ? 'selected' : ''}>Everyone</option><option value="friends" ${st.comments === 'friends' ? 'selected' : ''}>Friends only</option><option value="off" ${st.comments === 'off' ? 'selected' : ''}>Turned off</option></select></label>
          </div>
          <label class="check"><input type="checkbox" name="expert" data-input="expert"> 🧑‍⚕️ I'd like to talk to an expert about this <span class="opt">(optional)</span></label>
          <div id="expert-box" class="card soft hidden" style="margin-top:8px">
            <p class="small muted">Your details go <b>only</b> to a verified counsellor. They are never posted.</p>
            <label class="field"><span class="field-label small">Tell the expert a bit more <span class="opt">(optional)</span></span><textarea name="expertNote" maxlength="600"></textarea></label>
            <label class="field"><span class="field-label small">How should they reach you?</span><select name="expertContact"><option value="inapp">In-app chat only (most private)</option><option value="call">Call my verified number</option><option value="emergency">Call me with my emergency contact</option></select></label>
            <label class="field"><span class="field-label small">Best time</span><select name="expertTime"><option>Any time</option><option>After school</option><option>Evening</option><option>Weekend</option></select></label>
          </div>
          <div class="err" id="err"></div>
          <button class="btn block" type="submit">Post my vent 🚀</button>
          <p class="small muted" style="margin:8px 0 0">No reshare button. No screenshots. Your real info is hidden automatically.</p>
        </form>
        <div class="chips" style="margin:6px 0 14px">
          <button class="chip ${feedFilter === 'all' ? 'on' : ''}" data-action="feed-filter" data-c="all">All</button>
          ${D.categories.map((c) => `<button class="chip ${feedFilter === c.id ? 'on' : ''}" data-action="feed-filter" data-c="${c.id}">${c.emoji} ${c.label}</button>`).join('')}
        </div>
        ${posts.length ? posts.map(postCard).join('') : '<div class="card center muted">No posts here yet. Be the first 💜</div>'}`,
      after: () => { ventPhoto = null; }
    };
  };

  function mediaHTML(img, sensitive, key) {
    const src = imgSrc(img); if (!src) return '';
    if (sensitive && !revealed.has(key)) {
      const minor = Number(S.user.age) < 18;
      return `<div class="media blurred"><img class="pic" src="${src}" alt=""><div class="veil"><div class="eye">🙈</div><b>Sensitive content</b>${minor ? '<span class="small">You can\'t view this at your age.</span>' : `<button class="btn sm ghost" data-action="reveal" data-key="${esc(key)}">👁 Tap to view</button>`}</div></div>`;
    }
    return `<div class="media"><img class="pic" src="${src}" alt="Shared picture"></div>`;
  }

  function postCard(p) {
    const mine = p.author === S.user.username;
    const c = cat(p.category);
    const canComment = mine || p.commentsMode === 'everyone' || (p.commentsMode === 'friends' && isFriend(p.author));
    const open = openComments.has(p.id);
    const vis = { everyone: '🌍 Everyone', friends: '👥 Friends', me: '🔒 Only me' }[p.visibility];
    return `<article class="card">
      <div class="post-head"><div class="avatar">${p.avatar}</div>
        <div class="who"><b>${esc(p.author)}${mine ? ' <span class="tag violet">You</span>' : ''}</b><span class="small muted">${ago(p.time)} · ${mine ? vis : ''} <span class="tag">${c.emoji} ${c.label}</span></span></div>
        ${mine ? '' : `<button class="btn sm mint" data-action="talk-now" data-c="${p.category}">💬 Talk now</button>`}
      </div>
      <div class="post-text">${esc(p.text)}</div>
      ${p.image ? mediaHTML(p.image, p.sensitive, p.id) : ''}
      ${mine && p.expert ? '<p style="margin:10px 0 0"><span class="tag mint">🧑‍⚕️ An expert will reach out to you privately</span></p>' : ''}
      <div class="post-actions">
        <button class="act ${p.liked ? 'liked' : ''}" data-action="like" data-id="${p.id}" aria-pressed="${p.liked}">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>
        <button class="act" data-action="toggle-comments" data-id="${p.id}">💬 ${p.comments.length}</button>
        ${mine ? `<button class="act" data-action="delete-post" data-id="${p.id}">🗑 Delete</button>` : `<button class="act" data-action="report" data-kind="post" data-t="${p.id}">🚩 Report</button><button class="act" data-action="block" data-u="${esc(p.author)}">🚫 Block</button>`}
      </div>
      ${open ? `<div class="comments">${p.comments.filter((x) => !isBlocked(x.author)).map((x, i) => `<div class="comment"><div class="avatar sm">${x.avatar}</div><div class="bubble"><b>${esc(x.author)}</b>${esc(x.text)}</div>${x.author !== S.user.username ? `<button class="act" data-action="report" data-kind="comment" data-t="${p.id}#${i}" aria-label="Report comment">🚩</button>` : ''}</div>`).join('') || '<p class="small muted">No responses yet.</p>'}
        ${canComment ? `<form class="comment-form" data-form="comment" data-id="${p.id}"><input type="text" name="c" maxlength="400" placeholder="Send some support…" aria-label="Write a response"><button class="btn sm" type="submit">Send</button></form>` : '<p class="small muted">💬 Comments are limited on this post.</p>'}
      </div>` : ''}
    </article>`;
  }

  /* ---------- Resources ---------- */
  VIEWS.resources = (tab = 'help') => {
    const tabs = [['help', '🆘 Get help'], ['stories', '📖 Stories'], ['library', '💜 Library']];
    let content = '';
    if (tab === 'help') {
      const loc = S.user.location || '';
      content = `<div class="card danger"><h3>🚨 In danger right now?</h3><p class="small">Call for help immediately. These calls are free.</p>
          <div class="row"><a class="btn danger" href="tel:10111">🚓 Police 10111</a><a class="btn danger" href="tel:112">📱 112</a><a class="btn danger" href="tel:10177">🚑 10177</a></div></div>
        <div class="section-title"><h2>📞 Emergency & anonymous lines</h2></div>
        <div class="card">${D.emergency.map((e) => `<div class="list-item"><div class="grow"><b>${esc(e.name)}</b><span class="small muted">${esc(e.note)}</span></div><span class="tag ${e.tag === 'Anonymous' ? 'mint' : e.tag === 'Emergency' ? 'pink' : 'sun'}">${esc(e.tag)}</span><a class="btn sm" href="tel:${esc(e.number)}">${esc(e.display || e.number)}</a></div>`).join('')}
          <p class="small muted" style="margin:8px 0 0">South African numbers.</p></div>
        <div class="section-title"><h2>📍 Find help near you</h2></div>
        <p class="small muted">Opens a map near ${loc ? '<b>' + esc(loc) + '</b>' : 'you'}. Your location is not shared with anyone in Ama2K.</p>
        <div class="grid2">${D.nearby.map((n, i) => `<button class="tile ${['t-violet', 't-pink', 't-mint', 't-sky'][i]}" data-action="nearby" data-q="${esc(n.q)}"><span class="emoji">${n.emoji}</span><b>${esc(n.label)}</b></button>`).join('')}</div>
        <div class="section-title"><h2>🛑 Blackmail barrier</h2></div>
        <div class="card warn">
          <b>Someone threatening to share your pics or info?</b>
          <ol class="small" style="padding-left:18px;margin:8px 0 0">
            <li><b>Don't pay</b> and don't send anything more.</li>
            <li><b>Don't delete</b> the chat. Save it as proof. Ama2K keeps a backup when you block.</li>
            <li><b>Block and report</b> them.</li>
            <li><b>Tell an adult you trust</b>, or call Childline <a href="tel:116">116</a> or the police <a href="tel:10111">10111</a>.</li>
            <li>It is <b>not your fault</b> and you are not in trouble.</li>
          </ol>
          <a class="btn sm" href="#/group/extortion" style="margin-top:10px">Join the support group →</a>
        </div>
        <div class="section-title"><h2>💜 Partner: GRIT</h2></div>
        <div class="card glow">
          <div class="row"><div class="avatar">💻</div><div><b>GRIT — Gender Rights in Tech</b><div class="small muted">Using technology to fight gender-based violence</div></div></div>
          <p class="small" style="margin-top:10px">GRIT is a South African organisation working against gender-based violence, including abuse that happens online. Visit them to see the services and safety tools they offer.</p>
          <a class="btn sm" href="https://www.grit.org.za" target="_blank" rel="noopener noreferrer">Visit GRIT ↗</a>
        </div>`;
    } else if (tab === 'stories') {
      const posts = visiblePosts().filter((p) => p.author !== S.user.username).filter((p) => storyFilter === 'all' || p.category === storyFilter);
      content = `<div class="chips" style="margin-bottom:14px"><button class="chip ${storyFilter === 'all' ? 'on' : ''}" data-action="story-filter" data-c="all">All</button>${D.categories.map((c) => `<button class="chip ${storyFilter === c.id ? 'on' : ''}" data-action="story-filter" data-c="${c.id}">${c.emoji} ${c.label}</button>`).join('')}</div>
        <a class="btn block sun" href="#/vent" style="margin-bottom:14px">✍️ Post your own story in the Vent Hub</a>
        ${posts.map(postCard).join('') || '<div class="card center muted">No stories in this topic yet.</div>'}`;
    } else {
      const liked = visiblePosts().filter((p) => p.liked);
      content = `<p class="muted small">Everything you ❤️ is saved here, just for you.</p>${liked.map(postCard).join('') || '<div class="card center"><div style="font-size:2.4rem">💜</div><b>Your library is empty</b><p class="small muted">Tap 🤍 on a story to save it here.</p></div>'}`;
    }
    return {
      title: '🧭 Resource Centre',
      body: `<div class="search" style="margin-bottom:12px"><input type="search" placeholder="Search experiences, help & numbers…" data-input="search" aria-label="Search"></div>
        <div id="search-results"></div>
        <div id="res-main"><div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" class="${tab === k ? 'on' : ''}" data-action="goto" data-to="resources/${k}">${l}</button>`).join('')}</div>${content}</div>`
    };
  };

  function runSearch(q) {
    const box = $('#search-results'); const main = $('#res-main');
    q = q.trim().toLowerCase();
    if (!q) { box.innerHTML = ''; main.classList.remove('hidden'); return; }
    main.classList.add('hidden');
    const posts = visiblePosts().filter((p) => (p.text + ' ' + cat(p.category).label).toLowerCase().includes(q));
    const lines = D.emergency.filter((e) => (e.name + ' ' + e.tag + ' ' + e.note).toLowerCase().includes(q));
    const near = D.nearby.filter((n) => n.label.toLowerCase().includes(q));
    const extra = /(blackmail|extort|threat|leak|nude|pics)/.test(q);
    box.innerHTML = `${extra ? '<div class="card warn"><b>🛑 Being blackmailed?</b> Don\'t pay, save the chat, block & report, and tell someone you trust. <a href="#/group/extortion">Get support →</a></div>' : ''}
      ${lines.length ? `<div class="card"><h3>📞 Helplines</h3>${lines.map((e) => `<div class="list-item"><div class="grow"><b>${esc(e.name)}</b><span class="small muted">${esc(e.note)}</span></div><a class="btn sm" href="tel:${esc(e.number)}">${esc(e.display || e.number)}</a></div>`).join('')}</div>` : ''}
      ${near.length ? `<div class="card"><h3>📍 Near you</h3><div class="chips">${near.map((n) => `<button class="chip" data-action="nearby" data-q="${esc(n.q)}">${n.emoji} ${esc(n.label)}</button>`).join('')}</div></div>` : ''}
      <h3 style="margin:16px 0 8px">Experiences (${posts.length})</h3>
      ${posts.map(postCard).join('') || '<div class="card muted center">No experiences match that yet. You could be the first to share 💜</div>'}`;
  }

  /* ---------- Groups ---------- */
  function checkPending() {
    let changed = false;
    S.groups.forEach((g) => {
      if (g.status === 'pending' && Date.now() - g.pendingAt > 5000) {
        g.status = 'member'; g.members.push(S.user.username); changed = true;
        toast('🎉 A moderator accepted you into ' + g.name);
      }
    });
    if (changed) save();
  }
  VIEWS.groups = () => {
    checkPending();
    return {
      title: '🫂 Groups',
      body: `<div class="card mint small">🔒 <b>Private & verified.</b> Only members inside a group can see its posts. Every member is verified. No screenshots, no screen recording, no resharing.</div>
        ${S.groups.map((g) => `<div class="card">
          <div class="row"><div class="avatar" style="font-size:1.6rem">${g.emoji}</div><div style="flex:1"><b>${esc(g.name)}</b><div class="small muted">👥 ${g.members.length} members · 🔒 Members only</div></div></div>
          <p class="small" style="margin:10px 0">${esc(g.desc)}</p>
          ${g.status === 'member' ? `<a class="btn block" href="#/group/${g.id}">Open group →</a>`
          : g.status === 'pending' ? '<button class="btn block ghost" disabled>⏳ Waiting for a moderator…</button>'
            : `<button class="btn block ghost" data-action="join" data-g="${g.id}">Request to join</button>`}
        </div>`).join('')}`
    };
  };

  function verifyModal(gid) {
    const g = S.groups.find((x) => x.id === gid);
    modal(`<h2>${g.emoji} Join ${esc(g.name)}</h2>
      <p class="small muted">To keep strangers out, moderators verify every member. Your documents are checked and then deleted. They are never shown to the group.</p>
      <form data-form="verify" data-g="${gid}" novalidate>
        <div class="card soft">
          <b>1. ID or birth certificate</b>
          <p class="small muted">Checked against Home Affairs records. No ID? A birth certificate works too.</p>
          <label class="btn sm ghost">📄 Upload document<input type="file" name="doc" accept="image/*,application/pdf" hidden data-input="docname"></label>
          <span class="small muted" id="doc-name"></span>
        </div>
        <div class="card soft">
          <b>2. Face age check</b>
          <p class="small muted">A quick selfie scan estimates your age range so adults can't pretend to be teens. The selfie is not saved or shown.</p>
          <button type="button" class="btn sm ghost" data-action="face-check">🤳 Start face check</button>
          <span class="small" id="face-status"></span>
        </div>
        <div class="card soft"><b>3. Group rules</b><ul class="small" style="padding-left:18px;margin:8px 0 0">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          <label class="check"><input type="checkbox" name="agree"> I agree to the rules</label></div>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Send join request</button>
        <p class="small muted center" style="margin-top:8px">Prototype: documents and selfies are not uploaded anywhere.</p>
      </form>`);
  }

  let groupPhoto = null;
  VIEWS.group = (gid) => {
    checkPending();
    const g = S.groups.find((x) => x.id === gid);
    if (!g) { setTimeout(() => go('groups'), 0); return { title: '', body: '' }; }
    if (g.status !== 'member') {
      return {
        title: `${g.emoji} ${esc(g.name)}`, back: true,
        body: `<div class="card lock"><div class="big">🔒</div><h2>Members only</h2><p class="muted">Only people who are members inside this group can see what's posted here.</p>
          ${g.status === 'pending' ? '<button class="btn ghost" disabled>⏳ Request sent</button>' : `<button class="btn" data-action="join" data-g="${g.id}">Request to join</button>`}</div>`
      };
    }
    const posts = g.posts.filter((p) => !isBlocked(p.author));
    const typeLabel = { positive: '🌈 Positive vibes', question: '❓ Asking for advice', topic: '💬 Bonding topic' };
    return {
      title: `${g.emoji} ${esc(g.name)}`, back: true, watermark: true,
      actions: `<button class="icon-btn" data-action="mod-toggle" data-g="${g.id}" aria-label="Moderator tools" title="Moderator tools (demo)">🛡</button>`,
      body: `<div class="card warn small">📵 Screenshots, screen recording and resharing are <b>not allowed</b> in this group. Your fake name is watermarked on the screen.</div>
        ${g.modView ? modPanel(g) : ''}
        <details class="card"><summary><b>📜 Group rules</b> <span class="small muted">(written by the moderators)</span></summary><ol class="small" style="padding-left:18px;margin:10px 0 0">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></details>
        <form class="card glow" data-form="group-post" data-g="${g.id}" novalidate>
          <div class="chips" style="margin-bottom:10px">
            <label class="chip on"><input type="radio" name="type" value="positive" checked hidden data-input="chip">🌈 Positive picture</label>
            <label class="chip"><input type="radio" name="type" value="question" hidden data-input="chip">❓ Ask for advice</label>
            <label class="chip"><input type="radio" name="type" value="topic" hidden data-input="chip">💬 Bonding topic</label>
          </div>
          <textarea name="text" maxlength="800" placeholder="Share something positive, ask a question, or start a topic to bond over…" aria-label="Group post"></textarea>
          <div class="row" style="margin:8px 0"><label class="btn sm ghost">📷 Add a picture<input type="file" accept="image/*" hidden data-input="photo" data-target="group"></label><span class="small muted" id="group-photo-status"></span></div>
          <div id="group-photo-rules" class="hidden"><label class="check"><input type="checkbox" name="photoOk"> This picture has <b>no faces</b> and is not someone else's photo.</label></div>
          <div class="err" id="err"></div>
          <button class="btn block" type="submit">Post to group</button>
        </form>
        ${posts.map((p) => `<article class="card">
          <div class="post-head"><div class="avatar">${p.avatar}</div><div class="who"><b>${esc(p.author)}</b><span class="small muted">${ago(p.time)} · <span class="tag violet">${typeLabel[p.type] || ''}</span></span></div></div>
          <div class="post-text">${esc(p.text)}</div>
          ${p.image ? mediaHTML(p.image, p.sensitive, p.id) : ''}
          <div class="post-actions">
            <button class="act ${p.liked ? 'liked' : ''}" data-action="glike" data-g="${g.id}" data-id="${p.id}">${p.liked ? '❤️' : '🤍'} ${p.likes}</button>
            <button class="act" data-action="toggle-comments" data-id="${p.id}">💬 ${p.comments.length}</button>
            ${p.author !== S.user.username ? `<button class="act" data-action="report" data-kind="group post" data-t="${p.id}">🚩 Report</button>` : ''}
          </div>
          ${openComments.has(p.id) ? `<div class="comments">${p.comments.filter((x) => !isBlocked(x.author)).map((x) => `<div class="comment"><div class="avatar sm">${x.avatar}</div><div class="bubble"><b>${esc(x.author)}</b>${esc(x.text)}</div></div>`).join('')}
            <form class="comment-form" data-form="gcomment" data-g="${g.id}" data-id="${p.id}"><input type="text" name="c" maxlength="400" placeholder="Give advice or support…" aria-label="Write a comment"><button class="btn sm" type="submit">Send</button></form></div>` : ''}
        </article>`).join('')}`,
      after: () => { groupPhoto = null; }
    };
  };

  function modPanel(g) {
    return `<div class="card glow"><h3>🛡 Moderator tools <span class="tag sun">Demo</span></h3>
      <h4 style="margin:12px 0 4px">Join requests</h4>
      ${g.requests.length ? g.requests.map((r) => `<div class="list-item"><div class="avatar sm">${r.avatar}</div><div class="grow"><b>${esc(r.username)}</b><span class="small ${r.verified ? '' : 'muted'}">${r.verified ? '✅ ID + face age verified' : '⏳ Verification not finished'}</span></div><button class="btn sm mint" data-action="mod-accept" data-g="${g.id}" data-u="${esc(r.username)}" ${r.verified ? '' : 'disabled'}>Accept</button><button class="btn sm ghost" data-action="mod-decline" data-g="${g.id}" data-u="${esc(r.username)}">Decline</button></div>`).join('') : '<p class="small muted">No requests waiting.</p>'}
      <h4 style="margin:12px 0 4px">Members</h4>
      ${g.members.map((m) => `<div class="list-item"><div class="grow"><b>${esc(m)}</b></div>${m === S.user.username ? '<span class="tag">You</span>' : `<button class="btn sm danger" data-action="mod-remove" data-g="${g.id}" data-u="${esc(m)}">Remove</button>`}</div>`).join('')}
      <h4 style="margin:12px 0 4px">Edit group rules</h4>
      <form data-form="mod-rules" data-g="${g.id}"><textarea name="rules" rows="5">${esc(g.rules.join('\n'))}</textarea><p class="small muted">One rule per line.</p><button class="btn sm" type="submit">Save rules</button></form>
    </div>`;
  }

  /* ---------- Friends ---------- */
  let friendResult = null;
  VIEWS.friends = () => ({
    title: '👥 Friends', back: true,
    body: `<div class="card glow center">
        <b>Your unique code</b>
        <div class="code-box" style="margin:10px 0">${esc(S.user.code)}</div>
        <div class="row" style="justify-content:center"><button class="btn sm" data-action="copy-code">📋 Copy</button><button class="btn sm ghost" data-action="share-code">📤 Send to a friend</button></div>
        <p class="small muted" style="margin:10px 0 0">People can only find you with this code or your fake name. Never your real name.</p>
      </div>
      <form class="card" data-form="find-friend">
        <h3>Add a friend</h3>
        <div class="row"><input type="text" name="q" placeholder="Username or code (AMA-XXXX-XX)" style="flex:1" aria-label="Username or unique code"><button class="btn sm" type="submit">Find</button></div>
        <div id="friend-result" style="margin-top:10px">${friendResult || ''}</div>
      </form>
      <div class="section-title"><h2>Your friends</h2></div>
      <div class="card">${S.friends.length ? S.friends.map((f) => `<div class="list-item"><div class="avatar">${f.avatar}</div><div class="grow"><b>${esc(f.username)}</b><span class="small muted">${esc(f.code)}</span></div>
        <a class="btn sm" href="#/chat/${encodeURIComponent(f.username)}">💬</a><button class="btn sm ghost" data-action="report" data-kind="user" data-t="${esc(f.username)}" aria-label="Report">🚩</button><button class="btn sm ghost" data-action="block" data-u="${esc(f.username)}" aria-label="Block">🚫</button></div>`).join('')
        : '<p class="muted small center" style="margin:0">No friends yet. Try the code <b>AMA-K7Q2-M4</b> or username <b>SunnyTaco</b> (demo).</p>'}</div>`
  });

  VIEWS.chat = (name) => {
    name = decodeURIComponent(name || '');
    const f = S.friends.find((x) => x.username === name);
    if (!f) { setTimeout(() => go('friends'), 0); return { title: '', body: '' }; }
    const msgs = S.chats[name] || [];
    return {
      title: `${f.avatar} ${esc(name)}`, back: true, nav: false, fab: false, watermark: true,
      actions: `<button class="icon-btn" data-action="chat-menu" data-u="${esc(name)}" aria-label="Options">⋯</button>`,
      body: `<div class="chat" id="chat"><div class="msg sys">🔒 Personal info is hidden automatically. Threats and blackmail are blocked. Screenshots are not allowed.</div>
        ${msgs.map((m) => msgHTML(m.from === 'me' ? m : { ...m, from: name, avatar: f.avatar })).join('')}</div>`,
      composer: `<form class="composer" data-form="dm" data-u="${esc(name)}"><input type="text" name="m" placeholder="Message…" autocomplete="off" maxlength="600" aria-label="Message"><button class="btn sm" type="submit">Send</button></form>`,
      after: scrollChat
    };
  };

  /* ---------- Profile ---------- */
  VIEWS.profile = () => {
    const u = S.user;
    return {
      title: '😎 Me',
      actions: '<a class="icon-btn" href="#/settings" aria-label="Settings">⚙️</a>',
      body: `<div class="card glow center">
          <div class="avatar lg" style="margin:0 auto 10px">${u.avatar}</div>
          <h2>${esc(u.username)}</h2>
          <div class="tag violet">${esc(u.code)}</div>
          ${u.bio ? `<p style="margin:12px 0 0">${esc(u.bio)}</p>` : ''}
          <div class="chips" style="justify-content:center;margin-top:12px">${u.interests.map((i) => `<span class="chip on">${esc(i)}</span>`).join('')}${u.personality.map((i) => `<span class="chip mint on">${esc(i)}</span>`).join('')}</div>
          <button class="btn sm ghost" style="margin-top:14px" data-action="edit-profile">✏️ Edit profile</button>
        </div>
        <div class="grid2">
          <div class="card mint small"><b>What others see</b><ul class="never shown"><li>Fake name</li><li>Avatar</li><li>Interests</li><li>Bio</li></ul></div>
          <div class="card warn small"><b>Never shown</b><ul class="never"><li>Real name</li><li>Real photo</li><li>School</li><li>ID number</li><li>Phone</li><li>Address</li></ul></div>
        </div>
        <div class="grid2">
          <a class="tile t-sun" href="#/friends"><span class="emoji">👥</span><b>Friends (${S.friends.length})</b></a>
          <a class="tile t-pink" href="#/resources/library"><span class="emoji">💜</span><b>My library</b></a>
        </div>`
    };
  };

  /* ---------- Settings ---------- */
  VIEWS.settings = () => {
    const u = S.user; const st = u.settings;
    const minor = Number(u.age) < 18;
    const opt = (name, val, cur, label) => `<button class="chip ${cur === val ? 'on' : ''}" data-action="setting" data-s="${name}" data-v="${val}">${label}</button>`;
    return {
      title: '⚙️ Settings', back: true,
      body: `<div class="card"><h3>👀 Who can see my posts</h3><div class="chips">${opt('visibility', 'everyone', st.visibility, '🌍 Everyone')}${opt('visibility', 'friends', st.visibility, '👥 Friends')}${opt('visibility', 'me', st.visibility, '🔒 Only me')}</div></div>
        <div class="card"><h3>💬 Comment control</h3><p class="small muted">Who can respond to your posts by default.</p><div class="chips">${opt('comments', 'everyone', st.comments, 'Everyone')}${opt('comments', 'friends', st.comments, 'Friends only')}${opt('comments', 'off', st.comments, 'Turned off')}</div></div>
        <div class="card"><h3>🙈 Sensitive content</h3><p class="small muted" style="margin:0">${minor ? 'Sensitive pictures are always blurred and locked for members under 18.' : 'Sensitive pictures are blurred. Tap the eye to view them.'}</p></div>
        <div class="card"><h3>🔐 Security</h3><div class="list-item"><div class="grow"><b>Two-step verification (OTP)</b><span class="small muted">Code sent by ${u.otpMethod === 'email' ? 'email' : 'SMS'}</span></div><span class="tag mint">On</span></div></div>
        <div class="card"><h3>🚫 Blocked accounts</h3><p class="small muted">They don't know you blocked them. They can't see your profile or activity, or contact you.</p>
          ${S.blocked.length ? S.blocked.map((b) => `<div class="list-item"><div class="avatar sm">${b.avatar}</div><div class="grow"><b>${esc(b.username)}</b><span class="small muted">Chat backup: ${b.backup.length} messages</span></div><button class="btn sm ghost" data-action="download-backup" data-u="${esc(b.username)}">⬇️ Evidence</button><button class="btn sm" data-action="unblock" data-u="${esc(b.username)}">Unblock</button></div>`).join('') : '<p class="small muted" style="margin:0">Nobody blocked.</p>'}</div>
        <div class="card"><h3>🚩 My reports</h3>${S.reports.length ? S.reports.slice().reverse().map((r) => `<div class="list-item"><div class="grow"><b>${esc(r.reason)}</b><span class="small muted">${esc(r.kind)} · ${ago(r.at)}</span></div><span class="tag sun">Under review</span></div>`).join('') : '<p class="small muted" style="margin:0">No reports yet.</p>'}</div>
        <div class="card soft"><h3>🔒 Private info (only you)</h3>
          <div class="small"><b>Name:</b> ${esc(u.firstName)} ${esc(u.lastName)}<br><b>Location:</b> ${esc(u.location)}<br><b>Emergency contact:</b> ${esc(u.emName)} (${esc(u.emPhone)})<br><b>ID:</b> ${u.idProvided ? 'Provided (format checked, not stored)' : 'Not provided'}</div></div>
        <div class="card soft small"><b>ℹ️ About this prototype</b><p class="muted" style="margin:6px 0 0">Data stays in this browser only. OTP codes, ID checks, face age checks, expert matching and other members are simulated.</p></div>
        <button class="btn block danger" data-action="logout">Log out & delete my data from this device</button>`
    };
  };

  /* =====================================================================
     ACTIONS
     ===================================================================== */
  const A = {
    back: () => (history.length > 1 ? history.back() : go('home')),
    goto: (el) => go(el.dataset.to),
    close: () => closeModal(),
    info: (el) => modal(`<h2>ℹ️ Why we ask</h2><p>${esc(INFO[el.dataset.k])}</p><button class="btn block" data-action="close">Got it</button>`),
    'start-signup': () => { draft = null; go('signup'); },
    'signup-back': () => { draft.step--; render(); },
    'more-names': () => { draft.suggestions = Array.from({ length: 6 }, genName); keepForm4(); rerender(); },
    'use-name': (el) => { keepForm4(); draft.username = el.dataset.n; rerender(); },
    'pick-avatar': (el) => { keepForm4(); draft.avatar = el.dataset.a; rerender(); },
    'toggle-interest': (el) => { keepForm4(); toggle(draft.interests, el.dataset.x); rerender(); },
    'toggle-persona': (el) => { keepForm4(); toggle(draft.personality, el.dataset.x); rerender(); },
    'resend-otp': () => sendOtp(),
    'finish-signup': () => { draft = null; go('home'); },

    'help-sheet': () => modal(`<h2>🆘 We're here for you</h2><p class="small muted">Your identity is never revealed.</p>${helpOptions()}
      <div class="row"><a class="btn danger" href="tel:10111">🚓 10111</a><a class="btn danger" href="tel:116">☎️ Childline 116</a><a class="btn ghost" href="#/resources/help" data-action="close">All numbers</a></div>`),
    mood: (el) => { S.mood = el.dataset.m; save(); rerender(); },
    'help-mode': (el) => { helpSel.mode = el.dataset.k; history.replaceState(null, '', '#/help/' + el.dataset.k); rerender(); },
    'help-cat': (el) => { helpSel.cat = el.dataset.c; rerender(); },
    'talk-now': (el) => { helpSel = { mode: 'talk', cat: el.dataset.c }; A.match(); },
    match: () => {
      const key = helpSel.mode + '-' + helpSel.cat + '-' + uid().slice(0, 4);
      const c = cat(helpSel.cat);
      const peers = D.directory.slice().sort(() => Math.random() - 0.5).slice(0, helpSel.mode === 'expert' ? 0 : 3).filter((p) => !isBlocked(p.username)).map((p) => ({ name: p.username, avatar: p.avatar }));
      peers.push({ name: helpSel.mode === 'expert' ? 'Counsellor Thandi (demo)' : 'PeerListener', avatar: '🧑‍⚕️', expert: true });
      const intro = { listen: 'They\'re here to listen.', vent: 'Let it out, no judging.', talk: 'Everyone here has been through something similar.', expert: 'You\'re talking to someone with training and experience.' }[helpSel.mode];
      rooms[key] = { mode: helpSel.mode, cat: helpSel.cat, peers, msgs: [
        { from: 'sys', text: `You've been matched with ${peers.length} ${peers.length === 1 ? 'person' : 'people'} about "${c.label}". ${intro}` },
        { from: 'sys', text: '🔒 Only fake names are shown. This chat disappears when you leave.' },
        { from: peers[peers.length - 1].name, avatar: '🧑‍⚕️', text: helpSel.mode === 'expert' ? D.peerReplies.expert[0] : 'Hey, welcome 💜 Take your time. What\'s been going on?' }
      ] };
      go('room/' + key);
    },
    'leave-room': () => { const [, k] = route(); delete rooms[k]; toast('👋 You left. The chat was not saved.'); go('home'); },

    'feed-filter': (el) => { feedFilter = el.dataset.c; rerender(); },
    'story-filter': (el) => { storyFilter = el.dataset.c; rerender(); },
    like: (el) => {
      const p = S.posts.find((x) => x.id === el.dataset.id); if (!p) return;
      p.liked = !p.liked; p.likes += p.liked ? 1 : -1; save();
      if (p.liked) toast('💜 Saved to your library');
      refreshAfterAction();
    },
    'toggle-comments': (el) => { const id = el.dataset.id; openComments.has(id) ? openComments.delete(id) : openComments.add(id); refreshAfterAction(); },
    reveal: (el) => { revealed.add(el.dataset.key); refreshAfterAction(); },
    'delete-post': (el) => modal(`<h2>Delete this post?</h2><p class="muted">It will be removed for everyone.</p><div class="row"><button class="btn danger" data-action="confirm-delete" data-id="${esc(el.dataset.id)}">Delete</button><button class="btn ghost" data-action="close">Cancel</button></div>`),
    'confirm-delete': (el) => { S.posts = S.posts.filter((p) => p.id !== el.dataset.id); save(); closeModal(); rerender(); },

    report: (el) => reportModal(el.dataset.kind, el.dataset.t),
    block: (el) => blockModal(el.dataset.u),
    'confirm-block': (el) => {
      const name = el.dataset.u;
      const who = D.directory.find((d) => d.username === name) || S.friends.find((f) => f.username === name) || { username: name, avatar: '👤', code: '' };
      if (!isBlocked(name)) S.blocked.push({ username: name, avatar: who.avatar, code: who.code, at: Date.now(), backup: (S.chats[name] || []).slice() });
      S.friends = S.friends.filter((f) => f.username !== name);
      save(); closeModal();
      toast('🚫 ' + name + ' is blocked. They won\'t be told. Your chat is backed up as evidence.');
      const [view] = route(); if (view === 'chat') go('friends'); else rerender();
    },
    unblock: (el) => { S.blocked = S.blocked.filter((b) => b.username !== el.dataset.u); save(); toast('Unblocked ' + el.dataset.u + '. Add them again with their code if you want.'); rerender(); },
    'download-backup': (el) => {
      const b = S.blocked.find((x) => x.username === el.dataset.u); if (!b) return;
      const lines = [`Ama2K chat backup (evidence)`, `With: ${b.username} ${b.code ? '(' + b.code + ')' : ''}`, `Blocked on: ${new Date(b.at).toLocaleString()}`, '', ...b.backup.map((m) => `[${new Date(m.at || b.at).toLocaleString()}] ${m.from === 'me' ? 'Me' : b.username}: ${m.text}`)];
      if (!b.backup.length) lines.push('(No messages)');
      const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
      const a = document.createElement('a'); a.href = url; a.download = `ama2k-evidence-${b.username}.txt`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    },

    nearby: (el) => {
      const loc = S.user.location && !/^current location/i.test(S.user.location) ? ' near ' + S.user.location : ' near me';
      window.open('https://www.google.com/maps/search/' + encodeURIComponent(el.dataset.q + loc), '_blank', 'noopener');
    },

    join: (el) => verifyModal(el.dataset.g),
    'face-check': (el) => {
      const s = $('#face-status'); el.disabled = true;
      s.textContent = ' 📷 Scanning…';
      setTimeout(() => {
        const a = Number(S.user.age);
        const range = a < 13 ? 'under 13' : a < 18 ? '13–17' : a < 25 ? '18–24' : '25+';
        s.textContent = ' ✅ Estimated age range: ' + range;
        s.dataset.done = '1';
      }, 1800);
    },
    'mod-toggle': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.modView = !g.modView; save(); toast(g.modView ? '🛡 Moderator view (demo)' : 'Member view'); rerender(); },
    'mod-accept': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.requests = g.requests.filter((r) => r.username !== el.dataset.u); g.members.push(el.dataset.u); save(); toast('✅ ' + el.dataset.u + ' accepted'); rerender(); },
    'mod-decline': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.requests = g.requests.filter((r) => r.username !== el.dataset.u); save(); toast('Request declined'); rerender(); },
    'mod-remove': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.members = g.members.filter((m) => m !== el.dataset.u); save(); toast('🚪 ' + el.dataset.u + ' was removed from the group'); rerender(); },
    glike: (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); const p = g.posts.find((x) => x.id === el.dataset.id); p.liked = !p.liked; p.likes += p.liked ? 1 : -1; save(); rerender(); },

    'copy-code': async () => { try { await navigator.clipboard.writeText(S.user.code); toast('📋 Code copied'); } catch (e) { toast('Your code: ' + S.user.code); } },
    'share-code': async () => {
      const text = `Add me on Ama2K 💜 My code is ${S.user.code}`;
      if (navigator.share) { try { await navigator.share({ title: 'Ama2K', text }); } catch (e) { /* cancelled */ } } else { try { await navigator.clipboard.writeText(text); toast('📋 Invite copied. Paste it to your friend.'); } catch (e) { toast(text); } }
    },
    'add-friend': (el) => {
      const d = D.directory.find((x) => x.username === el.dataset.u); if (!d || isFriend(d.username)) return;
      S.friends.push({ ...d });
      S.chats[d.username] = S.chats[d.username] || [{ from: d.username, text: 'Hey! Thanks for adding me 👋', at: Date.now() }];
      save(); friendResult = null; toast('🎉 ' + d.username + ' added'); rerender();
    },
    'chat-menu': (el) => {
      const u = el.dataset.u;
      modal(`<h2>${esc(u)}</h2>
        <button class="option" data-action="report" data-kind="user" data-t="${esc(u)}"><span class="e">🚩</span><span><b>Report</b><br><span class="small muted">Anything that made you uncomfortable</span></span></button>
        <button class="option" data-action="block" data-u="${esc(u)}"><span class="e">🚫</span><span><b>Block quietly</b><br><span class="small muted">They won't know. Your chat is backed up as evidence.</span></span></button>
        <button class="btn block ghost" data-action="close">Cancel</button>`);
    },

    setting: (el) => { S.user.settings[el.dataset.s] = el.dataset.v; save(); toast('✅ Saved'); rerender(); },
    'edit-profile': () => {
      const u = S.user;
      modal(`<h2>✏️ Edit profile</h2><form data-form="edit-profile" novalidate>
        <div class="field-label">Avatar</div>
        <div class="avatar-grid" style="margin-bottom:14px">${D.avatars.map((a) => `<button type="button" class="${a === u.avatar ? 'on' : ''}" data-action="edit-avatar" data-a="${a}">${a}</button>`).join('')}</div>
        <input type="hidden" name="avatar" value="${u.avatar}">
        <div class="field-label">Interests</div>
        <div class="chips" style="margin-bottom:14px">${D.interests.map((x) => `<label class="chip ${u.interests.includes(x) ? 'on' : ''}"><input type="checkbox" name="interests" value="${esc(x)}" ${u.interests.includes(x) ? 'checked' : ''} hidden data-input="chipcheck">${esc(x)}</label>`).join('')}</div>
        <label class="field"><span class="field-label">Bio</span><textarea name="bio" maxlength="160">${esc(u.bio)}</textarea></label>
        <div class="err" id="err"></div>
        <button class="btn block" type="submit">Save</button></form>`);
    },
    'edit-avatar': (el) => { $$('.modal .avatar-grid button').forEach((b) => b.classList.toggle('on', b === el)); $('.modal [name=avatar]').value = el.dataset.a; },
    logout: () => modal(`<h2>Log out?</h2><p class="muted">This deletes all your Ama2K data from this device.</p><div class="row"><button class="btn danger" data-action="confirm-logout">Log out & delete</button><button class="btn ghost" data-action="close">Cancel</button></div>`),
    'confirm-logout': () => { localStorage.removeItem(KEY); S = seed(); rooms = {}; closeModal(); go('welcome'); }
  };

  function toggle(arr, x) { const i = arr.indexOf(x); i >= 0 ? arr.splice(i, 1) : arr.push(x); }
  function keepForm4() { const f = $('[data-form=signup4]'); if (f) { draft.username = f.username.value; draft.bio = f.bio.value; } }
  function refreshAfterAction() {
    const s = $('[data-input=search]');
    if (s && s.value.trim()) runSearch(s.value); else rerender();
  }

  function reportModal(kind, target) {
    const reasons = ['Hateful comments', 'Bullying or harassment', 'Blackmail or extortion', 'Posted my photo without consent', 'Sexual or explicit content', 'Threats or violence', 'Sharing personal info', 'Something else made me uncomfortable'];
    modal(`<h2>🚩 Report ${esc(kind)}</h2><p class="small muted">Reports are anonymous. Nobody will know it was you.</p>
      <form data-form="report" data-kind="${esc(kind)}" data-t="${esc(target)}">
        ${reasons.map((r, i) => `<label class="check"><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''}> ${esc(r)}</label>`).join('')}
        <label class="field" style="margin-top:10px"><span class="field-label small">Anything else? <span class="opt">(optional)</span></span><textarea name="details" maxlength="500"></textarea></label>
        <button class="btn block" type="submit">Send report</button>
      </form>`);
  }
  function blockModal(name) {
    modal(`<h2>🚫 Block ${esc(name)}?</h2>
      <ul class="small" style="padding-left:18px">
        <li>They <b>won't be told</b> you blocked them, so there's no drama.</li>
        <li>They can't see your profile or activity.</li>
        <li>They can't message you or contact you.</li>
        <li>Your chat is <b>backed up</b> in Settings in case you need evidence.</li>
        <li>You can unblock any time in Settings.</li>
      </ul>
      <div class="row"><button class="btn danger" data-action="confirm-block" data-u="${esc(name)}">Block</button><button class="btn ghost" data-action="close">Cancel</button></div>`);
  }

  /* ---------- photos: resize + face rule ---------- */
  async function readPhoto(file) {
    if (!file || !/^image\//.test(file.type)) { toast('Please choose a picture.'); return null; }
    if (file.size > 12 * 1024 * 1024) { toast('That picture is too big.'); return null; }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      if ('FaceDetector' in window) {
        try {
          const faces = await new window.FaceDetector({ fastMode: true }).detect(img);
          if (faces.length) {
            modal('<h2>🙅 Faces aren\'t allowed</h2><p>We found a face in this picture. To protect everyone, Ama2K doesn\'t allow photos of people, including you. Try a picture of something you love instead: your art, your pet, a sunset 🌅</p><button class="btn block" data-action="close">Okay</button>');
            return null;
          }
        } catch (e) { /* detector not usable: fall back to the pledge checkbox */ }
      }
      const max = 900; const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.8); // re-encoding also strips location (EXIF) data
    } catch (e) { toast('Could not read that picture.'); return null; } finally { URL.revokeObjectURL(url); }
  }

  /* =====================================================================
     FORMS
     ===================================================================== */
  const F = {
    signup1: (f) => {
      const v = Object.fromEntries(new FormData(f));
      const id = (v.idNumber || '').replace(/\s/g, '');
      const age = Number(v.age);
      let e = '';
      if (!v.firstName?.trim() || !v.lastName?.trim()) e = 'Please enter your first and last name. They stay private.';
      else if (!age || age < 10 || age > 99) e = 'Please enter your age.';
      else if (age < 13) e = 'Ama2K is for ages 13 and up. Please call Childline on 116 any time, it\'s free.';
      else if (!v.location?.trim()) e = 'Please enter your town or suburb so we can find help near you.';
      else if (!f.noDocs.checked && id && !/^\d{13}$/.test(id)) e = 'A South African ID number has 13 digits. Or leave it empty.';
      if (e) return err(e);
      Object.assign(draft, { firstName: v.firstName.trim(), lastName: v.lastName.trim(), age, location: v.location.trim(), idProvided: !f.noDocs.checked && !!id, noDocs: f.noDocs.checked, step: 2 });
      render();
    },
    signup2: (f) => {
      const v = Object.fromEntries(new FormData(f));
      let e = '';
      if (!pwChecks(v.password || '').every((x) => x[1])) e = 'Your password isn\'t strong enough yet. Tick off every rule.';
      else if (v.password !== v.password2) e = 'Passwords don\'t match.';
      else if (!v.emName?.trim() || !/^[+\d][\d\s-]{8,}$/.test(v.emPhone || '')) e = 'Please add an emergency contact name and a valid phone number.';
      else if (v.otpMethod === 'email' ? !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.otpTarget || '') : !/^[+\d][\d\s-]{8,}$/.test(v.otpTarget || '')) e = 'Please enter where we should send your code.';
      if (e) return err(e);
      Object.assign(draft, { emName: v.emName.trim(), emPhone: v.emPhone.trim(), otpMethod: v.otpMethod, otpTarget: v.otpTarget.trim(), step: 3 });
      // The password is NOT stored by this prototype. A real backend stores only a salted hash.
      sendOtp(); render();
    },
    signup3: () => {
      const code = $$('[data-otp]').map((i) => i.value).join('');
      if (code !== draft.otp) return err('That code doesn\'t match. Check your messages and try again.');
      draft.step = 4; render();
    },
    signup4: (f) => {
      keepForm4();
      const name = (draft.username || '').trim();
      const low = name.toLowerCase();
      const real = [draft.firstName, draft.lastName].map((n) => (n || '').toLowerCase()).filter((n) => n.length >= 3);
      let e = '';
      if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) e = 'Use 3–20 letters, numbers or _ (no spaces).';
      else if (real.some((n) => low.includes(n))) e = '🙈 That name includes your real name. Pick a fake name that does not show who you are.';
      else if (/\d{4,}/.test(name)) e = 'Avoid long numbers. They could be your birthday or phone number.';
      else if (D.directory.some((d) => d.username.toLowerCase() === low)) e = 'That name is taken. Try one of the ideas!';
      else if (!draft.interests.length) e = 'Pick at least one thing you\'re into.';
      else if (draft.bio) {
        const r = redact(draft.bio);
        if (r.found.length) e = '🔒 Your bio has your ' + r.found.join(', ') + '. Please remove it to stay safe.';
      }
      if (e) return err(e);
      S.user = {
        firstName: draft.firstName, lastName: draft.lastName, age: draft.age, location: draft.location,
        idProvided: draft.idProvided, noDocs: draft.noDocs, emName: draft.emName, emPhone: draft.emPhone,
        otpMethod: draft.otpMethod || 'sms', username: name, avatar: draft.avatar, interests: draft.interests.slice(),
        personality: draft.personality.slice(), bio: (draft.bio || '').trim(), code: genCode(), createdAt: Date.now(),
        settings: { visibility: 'everyone', comments: 'everyone' }
      };
      draft.step = 5; save(); render();
    },

    room: (f) => {
      const key = f.dataset.key; const r = rooms[key]; if (!r) return;
      const text = safeText(f.m.value); if (text === null) return;
      r.msgs.push({ from: 'me', text }); f.m.value = '';
      rerender(); scrollChat();
      const peer = pick(r.peers.filter((p) => r.mode === 'expert' ? p.expert : true));
      setTimeout(() => {
        if (!rooms[key]) return;
        r.msgs.push({ from: peer.name, avatar: peer.avatar, text: pick(D.peerReplies[r.mode]) });
        if (route()[1] === key) { rerender(); scrollChat(); }
      }, 1200 + Math.random() * 1500);
    },

    vent: (f) => {
      const v = Object.fromEntries(new FormData(f));
      if (!v.text?.trim() && !ventPhoto) return err('Write something or add a picture first.');
      if (!v.category) return err('Pick what it\'s about so the right people can support you.');
      if (ventPhoto && !f.photoOk.checked) return err('Please confirm your picture has no faces and isn\'t someone else\'s photo.');
      const text = v.text?.trim() ? safeText(v.text) : '';
      if (text === null) return;
      const p = {
        id: 'u' + uid(), author: S.user.username, avatar: S.user.avatar, category: v.category, text, time: Date.now(),
        image: ventPhoto, sensitive: !!f.sensitive?.checked, likes: 0, liked: false, comments: [],
        visibility: v.visibility, commentsMode: v.commentsMode, expert: !!f.expert.checked
      };
      S.posts.unshift(p);
      if (p.expert) {
        S.expertRequests.push({ postId: p.id, note: v.expertNote ? redact(v.expertNote).text : '', contact: v.expertContact, time: v.expertTime, at: Date.now() });
        toast('🧑‍⚕️ Request sent. A verified expert will reach out privately.');
      }
      save(); ventPhoto = null; feedFilter = 'all'; render();
      toast('🌋 Posted. You did the brave thing 💜');
      if (p.visibility !== 'me' && p.commentsMode !== 'off') {
        setTimeout(() => {
          const post = S.posts.find((x) => x.id === p.id); if (!post) return;
          const who = pick(D.directory.filter((d) => !isBlocked(d.username) && (p.commentsMode === 'everyone' || isFriend(d.username))));
          if (!who) return;
          post.comments.push({ author: who.username, avatar: who.avatar, text: pick(['Sending you a big hug 🫂', 'I hear you. You\'re not alone in this 💜', 'Thank you for sharing. That took courage.', 'Same here honestly. Want to talk about it?']) });
          save(); openComments.add(p.id);
          toast('💬 Someone responded to your post');
          if (route()[0] === 'vent') rerender();
        }, 4000);
      }
    },
    comment: (f) => {
      const p = S.posts.find((x) => x.id === f.dataset.id); if (!p) return;
      const text = safeText(f.c.value); if (text === null) return;
      p.comments.push({ author: S.user.username, avatar: S.user.avatar, text }); save();
      refreshAfterAction();
    },
    report: (f) => {
      const v = Object.fromEntries(new FormData(f));
      S.reports.push({ id: uid(), kind: f.dataset.kind, target: f.dataset.t, reason: v.reason, details: v.details ? redact(v.details).text : '', at: Date.now() });
      save(); closeModal();
      toast('✅ Report sent anonymously. Our safety team will review it.');
    },
    verify: (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      if (!f.doc.files.length) return err('Please upload your ID or birth certificate.');
      if ($('#face-status').dataset.done !== '1') return err('Please finish the face age check.');
      if (!f.agree.checked) return err('Please agree to the group rules.');
      g.status = 'pending'; g.pendingAt = Date.now(); save(); closeModal();
      toast('📨 Request sent. A moderator will review it.');
      rerender();
      setTimeout(() => { checkPending(); const [view] = route(); if (view === 'groups' || view === 'group') rerender(); }, 5200);
    },
    'group-post': (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      const v = Object.fromEntries(new FormData(f));
      if (!v.text?.trim() && !groupPhoto) return err('Write something or add a picture.');
      if (groupPhoto && !f.photoOk.checked) return err('Please confirm your picture has no faces.');
      const text = v.text?.trim() ? safeText(v.text) : '';
      if (text === null) return;
      g.posts.unshift({ id: 'gp-' + uid(), author: S.user.username, avatar: S.user.avatar, type: v.type, text, image: groupPhoto, likes: 0, liked: false, comments: [], time: Date.now() });
      save(); groupPhoto = null; render(); toast('✅ Posted to the group');
    },
    gcomment: (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g); const p = g.posts.find((x) => x.id === f.dataset.id);
      const text = safeText(f.c.value); if (text === null) return;
      p.comments.push({ author: S.user.username, avatar: S.user.avatar, text }); save(); rerender();
    },
    'mod-rules': (f) => {
      const g = S.groups.find((x) => x.id === f.dataset.g);
      const rules = f.rules.value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (!rules.length) return toast('A group needs at least one rule.');
      g.rules = rules; save(); toast('📜 Rules updated'); rerender();
    },
    'find-friend': (f) => {
      const q = f.q.value.trim();
      let html;
      if (!q) html = '';
      else if (/\s/.test(q)) html = '<p class="small muted">🔒 For your safety, Ama2K never searches by real names. Use a username or a unique code.</p>';
      else {
        const d = D.directory.find((x) => x.username.toLowerCase() === q.toLowerCase() || x.code.toUpperCase() === q.toUpperCase());
        if (!d || isBlocked(d.username)) html = '<p class="small muted">No one found. Check the spelling. Search only works with an exact username or code.</p>';
        else if (isFriend(d.username)) html = `<p class="small">${d.avatar} <b>${esc(d.username)}</b> is already your friend.</p>`;
        else html = `<div class="list-item"><div class="avatar">${d.avatar}</div><div class="grow"><b>${esc(d.username)}</b><span class="small muted">${esc(d.code)}</span></div><button type="button" class="btn sm" data-action="add-friend" data-u="${esc(d.username)}">➕ Add</button></div>`;
      }
      friendResult = html; $('#friend-result').innerHTML = html;
    },
    dm: (f) => {
      const name = f.dataset.u;
      const text = safeText(f.m.value); if (text === null) return;
      (S.chats[name] = S.chats[name] || []).push({ from: 'me', text, at: Date.now() });
      f.m.value = ''; save(); rerender(); scrollChat();
      setTimeout(() => {
        if (!isFriend(name)) return;
        S.chats[name].push({ from: name, text: pick(D.friendReplies), at: Date.now() }); save();
        if (decodeURIComponent(route()[1] || '') === name) { rerender(); scrollChat(); }
      }, 1500);
    },
    'edit-profile': (f) => {
      const interests = $$('[name=interests]:checked', f).map((i) => i.value);
      const bio = f.bio.value.trim();
      const r = redact(bio);
      if (r.found.length) return err('🔒 Your bio has your ' + r.found.join(', ') + '. Please remove it.');
      if (!interests.length) return err('Pick at least one interest.');
      Object.assign(S.user, { avatar: f.avatar.value, interests, bio });
      save(); closeModal(); rerender(); toast('✅ Profile updated');
    }
  };
  function err(m) { const e = $('.modal #err') || $('#err'); if (e) { e.textContent = m; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else toast(m); }

  /* =====================================================================
     EVENTS
     ===================================================================== */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !A[el.dataset.action]) return;
    if (el.tagName === 'A' && el.dataset.action === 'close') { closeModal(); return; }
    e.preventDefault();
    A[el.dataset.action](el, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]');
    if (!f || !F[f.dataset.form]) return;
    e.preventDefault();
    F[f.dataset.form](f);
  });
  document.addEventListener('input', async (e) => {
    const t = e.target; const k = t.dataset.input;
    if (t.dataset.otp !== undefined) {
      const digits = t.value.replace(/\D/g, '');
      if (digits.length >= 6) { fillOtp(digits); return; } // autofill / paste of the whole code
      t.value = digits.slice(-1);
      if (t.value) $(`[data-otp="${Number(t.dataset.otp) + 1}"]`)?.focus();
      return;
    }
    if (!k) return;
    if (k === 'pw') updatePw();
    if (k === 'nodocs') { const id = $('[name=idNumber]'); id.disabled = t.checked; if (t.checked) id.value = ''; }
    if (k === 'otpm') {
      draft.otpMethod = t.value;
      $$('[name=otpMethod]').forEach((r) => r.closest('.chip').classList.toggle('on', r.checked));
      const email = t.value === 'email';
      $('#otp-label').textContent = email ? 'Your email' : 'Your phone number';
      const tgt = $('[name=otpTarget]'); tgt.type = email ? 'email' : 'tel'; tgt.value = '';
    }
    if (k === 'chip') { $$(`[name="${t.name}"]`, t.form).forEach((r) => r.closest('.chip').classList.toggle('on', r.checked)); }
    if (k === 'chipcheck') t.closest('.chip').classList.toggle('on', t.checked);
    if (k === 'expert') $('#expert-box').classList.toggle('hidden', !t.checked);
    if (k === 'search') runSearch(t.value);
    if (k === 'docname') $('#doc-name').textContent = t.files[0] ? ' ✅ ' + t.files[0].name : '';
    if (k === 'photo') {
      const which = t.dataset.target; const status = $(`#${which}-photo-status`);
      status.textContent = 'Checking picture…';
      const data = await readPhoto(t.files[0]);
      t.value = '';
      if (which === 'vent') ventPhoto = data; else groupPhoto = data;
      status.textContent = data ? '✅ Picture added' : '';
      $(`#${which}-photo-rules`).classList.toggle('hidden', !data);
    }
  });
  function fillOtp(digits) {
    const boxes = $$('[data-otp]');
    digits.slice(0, 6).split('').forEach((d, i) => { boxes[i].value = d; });
    boxes[Math.min(digits.length, 6) - 1].focus();
  }
  document.addEventListener('paste', (e) => {
    if (e.target.dataset?.otp === undefined) return;
    e.preventDefault();
    fillOtp((e.clipboardData.getData('text') || '').replace(/\D/g, ''));
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.dataset && e.target.dataset.otp !== undefined && e.key === 'Backspace' && !e.target.value) $(`[data-otp="${Number(e.target.dataset.otp) - 1}"]`)?.focus();
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- privacy protections (deterrents) ----------
     A web page cannot fully stop screenshots or screen recording.
     These make it harder and remind people of the rules. The native app
     (see README) can block them for real on Android (FLAG_SECURE). */
  function shield(msg) {
    const s = $('#shield');
    $('#shield-msg').textContent = msg || 'Ama2K is hidden while you are away, to protect everyone\'s privacy.';
    s.classList.add('on'); document.body.classList.add('shielded');
  }
  function unshield() { $('#shield').classList.remove('on'); document.body.classList.remove('shielded'); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.user) shield(); });
  window.addEventListener('blur', () => { if (S.user && !$('input[type=file]:focus')) shield(); });
  window.addEventListener('focus', () => setTimeout(unshield, 150));
  $('#shield').addEventListener('click', unshield);
  document.addEventListener('contextmenu', (e) => { if (document.body.classList.contains('protect') && !e.target.closest('input, textarea')) e.preventDefault(); });
  ['copy', 'cut', 'dragstart'].forEach((ev) => document.addEventListener(ev, (e) => {
    if (document.body.classList.contains('protect') && !e.target.closest?.('input, textarea')) { e.preventDefault(); toast('🔒 Copying and resharing are turned off to protect privacy.'); }
  }));
  document.addEventListener('keyup', (e) => {
    if (e.key === 'PrintScreen') { navigator.clipboard?.writeText('').catch(() => {}); shield('📵 Screenshots are not allowed in Ama2K.'); toast('📵 Screenshots are not allowed.'); }
  });
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'p') { e.preventDefault(); toast('🖨 Printing is turned off.'); }
    if ((e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) || k === 'printscreen') { shield('📵 Screenshots are not allowed in Ama2K.'); }
  });

  window.addEventListener('hashchange', () => { closeModal(); render(); });
  render();
})();
