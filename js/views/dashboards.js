/* Team dashboards: Moderation (Demo Moderator) and Support desk (Demo Support). All demo data. */
import { V, A, F, S, $, esc, ic, avatar, me, save, toast, modal, closeModal, go, R, uid, person, ago, notify, isMod, isSupport, demoFlag, empty, safeText } from '../core.js';
import { getItem, findComment } from '../components.js';
import { sendMessage } from './messages.js';

let modTab = 'requests';
let deskTab = 'referrals';
const statusTag = (s) => `<span class="tag ${s === 'open' || s === 'new' ? 'plum' : s === 'reviewing' || s === 'accepted' || s === 'acknowledged' ? 'blue' : s === 'dismissed' || s === 'logged' ? '' : 'ok'}">${({ open: 'Open', reviewing: 'Reviewing', actioned: 'Action taken', dismissed: 'Dismissed', escalated: 'Escalated', new: 'New', accepted: 'Accepted', resolved: 'Resolved', acknowledged: 'Acknowledged', safe: 'Marked safe', logged: 'Logged only' })[s] || s}</span>`;
const restricted = (role, who) => ({ title: role, body: empty('lock', `${role} is for the ${who} demo account`, `Log out and sign in as <b>${who === 'moderator' ? 'CloudExplorer' : 'StarrySoul'}</b> (password demo1234) to see this dashboard.`, '<button class="btn soft" data-action="logout">Switch account</button>') });

function updateReport(r, status, note) {
  r.status = status; r.log.push({ at: Date.now(), by: me().username, status, note });
  notify(r.by, `Your report about ${r.about} was updated: ${({ reviewing: 'under review', actioned: 'action taken', dismissed: 'no action needed', escalated: 'escalated to the support team' })[status] || status}`, 'myspace', 'safety');
  save();
}
function removeTarget(r) {
  const parts = (r.target || '').split(':');
  if (parts.length >= 2 && ['feed', 'story', 'group'].includes(parts[0])) {
    const gid = r.group || ''; const item = getItem(parts[0], parts[1], gid);
    if (item && parts[2]) { const f = findComment(item, parts[2]); if (f) { f.list.splice(f.list.indexOf(f.c), 1); return 'Comment removed'; } }
    else if (item) { item.removed = true; return 'Post removed'; }
  }
  return 'Content marked as removed (demo)';
}

