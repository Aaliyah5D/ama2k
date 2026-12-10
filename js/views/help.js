/* Help Centre: four support pathways, simulated peer matching and trained-support referrals. */
import { D } from '../demo-data.js';
import { V, A, F, S, $, esc, ic, avatar, me, save, toast, modal, closeModal, go, R, uid, safeText, demoFlag, notify, ago } from '../core.js';

const PATHS = [
  ['listen', 'headphones', 'Someone to listen', 'A peer who mostly listens, no pressure'],
  ['vent', 'edit', 'A safe place to vent', 'Write it out in the Vent Hub, no judgement'],
  ['similar', 'users', 'Talk to someone with similar experiences', 'Get matched with members who\'ve been there'],
  ['trained', 'badge', 'Speak to a trained support person', 'Referral to trained support or a helpline']
];
let topic = null;
let match = null; // { stage: 'searching' | 'results', requests: {username: 'sent'|'accepted'}, incoming: 'pending'|'accepted'|'declined' }

V.help = (path) => {
  if (path === 'trained') return trainedView();
  if (path === 'listen' || path === 'similar') return topicView(path);
  return {
    title: 'Help Centre',
    body: `<section class="hero"><h1>What kind of support do you need?</h1><p class="muted mt0">Pick what feels right. You stay anonymous: only your username and avatar are ever shown.</p></section>
      ${PATHS.map(([k, i, t, s]) => `<button class="option" data-action="help-path" data-k="${k}"><span class="tile">${ic(i)}</span><span class="grow"><b>${t}</b><small>${s}</small></span>${ic('chevron')}</button>`).join('')}
      <div class="section-title"><h2>Other ways to get help</h2></div>
      <div class="grid2">
        <a class="tile-card" href="#/directory"><span class="tile blue">${ic('phone')}</span><b>Helplines & services near you</b><small>Free numbers, police stations, clinics and more</small></a>
        <a class="tile-card" href="#/resources"><span class="tile blue">${ic('book')}</span><b>Safety guides</b><small>Cyberbullying, blackmail, privacy and more</small></a>
      </div>
      <div class="note mt">${ic('info')}<span>Ama2K is not an emergency service. If you're in danger right now, call <a href="tel:10111">10111</a> or <a href="tel:112">112</a>, or open the Panic Button.</span></div>`
  };
};

function topicView(path) {
  const listen = path === 'listen';
  if (match && topic) return matchView(path);
  return {
    title: 'Help Centre', back: true,
    body: `<div class="steps"><i class="on"></i><i class="on"></i><i></i></div>
      <h1>${listen ? 'Someone to listen' : 'Talk to people who get it'}</h1><p class="muted">What's it about? We'll look for members who understand.</p>
      ${D.helpTopics.map((t) => `<button class="option ${topic === t.id ? 'sel' : ''}" data-action="help-topic" data-t="${t.id}" aria-pressed="${topic === t.id}"><span class="tile">${ic(t.icon)}</span><span class="grow"><b>${t.label}</b><small>${t.sub}</small></span><span class="radio"></span></button>`).join('')}
      <div class="note">${ic('lock')}<span>You stay anonymous. Matches only see your username, avatar and the topic you picked.</span></div>
      <button class="btn block" data-action="help-match" data-p="${path}" ${topic ? '' : 'disabled'}>Find my matches</button>`
  };
}
function matchView(path) {
  const t = D.helpTopics.find((x) => x.id === topic);
  const searching = match.stage === 'searching';
  return {
    title: 'Help Centre', back: true,
    body: `<div class="steps"><i class="on"></i><i class="on"></i><i class="on"></i></div>
      <div class="row between wrap"><h1 style="margin:0">Your matches</h1>${demoFlag('Simulated matching')}</div>
      <p class="muted">Topic: <b>${esc(t.label)}</b>. ${path === 'listen' ? 'These members offered to listen.' : 'These members have been through something similar.'}</p>
      ${searching ? `<div class="card center"><span class="typing"><i></i><i></i><i></i></span><p class="small muted mt0" style="margin:8px 0 0">Finding people who understand…</p></div>`
      : `${match.incoming !== 'declined' ? `<div class="card" style="border-color:var(--pink)"><div class="row">${avatar(5)}<div class="grow"><b>SunnyTaco wants to connect</b><small class="muted">About ${esc(t.label.toLowerCase())} · Anonymous peer</small></div></div>
          ${match.incoming === 'accepted' ? `<div class="row mt"><span class="tag ok">${ic('check', 'sm')} Accepted</span><button class="btn sm" data-action="peer-chat" data-u="SunnyTaco">Open safe chat</button></div>`
            : `<div class="row mt"><button class="btn sm" data-action="peer-incoming" data-v="accepted">Accept</button><button class="btn sm soft" data-action="peer-incoming" data-v="declined">Decline</button></div>`}</div>` : ''}
        ${D.peerMatches.map((m) => { const st = match.requests[m.username];
          return `<div class="card"><div class="row">${avatar(m.avatar)}<div class="grow"><b>${esc(m.username)}</b><small class="muted">${esc(m.line)}</small></div>
            ${st === 'accepted' ? `<button class="btn sm" data-action="peer-chat" data-u="${m.username}">Open chat</button>` : st === 'sent' ? `<span class="tag plum">${ic('clock', 'sm')} Waiting…</span>` : `<button class="btn sm soft" data-action="peer-request" data-u="${m.username}">Send request</button>`}</div></div>`; }).join('')}`}
      <div class="note small">${ic('shield', 'sm')}<span>Safe conversation: personal details are hidden automatically, threats are blocked, and you can leave, block or report at any time. Replies from these fictional members are simulated in this demo.</span></div>
      <button class="btn soft" data-action="help-restart">Choose a different topic</button>`,
    after: () => { if (searching) setTimeout(() => { if (match?.stage === 'searching') { match.stage = 'results'; R.render(true); } }, 900); }
  };
}

