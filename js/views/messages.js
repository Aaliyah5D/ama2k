/* Messages: conversations, optional AI assistant (never reads your chats) and the user-initiated "Second Thought" check. */
import { D } from '../demo-data.js';
import { V, A, F, I, S, $, esc, ic, avatar, me, save, toast, modal, closeModal, go, R, pick, safeText, redact, THREAT, person, acct, ago, notify,
  blockedBetween, empty, demoFlag, menu, closeMenu } from '../core.js';
import { reportModal, blockModal } from '../components.js';

const myConvos = () => (S.convos[me().username] = S.convos[me().username] || []);
const findConvo = (id) => myConvos().find((c) => c.id === id);
let assistantOpen = false;
let aiBusy = false;
let typing = {};

export function sendMessage(from, to, text, kind = 'friend', meta = {}) {
  const mk = (owner, other, k) => { const list = (S.convos[owner] = S.convos[owner] || []); let c = list.find((x) => x.id === other); if (!c) { c = { id: other, kind: k, msgs: [], ...meta }; list.push(c); } return c; };
  const c1 = mk(from, to, kind); c1.msgs.push({ from, text, at: Date.now() }); c1.at = Date.now();
  const target = acct(to);
  if (target) { const c2 = mk(target.username, from, ({ support: 'support-client', 'support-client': 'support' })[kind] || kind); c2.msgs.push({ from, text, at: Date.now() }); c2.unread = true; c2.at = Date.now(); notify(target.username, `New message from ${from}`, 'messages/' + encodeURIComponent(from), 'messages'); }
  save();
}
function canMessage(name) {
  if (blockedBetween(me().username, name)) return { ok: false, why: 'You can\'t message this account.' };
  const t = acct(name); if (!t || t.username === me().username) return { ok: true };
  const mode = t.settings.messages;
  if (mode === 'nobody') return { ok: false, why: `${name} isn't accepting messages right now.` };
  if (mode === 'connections' && !t.connections.includes(me().username) && !findConvo(name)) return { ok: false, why: `${name} only accepts messages from connections.` };
  return { ok: true };
}
const convoLabel = (c) => c.kind === 'support' ? 'Ama2K Support (demo)' : c.id;
const kindTag = (c) => c.kind === 'peer' ? `<span class="tag blue">Peer support${c.topic ? ' · ' + esc(c.topic) : ''}</span>` : c.kind === 'support' ? '<span class="tag plum">Support team (demo)</span>' : c.kind === 'support-client' ? '<span class="tag plum">Support client</span>' : '';

