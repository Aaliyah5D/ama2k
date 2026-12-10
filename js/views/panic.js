/* Panic Button: discreet emergency screen with a cancellable countdown. DEMO MODE: nothing is sent to anyone outside Ama2K. */
import { V, A, I, S, $, esc, ic, me, save, toast, modal, closeModal, go, R, uid, notify, INFO, seg, demoFlag } from '../core.js';

let P = null; // { stage: 'countdown'|'sent'|'cancelled', left, total, timer, opts, loc }

function overlay() {
  let el = $('#panic'); if (!el) { el = document.createElement('div'); el.id = 'panic'; el.className = 'panic-screen'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Emergency help'); document.body.append(el); }
  return el;
}
function close() { clearInterval(P?.timer); P = null; $('#panic')?.remove(); document.body.style.overflow = ''; }
function drawPanic() {
  if (!P) return;
  const el = overlay(); document.body.style.overflow = 'hidden';
  const a = me(); const hasContact = !!(a.emergency.name || a.emergency.phone);
  const C = 2 * Math.PI * 80;
  if (P.stage === 'countdown') {
    el.innerHTML = `<div class="panic-box fade-in">
      <span class="demo-flag">${ic('info', 'sm')} Demo mode</span>
      <h1 class="mt">Emergency help</h1>
      <p class="muted">Ama2K is about to request help. Cancel if you pressed this by accident.</p>
      <div class="ring" role="timer" aria-live="assertive" aria-label="${P.left} seconds until the alert is sent"><svg viewBox="0 0 180 180"><circle class="track" cx="90" cy="90" r="80"/><circle class="prog" cx="90" cy="90" r="80" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - P.left / P.total)}"/></svg><div class="num">${P.left}</div></div>
      <button class="btn plum block" data-action="panic-cancel" style="padding:16px;font-size:1.05rem">${ic('x')} Cancel alert</button>
      <div class="card mt" style="text-align:left">
        <b class="small">When the countdown ends, Ama2K will:</b>
        <label class="check"><input type="checkbox" data-input="panic-opt" data-k="contact" ${P.opts.contact ? 'checked' : ''} ${hasContact ? '' : 'disabled'}> Notify my emergency contact ${hasContact ? `(${esc(a.emergency.name || 'saved contact')})` : '<span class="muted">(none saved)</span>'}</label>
        <label class="check"><input type="checkbox" data-input="panic-opt" data-k="support" ${P.opts.support ? 'checked' : ''}> Ask the Ama2K support team for help</label>
        <div class="check" style="cursor:default"><input type="checkbox" ${P.loc ? 'checked' : ''} disabled> <span>Share my location ${P.loc ? `<span class="tag ok">Allowed</span>` : `<button class="link-btn" data-action="panic-loc">Allow location</button>`}</span></div>
        <p class="tiny muted mt0" style="margin:6px 0 0">Prototype: these steps are simulated. No messages are sent and no one outside Ama2K is contacted.</p>
      </div>
      <button class="btn soft block" data-action="panic-now">Send now</button>
      <p class="small mt">In immediate danger? Call <a href="tel:10111"><b>10111</b></a> or <a href="tel:112"><b>112</b></a> yourself.</p>
    </div>`;
  } else if (P.stage === 'sent') {
    el.innerHTML = `<div class="panic-box fade-in">
      <span class="demo-flag">${ic('info', 'sm')} Demo mode: simulated alert</span>
      <h1 class="mt">Alert activated (demo)</h1>
      <p class="muted">This is a demonstration. <b>No real messages were sent and emergency services have not been contacted.</b></p>
      <div class="card status-list">
        <div class="status-item"><span class="tile">${ic('user')}</span><div class="grow"><b>Emergency contact</b><small>${P.opts.contact ? `Simulated only: a real version would text ${esc(me().emergency.name || 'your contact')}. Nothing was sent.` : 'Not selected.'}</small></div><span class="tag ${P.opts.contact ? 'plum' : ''}">${P.opts.contact ? 'Simulated' : 'Off'}</span></div>
        <div class="status-item"><span class="tile">${ic('pin')}</span><div class="grow"><b>Location</b><small>${P.loc ? `Captured on this device only (${P.loc}). Not sent anywhere.` : 'Not shared.'}</small></div><span class="tag ${P.loc ? 'plum' : ''}">${P.loc ? 'Demo' : 'Off'}</span></div>
        <div class="status-item"><span class="tile">${ic('support')}</span><div class="grow"><b>Ama2K support team</b><small>${P.opts.support ? 'A demo alert was added to the Support desk (Demo Support account). No real responder is connected.' : 'Not selected.'}</small></div><span class="tag ${P.opts.support ? 'ok' : ''}">${P.opts.support ? 'In Support desk' : 'Off'}</span></div>
        <div class="status-item"><span class="tile plum">${ic('phone')}</span><div class="grow"><b>Police & ambulance</b><small>Not contacted. Ama2K can't call emergency services for you. Call them directly:</small>
          <div class="row wrap mt"><a class="btn sm plum" href="tel:10111">${ic('phone', 'sm')} Police 10111</a><a class="btn sm soft" href="tel:112">112</a><a class="btn sm soft" href="tel:10177">Ambulance 10177</a></div></div></div>
      </div>
      <button class="btn block" data-action="panic-safe">I'm safe now</button>
      <button class="btn ghost block mt" data-action="panic-close">Close</button>
    </div>`;
  } else {
    el.innerHTML = `<div class="panic-box fade-in"><div class="empty-art" style="width:72px;height:72px;margin:0 auto 12px;border-radius:24px;background:var(--grad-soft);display:grid;place-items:center">${ic('check', 'lg')}</div>
      <h1>Alert cancelled</h1><p class="muted">Nothing was sent. You can open the Panic Button again any time.</p>
      <button class="btn block" data-action="panic-close">Back to Ama2K</button><a class="btn soft block mt" href="#/help" data-action="panic-close-help">Talk to someone instead</a></div>`;
  }
  el.querySelector('.btn')?.focus({ preventScroll: true });
}
export function openPanic(source = 'button') {
  if (!me()) return;
  if (P) return;
  const total = me().settings.panicSeconds || 10;
  P = { stage: 'countdown', left: total, total, opts: { contact: !!(me().emergency.name || me().emergency.phone), support: true }, loc: '', source };
  P.timer = setInterval(() => { if (!P || P.stage !== 'countdown') return; P.left--; if (P.left <= 0) activate(); else drawPanic(); }, 1000);
  drawPanic();
}
function activate() {
  clearInterval(P.timer); P.stage = 'sent';
  const entry = { id: 'pa' + uid(), from: me().username, at: Date.now(), loc: P.loc, contact: P.opts.contact, support: P.opts.support, source: P.source, status: P.opts.support ? 'new' : 'logged' };
  S.panicLog.unshift(entry);
  if (P.opts.support) Object.values(S.accounts).filter((a) => a.role === 'support').forEach((a) => notify(a.username, `Demo panic alert from ${me().username}`, 'support-desk', 'safety'));
  save(); drawPanic();
}

Object.assign(A, {
  panic: () => openPanic('button'),
  'panic-cancel': () => { clearInterval(P.timer); P.stage = 'cancelled'; drawPanic(); },
  'panic-now': () => activate(),
  'panic-loc': () => {
    if (!navigator.geolocation) { toast('Location isn\'t available on this device.'); return; }
    navigator.geolocation.getCurrentPosition((pos) => { if (!P) return; P.loc = pos.coords.latitude.toFixed(3) + ', ' + pos.coords.longitude.toFixed(3); drawPanic(); },
      () => toast('Location permission was not given.'), { timeout: 8000 });
  },
  'panic-safe': () => { const e = S.panicLog.find((x) => x.from === me().username && x.status !== 'resolved'); if (e) { e.status = 'safe'; e.safeAt = Date.now(); save(); } close(); toast('Glad you\'re safe. Marked as safe.'); R.render(true); },
  'panic-close': () => { close(); R.render(true); },
  'panic-close-help': () => { close(); go('help'); }
});
I['panic-opt'] = (t) => { if (P) P.opts[t.dataset.k] = t.checked; };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && P?.stage === 'countdown') { e.stopImmediatePropagation(); A['panic-cancel'](); } }, true);