function trainedView() {
  const mine = S.referrals.filter((r) => r.from === me().username);
  return {
    title: 'Trained support', back: true,
    body: `<h1>Speak to a trained support person</h1>
      <div class="card"><div class="card-title">${ic('info')}<h3>How this is different from peer support</h3></div>
        <ul class="small" style="padding-left:18px;margin:0"><li><b>Peers</b> are members sharing their own experience. They're not trained.</li><li><b>Trained support</b> means a counsellor, social worker or helpline worker who can give professional help and referrals.</li><li>If you're in danger right now, call <a href="tel:10111">10111</a> or <a href="tel:112">112</a>.</li></ul></div>
      ${mine.length ? `<div class="section-title"><h2>Your requests</h2></div>${mine.map((r) => `<div class="card row"><span class="tile">${ic('badge')}</span><div class="grow"><b>${esc(r.topic)}</b><small class="muted">${ago(r.at)} ago · ${esc(r.contact)}</small></div><span class="tag ${r.status === 'new' ? 'plum' : r.status === 'resolved' ? 'ok' : 'blue'}">${({ new: 'Waiting', accepted: 'Accepted', resolved: 'Resolved' })[r.status]}</span></div>`).join('')}` : ''}
      <div class="section-title"><h2>Referral options</h2></div>
      ${D.referrals.map((r) => `<div class="card"><div class="row top"><span class="tile ${r.kind === 'public' ? 'blue' : ''}">${ic(r.kind === 'public' ? 'phone' : 'support')}</span>
        <div class="grow"><div class="row wrap"><b>${esc(r.name)}</b>${r.kind === 'demo' ? demoFlag('Demo entry') : '<span class="verify-flag">Public helpline · verify before launch</span>'}</div>
        <p class="small muted mt0" style="margin:4px 0 0">${esc(r.desc)}${r.note ? ' ' + esc(r.note) : ''}</p></div></div>
        <div class="row wrap mt">${r.id === 'ama-team' ? '<button class="btn sm" data-action="referral-form">Request a referral</button>' : r.number ? `<a class="btn sm soft" href="tel:${r.number}">${ic('phone', 'sm')} Call ${esc(r.display || r.number)}</a>` : ''}</div></div>`).join('')}
      <p class="tiny muted">${esc(D.helplineSource)}</p>`
  };
}

