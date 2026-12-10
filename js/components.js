/* Reusable components shared by Home, Vent Hub and Communities: post cards, threaded comments, menus. */
import { D } from './demo-data.js';
import { S, A, F, $, esc, ic, avatar, person, me, ago, art, safeImg, fmt, save, toast, modal, closeModal, menu, closeMenu,
  safeText, filtered, hiddenFromMe, isSaved, toggleSave, notify, uid, R, go, acct } from './core.js';

export const UI = { open: new Set(), revealed: new Set(), replyTo: {} };
const catLabel = (id) => (D.categories.find((c) => c.id === id) || {}).label || id;
export const audienceLabel = { everyone: 'Everyone', connections: 'Connections', me: 'Only me', members: 'Group members' };

/* ---------- item lookup ---------- */
export function getItem(kind, id, gid) {
  if (kind === 'feed') return S.feed.find((p) => p.id === id);
  if (kind === 'story') return S.stories.find((p) => p.id === id);
  if (kind === 'group') return S.groups.find((g) => g.id === gid)?.posts.find((p) => p.id === id);
  return null;
}
export function findComment(item, cid) {
  for (const c of item.comments) { if (c.id === cid) return { c, list: item.comments }; const r = c.replies.find((x) => x.id === cid); if (r) return { c: r, list: c.replies, parent: c }; }
  return null;
}
const keyOf = (kind, id) => kind + ':' + id;
const isConn = (owner, viewer) => acct(owner)?.connections.includes(viewer) || acct(viewer)?.connections.includes(owner);
export function canSeeItem(p) {
  const u = me().username;
  if (p.removed) return false;
  if (hiddenFromMe(p.author)) return false;
  if (p.author === u) return true;
  if (p.audience === 'me') return false;
  if (p.audience === 'connections') return isConn(p.author, u);
  return true;
}
function canComment(p, kind) {
  const u = me().username; const mode = p.commentsMode || 'everyone';
  if (p.locked) return false;
  if (p.author === u) return true;
  if (hiddenFromMe(p.author)) return false;
  if (mode === 'nobody') return false;
  if (mode === 'connections') return isConn(p.author, u);
  if (mode === 'groups') return kind === 'group' || S.groups.some((g) => g.members.includes(u) && g.members.includes(p.author));
  return true;
}

/* ---------- media ---------- */
function mediaHTML(p, kind) {
  const key = keyOf(kind, p.id);
  if (p.media?.video) {
    return `<div class="post-media"><video data-feed-video src="media/${esc(p.media.video)}.mp4" poster="media/${esc(p.media.video)}.jpg" muted loop playsinline preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback" aria-label="Video by ${esc(p.author)}"></video>
      <button class="btn sm open-reels" data-action="open-reels" data-id="${esc(p.id)}">${ic('play', 'sm')} Full screen</button>
      <div class="vid-ctrl"><button data-action="vid-toggle" aria-label="Play or pause">${ic('pause', 'sm')}</button><button data-action="vid-mute" aria-label="Sound on or off">${ic('mute', 'sm')}</button></div></div>`;
  }
  const src = p.media?.art ? art(p.media.art) : p.art ? art(p.art) : safeImg(p.image);
  if (!src) return '';
  if (p.sensitive && !UI.revealed.has(key)) {
    const locked = me().settings.minor;
    const blur = locked || me().settings.blurSensitive;
    if (blur) {
      return `<div class="post-media blurred"><img src="${src}" alt=""><div class="media-veil">${ic('eye-off', 'lg')}<b>Sensitive content</b>
        ${locked ? '<span class="small">Hidden for members under 18.</span>' : `<button class="btn sm soft" data-action="reveal" data-key="${esc(key)}">Show content</button>`}</div></div>`;
    }
  }
  return `<div class="post-media"><img src="${src}" alt="${esc(p.title || 'Illustration shared with the post')}" loading="lazy"></div>`;
}

