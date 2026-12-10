/* Sign up, log in, demo accounts and first-run onboarding. */
import { D, DEMO_PASSWORD } from '../demo-data.js';
import { V, A, F, S, $, $$, esc, ic, avatar, avatarSVG, art, save, toast, modal, closeModal, go, R, acct, newAccount, hashPw, genName, nameTaken,
  infoBtn, AVATAR_COUNT, redact, me } from '../core.js';

let draft = null;
function newDraft() {
  return { username: '', ageBand: '', avatar: Math.floor(Math.random() * AVATAR_COUNT), interests: [], more: false, ideas: ideas() };
}
function ideas() {
  const pool = D.nameIdeas.filter((n) => !nameTaken(n));
  const out = pool.sort(() => Math.random() - 0.5).slice(0, 3);
  while (out.length < 5) { const n = genName(); if (!nameTaken(n) && !out.includes(n)) out.push(n); }
  return out;
}

function artSide() {
  return `<section class="auth-art">
    <a class="brand" href="#/login"><span class="brand-mark">2K</span><span>ama<b>2k</b></span></a>
    <div>
      <h1>Your space to create, connect and feel safe.</h1>
      <p class="muted" style="max-width:500px;font-size:1.05rem">Watch, share and join communities with a name that doesn't reveal who you are. Support is always one tap away.</p>
      <div class="feature-pills mt">
        <span>${ic('play', 'sm')} For You feed</span><span>${ic('edit', 'sm')} Vent Hub</span><span>${ic('users', 'sm')} Private communities</span><span>${ic('support', 'sm')} Help Centre</span><span>${ic('shield', 'sm')} Panic Button</span>
      </div>
    </div>
    <div class="art-cards art-extra">
      <div class="card" style="padding:0;overflow:hidden"><img src="${art('sunrise')}" alt="" style="height:120px;width:100%;object-fit:cover"><div style="padding:12px"><div class="row">${avatar(4, 'xs')}<b class="small">GentleNova</b></div><p class="small mt0" style="margin:6px 0 0">Tiny wins count.</p></div></div>
      <div class="card"><div class="row">${avatar(0, 'sm')}<div><b class="small">BravePebble</b><div class="tiny muted">Real name never shown</div></div></div><div class="note pink small" style="margin:12px 0 0">${ic('lock', 'sm')}<span>Private groups. No resharing.</span></div></div>
    </div>
  </section>`;
}

V.login = () => ({
  auth: true,
  body: `<div class="auth-wrap">${artSide()}
    <section class="auth-form"><div class="fade-in">
      <h1>Welcome back</h1><p class="muted">Log in with your Ama2K name.</p>
      <form data-form="login" novalidate>
        <label class="field"><span class="field-label">Username</span><input type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
        <label class="field"><span class="field-label">Password</span><span class="pw"><input type="password" name="password" autocomplete="current-password"><button type="button" data-action="show-pw" aria-label="Show password">${ic('eye')}</button></span></label>
        <div class="err" role="alert"></div>
        <button class="btn block" type="submit">Log in</button>
      </form>
      <p class="center small muted mt">New here? <a href="#/signup">Create an account</a></p>
      <div class="section-title"><h2>Demo accounts</h2>${''}<span class="demo-flag">Fictional</span></div>
      <p class="small muted mt0">For judges: tap an account to enter instantly, or type the details above. Password for all: <b>${DEMO_PASSWORD}</b></p>
      ${D.demoAccounts.map((d) => `<button class="demo-acc" data-action="demo-login" data-u="${d.username}">${avatar(d.avatar)}<span class="grow"><b>${d.label}</b> <span class="tag ${d.role === 'member' ? '' : d.role === 'moderator' ? 'blue' : 'plum'}">${d.role}</span><br><code>${d.username} / ${DEMO_PASSWORD}</code><br><span class="small muted">${d.desc}</span></span>${ic('chevron')}</button>`).join('')}
      <p class="tiny muted center mt">In danger right now? Call <a href="tel:10111">10111</a> or <a href="tel:112">112</a>. Ama2K is not an emergency service.</p>
    </div></section></div>`
});