Object.assign(A, {
  'help-path': (el) => {
    const k = el.dataset.k;
    if (k === 'vent') { go('vent'); setTimeout(() => A['vent-compose']?.(), 60); return; }
    topic = null; match = null; go('help/' + k);
  },
  'help-topic': (el) => { topic = el.dataset.t; R.render(true); },
  'help-match': () => { match = { stage: 'searching', requests: {}, incoming: 'pending' }; R.render(true); },
  'help-restart': () => { match = null; topic = null; R.render(); },
  'peer-request': (el) => {
    const u = el.dataset.u; match.requests[u] = 'sent'; R.render(true);
    setTimeout(() => { if (match) { match.requests[u] = 'accepted'; toast(u + ' accepted your request (demo)'); R.render(true); } }, 1800);
  },
  'peer-incoming': (el) => { match.incoming = el.dataset.v; R.render(true); },
  'peer-chat': (el) => {
    const u = el.dataset.u; const t = D.helpTopics.find((x) => x.id === topic);
    const list = (S.convos[me().username] = S.convos[me().username] || []);
    let c = list.find((x) => x.id === u);
    if (!c) { c = { id: u, kind: 'peer', topic: t?.label, msgs: [], at: Date.now() }; list.push(c); }
    c.kind = 'peer'; c.topic = t?.label;
    c.msgs.push({ from: 'sys', text: `Safe peer chat about ${t?.label || 'your topic'}. You can leave, block or report at any time.`, at: Date.now() });
    c.msgs.push({ from: u, text: D.peerReplies[0], at: Date.now(), demo: true });
    save(); go('messages/' + encodeURIComponent(u));
  },
  'referral-form': () => modal(`<h2>Request trained support</h2><p class="small">${demoFlag()} In this prototype your request goes to the <b>Demo Support</b> account. No real professional is connected.</p>
    <form data-form="referral">
      <label class="field"><span class="field-label">What's it about?</span><select name="topic">${['Cyberbullying', 'Extortion or blackmail', 'Family', 'School pressure', 'Mental wellbeing', 'Relationships', 'Something else'].map((x) => `<option>${x}</option>`).join('')}</select></label>
      <label class="field"><span class="field-label">How soon do you need support?</span><select name="urgency"><option>This week</option><option>Soon</option><option>Today</option></select></label>
      <label class="field"><span class="field-label">How should they contact you?</span><select name="contact"><option>In-app chat only (most private)</option></select></label>
      <label class="field"><span class="field-label">Anything they should know? <span class="opt">(optional)</span></span><textarea name="note" maxlength="400" style="min-height:80px"></textarea></label>
      <div class="note small">${ic('info', 'sm')}<span>If you're in danger right now, don't wait: call 10111 or 112.</span></div>
      <button class="btn block" type="submit">Send request</button></form>`)
});
F.referral = (f) => {
  const v = Object.fromEntries(new FormData(f));
  const note = v.note?.trim() ? safeText(v.note) : ''; if (note === null) return;
  S.referrals.unshift({ id: 'rr' + uid(), from: me().username, topic: v.topic, urgency: v.urgency, contact: v.contact, note, status: 'new', at: Date.now() });
  Object.values(S.accounts).filter((a) => a.role === 'support').forEach((a) => notify(a.username, `New referral request from ${me().username}`, 'support-desk', 'safety'));
  const list = (S.convos[me().username] = S.convos[me().username] || []);
  let c = list.find((x) => x.id === 'StarrySoul');
  if (!c) { c = { id: 'StarrySoul', kind: 'support', msgs: [] }; list.push(c); }
  c.kind = 'support'; c.at = Date.now();
  c.msgs.push({ from: 'sys', text: 'Your referral request was sent to the support team (demo). Replies from the Demo Support account will appear here.', at: Date.now() });
  save(); closeModal();
  modal(`<div class="center"><div class="empty-art" style="width:64px;height:64px;margin:0 auto 12px;border-radius:20px;background:var(--grad-soft);display:grid;place-items:center">${ic('check', 'lg')}</div><h2 style="padding:0">Request sent</h2>
    <p class="muted">${demoFlag()} Your request is in the Support desk of the Demo Support account. No real professional has been contacted.</p><p class="small">Log in as <b>StarrySoul</b> to see the other side.</p><button class="btn" data-action="close">Done</button></div>`);
  R.render(true);
};