/* ---------- comments ---------- */
function commentHTML(c, p, kind, gid, isReply) {
  if (hiddenFromMe(c.author)) return '';
  const u = me().username;
  const hide = c.author !== u && filtered(c.text, p.author);
  if (hide) return p.author === u ? `<div class="comment"><span class="tiny muted">${ic('eye-off', 'sm')} A comment was hidden by your comment filter.</span></div>` : '';
  const liked = (c.likedBy || []).includes(u);
  const d = `data-kind="${kind}" data-id="${esc(p.id)}" data-gid="${esc(gid || '')}" data-cid="${esc(c.id)}"`;
  const pp = person(c.author);
  return `<div class="comment">${avatar(pp.avatar, 'sm')}<div class="bubble"><div class="inner"><b>${esc(c.author)}${c.author === p.author ? ' <span class="tag plum">Author</span>' : ''}</b>${esc(c.text)}</div>
    <div class="meta"><span>${ago(c.at)}</span><button class="${liked ? 'on' : ''}" data-action="c-like" ${d}>${liked ? 'Liked' : 'Like'}${(c.likes + (c.likedBy || []).length) ? ' · ' + (c.likes + (c.likedBy || []).length) : ''}</button>
    ${!isReply && p.replies !== false && canComment(p, kind) ? `<button data-action="c-reply" ${d}>Reply</button>` : ''}
    <button data-action="c-menu" ${d} aria-label="More options for this comment">${ic('more', 'sm')}</button></div>
    ${!isReply && c.replies?.length ? `<div class="replies">${c.replies.map((r) => commentHTML(r, p, kind, gid, true)).join('')}</div>` : ''}</div></div>`;
}
function commentsHTML(p, kind, gid) {
  const key = keyOf(kind, p.id);
  const rt = UI.replyTo[key]; const rc = rt ? findComment(p, rt)?.c : null;
  const can = canComment(p, kind);
  return `<div class="comments">${p.comments.map((c) => commentHTML(c, p, kind, gid, false)).join('') || '<p class="small muted mt">No comments yet. Say something kind.</p>'}
    ${can ? `<form class="inline-form" data-form="comment" data-kind="${kind}" data-id="${esc(p.id)}" data-gid="${esc(gid || '')}">
      ${avatar(me().avatar, 'sm')}<input type="text" name="c" maxlength="400" placeholder="${rc ? 'Reply to ' + esc(rc.author) + '…' : 'Write a supportive comment…'}" aria-label="Write a comment" autocomplete="off">
      ${rc ? `<button type="button" class="icon-btn" data-action="c-cancel" data-key="${esc(key)}" aria-label="Cancel reply">${ic('x', 'sm')}</button>` : ''}
      <button class="btn sm" type="submit">Send</button></form>`
    : `<p class="small muted mt">${p.locked ? 'A moderator has turned off comments on this post.' : 'The author has limited who can comment on this post.'}</p>`}</div>`;
}

