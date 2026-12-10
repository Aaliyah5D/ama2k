/* Communities: private groups with join requests, member-only posts, rules and moderators. */
import { V, A, F, I, S, $, esc, ic, avatar, me, save, toast, modal, closeModal, go, R, uid, safeText, firstLoad, empty, art, fmt, person, notify, isMod } from '../core.js';
import { postCard, communityCard, reportModal } from '../components.js';
import { readPhoto } from './vent.js';

let gPhoto = null;
const typeLabel = { positive: 'Positive picture', question: 'Ask for advice', topic: 'Bonding topic' };

V.communities = () => {
  const u = me().username;
  const mine = S.groups.filter((g) => g.members.includes(u));
  const others = S.groups.filter((g) => !g.members.includes(u));
  const loading = firstLoad('communities', 2);
  return {
    title: 'Communities', wide: true, noRight: true,
    body: `<section class="hero"><h1>Communities</h1><p class="muted mt0" style="max-width:560px">Private groups for people going through similar things. Only approved members can see posts, and moderators review every request. No ID needed.</p>
      <div class="row wrap mt"><span class="tag plum">${ic('lock', 'sm')} Members only</span><span class="tag plum">${ic('shield', 'sm')} Moderated</span><span class="tag plum">${ic('eye-off', 'sm')} No resharing</span></div></section>
      ${loading || `${mine.length ? `<div class="section-title"><h2>Your communities</h2></div><div class="tile-grid">${mine.map(communityCard).join('')}</div>` : ''}
      <div class="section-title"><h2>${mine.length ? 'Discover more' : 'Find your community'}</h2></div>
      ${others.length ? `<div class="tile-grid">${others.map(communityCard).join('')}</div>` : empty('users', 'You\'re in every community', 'Nice! Check your groups above.')}`}`
  };
};

function lockedView(g) {
  const u = me().username; const pending = g.requests.some((r) => r.username === u);
  const suspended = g.suspended.includes(u);
  return `<div class="card lock-view">${ic('lock', 'xl')}<h2 class="mt">Members only</h2>
    <p class="muted" style="max-width:420px;margin:0 auto 14px">Posts and discussions in ${esc(g.name)} are only visible to approved members.</p>
    ${suspended ? '<span class="tag bad">Your membership is suspended</span>' : pending ? `<span class="tag plum">${ic('clock', 'sm')} Request sent: waiting for a moderator</span><p class="tiny muted mt">Demo tip: log in as <b>Demo Moderator</b> (CloudExplorer) to approve it.</p>` : `<button class="btn" data-action="join" data-g="${g.id}">${ic('user-plus', 'sm')} Request to join</button>`}</div>`;
}
function infoCards(g) {
  return `<div class="grid2">
    <div class="card"><div class="card-title">${ic('pinned')}<h3>Group rules</h3>${g.pinned ? '<span class="tag plum">Pinned</span>' : ''}</div><ol class="small" style="padding-left:18px;margin:0">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></div>
    <div class="card"><div class="card-title">${ic('shield')}<h3>Moderators</h3></div>
      ${g.moderators.map((m) => `<div class="list-row">${avatar(person(m).avatar, 'sm')}<div class="grow"><b>${esc(m)}</b><small>Community moderator (demo)</small></div></div>`).join('')}
      <p class="tiny muted mt0" style="margin:8px 0 0">Moderators review join requests and reports, and can escalate safety concerns to the support team.</p></div></div>`;
}