V.moderation = () => {
  if (!isMod()) return restricted('Moderation', 'moderator');
  const reqs = S.groups.flatMap((g) => g.requests.map((r) => ({ ...r, g })));
  const open = S.reports.filter((r) => ['open', 'reviewing'].includes(r.status));
  const tabs = [['requests', 'Join requests', reqs.length], ['reports', 'Reports', open.length], ['content', 'Content'], ['members', 'Members'], ['rules', 'Rules'], ['escalations', 'Escalations', S.escalations.filter((e) => e.status === 'new').length]];
  let body = '';
  if (modTab === 'requests') {
    body = reqs.length ? reqs.map((r) => `<div class="card"><div class="row top">${avatar(r.avatar ?? person(r.username).avatar)}<div class="grow"><b>${esc(r.username)}</b> <span class="small muted">wants to join <b>${esc(r.g.name)}</b> · ${ago(r.at)} ago</span>
      ${r.note ? `<p class="small mt0" style="margin:6px 0 0">"${esc(r.note)}"</p>` : '<p class="small muted mt0" style="margin:6px 0 0">No message.</p>'}</div></div>
      <div class="row wrap mt"><button class="btn sm" data-action="req-approve" data-g="${r.g.id}" data-u="${esc(r.username)}">${ic('check', 'sm')} Approve</button><button class="btn sm soft" data-action="req-decline" data-g="${r.g.id}" data-u="${esc(r.username)}">Decline</button></div></div>`).join('')
      : empty('users', 'No join requests', 'New requests from members will appear here.');
  } else if (modTab === 'reports') {
    body = S.reports.length ? S.reports.map((r) => `<div class="card" ${r.serious ? 'style="border-color:var(--pink)"' : ''}><div class="row top"><span class="tile">${ic('flag')}</span><div class="grow">
      <div class="row wrap"><b>${esc(r.reason)}</b>${statusTag(r.status)}${r.serious ? '<span class="tag bad">Safeguarding</span>' : ''}</div>
      <small class="muted">${esc(r.kind)} · about <b>${esc(r.about)}</b> · reported by ${esc(r.by)} · ${ago(r.at)} ago</small>
      ${r.text ? `<p class="small mt0" style="margin:6px 0 0">"${esc(r.text.slice(0, 200))}"</p>` : ''}${r.details ? `<p class="small muted mt0" style="margin:4px 0 0">Note: ${esc(r.details)}</p>` : ''}</div></div>
      ${['open', 'reviewing'].includes(r.status) ? `<div class="row wrap mt">${r.status === 'open' ? `<button class="btn sm soft" data-action="rep-status" data-id="${r.id}" data-s="reviewing">Start review</button>` : ''}
        <button class="btn sm" data-action="rep-remove" data-id="${r.id}">${ic('trash', 'sm')} Remove content</button>
        <button class="btn sm soft" data-action="rep-status" data-id="${r.id}" data-s="dismissed">Dismiss</button>
        <button class="btn sm plum" data-action="rep-escalate" data-id="${r.id}">${ic('alert', 'sm')} Escalate</button></div>` : ''}</div>`).join('') : empty('flag', 'No reports', 'All clear.');
  } else if (modTab === 'content') {
    const posts = S.groups.flatMap((g) => g.posts.filter((p) => !p.removed).map((p) => ({ p, g }))).sort((a, b) => b.p.at - a.p.at);
    body = posts.map(({ p, g }) => `<div class="card"><div class="row top">${avatar(person(p.author).avatar, 'sm')}<div class="grow"><b>${esc(p.author)}</b> <span class="small muted">in ${esc(g.name)} · ${ago(p.at)} ago</span><p class="small mt0" style="margin:4px 0 0">${esc(p.text)}</p>
      <small class="muted">${p.comments.length} comments${p.locked ? ' · comments locked' : ''}${p.pinned ? ' · pinned' : ''}</small></div></div>
      <div class="row wrap mt"><button class="btn sm soft" data-action="mod-pin" data-g="${g.id}" data-id="${p.id}">${ic('pinned', 'sm')} ${p.pinned ? 'Unpin' : 'Pin'}</button><button class="btn sm soft" data-action="mod-lock" data-g="${g.id}" data-id="${p.id}">${ic('lock', 'sm')} ${p.locked ? 'Unlock comments' : 'Lock comments'}</button><button class="btn sm soft" data-action="mod-remove-post" data-g="${g.id}" data-id="${p.id}">${ic('trash', 'sm')} Remove</button></div></div>`).join('');
  } else if (modTab === 'members') {
    body = S.groups.map((g) => `<div class="card"><div class="card-title">${ic(g.icon)}<h3>${esc(g.name)}</h3><span class="small muted">${g.members.length} shown + ${g.extraCount} demo</span></div>
      ${g.members.map((m) => `<div class="list-row">${avatar(person(m).avatar, 'sm')}<div class="grow"><b>${esc(m)}</b>${g.suspended.includes(m) ? '<small>Suspended</small>' : ''}</div>
      <button class="btn sm soft" data-action="mod-suspend" data-g="${g.id}" data-u="${esc(m)}">${g.suspended.includes(m) ? 'Restore' : 'Suspend'}</button><button class="btn sm ghost" data-action="mod-kick" data-g="${g.id}" data-u="${esc(m)}">Remove</button></div>`).join('')}</div>`).join('');
  } else if (modTab === 'rules') {
    body = S.groups.map((g) => `<form class="card" data-form="mod-rules" data-g="${g.id}"><div class="card-title">${ic(g.icon)}<h3>${esc(g.name)}</h3>
      <label class="row small"><input type="checkbox" name="pinned" ${g.pinned ? 'checked' : ''} style="accent-color:var(--candy)"> Pin rules</label></div>
      <textarea name="rules" rows="4" aria-label="Rules for ${esc(g.name)}">${esc(g.rules.join('\n'))}</textarea><p class="tiny muted">One rule per line.</p><button class="btn sm" type="submit">Save rules</button></form>`).join('');
  } else {
    body = S.escalations.length ? S.escalations.map((e) => `<div class="card"><div class="row"><span class="tile plum">${ic('alert')}</span><div class="grow"><b>${esc(e.reason)}</b><small class="muted">About ${esc(e.about)} · ${ago(e.at)} ago · by ${esc(e.by)}</small>${e.note ? `<p class="small mt0" style="margin:4px 0 0">${esc(e.note)}</p>` : ''}</div>${statusTag(e.status)}</div></div>`).join('')
      : empty('alert', 'No escalations', 'Serious safeguarding concerns you escalate to the support team appear here with their status.');
  }
  return {
    title: 'Moderation', wide: true, noRight: true,
    body: `<div class="row between wrap mb"><div><h1 style="margin:0">Moderation dashboard</h1><p class="muted mt0" style="margin:4px 0 0">Communities you moderate: ${S.groups.filter((g) => g.moderators.includes(me().username)).length}</p></div>${demoFlag('Demo data')}</div>
      <div class="stats"><div class="stat"><b>${reqs.length}</b><small>Join requests</small></div><div class="stat"><b>${open.length}</b><small>Open reports</small></div><div class="stat"><b>${S.groups.reduce((n, g) => n + g.members.length + g.extraCount, 0)}</b><small>Members</small></div><div class="stat"><b>${S.escalations.length}</b><small>Escalations</small></div></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" class="${modTab === k ? 'on' : ''}" data-action="mod-tab" data-t="${k}" aria-selected="${modTab === k}">${l}${n ? ` (${n})` : ''}</button>`).join('')}</div>
      ${body}`
  };
};

V['support-desk'] = () => {
  if (!isSupport()) return restricted('Support desk', 'support');
  const tabs = [['referrals', 'Referral requests', S.referrals.filter((r) => r.status === 'new').length], ['escalations', 'Escalations', S.escalations.filter((e) => e.status === 'new').length], ['panic', 'Panic alerts (demo)', S.panicLog.filter((p) => p.status === 'new').length]];
  let body = '';
  if (deskTab === 'referrals') {
    body = S.referrals.length ? S.referrals.map((r) => `<div class="card"><div class="row top">${avatar(person(r.from).avatar)}<div class="grow"><div class="row wrap"><b>${esc(r.from)}</b>${statusTag(r.status)}</div><small class="muted">${esc(r.topic)} · ${esc(r.urgency)} · ${esc(r.contact)} · ${ago(r.at)} ago</small>${r.note ? `<p class="small mt0" style="margin:6px 0 0">"${esc(r.note)}"</p>` : ''}</div></div>
      <div class="row wrap mt">${r.status === 'new' ? `<button class="btn sm" data-action="ref-accept" data-id="${r.id}">${ic('chat', 'sm')} Accept and message</button>` : ''}${r.status !== 'resolved' ? `<button class="btn sm soft" data-action="ref-resolve" data-id="${r.id}">Mark resolved</button>` : ''}
      ${r.status === 'accepted' && S.accounts[r.from.toLowerCase()] ? `<a class="btn sm soft" href="#/messages/${encodeURIComponent(r.from)}">Open chat</a>` : ''}</div></div>`).join('') : empty('support', 'No referral requests', 'Requests from the Help Centre appear here.');
  } else if (deskTab === 'escalations') {
    body = S.escalations.length ? S.escalations.map((e) => `<div class="card"><div class="row top"><span class="tile plum">${ic('alert')}</span><div class="grow"><div class="row wrap"><b>${esc(e.reason)}</b>${statusTag(e.status)}</div><small class="muted">About ${esc(e.about)} · from moderator ${esc(e.by)} · ${ago(e.at)} ago</small>${e.note ? `<p class="small mt0" style="margin:6px 0 0">${esc(e.note)}</p>` : ''}</div></div>
      <div class="row wrap mt">${e.status === 'new' ? `<button class="btn sm" data-action="esc-status" data-id="${e.id}" data-s="acknowledged">Acknowledge</button>` : ''}${e.status !== 'resolved' ? `<button class="btn sm soft" data-action="esc-status" data-id="${e.id}" data-s="resolved">Mark resolved</button>` : ''}</div></div>`).join('') : empty('alert', 'No escalations', 'Moderators escalate serious safeguarding concerns here.');
  } else {
    body = S.panicLog.length ? S.panicLog.map((p) => `<div class="card"><div class="row top"><span class="tile plum">${ic('shield')}</span><div class="grow"><div class="row wrap"><b>Panic alert from ${esc(p.from)}</b>${statusTag(p.status)}</div>
      <small class="muted">${ago(p.at)} ago · trigger: ${esc(p.source)} · contact ${p.contact ? 'notified (simulated)' : 'not selected'} · location ${p.loc ? esc(p.loc) + ' (demo)' : 'not shared'}</small></div></div>
      <div class="row wrap mt">${p.status === 'new' ? `<button class="btn sm" data-action="panic-ack" data-id="${p.id}">Acknowledge</button>` : ''}${S.accounts[p.from.toLowerCase()] ? `<button class="btn sm soft" data-action="panic-msg" data-u="${esc(p.from)}">${ic('chat', 'sm')} Check in</button>` : ''}</div></div>`).join('')
      : empty('shield', 'No panic alerts', 'Demo alerts from the Panic Button appear here. In a real service they would go to trained responders.');
  }
  return {
    title: 'Support desk', wide: true, noRight: true,
    body: `<div class="row between wrap mb"><div><h1 style="margin:0">Support desk</h1><p class="muted mt0" style="margin:4px 0 0">Referrals, escalations and demo alerts</p></div>${demoFlag('Demo: not a real service')}</div>
      <div class="note warn small">${ic('info', 'sm')}<span>This dashboard demonstrates how a trained support team could work. In this prototype no real professional, emergency service or GRIT team receives these requests.</span></div>
      <div class="stats">${tabs.map(([, l, n]) => `<div class="stat"><b>${n}</b><small>New ${l.toLowerCase()}</small></div>`).join('')}</div>
      <div class="tabs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" class="${deskTab === k ? 'on' : ''}" data-action="desk-tab" data-t="${k}" aria-selected="${deskTab === k}">${l}${n ? ` (${n})` : ''}</button>`).join('')}</div>${body}`
  };
};