/* ---------- post card ---------- */
export function postCard(p, kind, gid = '') {
  const u = me().username; const mine = p.author === u;
  const pp = person(p.author);
  const liked = p.likedBy.includes(u);
  const saveType = kind === 'group' ? 'group-post' : kind;
  const saved = isSaved(saveType, p.id);
  const key = keyOf(kind, p.id);
  const open = UI.open.has(key);
  const d = `data-kind="${kind}" data-id="${esc(p.id)}" data-gid="${esc(gid)}"`;
  const tag = kind === 'feed' ? `<span class="tag blue">${esc(p.cat)}</span>` : kind === 'story' ? `<span class="tag">${esc(catLabel(p.cat))}</span>`
    : `<span class="tag blue">${({ topic: 'Bonding topic', question: 'Asking for advice', positive: 'Positive' })[p.type] || 'Post'}</span>`;
  const following = me().following.includes(p.author);
  const ncom = p.comments.reduce((n, c) => n + 1 + (c.replies?.length || 0), 0);
  return `<article class="card post fade-in" data-post="${esc(key)}">
    <div class="post-body">
      <div class="post-head">${avatar(pp.avatar)}
        <div class="who"><b><a href="#/profile/${encodeURIComponent(p.author)}">${esc(p.author)}</a>${p.pinned ? ` <span class="tag plum">${ic('pinned', 'sm')}Pinned</span>` : ''}</b>
          <small>${ago(p.at)} ago${mine ? ' · ' + audienceLabel[p.audience || 'everyone'] : ''}</small></div>
        ${tag}
        ${!mine && kind === 'feed' && p.author !== 'Ama2K' ? `<button class="follow-btn ${following ? 'on' : ''}" data-action="follow" data-u="${esc(p.author)}">${following ? 'Following' : 'Follow'}</button>` : ''}
        <button class="icon-btn" style="width:34px;height:34px" data-action="post-menu" ${d} aria-label="More options">${ic('more', 'sm')}</button>
      </div>
      ${p.title ? `<div class="post-title">${esc(p.title)}</div>` : ''}
      ${p.text ? `<div class="post-text">${esc(p.text)}</div>` : ''}
      ${mine && p.prefLabel ? `<p class="mt0" style="margin-top:10px"><span class="tag ok">${ic('check', 'sm')} You asked for: ${esc(p.prefLabel)}</span></p>` : ''}
    </div>
    ${mediaHTML(p, kind)}
    <div class="post-actions">
      <button class="act ${liked ? 'on' : ''}" data-action="like" ${d} aria-pressed="${liked}" aria-label="Like">${ic('heart', 'sm')} ${fmt(p.likes + p.likedBy.length)}</button>
      <button class="act ${open ? 'on' : ''}" data-action="toggle-comments" ${d} aria-expanded="${open}" aria-label="Comments">${ic('chat', 'sm')} ${ncom}</button>
      <button class="act ${saved ? 'on' : ''}" data-action="save-item" data-type="${saveType}" data-id="${esc(p.id)}" data-label="${esc((p.title || p.text || '').slice(0, 60))}" aria-pressed="${saved}" aria-label="Save">${ic('bookmark', 'sm')} ${saved ? 'Saved' : 'Save'}</button>
      ${kind === 'feed' ? `<button class="act act-end" data-action="skip" aria-label="Skip to next post">Skip ${ic('down', 'sm')}</button>` : ''}
    </div>
    ${open ? commentsHTML(p, kind, gid) : ''}
  </article>`;
}

/* ---------- reporting & blocking (shared) ---------- */
export const REPORT_REASONS = ['Bullying', 'Harassment', 'Threats', 'Inappropriate content', 'Unwanted contact', 'Harmful comment', 'Suspicious account', 'Something else'];
export function reportModal(kind, target, about, extra = {}) {
  modal(`<h2>Report ${esc(kind)}</h2><p class="small muted">Reports are anonymous. ${esc(about)} won't know it was you.</p>
    <form data-form="report" data-kind="${esc(kind)}" data-target="${esc(target)}" data-about="${esc(about)}" data-group="${esc(extra.group || '')}" data-text="${esc(extra.text || '')}">
      <div class="chips wrap mb">${REPORT_REASONS.map((r, i) => `<label class="chip ${i === 0 ? 'on' : ''}"><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''} data-input="chip">${esc(r)}</label>`).join('')}</div>
      <label class="field"><span class="field-label">Anything else? <span class="opt">(optional)</span></span><textarea name="details" maxlength="500" style="min-height:80px"></textarea></label>
      ${extra.text ? `<label class="check"><input type="checkbox" name="evidence" checked> Keep a copy of this as evidence in my Evidence locker (only I can see it)</label>` : ''}
      <label class="check"><input type="checkbox" name="block"> Also block ${esc(about)}</label>
      <button class="btn block mt" type="submit">Send report</button></form>`);
}
export function blockModal(name) {
  modal(`<h2>Block ${esc(name)}?</h2>
    <ul class="small" style="padding-left:18px"><li>They <b>won't be told</b>.</li><li>They can't view your profile, message you or interact with your posts.</li>
    <li>Your chat with them is kept in your Evidence locker in case you need proof.</li><li>You can unblock any time in My Space.</li></ul>
    <div class="row wrap mt"><button class="btn danger" data-action="confirm-block" data-u="${esc(name)}">Block quietly</button><button class="btn soft" data-action="close">Cancel</button></div>`);
}
export function doBlock(name) {
  const a = me();
  if (!a.blocked.some((b) => b.username === name)) {
    const convo = (S.convos[a.username] || []).find((c) => c.id === name);
    a.blocked.push({ username: name, at: Date.now(), backup: convo ? convo.msgs.slice() : [] });
  }
  a.connections = a.connections.filter((c) => c !== name);
  a.following = a.following.filter((c) => c !== name);
  save();
}