V.signup = () => {
  if (!draft) draft = newDraft();
  const d = draft;
  return {
    auth: true,
    body: `<div class="auth-wrap">${artSide()}
      <section class="auth-form"><div class="fade-in">
        <a class="link-btn small" href="#/login">${ic('back', 'sm')} Back to log in</a>
        <h1 class="mt">Create your account</h1><p class="muted">Three quick things. Everything else is optional.</p>
        <div class="note warn small">${ic('info', 'sm')}<span><b>Prototype:</b> please use fictional details only. Don't enter real personal information.</span></div>
        <form data-form="signup" novalidate>
          <label class="field"><span class="field-label">Choose a name that represents you without revealing who you are ${infoBtn('username')}</span>
            <input type="text" name="username" maxlength="20" placeholder="e.g. BravePebble" value="${esc(d.username)}" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
          <div class="row mb" style="margin-top:-6px"><div class="chips wrap grow">${d.ideas.map((n) => `<button type="button" class="chip" data-action="use-name" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>
            <button type="button" class="icon-btn" data-action="more-names" aria-label="More name ideas">${ic('refresh', 'sm')}</button></div>
          <label class="field"><span class="field-label">Password ${infoBtn('password')}</span>
            <span class="pw"><input type="password" name="password" autocomplete="new-password"><button type="button" data-action="show-pw" aria-label="Show password">${ic('eye')}</button></span></label>
          <div class="field"><span class="field-label">Your age ${infoBtn('age')}</span>
            <div class="chips wrap">${D.ageBands.map((b) => `<label class="chip ${d.ageBand === b.id ? 'on' : ''}"><input type="radio" name="ageBand" value="${b.id}" ${d.ageBand === b.id ? 'checked' : ''} data-input="chip">${b.label}</label>`).join('')}
            <button type="button" class="chip" data-action="under13">Under 13</button></div></div>

          <button type="button" class="option mt" data-action="toggle-more" aria-expanded="${d.more}"><span class="tile blue">${ic('plus')}</span><span class="grow"><b>Add more now</b><small>Avatar, interests, bio, recovery email, emergency contact (all optional)</small></span>${ic(d.more ? 'down' : 'chevron')}</button>
          <div class="${d.more ? '' : 'hidden'}" id="more-fields">
            <div class="field"><span class="field-label">Avatar ${infoBtn('avatar')}</span>
              <div class="avatar-grid">${Array.from({ length: AVATAR_COUNT }, (_, i) => `<button type="button" class="${i === d.avatar ? 'on' : ''}" data-action="pick-avatar" data-a="${i}" aria-label="Avatar ${i + 1}"><span class="avatar">${avatarSVG(i)}</span></button>`).join('')}</div></div>
            <div class="field"><span class="field-label">Interests ${infoBtn('interests')}</span>
              <div class="chips wrap">${D.interests.map((x) => `<label class="chip ${d.interests.includes(x) ? 'on' : ''}"><input type="checkbox" name="interests" value="${esc(x)}" ${d.interests.includes(x) ? 'checked' : ''} data-input="chip">${esc(x)}</label>`).join('')}</div></div>
            <label class="field"><span class="field-label">Short bio <span class="opt">(optional)</span> ${infoBtn('bio')}</span><input type="text" name="bio" maxlength="120" placeholder="e.g. Sketchbooks and amapiano"></label>
            <label class="field"><span class="field-label">Recovery email <span class="opt">(optional)</span> ${infoBtn('email')}</span><input type="email" name="email" placeholder="Use a made-up email in this prototype"></label>
            <div class="field"><span class="field-label">Emergency contact <span class="opt">(optional)</span> ${infoBtn('emergency')}</span>
              <div class="grid2"><input type="text" name="emName" placeholder="Name (fictional)"><input type="tel" name="emPhone" placeholder="Number (fictional)"></div></div>
          </div>
          <div class="err" role="alert"></div>
          <button class="btn block mt" type="submit">Create account</button>
          <p class="tiny muted center mt">We never ask for ID, your school, home address or a photo of you.</p>
        </form>
      </div></section></div>`
  };
};

function keepDraft() {
  const f = $('[data-form=signup]'); if (!f || !draft) return;
  draft.username = f.username.value;
  draft.ageBand = f.querySelector('[name=ageBand]:checked')?.value || draft.ageBand;
  draft.interests = $$('[name=interests]:checked', f).map((i) => i.value);
}
function enter(a) {
  S.session = a.username.toLowerCase(); save();
  go('home');
}

Object.assign(A, {
  'demo-login': (el) => { const a = acct(el.dataset.u); if (a) { enter(a); toast('Signed in as ' + a.username + ' (demo)'); } },
  'show-pw': (el) => { const i = el.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = ic(i.type === 'password' ? 'eye' : 'eye-off'); el.setAttribute('aria-label', i.type === 'password' ? 'Show password' : 'Hide password'); },
  'use-name': (el) => { keepDraft(); draft.username = el.dataset.n; R.render(true); },
  'more-names': () => { keepDraft(); draft.ideas = ideas(); R.render(true); },
  'pick-avatar': (el) => { draft.avatar = Number(el.dataset.a); $$('#more-fields .avatar-grid button').forEach((b) => b.classList.toggle('on', b === el)); },
  'toggle-more': (el) => { draft.more = !draft.more; $('#more-fields').classList.toggle('hidden', !draft.more); el.setAttribute('aria-expanded', draft.more); el.lastElementChild.outerHTML = ic(draft.more ? 'down' : 'chevron'); },
  under13: () => modal(`<h2>Ama2K is for ages 13 and up</h2><p>We can't create an account for you yet, but you can still get help any time.</p>
    <div class="note">${ic('phone')}<span>Childline is free for children and teens: <a href="tel:116"><b>116</b></a>. In danger right now? Call <a href="tel:10111">10111</a>.</span></div>
    <p class="small muted">Talk to a parent, guardian or teacher you trust about what's going on.</p><button class="btn block" data-action="close">Okay</button>`),
  'onboard-done': () => { closeModal(); }
});

