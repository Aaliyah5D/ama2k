/* Vent Hub: stories, threaded conversations and support preferences. No AI is ever added to comments. */
import { D } from '../demo-data.js';
import { V, A, F, I, S, $, esc, ic, avatar, me, save, toast, modal, closeModal, go, R, uid, safeText, firstLoad, empty, redact } from '../core.js';
import { postCard, canSeeItem } from '../components.js';

let filter = 'all';
let guidance = null;
let photo = null;
const PREF_GUIDE = {
  listen: { text: 'You asked for someone to listen. A peer listener can join you privately.', cta: 'Find someone to listen', link: 'help/listen' },
  vent: { text: 'Your story is posted. Take a breath: you did something brave. Members can reply with support.', cta: '', link: '' },
  advice: { text: 'You asked for advice from someone with experience. We can match you with members who\'ve been through something similar.', cta: 'Connect with peers', link: 'help/similar' },
  trained: { text: 'You asked to talk to a trained support person. You can request a referral in the Help Centre.', cta: 'Request trained support', link: 'help/trained' },
  community: { text: 'You asked to connect with a community. This private group might be a good fit.', cta: 'View community', link: '' }
};
const CAT_GROUP = { cyberbullying: 'cyberbullying', family: 'family', school: 'school', friendships: 'friends', relationships: 'friends' };

V.vent = () => {
  const a = me();
  const items = S.stories.filter(canSeeItem).filter((p) => !a.hidden.includes('story:' + p.id)).filter((p) => filter === 'all' || p.cat === filter).sort((x, y) => y.at - x.at);
  const loading = firstLoad('vent', 2);
  return {
    title: 'Vent Hub',
    body: `<section class="hero">
        <h1>What's on your mind?</h1>
        <p class="muted mt0">Share what you feel comfortable sharing. Your story, your choice.</p>
        <button class="composer-card mt" data-action="vent-compose">${avatar(a.avatar)}<span class="fake-input">Start writing…</span><span class="btn sm">${ic('edit', 'sm')} Write</span></button>
      </section>
      ${guidance ? `<div class="card fade-in" style="border-color:var(--pink)"><div class="row top">${ic('sparkle')}<div class="grow"><b>Thanks for sharing</b><p class="small muted mt0" style="margin:4px 0 10px">${esc(guidance.text)}</p>
        ${guidance.cta ? `<a class="btn sm" href="#/${guidance.link}">${esc(guidance.cta)}</a>` : ''}</div><button class="icon-btn" data-action="vent-guide-close" aria-label="Dismiss">${ic('x', 'sm')}</button></div></div>` : ''}
      <div class="chips mb" aria-label="Filter by category"><button class="chip ${filter === 'all' ? 'on' : ''}" data-action="vent-filter" data-c="all">All stories</button>${D.categories.map((c) => `<button class="chip ${filter === c.id ? 'on' : ''}" data-action="vent-filter" data-c="${c.id}">${ic(c.icon, 'sm')}${c.label}</button>`).join('')}</div>
      ${loading || (items.map((p) => postCard(p, 'story')).join('') || empty('edit', 'No stories here yet', 'Be the first to share in this category.', '<button class="btn" data-action="vent-compose">Write a story</button>'))}`
  };
};

