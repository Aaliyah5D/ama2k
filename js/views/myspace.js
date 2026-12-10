/* My Space (profile, privacy, security, appearance), public profiles and the Control Centre. */
import { D, DEMO_PASSWORD } from '../demo-data.js';
import { V, A, F, I, S, $, $$, esc, ic, avatar, avatarSVG, me, save, toast, modal, closeModal, go, R, person, acct, blockedBetween, seg, sw, AVATAR_COUNT,
  redact, hashPw, ago, infoBtn, resetAll, empty, demoFlag } from '../core.js';
import { postCard, canSeeItem, blockModal, reportModal } from '../components.js';

const roleLabel = { member: 'Member', moderator: 'Moderator', support: 'Support team' };
const statusTag = (s) => `<span class="tag ${s === 'open' ? 'plum' : s === 'reviewing' ? 'blue' : s === 'dismissed' ? '' : 'ok'}">${({ open: 'Open', reviewing: 'Under review', actioned: 'Action taken', dismissed: 'No action needed', escalated: 'Escalated to support' })[s] || s}</span>`;

V.myspace = () => {
  const a = me(); const s = a.settings;
  const myReports = S.reports.filter((r) => r.by === a.username);
  const done = [a.bio, a.interests.length, a.emergency.name || a.emergency.phone, a.email].filter(Boolean).length;
  return {
    title: 'My Space',
    body: `<section class="hero"><div class="row top wrap">${avatar(a.avatar, 'xl ring')}<div class="grow" style="min-width:200px">
        <div class="row wrap"><h1 style="margin:0">${esc(a.username)}</h1>${a.demo ? demoFlag('Demo account') : ''}</div>
        <p class="muted mt0" style="margin:4px 0 8px">${roleLabel[a.role]} · Age group ${esc(a.ageBand)} (private)</p>
        ${a.bio ? `<p class="mt0">${esc(a.bio)}</p>` : '<p class="muted mt0">No bio yet.</p>'}
        ${a.interests.length ? `<div class="chips wrap">${a.interests.map((i) => `<span class="chip" style="cursor:default">${esc(i)}</span>`).join('')}</div>` : ''}
        <div class="row wrap mt"><button class="btn sm" data-action="edit-profile">${ic('edit', 'sm')} Edit profile</button><button class="btn sm soft" data-action="copy-code">${ic('copy', 'sm')} ${esc(a.code)}</button><a class="btn sm soft" href="#/profile/${encodeURIComponent(a.username)}">${ic('eye', 'sm')} View as others see it</a></div>
      </div></div></section>
      ${done < 4 ? `<div class="card"><div class="row between"><b>Finish your profile</b><span class="small muted">${done} of 4</span></div><div class="progress"><i style="width:${done * 25}%"></i></div><p class="small muted mt0">Bio, interests, a recovery email and an emergency contact are all optional. Add them whenever you like.</p><button class="btn sm soft" data-action="edit-profile">Continue</button></div>` : ''}

      <div class="grid2">
        <a class="tile-card" href="#/library"><span class="tile">${ic('bookmark')}</span><b>Saved library</b><small>${a.saved.length} saved item${a.saved.length === 1 ? '' : 's'}</small></a>
        <a class="tile-card" href="#/control"><span class="tile blue">${ic('sliders')}</span><b>Control Centre</b><small>Comments, content, privacy and safety in one place</small></a>
      </div>

      <div class="section-title"><h2>Privacy</h2></div>
      <div class="card">
        <div class="setting-row stack-sm"><div class="grow"><b>Who can see my profile</b><small>Your real name, photo, school and number are never shown either way</small></div>${seg('profile', s.profile, [['everyone', 'Everyone'], ['connections', 'Connections']])}</div>
        <div class="setting-row stack-sm"><div class="grow"><b>Who can message me</b><small>People must use your username or invite code</small></div>${seg('messages', s.messages, [['everyone', 'Everyone'], ['connections', 'Connections'], ['nobody', 'Nobody']])}</div>
        <div class="setting-row stack-sm"><div class="grow"><b>Who can comment on my posts</b><small>Default for new posts. Change it per post too.</small></div>${seg('comments', s.comments, [['everyone', 'Everyone'], ['connections', 'Connections'], ['groups', 'Group members'], ['nobody', 'Nobody']])}</div>
      </div>

      <div class="section-title"><h2>Notifications</h2></div>
      <div class="card">${[['likes', 'Likes', 'When someone likes your post'], ['comments', 'Comments & replies', 'When someone comments or replies'], ['messages', 'Messages', 'New direct messages'], ['groups', 'Communities', 'Join requests and group updates'], ['safety', 'Safety alerts', 'Report updates and safety tips']]
        .map(([k, l, d]) => `<div class="setting-row"><div class="grow"><b>${l}</b><small>${d}</small></div>${sw('notif', s.notif[k], `data-k="${k}" aria-label="${l} notifications"`)}</div>`).join('')}</div>

      <div class="section-title" id="blocked"><h2>Blocked accounts</h2></div>
      <div class="card">${a.blocked.length ? a.blocked.map((b) => `<div class="list-row">${avatar(person(b.username).avatar, 'sm')}<div class="grow"><b>${esc(b.username)}</b><small>Blocked ${ago(b.at)} ago · they weren't told</small></div><button class="btn sm soft" data-action="unblock" data-u="${esc(b.username)}">Unblock</button></div>`).join('')
        : '<p class="small muted" style="margin:0">You haven\'t blocked anyone. Blocking is silent: the other person is never told.</p>'}</div>

      <div class="section-title"><h2>My reports</h2></div>
      <div class="card">${myReports.length ? myReports.map((r) => `<div class="list-row"><span class="tile" style="width:38px;height:38px">${ic('flag', 'sm')}</span><div class="grow"><b>${esc(r.reason)} · ${esc(r.kind)}</b><small>About ${esc(r.about)} · ${ago(r.at)} ago</small></div>${statusTag(r.status)}</div>`).join('')
        : '<p class="small muted" style="margin:0">No reports yet. Use the … menu on any post, comment or message to report it.</p>'}</div>

      <div class="section-title"><h2>Evidence locker</h2></div>
      <div class="card"><p class="small muted mt0">Copies of reported messages and chats with people you've blocked. Only you can see these. Download them if you need to show a trusted adult or the police.</p>
        ${(a.evidence?.length || a.blocked.some((b) => b.backup.length)) ? `<div class="list-row"><span class="tile" style="width:38px;height:38px">${ic('lock', 'sm')}</span><div class="grow"><b>${(a.evidence?.length || 0) + a.blocked.reduce((n, b) => n + b.backup.length, 0)} saved items</b><small>Stored on this device only</small></div><button class="btn sm soft" data-action="download-evidence">${ic('download', 'sm')} Download</button></div>`
          : '<p class="small" style="margin:0">Nothing saved yet.</p>'}</div>

      <div class="section-title"><h2>Appearance</h2></div>
      <div class="card"><div class="setting-row stack-sm"><div class="grow"><b>Theme</b><small>Saved on this device</small></div>
        <div class="seg">${[['light', 'Light'], ['dark', 'Dark'], ['system', 'Match device']].map(([v, l]) => `<button class="${R.themePref() === v ? 'on' : ''}" data-action="theme-set" data-v="${v}">${ic(v === 'light' ? 'sun' : v === 'dark' ? 'moon' : 'smartphone', 'sm')} ${l}</button>`).join('')}</div></div></div>

      <div class="section-title"><h2>Account security</h2></div>
      <div class="card">
        <div class="setting-row"><div class="grow"><b>Password</b><small>${a.demo ? 'Demo accounts use the shared demo password' : 'Change the password you log in with'}</small></div><button class="btn sm soft" data-action="change-pw" ${a.demo ? 'disabled' : ''}>Change</button></div>
        <div class="setting-row"><div class="grow"><b>Emergency settings</b><small>Panic countdown, voice activation and gestures</small></div><a class="btn sm soft" href="#/safety">Open</a></div>
        <div class="setting-row"><div class="grow"><b>Log out</b><small>Your data stays on this device</small></div><button class="btn sm soft" data-action="logout">${ic('logout', 'sm')} Log out</button></div>
        <div class="setting-row"><div class="grow"><b>Reset demo</b><small>Clears all accounts and data on this device and restores the demo</small></div><button class="btn sm danger" data-action="reset-demo">Reset</button></div>
      </div>
      <p class="tiny muted center">Prototype: data is stored only in this browser. Other members, matching, alerts and support are simulated.</p>`
  };
};

function profileEditor() {
  const a = me();
  modal(`<h2>Edit profile</h2>
    <form data-form="profile" novalidate>
      <div class="field"><span class="field-label">Avatar ${infoBtn('avatar')}</span><input type="hidden" name="avatar" value="${a.avatar}">
        <div class="avatar-grid">${Array.from({ length: AVATAR_COUNT }, (_, i) => `<button type="button" class="${i === a.avatar ? 'on' : ''}" data-action="edit-avatar" data-a="${i}" aria-label="Avatar ${i + 1}"><span class="avatar">${avatarSVG(i)}</span></button>`).join('')}</div></div>
      <label class="field"><span class="field-label">Short bio ${infoBtn('bio')}</span><input type="text" name="bio" maxlength="120" value="${esc(a.bio)}"></label>
      <div class="field"><span class="field-label">Interests ${infoBtn('interests')}</span><div class="chips wrap">${D.interests.map((x) => `<label class="chip ${a.interests.includes(x) ? 'on' : ''}"><input type="checkbox" name="interests" value="${esc(x)}" ${a.interests.includes(x) ? 'checked' : ''} data-input="chip">${esc(x)}</label>`).join('')}</div></div>
      <label class="field"><span class="field-label">Recovery email <span class="opt">(optional)</span> ${infoBtn('email')}</span><input type="email" name="email" value="${esc(a.email)}" placeholder="Use a made-up email in this prototype"></label>
      <div class="field"><span class="field-label">Emergency contact <span class="opt">(optional)</span> ${infoBtn('emergency')}</span><div class="grid2"><input type="text" name="emName" value="${esc(a.emergency.name)}" placeholder="Name (fictional)" aria-label="Emergency contact name"><input type="tel" name="emPhone" value="${esc(a.emergency.phone)}" placeholder="Number (fictional)" aria-label="Emergency contact number"></div></div>
      <div class="err" role="alert"></div><button class="btn block" type="submit">Save profile</button></form>`, 'wide');
}

/* ---------- public profile ---------- */
V.profile = (name) => {
  const a = me(); const p = person(name); const self = name === a.username;
  if (!self && blockedBetween(a.username, name)) return { title: 'Profile', back: true, body: empty('lock', 'This profile isn\'t available', 'You can\'t view this account.') };
  const t = acct(name); const conn = a.connections.includes(name) || t?.connections.includes(a.username);
  const limited = !self && t && t.settings.profile === 'connections' && !conn;
  const posts = [...S.feed.map((x) => [x, 'feed']), ...S.stories.map((x) => [x, 'story'])].filter(([x]) => x.author === name && canSeeItem(x)).sort((x, y) => y[0].at - x[0].at);
  const following = a.following.includes(name);
  return {
    title: esc(name), back: true,
    body: `<section class="hero center">${avatar(p.avatar, 'xl ring')}<h1 class="mt">${esc(name)}</h1>
      ${t?.demo ? demoFlag('Demo account') : name === 'Ama2K' ? '<span class="tag plum">Official</span>' : '<span class="tag plum">Fictional demo member</span>'}
      ${!limited ? `<p class="mt">${esc(p.bio || '')}</p>${p.interests?.length ? `<div class="chips wrap" style="justify-content:center">${p.interests.map((i) => `<span class="chip" style="cursor:default">${esc(i)}</span>`).join('')}</div>` : ''}` : '<p class="muted mt">This profile is only visible to connections.</p>'}
      ${!self ? `<div class="row wrap mt" style="justify-content:center"><button class="btn sm" data-action="start-chat" data-u="${esc(name)}">${ic('chat', 'sm')} Message</button>
        <button class="btn sm soft" data-action="follow" data-u="${esc(name)}">${following ? 'Following' : 'Follow'}</button>
        <button class="btn sm soft" data-action="profile-report" data-u="${esc(name)}">${ic('flag', 'sm')} Report</button><button class="btn sm soft" data-action="block" data-u="${esc(name)}">${ic('block', 'sm')} Block</button></div>` : '<p class="small muted mt">This is how other members see your profile. Your age group and contact details are never shown.</p>'}</section>
      ${limited ? '' : posts.length ? posts.map(([x, k]) => postCard(x, k)).join('') : empty('edit', 'No posts yet', 'Posts will show here.')}`
  };
};

/* ---------- Control Centre ---------- */
V.control = () => {
  const a = me(); const s = a.settings;
  const tile = (id, icon, t, d) => `<a class="tile-card" href="#/control" data-action="scroll-to" data-id="${id}"><span class="tile">${ic(icon)}</span><b>${t}</b><small>${d}</small></a>`;
  return {
    title: 'Control Centre', wide: true, noRight: true,
    body: `<section class="hero"><h1>Control Centre</h1><p class="muted mt0" style="max-width:620px">Manage your Ama2K experience in one place. Every setting is yours to change, and it applies inside Ama2K only.</p></section>
      <div class="tile-grid mb">
        ${tile('cc-comments', 'chat', 'Comment settings', 'Who can comment, filters, replies')}${tile('cc-content', 'grid', 'Content preferences', 'See less of topics you don\'t want')}
        ${tile('cc-age', 'user', 'Age-group preferences', 'Age-appropriate content')}${tile('cc-privacy', 'lock', 'Privacy preferences', 'Profile, posts and messages')}
        ${tile('cc-safety', 'shield', 'App safety controls', 'Panic Button, voice, gestures')}${tile('cc-notif', 'bell', 'Notifications', 'Choose what you hear about')}
        ${tile('cc-blocked', 'block', 'Blocked accounts', `${a.blocked.length} blocked`)}${tile('cc-external', 'globe', 'Your other apps', 'Guides for other platforms')}
      </div>
      <div class="card" id="cc-comments"><div class="card-title">${ic('chat')}<h3>Comment settings</h3><span class="tag ok">Works in Ama2K</span></div>
        <div class="setting-row stack-sm"><div class="grow"><b>Default: who can comment</b><small>Applied to new posts</small></div>${seg('comments', s.comments, [['everyone', 'Everyone'], ['connections', 'Connections'], ['groups', 'Group members'], ['nobody', 'Nobody']])}</div>
        <div class="setting-row"><div class="grow"><b>Allow replies to comments</b><small>Default for new posts</small></div>${sw('setting-bool', s.replies, 'data-k="replies" aria-label="Allow replies"')}</div>
        <div class="setting-row stack-sm"><div class="grow"><b>Comment filter</b><small>Comments on your posts that contain these words are hidden from everyone except the person who wrote them.</small>
          <div class="chips wrap mt">${s.filterWords.map((w) => `<span class="chip on">${esc(w)}<button class="link-btn" data-action="filter-remove" data-w="${esc(w)}" aria-label="Remove ${esc(w)}">${ic('x', 'sm')}</button></span>`).join('') || '<span class="small muted">No words yet.</span>'}</div>
          <form class="inline-form" data-form="filter-add" style="max-width:360px"><input type="text" name="w" maxlength="30" placeholder="Add a word or phrase" aria-label="Add a filter word"><button class="btn sm" type="submit">Add</button></form></div></div></div>
      <div class="card" id="cc-content"><div class="card-title">${ic('grid')}<h3>Content preferences</h3><span class="tag ok">Works in Ama2K</span></div>
        <p class="small muted mt0">See less of these topics in your Home feed:</p>
        <div class="chips wrap">${D.feedCats.slice(2).map((c) => `<button class="chip ${s.lessOf.includes(c) ? 'on' : ''}" data-action="less-of" data-c="${c}" aria-pressed="${s.lessOf.includes(c)}">${s.lessOf.includes(c) ? ic('eye-off', 'sm') : ''}${c}</button>`).join('')}</div>
        <p class="small muted">Hidden posts: ${a.hidden.length}. ${a.hidden.length ? '<button class="link-btn" data-action="unhide-all">Show hidden posts again</button>' : ''}</p></div>
      <div class="card" id="cc-age"><div class="card-title">${ic('user')}<h3>Age-group preferences</h3><span class="tag ok">Works in Ama2K</span></div>
        <div class="setting-row stack-sm"><div class="grow"><b>Your age group</b><small>Private. Used only for safety settings.</small></div><span class="tag plum">${esc(a.ageBand)}</span></div>
        <div class="setting-row"><div class="grow"><b>Blur sensitive content</b><small>${s.minor ? 'Always on and locked for members under 18.' : 'Sensitive images stay blurred until you choose to view them.'}</small></div>${sw('setting-bool', s.minor ? true : s.blurSensitive, `data-k="blurSensitive" ${s.minor ? 'disabled' : ''} aria-label="Blur sensitive content"`)}</div>
        <div class="setting-row"><div class="grow"><b>Age-appropriate feed</b><small>Only show content suitable for your age group</small></div>${sw('setting-bool', s.ageContent, `data-k="ageContent" ${s.minor ? 'disabled' : ''} aria-label="Age-appropriate feed"`)}</div></div>
      <div class="card" id="cc-privacy"><div class="card-title">${ic('lock')}<h3>Privacy preferences</h3><span class="tag ok">Works in Ama2K</span></div>
        <div class="setting-row stack-sm"><div class="grow"><b>Default audience for new posts</b></div>${seg('postAudience', s.postAudience, [['everyone', 'Everyone'], ['connections', 'Connections'], ['me', 'Only me']])}</div>
        <div class="setting-row stack-sm"><div class="grow"><b>Who can see my profile</b></div>${seg('profile', s.profile, [['everyone', 'Everyone'], ['connections', 'Connections']])}</div>
        <div class="setting-row stack-sm"><div class="grow"><b>Who can message me</b></div>${seg('messages', s.messages, [['everyone', 'Everyone'], ['connections', 'Connections'], ['nobody', 'Nobody']])}</div>
        <div class="setting-row"><div class="grow"><b>Ama Assistant</b><small>Show the optional AI assistant in Messages</small></div>${sw('setting-bool', s.assistant !== false, 'data-k="assistant" aria-label="Show Ama Assistant"')}</div></div>
      <div class="card" id="cc-safety"><div class="card-title">${ic('shield')}<h3>App safety controls</h3></div>
        <div class="setting-row stack-sm"><div class="grow"><b>Panic countdown</b></div>${seg('panicSeconds', s.panicSeconds, [[5, '5s'], [10, '10s'], [15, '15s']])}</div>
        <div class="setting-row"><div class="grow"><b>Voice activation, shake and drop</b><small>Optional, off by default</small></div><a class="btn sm soft" href="#/safety">Manage</a></div></div>
      <div class="card" id="cc-notif"><div class="card-title">${ic('bell')}<h3>Notifications</h3></div>
        ${[['likes', 'Likes'], ['comments', 'Comments & replies'], ['messages', 'Messages'], ['groups', 'Communities'], ['safety', 'Safety alerts']].map(([k, l]) => `<div class="setting-row"><div class="grow"><b>${l}</b></div>${sw('notif', s.notif[k], `data-k="${k}" aria-label="${l}"`)}</div>`).join('')}</div>
      <div class="card" id="cc-blocked"><div class="card-title">${ic('block')}<h3>Blocked accounts</h3></div>
        ${a.blocked.length ? a.blocked.map((b) => `<div class="list-row">${avatar(person(b.username).avatar, 'sm')}<div class="grow"><b>${esc(b.username)}</b></div><button class="btn sm soft" data-action="unblock" data-u="${esc(b.username)}">Unblock</button></div>`).join('') : '<p class="small muted" style="margin:0">Nobody blocked.</p>'}</div>
      <div class="card" id="cc-external"><div class="card-title">${ic('globe')}<h3>Your other apps</h3><span class="tag">Guide only · not connected</span></div>
        <p class="small muted mt0">Ama2K <b>can't</b> change settings on Instagram, TikTok, Facebook or other apps: that would need official permission from those platforms. Here's what to look for in each app yourself:</p>
        <ul class="small" style="padding-left:18px"><li><b>Comment controls:</b> limit who can comment, or turn comments off.</li><li><b>Word filters:</b> hide comments and messages containing words you choose.</li><li><b>Private account:</b> approve who can follow you.</li><li><b>Blocking and restricting:</b> cut off contact quietly.</li><li><b>Message requests:</b> stop strangers messaging you directly.</li></ul>
        <p class="tiny muted" style="margin:0">Look in each app's Settings, under Privacy or Safety. Names change often, so check the app's own help centre.</p></div>`
  };
};

Object.assign(A, {
  'edit-profile': () => profileEditor(),
  'edit-avatar': (el) => { $$('[data-form=profile] .avatar-grid button').forEach((b) => b.classList.toggle('on', b === el)); $('[data-form=profile] [name=avatar]').value = el.dataset.a; },
  'copy-code': async () => { try { await navigator.clipboard.writeText(me().code); toast('Invite code copied'); } catch (e) { toast('Your code: ' + me().code); } },
  unblock: (el) => { const a = me(); a.blocked = a.blocked.filter((b) => b.username !== el.dataset.u); save(); toast('Unblocked ' + el.dataset.u); R.render(true); },
  'profile-report': (el) => reportModal('account', 'user:' + el.dataset.u, el.dataset.u),
  'download-evidence': () => {
    const a = me(); const lines = ['Ama2K evidence export', `Account: ${a.username}`, `Exported: ${new Date().toLocaleString()}`, ''];
    (a.evidence || []).forEach((e) => lines.push(`[${new Date(e.at).toLocaleString()}] Reported ${e.about} (${e.reason}): ${e.text}`));
    a.blocked.forEach((b) => { if (b.backup.length) { lines.push('', `Chat with ${b.username} (blocked ${new Date(b.at).toLocaleString()})`); b.backup.forEach((m) => lines.push(`[${new Date(m.at).toLocaleString()}] ${m.from}: ${m.text}`)); } });
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    const link = document.createElement('a'); link.href = url; link.download = `ama2k-evidence-${a.username}.txt`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  },
  'change-pw': () => modal(`<h2>Change password</h2><form data-form="change-pw"><label class="field"><span class="field-label">Current password</span><input type="password" name="old" autocomplete="current-password"></label><label class="field"><span class="field-label">New password</span><input type="password" name="pw" autocomplete="new-password"></label><div class="err" role="alert"></div><button class="btn block" type="submit">Save</button></form>`),
  'reset-demo': () => modal(`<h2>Reset the demo?</h2><p class="muted">This removes every account and change on this device and restores the original demo data.</p><div class="row"><button class="btn danger" data-action="reset-ok">Reset everything</button><button class="btn soft" data-action="close">Cancel</button></div>`),
  'reset-ok': () => { resetAll(); closeModal(); go('login'); toast('Demo reset'); setTimeout(() => location.reload(), 200); },
  'scroll-to': (el) => document.getElementById(el.dataset.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  'filter-remove': (el) => { const s = me().settings; s.filterWords = s.filterWords.filter((w) => w !== el.dataset.w); save(); R.render(true); },
  'less-of': (el) => { const s = me().settings; const c = el.dataset.c; s.lessOf = s.lessOf.includes(c) ? s.lessOf.filter((x) => x !== c) : [...s.lessOf, c]; save(); toast(s.lessOf.includes(c) ? `You'll see less ${c}` : `${c} is back in your feed`); R.render(true); },
  'unhide-all': () => { me().hidden = []; save(); toast('Hidden posts restored'); R.render(true); }
});
I.notif = (t) => { me().settings.notif[t.dataset.k] = t.checked; save(); toast('Saved'); };
I['setting-bool'] = (t) => { me().settings[t.dataset.k] = t.checked; save(); toast('Saved'); if (t.dataset.k === 'assistant') R.render(true); };
Object.assign(F, {
  profile: (f) => {
    const a = me(); const bio = f.bio.value.trim(); const r = redact(bio);
    if (r.found.length) { f.querySelector('.err').textContent = 'Your bio includes personal details (' + r.found.join(', ') + '). Please remove them.'; return; }
    a.avatar = Number(f.avatar.value); a.bio = bio; a.interests = $$('[name=interests]:checked', f).map((i) => i.value); a.email = f.email.value.trim();
    a.emergency = { name: f.emName.value.trim(), phone: f.emPhone.value.trim() };
    save(); closeModal(); toast('Profile updated'); R.render(true);
  },
  'filter-add': (f) => { const w = f.w.value.trim().toLowerCase(); if (!w) return; const s = me().settings; if (!s.filterWords.includes(w)) s.filterWords.push(w); save(); toast('Filter word added'); R.render(true); },
  'change-pw': async (f) => {
    const a = me();
    if ((await hashPw(f.old.value)) !== a.pw) { f.querySelector('.err').textContent = 'Your current password doesn\'t match.'; return; }
    if (!f.pw.value) { f.querySelector('.err').textContent = 'Enter a new password.'; return; }
    a.pw = await hashPw(f.pw.value); save(); closeModal(); toast('Password changed');
  }
});
export { DEMO_PASSWORD, blockModal };