/* ---------- voice activation (optional, off by default) ---------- */
let rec = null;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function startVoice() {
  if (!SR) { toast('Voice activation isn\'t supported in this browser.'); return false; }
  if (rec) return true;
  rec = new SR(); rec.continuous = true; rec.interimResults = false; rec.lang = 'en-ZA';
  rec.onresult = (e) => {
    const said = [...e.results].slice(e.resultIndex).map((r) => r[0].transcript.toLowerCase()).join(' ');
    if (/i need help|send (an )?emergency alert|emergency alert/.test(said)) openPanic('voice');
  };
  rec.onerror = (e) => { if (e.error === 'not-allowed') { toast('Microphone permission was not given.'); stopVoice(); } };
  rec.onend = () => { if (rec && R.listening) { try { rec.start(); } catch (err) { /* ignore */ } } };
  try { rec.start(); R.listening = true; } catch (err) { R.listening = false; }
  return true;
}
function stopVoice() { R.listening = false; try { rec?.stop(); } catch (e) { /* ignore */ } rec = null; R.render(true); }
A['voice-toggle'] = () => { if (R.listening) { stopVoice(); toast('Voice activation paused'); } else if (startVoice()) { toast('Listening for "Ama2K, I need help"'); R.render(true); } };
window.addEventListener('hashchange', () => { if (!me()?.settings.voice && R.listening) stopVoice(); });