function listHTML(active) {
  const a = me();
  const convos = myConvos().filter((c) => !blockedBetween(a.username, c.id)).sort((x, y) => (y.at || y.msgs.at(-1)?.at || 0) - (x.at || x.msgs.at(-1)?.at || 0));
  return `<div class="chat-list">
    <div class="row between" style="padding:6px 8px 10px"><b>Chats</b><button class="btn sm soft" data-action="new-chat">${ic('user-plus', 'sm')} New</button></div>
    ${a.settings.assistant !== false ? `<a class="chat-item ${active === 'assistant' ? 'on' : ''}" href="#/messages/assistant"><span class="avatar" style="display:grid;place-items:center;background:var(--blue-soft)">${ic('sparkle')}</span><span class="grow"><b>Ama Assistant <span class="tag blue">Optional</span></b><small>AI help with safety questions. Never reads your chats.</small></span></a>` : ''}
    ${convos.map((c) => { const last = c.msgs.at(-1); const p = person(c.id); return `<a class="chat-item ${active === c.id ? 'on' : ''}" href="#/messages/${encodeURIComponent(c.id)}">${c.kind === 'support' ? `<span class="avatar" style="display:grid;place-items:center;background:var(--plum);color:var(--cream)">${ic('support')}</span>` : avatar(p.avatar)}
      <span class="grow"><b>${esc(convoLabel(c))}${c.unread ? ' <span class="badge" style="display:inline-grid;margin-left:4px">1</span>' : ''}</b><small>${last ? esc((last.from === a.username ? 'You: ' : '') + last.text) : 'Say hi'}</small></span><span class="tiny muted">${last ? ago(last.at) : ''}</span></a>`; }).join('')}
    ${!convos.length ? '<p class="small muted center" style="padding:16px">No chats yet. Tap New to connect with someone by username or code.</p>' : ''}
  </div>`;
}
function msgHTML(m, c) {
  const mine = m.from === me().username;
  if (m.from === 'sys') return `<div class="msg sys">${esc(m.text)}</div>`;
  if (m.from === 'ai') return `<div class="msg ai"><span class="from">Ama Assistant${m.offline ? ' · offline demo reply' : ''}</span>${esc(m.text)}</div>`;
  return `<div class="msg ${mine ? 'me' : 'them'}">${!mine && c?.kind === 'support' ? '<span class="from">Ama2K Support (demo)</span>' : ''}${esc(m.text)}${!mine && c ? `<button class="msg-more" data-action="msg-menu" data-c="${esc(c.id)}" data-t="${esc(m.text)}" aria-label="Message options">${ic('more', 'sm')}</button>` : ''}${m.demo ? '<span class="from" style="margin:4px 0 0">Demo reply</span>' : ''}</div>`;
}
function assistantHTML(inDrawer) {
  const hist = me().assistant || [];
  const sugg = ['Someone is threatening to share my photos', 'How do I block someone?', 'Is this message a scam?', 'Where can I find help near me?'];
  return `<div class="chat-msgs" id="ai-msgs">
    <div class="note small">${ic('sparkle', 'sm')}<span><b>Optional AI assistant.</b> It can explain digital safety and point you to resources. It's not a person or a counsellor, and it can't see your other chats. In danger? Use the Panic Button.</span></div>
    ${hist.length ? '' : `<div class="chips wrap">${sugg.map((s) => `<button class="chip" data-action="ai-suggest" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
    ${hist.map((m) => msgHTML(m)).join('')}
    ${aiBusy ? '<div class="msg ai"><span class="typing"><i></i><i></i><i></i></span></div>' : ''}
  </div>
  <form class="chat-compose" data-form="ai"><input type="text" name="m" placeholder="Ask about digital safety…" autocomplete="off" maxlength="800" aria-label="Message the assistant"><button class="send" type="submit" aria-label="Send">${ic('send', 'sm')}</button></form>`;
}

V.messages = (id) => {
  const a = me();
  let pane;
  if (id === 'assistant' && a.settings.assistant !== false) {
    pane = `<div class="chat-head"><a class="icon-btn mobile-only" href="#/messages" aria-label="Back to chats">${ic('back')}</a><span class="avatar" style="display:grid;place-items:center;background:var(--blue-soft)">${ic('sparkle')}</span><div class="grow"><b>Ama Assistant</b><div class="tiny muted">Optional · AI, not a person</div></div>
      <button class="icon-btn" data-action="ai-clear" aria-label="Clear assistant chat">${ic('trash', 'sm')}</button></div>${assistantHTML()}`;
  } else if (id && findConvo(id) && !blockedBetween(a.username, id)) {
    const c = findConvo(id); c.unread = false; save();
    const p = person(id);
    pane = `<div class="chat-head"><a class="icon-btn mobile-only" href="#/messages" aria-label="Back to chats">${ic('back')}</a>${c.kind === 'support' ? `<span class="avatar" style="display:grid;place-items:center;background:var(--plum);color:var(--cream)">${ic('support')}</span>` : avatar(p.avatar)}
      <div class="grow"><b>${c.kind === 'support' ? 'Ama2K Support (demo)' : `<a href="#/profile/${encodeURIComponent(id)}" style="color:inherit">${esc(id)}</a>`}</b><div>${kindTag(c)}</div></div>
      ${a.settings.assistant !== false ? `<button class="btn sm soft" data-action="assistant-open">${ic('sparkle', 'sm')}<span class="desk-only">Assistant</span></button>` : ''}
      <button class="icon-btn" data-action="chat-menu" data-c="${esc(id)}" aria-label="Chat options">${ic('more')}</button></div>
      <div class="chat-msgs" id="chat-msgs">
        <div class="msg sys">${ic('lock', 'sm')} Personal details are hidden automatically and threats are blocked. ${!acct(id) ? 'Replies from fictional demo members are simulated.' : ''}</div>
        ${c.msgs.map((m) => msgHTML(m, c)).join('')}
        ${typing[id] ? '<div class="msg them"><span class="typing"><i></i><i></i><i></i></span></div>' : ''}
      </div>
      <form class="chat-compose" data-form="dm" data-c="${esc(id)}">
        <button type="button" class="icon-btn" data-action="second-thought" title="Second Thought: check before sending" aria-label="Second Thought: check this message before sending">${ic('shield', 'sm')}</button>
        <input type="text" name="m" placeholder="Message…" autocomplete="off" maxlength="600" aria-label="Message">
        <button class="send" type="submit" aria-label="Send">${ic('send', 'sm')}</button></form>
      ${assistantOpen ? `<aside class="drawer" aria-label="Ama Assistant"><div class="drawer-head"><span class="avatar sm" style="display:grid;place-items:center;background:var(--blue-soft)">${ic('sparkle', 'sm')}</span><b class="grow">Ama Assistant</b><button class="btn sm soft" data-action="assistant-close">Close and back to ${esc(id)}</button></div>${assistantHTML(true)}</aside>` : ''}`;
  } else {
    pane = `<div class="empty" style="margin:auto">${ic('chat', 'xl')}<h3 class="mt">Your messages</h3><p class="small muted">Pick a chat, or start a new one with a username or invite code.</p><button class="btn" data-action="new-chat">${ic('user-plus', 'sm')} New chat</button></div>`;
  }
  return {
    title: 'Messages', wide: true, noRight: true, protect: !!id, watermark: !!id && id !== 'assistant',
    body: `<div class="chat-layout ${id ? 'has-chat' : ''}">${listHTML(id)}<section class="chat-pane">${pane}</section></div>`,
    after: () => { ['chat-msgs', 'ai-msgs'].forEach((x) => { const el = document.getElementById(x); if (el) el.scrollTop = el.scrollHeight; }); }
  };
};
R.hooks.push(() => { $$ai(); });
function $$ai() { document.querySelectorAll('.drawer #ai-msgs').forEach((el) => { el.scrollTop = el.scrollHeight; }); }

/* ---------- AI ---------- */
async function askAI(history) {
  const msgs = history.filter((m) => m.from === 'me' || m.from === 'ai').map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text })).slice(-12);
  try {
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); if (!j.reply) throw new Error('empty');
    return { text: j.reply };
  } catch (e) { return { text: pick(D.aiOffline), offline: true }; }
}
async function sendAI(raw) {
  if (aiBusy) return;
  const text = safeText(raw); if (text === null) return;
  const a = me(); a.assistant = a.assistant || [];
  a.assistant.push({ from: 'me', text }); aiBusy = true; save(); R.render(true);
  const r = await askAI(a.assistant);
  aiBusy = false; a.assistant.push({ from: 'ai', text: r.text, offline: !!r.offline }); save(); R.render(true);
}