function editor() {
  photo = null;
  const s = me().settings;
  modal(`<h2>What's on your mind?</h2><p class="small muted mt0">Share what you feel comfortable sharing. Your story, your choice.</p>
    <form data-form="vent" novalidate>
      <textarea name="text" maxlength="1500" placeholder="Write your story, your thoughts or a question…" aria-label="Your story"></textarea>
      <div class="field mt"><span class="field-label">Category</span>
        <div class="chips wrap">${D.categories.map((c) => `<label class="chip"><input type="radio" name="cat" value="${c.id}" data-input="chip">${ic(c.icon, 'sm')}${c.label}</label>`).join('')}</div></div>
      <div class="row wrap mb"><label class="btn sm soft">${ic('image', 'sm')} Add a positive image<input type="file" accept="image/*" hidden data-input="vent-photo"></label><span class="small muted" id="vent-photo-status"></span></div>
      <div id="vent-photo-rules" class="hidden note small"><span><label class="check" style="margin:0 0 6px"><input type="checkbox" name="photoOk"> This image is mine, it's positive and it shows <b>no faces</b> or anyone else's photos.</label>
        <label class="check" style="margin:0"><input type="checkbox" name="sensitive"> Blur it for others (it may be upsetting)</label></span></div>
      <div class="field"><span class="field-label">What would help you most right now? <span class="opt">(optional)</span></span>
        ${D.supportPrefs.map((p) => `<label class="option" style="margin-bottom:8px;padding:11px 14px"><span class="tile" style="width:36px;height:36px">${ic(p.icon, 'sm')}</span><span class="grow"><b class="small">${p.label}</b></span><input type="radio" name="pref" value="${p.id}" style="accent-color:var(--candy);width:18px;height:18px"></label>`).join('')}</div>
      <div class="grid2">
        <label class="field"><span class="field-label">Who can see this</span><select name="audience"><option value="everyone" ${s.postAudience === 'everyone' ? 'selected' : ''}>Everyone on Ama2K</option><option value="connections" ${s.postAudience === 'connections' ? 'selected' : ''}>My connections</option><option value="me" ${s.postAudience === 'me' ? 'selected' : ''}>Only me (private journal)</option></select></label>
        <label class="field"><span class="field-label">Who can comment</span><select name="commentsMode"><option value="everyone" ${s.comments === 'everyone' ? 'selected' : ''}>Everyone</option><option value="connections" ${s.comments === 'connections' ? 'selected' : ''}>My connections</option><option value="groups" ${s.comments === 'groups' ? 'selected' : ''}>People in my groups</option><option value="nobody" ${s.comments === 'nobody' ? 'selected' : ''}>Nobody</option></select></label>
      </div>
      <div class="setting-row"><div class="grow"><b>Allow replies to comments</b><small>People can reply under each other's comments</small></div><span class="switch"><input type="checkbox" name="replies" ${s.replies ? 'checked' : ''}><span></span></span></div>
      <div class="note small">${ic('lock', 'sm')}<span>Personal details like phone numbers, schools and addresses are hidden automatically. No AI replies are added to your story.</span></div>
      <div class="err" role="alert"></div>
      <button class="btn block" type="submit">Post story</button>
    </form>`, 'wide');
}

export async function readPhoto(file) {
  if (!file || !/^image\//.test(file.type)) { toast('Please choose an image.'); return null; }
  if (file.size > 12 * 1024 * 1024) { toast('That image is too big.'); return null; }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const sc = Math.min(1, 900 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8); // re-encoding removes hidden location (EXIF) data
  } catch (e) { toast('Could not read that image.'); return null; } finally { URL.revokeObjectURL(url); }
}

Object.assign(A, {
  'vent-compose': () => editor(),
  'vent-filter': (el) => { filter = el.dataset.c; R.render(true); },
  'vent-guide-close': () => { guidance = null; R.render(true); }
});
I['vent-photo'] = async (t) => {
  $('#vent-photo-status').textContent = 'Preparing image…';
  photo = await readPhoto(t.files[0]); t.value = '';
  $('#vent-photo-status').textContent = photo ? 'Image added (location data removed)' : '';
  $('#vent-photo-rules').classList.toggle('hidden', !photo);
};
F.vent = (f) => {
  const v = Object.fromEntries(new FormData(f)); const err = f.querySelector('.err');
  if (!v.text?.trim() && !photo) { err.textContent = 'Write something or add an image first.'; return; }
  if (!v.cat) { err.textContent = 'Choose a category so the right people find your story.'; return; }
  if (photo && !f.photoOk.checked) { err.textContent = 'Please confirm the image is yours and shows no faces.'; return; }
  const text = v.text?.trim() ? safeText(v.text) : '';
  if (text === null) return;
  const pref = D.supportPrefs.find((p) => p.id === v.pref);
  const p = { id: 'u' + uid(), author: me().username, cat: v.cat, text, at: Date.now(), likes: 0, likedBy: [], comments: [], audience: v.audience, commentsMode: v.commentsMode,
    replies: !!f.replies.checked, image: photo, sensitive: !!f.sensitive?.checked, pref: v.pref || '', prefLabel: pref?.label || '' };
  S.stories.unshift(p); save(); closeModal(); photo = null; filter = 'all';
  if (pref) {
    guidance = { ...PREF_GUIDE[pref.id] };
    if (pref.id === 'community') { const g = S.groups.find((x) => x.id === (CAT_GROUP[v.cat] || 'positive')); guidance.link = 'community/' + g.id; guidance.cta = 'View ' + g.name; }
  } else guidance = null;
  toast(v.audience === 'me' ? 'Saved privately. Only you can see it.' : 'Story posted. That took courage.');
  R.render();
};
export { redact };