Object.assign(F, {
  login: async (f) => {
    const a = acct(f.username.value.trim()); const pw = f.password.value;
    const err = f.querySelector('.err');
    if (!a) { err.textContent = 'We couldn\'t find that username. Check the spelling, or use a demo account below.'; return; }
    const ok = a.demo ? pw === DEMO_PASSWORD : (await hashPw(pw)) === a.pw;
    if (!ok) { err.textContent = 'That password doesn\'t match.'; return; }
    enter(a);
  },
  signup: async (f) => {
    keepDraft();
    const name = draft.username.trim(); const pw = f.password.value; const band = draft.ageBand;
    const err = f.querySelector('.err'); let e = '';
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) e = 'Your name needs 3–20 letters, numbers or _ (no spaces).';
    else if (/\d{4,}/.test(name)) e = 'Avoid long numbers in your name. They could be your birthday or phone number.';
    else if (nameTaken(name)) e = 'That name is taken. Try one of the ideas.';
    else if (!pw) e = 'Please choose a password.';
    else if (!band) e = 'Please choose your age group.';
    const bio = f.bio.value.trim();
    if (!e && bio && redact(bio).found.length) e = 'Your bio includes personal details (' + redact(bio).found.join(', ') + '). Please remove them.';
    if (e) { err.textContent = e; err.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const a = newAccount({ username: name, ageBand: band, avatar: draft.avatar, interests: draft.interests, bio, email: f.email.value.trim(), pw: await hashPw(pw) });
    if (f.emName.value.trim() || f.emPhone.value.trim()) a.emergency = { name: f.emName.value.trim(), phone: f.emPhone.value.trim() };
    S.accounts[name.toLowerCase()] = a;
    S.convos[name] = [{ id: 'Ama2K', kind: 'friend', msgs: [{ from: 'Ama2K', text: `Welcome to Ama2K, ${name}! This is a demo chat. Add friends with their code from Messages.`, at: Date.now() }] }];
    S.notifs[name] = [{ text: 'Welcome to Ama2K! Finish your profile in My Space whenever you like.', link: 'myspace', at: Date.now(), read: false }];
    draft = null; enter(a);
  }
});

/* First-run onboarding for new accounts */
export function onboarding() {
  const a = me(); if (!a?.firstRun) return;
  a.firstRun = false; save();
  modal(`<div class="center">${avatar(a.avatar, 'lg ring')}<h2 class="mt" style="padding:0">Welcome, ${esc(a.username)}</h2>
    <p class="muted">Here's how Ama2K works.</p></div>
    <div class="option" style="cursor:default"><span class="tile">${ic('play')}</span><span class="grow"><b>Home is for fun</b><small>Like, save, skip and comment on posts and videos.</small></span></div>
    <div class="option" style="cursor:default"><span class="tile">${ic('support')}</span><span class="grow"><b>Help is always separate</b><small>Help Centre, Vent Hub and Resources are there when you need them.</small></span></div>
    <div class="option" style="cursor:default"><span class="tile plum">${ic('shield')}</span><span class="grow"><b>Panic Button on every screen</b><small>Top right. It shows a countdown you can cancel.</small></span></div>
    <div class="row wrap mt"><button class="btn" data-action="onboard-done">Let's go</button><a class="btn soft" href="#/myspace">Finish my profile</a></div>`);
}