/* ---------- Emergency gestures & panic settings ---------- */
V.safety = () => {
  const s = me().settings;
  return {
    title: 'Emergency settings', back: true,
    body: `<h1>Panic Button & emergency gestures</h1><p class="muted">Everything here is optional and off by default. You're in control.</p>
      <div class="card"><div class="card-title">${ic('clock')}<h3>Countdown before an alert</h3></div><p class="small muted mt0">Gives you time to cancel an accidental press.</p>${seg('panicSeconds', s.panicSeconds, [[5, '5 sec'], [10, '10 sec (demo default)'], [15, '15 sec']])}</div>
      <div class="card"><div class="setting-row"><span class="tile">${ic('mic')}</span><div class="grow"><b>Voice activation</b><small>Say "Ama2K, I need help" or "Send emergency alert" to open the Panic Button.</small></div>
        <span class="switch"><input type="checkbox" data-input="voice-setting" ${s.voice ? 'checked' : ''} aria-label="Voice activation"><span></span></span></div>
        <div class="note small">${ic('info', 'sm')}<span>${esc(INFO.voice)} It only works while Ama2K is open on screen. Use the microphone button in the top bar to pause or resume it.</span></div>
        ${SR ? '' : '<p class="small err">Your browser doesn\'t support speech recognition. Try Chrome or Edge.</p>'}</div>
      <div class="card"><div class="card-title">${ic('smartphone')}<h3>Gesture concepts</h3>${demoFlag('Simulation')}</div>
        <div class="setting-row"><div class="grow"><b>Shake to alert</b><small>Shake your phone firmly to open the Panic Button.</small></div><span class="switch"><input type="checkbox" data-input="gesture" data-k="shake" ${s.shake ? 'checked' : ''} aria-label="Shake to alert"><span></span></span></div>
        <div class="setting-row"><div class="grow"><b>Drop detection</b><small>Open the Panic Button if your phone is dropped suddenly.</small></div><span class="switch"><input type="checkbox" data-input="gesture" data-k="drop" ${s.drop ? 'checked' : ''} aria-label="Drop detection"><span></span></span></div>
        <div class="row wrap mt"><button class="btn sm soft" data-action="simulate" data-k="shake">${ic('activity', 'sm')} Simulate a shake</button><button class="btn sm soft" data-action="simulate" data-k="drop">${ic('down', 'sm')} Simulate a drop</button></div>
        <div class="note warn small">${ic('alert', 'sm')}<span>A web browser can't reliably detect shakes or drops in the background. A real version needs a native mobile app, your consent and lots of testing to avoid false alarms. In this prototype these are simulations only.</span></div></div>
      <div class="card"><div class="card-title">${ic('user')}<h3>Emergency contact</h3></div><p class="small muted mt0">${me().emergency.name ? `Saved: <b>${esc(me().emergency.name)}</b>` : 'None saved yet.'} Edit it in <a href="#/myspace">My Space</a>. Please use fictional details in this prototype.</p></div>
      <button class="btn block" data-action="panic">${ic('shield', 'sm')} Try the Panic Button (demo)</button>`
  };
};
Object.assign(A, {
  simulate: (el) => {
    const k = el.dataset.k;
    if (!me().settings[k]) { toast(`Turn on ${k === 'shake' ? 'Shake to alert' : 'Drop detection'} first.`); return; }
    toast(k === 'shake' ? 'Shake detected (simulated)' : 'Drop detected (simulated)'); openPanic(k);
  }
});
I['voice-setting'] = (t) => {
  me().settings.voice = t.checked; save();
  if (t.checked) { if (startVoice()) toast('Voice activation on. Listening while Ama2K is open.'); else { me().settings.voice = false; t.checked = false; save(); } }
  else stopVoice();
  R.render(true);
};
I.gesture = (t) => { me().settings[t.dataset.k] = t.checked; save(); toast(t.checked ? 'Turned on (simulation)' : 'Turned off'); };
export { openPanic as panic };