/* ---------- actions ---------- */
Object.assign(A, {
  like: (el) => {
    const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); if (!p) return;
    const u = me().username; const i = p.likedBy.indexOf(u);
    if (i >= 0) p.likedBy.splice(i, 1); else { p.likedBy.push(u); if (p.author !== u) notify(p.author, `${u} liked your post`, el.dataset.kind === 'story' ? 'vent' : 'home', 'likes'); }
    save(); R.render(true);
    requestAnimationFrame(() => $(`[data-post="${CSS.escape(el.dataset.kind + ':' + el.dataset.id)}"] [data-action=like]`)?.classList.add('pop'));
  },
  'toggle-comments': (el) => { const k = keyOf(el.dataset.kind, el.dataset.id); UI.open.has(k) ? UI.open.delete(k) : UI.open.add(k); R.render(true); },
  'save-item': (el) => { toggleSave(el.dataset.type, el.dataset.id, el.dataset.label); R.render(true); },
  reveal: (el) => { UI.revealed.add(el.dataset.key); R.render(true); },
  follow: (el) => {
    const a = me(); const n = el.dataset.u; const i = a.following.indexOf(n);
    if (i >= 0) { a.following.splice(i, 1); toast('Unfollowed ' + n); } else { a.following.push(n); toast('Following ' + n); }
    save(); R.render(true);
  },
  skip: (el) => {
    const card = el.closest('.post'); let next = card.nextElementSibling;
    while (next && !next.classList.contains('post')) next = next.nextElementSibling;
    if (next) { next.scrollIntoView({ behavior: 'smooth', block: 'start' }); next.querySelector('[data-action=like]')?.focus({ preventScroll: true }); } else toast('You\'re all caught up');
  },
  'post-menu': (el) => {
    const { kind, id, gid } = el.dataset; const p = getItem(kind, id, gid); if (!p) return;
    const data = { kind, id, gid: gid || '' };
    const mine = p.author === me().username;
    const items = mine
      ? [{ icon: 'eye', label: 'Who can see this', action: 'post-audience', data }, { icon: 'chat', label: 'Comment settings', action: 'post-comments', data }, { icon: 'trash', label: 'Delete post', action: 'post-delete', data, danger: true }]
      : [{ icon: 'eye-off', label: 'Hide this post', action: 'post-hide', data }, { icon: 'flag', label: 'Report post', action: 'post-report', data },
        ...(p.author !== 'Ama2K' ? [{ icon: 'block', label: 'Block ' + p.author, action: 'block', data: { u: p.author }, danger: true }] : [])];
    menu(el, items);
  },
  'post-hide': (el) => {
    closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid);
    me().hidden.push(el.dataset.kind + ':' + el.dataset.id); save(); R.render(true);
    toast('Post hidden. You\'ll see fewer posts like this.');
    if (p) A._undoHide = el.dataset.kind + ':' + el.dataset.id;
  },
  'post-report': (el) => { closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); reportModal('post', el.dataset.kind + ':' + el.dataset.id, p.author, { group: el.dataset.gid, text: p.text }); },
  'post-delete': (el) => {
    closeMenu();
    modal(`<h2>Delete this post?</h2><p class="muted">It will be removed for everyone.</p><div class="row"><button class="btn danger" data-action="post-delete-ok" data-kind="${el.dataset.kind}" data-id="${esc(el.dataset.id)}" data-gid="${esc(el.dataset.gid)}">Delete</button><button class="btn soft" data-action="close">Cancel</button></div>`);
  },
  'post-delete-ok': (el) => {
    const { kind, id, gid } = el.dataset;
    if (kind === 'feed') S.feed = S.feed.filter((p) => p.id !== id);
    else if (kind === 'story') S.stories = S.stories.filter((p) => p.id !== id);
    else { const g = S.groups.find((x) => x.id === gid); g.posts = g.posts.filter((p) => p.id !== id); }
    save(); closeModal(); toast('Post deleted'); R.render(true);
  },
  'post-audience': (el) => {
    closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid);
    const opts = el.dataset.kind === 'group' ? [['members', 'Group members only']] : [['everyone', 'Everyone on Ama2K'], ['connections', 'My connections'], ['me', 'Only me']];
    modal(`<h2>Who can see this post?</h2>${opts.map(([v, l]) => `<button class="option ${(p.audience || 'everyone') === v ? 'sel' : ''}" data-action="post-audience-set" data-v="${v}" data-kind="${el.dataset.kind}" data-id="${esc(el.dataset.id)}" data-gid="${esc(el.dataset.gid)}"><span class="grow"><b>${l}</b></span><span class="radio"></span></button>`).join('')}`);
  },
  'post-audience-set': (el) => { const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); p.audience = el.dataset.v; save(); closeModal(); toast('Visibility updated'); R.render(true); },
  'post-comments': (el) => {
    closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid);
    const d = `data-kind="${el.dataset.kind}" data-id="${esc(el.dataset.id)}" data-gid="${esc(el.dataset.gid)}"`;
    modal(`<h2>Comment settings</h2><p class="small muted">Who can comment on this post?</p>
      ${[['everyone', 'Everyone who can see it'], ['connections', 'My connections'], ['groups', 'People in my groups'], ['nobody', 'Nobody (comments off)']].map(([v, l]) => `<button class="option ${(p.commentsMode || 'everyone') === v ? 'sel' : ''}" data-action="post-comments-set" data-v="${v}" ${d}><span class="grow"><b>${l}</b></span><span class="radio"></span></button>`).join('')}
      <div class="setting-row"><div class="grow"><b>Allow replies to comments</b><small>Lets people reply under each other's comments</small></div><span class="switch"><input type="checkbox" data-input="post-replies" ${d} ${p.replies !== false ? 'checked' : ''}><span></span></span></div>`);
  },
  'post-comments-set': (el) => { const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); p.commentsMode = el.dataset.v; save(); closeModal(); toast('Comment settings saved'); R.render(true); },

  'c-like': (el) => {
    const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); const f = p && findComment(p, el.dataset.cid); if (!f) return;
    const u = me().username; f.c.likedBy = f.c.likedBy || []; const i = f.c.likedBy.indexOf(u);
    i >= 0 ? f.c.likedBy.splice(i, 1) : f.c.likedBy.push(u); save(); R.render(true);
  },
  'c-reply': (el) => {
    const k = keyOf(el.dataset.kind, el.dataset.id); UI.replyTo[k] = el.dataset.cid; R.render(true);
    $(`[data-post="${CSS.escape(k)}"] [data-form=comment] input`)?.focus();
  },
  'c-cancel': (el) => { delete UI.replyTo[el.dataset.key]; R.render(true); },
  'c-menu': (el) => {
    const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); const f = findComment(p, el.dataset.cid); if (!f) return;
    const data = { kind: el.dataset.kind, id: el.dataset.id, gid: el.dataset.gid, cid: el.dataset.cid };
    const mine = f.c.author === me().username; const ownsPost = p.author === me().username;
    menu(el, [
      { icon: 'bookmark', label: 'Save comment', action: 'c-save', data },
      ...(mine || ownsPost ? [{ icon: 'trash', label: 'Delete comment', action: 'c-del', data, danger: true }] : []),
      ...(!mine ? [{ icon: 'flag', label: 'Report comment', action: 'c-report', data }, { icon: 'block', label: 'Block ' + f.c.author, action: 'block', data: { u: f.c.author }, danger: true }] : [])
    ]);
  },
  'c-save': (el) => { closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); const f = findComment(p, el.dataset.cid); toggleSave('comment', el.dataset.kind + ':' + el.dataset.id + ':' + el.dataset.cid, f.c.author + ': ' + f.c.text.slice(0, 60)); },
  'c-del': (el) => { closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); const f = findComment(p, el.dataset.cid); f.list.splice(f.list.indexOf(f.c), 1); save(); toast('Comment deleted'); R.render(true); },
  'c-report': (el) => { closeMenu(); const p = getItem(el.dataset.kind, el.dataset.id, el.dataset.gid); const f = findComment(p, el.dataset.cid); reportModal('comment', el.dataset.kind + ':' + el.dataset.id + ':' + el.dataset.cid, f.c.author, { group: el.dataset.gid, text: f.c.text }); },
  block: (el) => { closeMenu(); blockModal(el.dataset.u); },
  'confirm-block': (el) => { doBlock(el.dataset.u); closeModal(); toast(el.dataset.u + ' is blocked. They won\'t be told.'); R.render(true); }
});