V.community = (gid) => {
  const g = S.groups.find((x) => x.id === gid);
  if (!g) { setTimeout(() => go('communities'), 0); return { title: '', body: '' }; }
  const u = me().username; const member = g.members.includes(u) && !g.suspended.includes(u);
  const head = `<section class="hero" style="background-image:linear-gradient(135deg,rgba(255,244,250,.82),rgba(255,244,250,.6)),url('${art(g.art)}');background-size:cover">
    <div class="row top"><span class="tile" style="width:56px;height:56px">${ic(g.icon, 'lg')}</span><div class="grow"><h1 style="color:#382039">${esc(g.name)}</h1>
    <p class="mt0" style="color:#382039">${esc(g.desc)}</p><div class="row wrap"><span class="tag plum" style="color:#382039">${ic('users', 'sm')} ${fmt(g.members.length + g.extraCount)} members</span><span class="tag plum" style="color:#382039">${ic('lock', 'sm')} Private</span>${member ? `<span class="tag ok">${ic('check', 'sm')} You're a member</span>` : ''}</div></div>
    ${member ? `<button class="icon-btn" data-action="group-menu" data-g="${g.id}" aria-label="Community options">${ic('more')}</button>` : ''}</div></section>`;
  if (!member) return { title: esc(g.name), back: true, body: head + lockedView(g) + infoCards(g) };
  const posts = g.posts.filter((p) => !p.removed && !me().hidden.includes('group:' + p.id));
  return {
    title: esc(g.name), back: true, watermark: true, protect: true,
    body: `${head}
      <div class="note small">${ic('eye-off', 'sm')}<span>What's shared here stays here. Downloading and resharing are switched off, and your username is watermarked on screen. Phones can still take screenshots, so share only what you're comfortable with.</span></div>
      <form class="card" data-form="group-post" data-g="${g.id}" novalidate>
        <div class="row">${avatar(me().avatar, 'sm')}<b class="small">Post to ${esc(g.name)}</b></div>
        <div class="chips wrap mt mb">${Object.entries(typeLabel).map(([k, l], i) => `<label class="chip ${i === 0 ? 'on' : ''}"><input type="radio" name="type" value="${k}" ${i === 0 ? 'checked' : ''} data-input="chip">${l}</label>`).join('')}</div>
        <textarea name="text" maxlength="800" placeholder="Share something with the group…" aria-label="Group post" style="min-height:80px"></textarea>
        <div class="row wrap mt"><label class="btn sm soft">${ic('image', 'sm')} Image<input type="file" accept="image/*" hidden data-input="group-photo"></label><span class="small muted grow" id="group-photo-status"></span><button class="btn sm" type="submit">Post</button></div>
        <div id="group-photo-rules" class="hidden"><label class="check"><input type="checkbox" name="photoOk"> This image is mine and shows <b>no faces</b>.</label></div>
        <div class="err" role="alert"></div>
      </form>
      ${posts.map((p) => postCard(p, 'group', g.id)).join('') || empty('chat', 'No posts yet', 'Start the conversation.')}
      ${infoCards(g)}`
  };
};

Object.assign(A, {
  join: (el) => {
    const g = S.groups.find((x) => x.id === el.dataset.g);
    modal(`<h2>Request to join ${esc(g.name)}</h2><p class="small muted">A moderator reviews every request to keep this space safe. No ID or documents needed.</p>
      <form data-form="join" data-g="${g.id}">
        <div class="card flat"><b class="small">Group rules</b><ol class="small" style="padding-left:18px;margin:8px 0 0">${g.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></div>
        <label class="field"><span class="field-label">Why would you like to join? <span class="opt">(optional, only moderators see this)</span></span><textarea name="note" maxlength="200" style="min-height:70px" placeholder="e.g. I'm going through something similar"></textarea></label>
        <label class="check"><input type="checkbox" name="agree"> I agree to the group rules</label>
        <div class="err" role="alert"></div><button class="btn block mt" type="submit">Send request</button></form>`);
  },
  'group-menu': (el) => {
    const g = S.groups.find((x) => x.id === el.dataset.g);
    modal(`<h2>${esc(g.name)}</h2>
      <button class="option" data-action="group-report" data-g="${g.id}"><span class="tile">${ic('flag')}</span><span class="grow"><b>Report a problem</b><small>Tell the moderators privately</small></span></button>
      ${isMod() ? `<a class="option" href="#/moderation"><span class="tile">${ic('shield')}</span><span class="grow"><b>Moderation dashboard</b><small>Requests, reports, members and rules</small></span></a>` : ''}
      <button class="option" data-action="group-leave" data-g="${g.id}"><span class="tile">${ic('logout')}</span><span class="grow"><b>Leave community</b><small>You can request to join again later</small></span></button>`);
  },
  'group-report': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); reportModal('community issue', 'group:' + g.id, g.name, { group: g.id }); },
  'group-leave': (el) => { const g = S.groups.find((x) => x.id === el.dataset.g); g.members = g.members.filter((m) => m !== me().username); save(); closeModal(); toast('You left ' + g.name); go('communities'); }
});
I['group-photo'] = async (t) => {
  $('#group-photo-status').textContent = 'Preparing image…';
  gPhoto = await readPhoto(t.files[0]); t.value = '';
  $('#group-photo-status').textContent = gPhoto ? 'Image added' : '';
  $('#group-photo-rules').classList.toggle('hidden', !gPhoto);
};
Object.assign(F, {
  join: (f) => {
    const g = S.groups.find((x) => x.id === f.dataset.g);
    if (!f.agree.checked) { f.querySelector('.err').textContent = 'Please agree to the group rules.'; return; }
    const note = f.note.value.trim() ? safeText(f.note.value) : '';
    if (note === null) return;
    g.requests.push({ username: me().username, avatar: me().avatar, note, at: Date.now() });
    g.moderators.forEach((m) => notify(m, `${me().username} asked to join ${g.name}`, 'moderation', 'groups'));
    save(); closeModal(); toast('Request sent. A moderator will review it.'); R.render(true);
  },
  'group-post': (f) => {
    const g = S.groups.find((x) => x.id === f.dataset.g); const v = Object.fromEntries(new FormData(f)); const err = f.querySelector('.err');
    if (!v.text?.trim() && !gPhoto) { err.textContent = 'Write something or add an image.'; return; }
    if (gPhoto && !f.photoOk.checked) { err.textContent = 'Please confirm the image shows no faces.'; return; }
    const text = v.text?.trim() ? safeText(v.text) : ''; if (text === null) return;
    g.posts.unshift({ id: 'gp' + uid(), author: me().username, type: v.type, text, image: gPhoto, at: Date.now(), likes: 0, likedBy: [], comments: [], audience: 'members' });
    gPhoto = null; save(); toast('Posted to ' + g.name); R.render();
  }
});