/* ---------- Second Thought (user-initiated, runs on this device) ---------- */
const INSULTS = /\b(stupid|idiot|ugly|loser|dumb|fat|hate you|shut up|worthless|nobody likes you)\b/i;
const SEVERE = /\b(kill yourself|kys|go die)\b/i;
function secondThought(text, received) {
  const out = [];
  if (SEVERE.test(text)) out.push(['bad', 'This could cause serious harm.', received ? 'Messages like this are never okay. Block and report, and talk to someone you trust.' : 'Please don\'t send this. If you\'re angry, step away and talk to someone.']);
  if (THREAT.test(text)) out.push(['bad', 'This looks like a threat or blackmail.', received ? 'Don\'t pay or send anything. Keep the message, block, report and tell an adult you trust.' : 'Ama2K will block threats from being sent.']);
  if (INSULTS.test(text)) out.push(['warn', 'This might hurt someone.', received ? 'You don\'t deserve this. You can report it or limit who can message you.' : 'Try saying how you feel instead, e.g. "That upset me."']);
  const pii = redact(text).found; if (pii.length) out.push(['warn', 'It includes personal details: ' + pii.join(', ') + '.', received ? 'Never share these details back.' : 'Ama2K will hide these automatically. Consider leaving them out.']);
  if (/(send (me )?(a )?(pic|photo|selfie)|keep (this|it) (a )?secret|don'?t tell (anyone|your parents))/i.test(text)) out.push(['warn', 'This sounds like pressure or secrecy.', 'Requests for photos or secrets are warning signs. You can say no, block and report.']);
  if (text.length > 12 && text === text.toUpperCase() && /[A-Z]/.test(text)) out.push(['warn', 'All capitals can read as shouting.', 'Try lower case if you don\'t mean to shout.']);
  return out;
}
function stModal(text, received) {
  const res = secondThought(text, received);
  modal(`<h2>Second Thought</h2><p class="small muted mt0">${demoFlag('Concept demo')} Runs only on your device when you ask it to. Nothing is sent anywhere, and Ama2K never scans your chats automatically. A real version would go through GRIT's consent, privacy and ethics review.</p>
    <div class="seg mb"><button class="${received ? '' : 'on'}" data-action="st-mode" data-r="0">Check my message</button><button class="${received ? 'on' : ''}" data-action="st-mode" data-r="1">Check a message I received</button></div>
    <form data-form="second-thought" data-r="${received ? 1 : 0}"><textarea name="t" maxlength="600" style="min-height:80px" placeholder="${received ? 'Paste the message you received' : 'Type the message you want to send'}">${esc(text)}</textarea><button class="btn sm mt" type="submit">Check</button></form>
    ${text ? `<div class="mt">${res.length ? res.map(([lvl, h, t]) => `<div class="note ${lvl === 'bad' ? 'pink' : 'warn'}">${ic(lvl === 'bad' ? 'alert' : 'info')}<span><b>${esc(h)}</b><br>${esc(t)}</span></div>`).join('')
      : `<div class="note">${ic('check')}<span><b>Looks okay.</b> Nothing worrying found. Trust your gut.</span></div>`}
      ${!received ? `<div class="row wrap mt"><button class="btn sm" data-action="st-use">Use this message</button><button class="btn sm soft" data-action="close">Keep editing</button></div>`
        : res.length ? `<div class="row wrap mt"><a class="btn sm" href="#/guide/threats">What to do</a><a class="btn sm soft" href="#/help">Get support</a></div>` : ''}</div>` : ''}`);
}

Object.assign(A, {
  'new-chat': () => modal(`<h2>New chat</h2><p class="small muted">Find people by their exact username or invite code. Ama2K never searches by real name.</p>
    <div class="code-box mb">${esc(me().code)}</div><p class="tiny muted center mt0">Your invite code. Share it only with people you trust.</p>
    <form data-form="find-person"><div class="row"><input type="text" name="q" placeholder="Username or AMA-XXXX-XX" aria-label="Username or invite code" autocapitalize="none"><button class="btn sm" type="submit">Find</button></div><div id="find-result" class="mt"></div></form>
    <p class="tiny muted mt">Demo: try <b>AMA-K7Q2-M4</b>, <b>VelvetComet</b> or the demo account <b>StarrySoul</b>.</p>`),
  'start-chat': (el) => {
    const n = el.dataset.u; const chk = canMessage(n);
    if (!chk.ok) { toast(chk.why); return; }
    if (!findConvo(n)) { myConvos().push({ id: n, kind: 'friend', msgs: [{ from: 'sys', text: `You connected with ${n}.`, at: Date.now() }], at: Date.now() }); }
    if (!me().connections.includes(n)) me().connections.push(n);
    const t = acct(n); if (t && !t.connections.includes(me().username)) t.connections.push(me().username);
    save(); closeModal(); go('messages/' + encodeURIComponent(n));
  },
  'chat-menu': (el) => {
    const id = el.dataset.c;
    menu(el, [{ icon: 'shield', label: 'Second Thought: check a message', action: 'st-received', data: {} },
      ...(findConvo(id)?.kind === 'support' ? [] : [{ icon: 'user', label: 'View profile', action: 'go-profile', data: { u: id } }]),
      { icon: 'flag', label: 'Report ' + id, action: 'report-user', data: { u: id } }, { icon: 'block', label: 'Block ' + id, action: 'block-user', data: { u: id }, danger: true }]);
  },
  'go-profile': (el) => { closeMenu(); go('profile/' + encodeURIComponent(el.dataset.u)); },
  'report-user': (el) => { closeMenu(); const c = findConvo(el.dataset.u); reportModal('account', 'user:' + el.dataset.u, el.dataset.u, { text: c ? c.msgs.filter((m) => m.from === el.dataset.u).map((m) => m.text).slice(-5).join(' / ') : '' }); },
  'block-user': (el) => { closeMenu(); blockModal(el.dataset.u); },
  'msg-menu': (el) => menu(el, [{ icon: 'flag', label: 'Report message', action: 'report-msg', data: { c: el.dataset.c, t: el.dataset.t } }, { icon: 'shield', label: 'Check with Second Thought', action: 'st-check', data: { t: el.dataset.t } }]),
  'report-msg': (el) => { closeMenu(); reportModal('message', 'msg:' + el.dataset.c, el.dataset.c, { text: el.dataset.t }); },
  'st-check': (el) => { closeMenu(); stModal(el.dataset.t, true); },
  'st-received': () => { closeMenu(); stModal('', true); },
  'second-thought': () => stModal($('[data-form=dm] input')?.value || '', false),
  'st-mode': (el) => stModal('', el.dataset.r === '1'),
  'st-use': () => { const t = $('[data-form=second-thought] textarea').value; closeModal(); const i = $('[data-form=dm] input'); if (i) { i.value = t; i.focus(); } },
  'assistant-open': () => { assistantOpen = true; R.render(true); },
  'assistant-close': () => { assistantOpen = false; R.render(true); },
  'ai-suggest': (el) => sendAI(el.dataset.t),
  'ai-clear': () => { me().assistant = []; save(); R.render(true); toast('Assistant chat cleared'); }
});
A.escape = () => { if (assistantOpen) { assistantOpen = false; R.render(true); } };
window.addEventListener('hashchange', () => { assistantOpen = false; });

Object.assign(F, {
  'find-person': (f) => {
    const q = f.q.value.trim(); const box = $('#find-result');
    if (!q) return;
    if (/\s/.test(q)) { box.innerHTML = '<p class="small muted">For safety, Ama2K never searches by real names. Use an exact username or code.</p>'; return; }
    const all = [...D.people, ...Object.values(S.accounts).map((a) => ({ username: a.username, avatar: a.avatar, code: a.code }))];
    const p = all.find((x) => x.username.toLowerCase() === q.toLowerCase() || (x.code && x.code.toUpperCase() === q.toUpperCase()));
    if (!p || p.username === me().username || blockedBetween(me().username, p.username)) { box.innerHTML = '<p class="small muted">No one found. Search only works with an exact username or invite code.</p>'; return; }
    const chk = canMessage(p.username);
    box.innerHTML = `<div class="list-row">${avatar(p.avatar)}<div class="grow"><b>${esc(p.username)}</b><small>${esc(p.code || '')}${acct(p.username)?.demo ? ' · Demo account' : ''}</small></div>${chk.ok ? `<button type="button" class="btn sm" data-action="start-chat" data-u="${esc(p.username)}">Message</button>` : `<span class="small muted">${esc(chk.why)}</span>`}</div>`;
  },
  dm: (f) => {
    const id = f.dataset.c; const chk = canMessage(id);
    if (!chk.ok) { toast(chk.why); return; }
    const text = safeText(f.m.value); if (text === null) return;
    const c = findConvo(id);
    sendMessage(me().username, id, text, c.kind);
    f.m.value = ''; R.render(true);
    if (!acct(id) && id !== 'Ama2K') {
      typing[id] = true; setTimeout(() => R.render(true), 300);
      setTimeout(() => {
        typing[id] = false;
        const cc = findConvo(id); if (!cc) return;
        cc.msgs.push({ from: id, text: pick(c.kind === 'peer' ? D.peerReplies : D.friendReplies), at: Date.now(), demo: true }); save();
        if (location.hash.includes('messages/')) R.render(true);
      }, 1600 + Math.random() * 1200);
    }
    requestAnimationFrame(() => $('[data-form=dm] input')?.focus({ preventScroll: true }));
  },
  ai: (f) => { const t = f.m.value; f.m.value = ''; sendAI(t); },
  'second-thought': (f) => stModal(f.t.value, f.dataset.r === '1')
});
export { findConvo, myConvos };