Object.assign(F, {
  comment: (f) => {
    const { kind, id, gid } = f.dataset; const p = getItem(kind, id, gid); if (!p) return;
    const text = safeText(f.c.value); if (text === null) return;
    const u = me().username; const k = keyOf(kind, id);
    const c = { id: 'c' + uid(), author: u, text, likes: 0, likedBy: [], at: Date.now(), replies: [] };
    const rt = UI.replyTo[k]; const parent = rt && findComment(p, rt);
    if (parent) { (parent.parent || parent.c).replies.push(c); delete UI.replyTo[k]; } else p.comments.push(c);
    if (p.author !== u) notify(p.author, `${u} commented on your post`, kind === 'story' ? 'vent' : kind === 'group' ? 'community/' + gid : 'home', 'comments');
    if (filtered(text, p.author)) toast('Posted. The author may not see it because of their comment filter.');
    save(); R.render(true);
    requestAnimationFrame(() => $(`[data-post="${CSS.escape(k)}"] [data-form=comment] input`)?.focus({ preventScroll: true }));
  },
  report: (f) => {
    const v = Object.fromEntries(new FormData(f));
    const r = { id: 'r' + uid(), kind: f.dataset.kind, target: f.dataset.target, about: f.dataset.about, reason: v.reason, details: v.details || '', text: f.dataset.text || '',
      status: 'open', at: Date.now(), by: me().username, group: f.dataset.group || '', serious: ['Threats'].includes(v.reason), log: [] };
    S.reports.unshift(r);
    if (v.evidence && f.dataset.text) { me().evidence = me().evidence || []; me().evidence.unshift({ about: f.dataset.about, text: f.dataset.text, reason: v.reason, at: Date.now() }); }
    if (v.block) doBlock(f.dataset.about);
    save(); closeModal();
    modal(`<div class="center"><div class="empty-art" style="width:64px;height:64px;margin:0 auto 12px;border-radius:20px;background:var(--grad-soft);display:grid;place-items:center">${ic('check', 'lg')}</div>
      <h2 style="padding:0">Report sent</h2><p class="muted">Thanks for helping keep Ama2K safe. A moderator will review it. You can follow its status in <b>My Space → My reports</b>.</p>
      <p><span class="tag plum">Status: Open</span></p><button class="btn" data-action="close">Done</button></div>`);
    R.render(true);
  }
});