const G = (id) => S.groups.find((g) => g.id === id);
Object.assign(A, {
  'mod-tab': (el) => { modTab = el.dataset.t; R.render(true); },
  'desk-tab': (el) => { deskTab = el.dataset.t; R.render(true); },
  'req-approve': (el) => { const g = G(el.dataset.g); const u = el.dataset.u; g.requests = g.requests.filter((r) => r.username !== u); if (!g.members.includes(u)) g.members.push(u); notify(u, `You're in! Your request to join ${g.name} was approved`, 'community/' + g.id, 'groups'); save(); toast(u + ' approved'); R.render(true); },
  'req-decline': (el) => { const g = G(el.dataset.g); const u = el.dataset.u; g.requests = g.requests.filter((r) => r.username !== u); notify(u, `Your request to join ${g.name} wasn't approved this time`, 'communities', 'groups'); save(); toast('Request declined'); R.render(true); },
  'rep-status': (el) => { const r = S.reports.find((x) => x.id === el.dataset.id); updateReport(r, el.dataset.s); toast('Report updated'); R.render(true); },
  'rep-remove': (el) => { const r = S.reports.find((x) => x.id === el.dataset.id); const msg = removeTarget(r); updateReport(r, 'actioned', msg); toast(msg); R.render(true); },
  'rep-escalate': (el) => { const r = S.reports.find((x) => x.id === el.dataset.id); modal(`<h2>Escalate to the support team</h2><p class="small muted">Use this for serious safeguarding concerns, like threats, extortion or someone at risk.</p>
    <form data-form="escalate" data-id="${r.id}"><label class="field"><span class="field-label">Reason</span><select name="reason"><option>Threats or extortion</option><option>Member may be at risk</option><option>Sexual content involving a minor</option><option>Other safeguarding concern</option></select></label>
    <label class="field"><span class="field-label">Note for the support team</span><textarea name="note" maxlength="400" style="min-height:80px"></textarea></label><button class="btn block plum" type="submit">Escalate</button></form>`); },
  'mod-pin': (el) => { const p = G(el.dataset.g).posts.find((x) => x.id === el.dataset.id); p.pinned = !p.pinned; save(); toast(p.pinned ? 'Pinned' : 'Unpinned'); R.render(true); },
  'mod-lock': (el) => { const p = G(el.dataset.g).posts.find((x) => x.id === el.dataset.id); p.locked = !p.locked; save(); toast(p.locked ? 'Comments locked' : 'Comments unlocked'); R.render(true); },
  'mod-remove-post': (el) => { const p = G(el.dataset.g).posts.find((x) => x.id === el.dataset.id); p.removed = true; save(); toast('Post removed'); R.render(true); },
  'mod-suspend': (el) => { const g = G(el.dataset.g); const u = el.dataset.u; g.suspended = g.suspended.includes(u) ? g.suspended.filter((x) => x !== u) : [...g.suspended, u]; save(); toast(g.suspended.includes(u) ? u + ' suspended' : u + ' restored'); R.render(true); },
  'mod-kick': (el) => { const g = G(el.dataset.g); g.members = g.members.filter((m) => m !== el.dataset.u); save(); toast(el.dataset.u + ' removed from ' + g.name); R.render(true); },
  'ref-accept': (el) => {
    const r = S.referrals.find((x) => x.id === el.dataset.id); r.status = 'accepted';
    if (S.accounts[r.from.toLowerCase()]) { sendMessage(me().username, r.from, `Hi ${r.from}, I'm from the Ama2K support team (demo account). Thanks for reaching out about ${r.topic.toLowerCase()}. I'm here to listen. How are you doing right now?`, 'support-client'); save(); go('messages/' + encodeURIComponent(r.from)); }
    else { save(); toast('Accepted (fictional member, demo)'); R.render(true); }
  },
  'ref-resolve': (el) => { const r = S.referrals.find((x) => x.id === el.dataset.id); r.status = 'resolved'; save(); toast('Marked resolved'); R.render(true); },
  'esc-status': (el) => { const e = S.escalations.find((x) => x.id === el.dataset.id); e.status = el.dataset.s; notify(e.by, `Escalation about ${e.about}: ${el.dataset.s}`, 'moderation', 'safety'); save(); toast('Updated'); R.render(true); },
  'panic-ack': (el) => { const p = S.panicLog.find((x) => x.id === el.dataset.id); p.status = 'acknowledged'; save(); toast('Acknowledged (demo)'); R.render(true); },
  'panic-msg': (el) => { sendMessage(me().username, el.dataset.u, 'Hi, this is the Ama2K support team (demo). We saw your alert. Are you safe right now? If you\'re in danger, please call 10111.', 'support-client'); go('messages/' + encodeURIComponent(el.dataset.u)); }
});
Object.assign(F, {
  'mod-rules': (f) => { const g = G(f.dataset.g); const rules = f.rules.value.split('\n').map((s) => s.trim()).filter(Boolean); if (!rules.length) { toast('A community needs at least one rule.'); return; } g.rules = rules; g.pinned = f.pinned.checked; save(); toast('Rules saved'); R.render(true); },
  escalate: (f) => {
    const r = S.reports.find((x) => x.id === f.dataset.id);
    const note = f.note.value.trim() ? safeText(f.note.value) : ''; if (note === null) return;
    S.escalations.unshift({ id: 'e' + uid(), report: r.id, about: r.about, reason: f.reason.value, note, by: me().username, at: Date.now(), status: 'new' });
    updateReport(r, 'escalated', f.reason.value);
    Object.values(S.accounts).filter((a) => a.role === 'support').forEach((a) => notify(a.username, `New escalation from ${me().username}`, 'support-desk', 'safety'));
    save(); closeModal(); toast('Escalated to the support team (demo)'); R.render(true);
  }
});