/* ---------- small shared bits ---------- */
export function profileLink(name, cls = '') { const p = person(name); return `<a class="row ${cls}" href="#/profile/${encodeURIComponent(name)}" style="color:inherit">${avatar(p.avatar, 'sm')}<b>${esc(name)}</b></a>`; }
export function communityCard(g) {
  const u = me().username; const member = g.members.includes(u); const pending = g.requests.some((r) => r.username === u);
  return `<a class="tile-card" href="#/community/${g.id}">
    <div class="cover" style="background-image:url('${art(g.art)}')"></div>
    <div class="row"><span class="tile">${ic(g.icon)}</span><div class="grow"><b>${esc(g.name)}</b><small>${fmt(g.members.length + g.extraCount)} members · Private</small></div></div>
    <small class="clamp2">${esc(g.desc)}</small>
    <div>${member ? `<span class="tag ok">${ic('check', 'sm')} Member</span>` : pending ? '<span class="tag plum">Request sent</span>' : '<span class="tag">Request to join</span>'}</div></a>`;
}
export function videoObserver() {
  const vids = document.querySelectorAll('[data-feed-video]'); if (!vids.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.6 });
  vids.forEach((v) => io.observe(v));
  R.cleanup = () => io.disconnect();
}
A['vid-toggle'] = (el) => { const v = el.closest('.post-media').querySelector('video'); if (v.paused) { v.play(); el.innerHTML = ic('pause', 'sm'); } else { v.pause(); el.innerHTML = ic('play', 'sm'); } };
A['vid-mute'] = (el) => { const v = el.closest('.post-media').querySelector('video'); v.muted = !v.muted; el.innerHTML = ic(v.muted ? 'mute' : 'volume', 'sm'); };
export { go };
