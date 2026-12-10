/* Home: the For You feed, plus a full-screen vertical video mode. */
import { D } from '../demo-data.js';
import { V, A, F, S, $, $$, esc, ic, avatar, me, save, toast, modal, go, R, uid, safeText, firstLoad, empty, fmt, person, acct } from '../core.js';
import { postCard, canSeeItem, UI, videoObserver, getItem } from '../components.js';
import { onboarding } from './auth.js';

function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
function feedItems(cat) {
  const a = me();
  let items = S.feed.filter(canSeeItem).filter((p) => !a.hidden.includes('feed:' + p.id));
  if (a.settings.lessOf.length) items = items.filter((p) => !a.settings.lessOf.includes(p.cat) || p.author === a.username);
  if (cat === 'Following') items = items.filter((p) => a.following.includes(p.author) || p.author === a.username);
  else if (cat && cat !== 'For you') items = items.filter((p) => p.cat === cat);
  return items.sort((x, y) => y.at - x.at);
}

V.home = (cat = 'For you') => {
  const a = me();
  const items = feedItems(cat);
  const loading = firstLoad('home', 3);
  return {
    title: 'Home',
    body: `<section class="hero">
        <div class="row top"><div class="grow"><p class="small muted mt0" style="margin:0 0 4px">${greeting()}</p><h1>Hey, ${esc(a.username)}</h1></div>${avatar(a.avatar, 'lg')}</div>
        <form class="inline-form" data-form="good-news" style="margin-top:14px">
          <input type="text" name="t" maxlength="280" placeholder="What's something good happening today?" aria-label="What's something good happening today?" autocomplete="off">
          <button class="btn" type="submit">Share</button></form>
      </section>
      <div class="chips mb" role="tablist" aria-label="Feed topics">${D.feedCats.map((c) => `<a role="tab" class="chip ${c === cat ? 'on' : ''}" href="#/home/${encodeURIComponent(c)}" aria-selected="${c === cat}">${c}</a>`).join('')}</div>
      ${loading || (items.length ? items.map((p) => postCard(p, 'feed')).join('') + `<div class="card empty"><div class="empty-art">${ic('check', 'lg')}</div><h3>You're all caught up</h3><p class="small muted">Explore communities or check back later.</p><a class="btn soft" href="#/communities">Explore communities</a></div>`
        : empty('play', cat === 'Following' ? 'Nothing from people you follow yet' : 'Nothing here yet', cat === 'Following' ? 'Follow people from their posts to see them here.' : 'Try another topic.', `<a class="btn soft" href="#/home">Back to For You</a>`))}`,
    after: () => { videoObserver(); onboarding(); }
  };
};

/* ---------- full-screen vertical videos ---------- */
V.reels = (startId) => {
  const vids = feedItems().filter((p) => p.media?.video);
  return {
    reels: true,
    body: `<div class="reels-top"><button class="icon-btn" data-action="close-reels" aria-label="Close full screen">${ic('x')}</button><span class="title">For You</span><button class="icon-btn" data-action="reel-sound" aria-label="Sound on or off">${ic('mute')}</button></div>
      <div class="reels" id="reels">${vids.map((p) => {
        const liked = p.likedBy.includes(me().username); const pp = person(p.author);
        return `<section class="reel" data-id="${esc(p.id)}" id="reel-${esc(p.id)}">
          <video src="media/${esc(p.media.video)}.mp4" poster="media/${esc(p.media.video)}.jpg" muted loop playsinline preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback"></video>
          <div class="shade"></div><div class="burst">${ic('heart')}</div>
          <div class="meta"><div class="who">${avatar(pp.avatar, 'sm')}${esc(p.author)}</div><p>${esc(p.text)}</p><span class="tag">${esc(p.cat)}</span></div>
          <div class="side">
            <button class="${liked ? 'on' : ''}" data-action="reel-like" data-id="${esc(p.id)}" aria-label="Like"><span class="circle">${ic('heart')}</span>${fmt(p.likes + p.likedBy.length)}</button>
            <button data-action="reel-comments" data-id="${esc(p.id)}" aria-label="Comments"><span class="circle">${ic('chat')}</span>${p.comments.length}</button>
            <button data-action="reel-skip" aria-label="Skip"><span class="circle">${ic('down')}</span>Skip</button>
            <button data-action="post-menu" data-kind="feed" data-id="${esc(p.id)}" data-gid="" aria-label="More"><span class="circle">${ic('more')}</span></button>
          </div></section>`;
      }).join('')}</div>`,
    after: () => {
      const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target.querySelector('video'); if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.6 });
      $$('.reel').forEach((r) => io.observe(r));
      R.cleanup = () => io.disconnect();
      if (startId) document.getElementById('reel-' + startId)?.scrollIntoView();
    }
  };
};
let lastTap = { id: null, t: 0 };
document.addEventListener('click', (e) => {
  const reel = e.target.closest('.reel'); if (!reel || e.target.closest('button')) return;
  const now = Date.now(); const v = reel.querySelector('video');
  if (lastTap.id === reel.dataset.id && now - lastTap.t < 320) { lastTap = { id: null, t: 0 }; likeReel(reel.dataset.id, true); return; }
  lastTap = { id: reel.dataset.id, t: now };
  setTimeout(() => { if (lastTap.t === now) { v.paused ? v.play() : v.pause(); } }, 330);
});
function likeReel(id, burst) {
  const p = getItem('feed', id); const u = me().username; const i = p.likedBy.indexOf(u);
  if (i < 0) p.likedBy.push(u); else if (!burst) p.likedBy.splice(i, 1);
  save();
  const reel = document.getElementById('reel-' + id); const b = reel.querySelector('[data-action=reel-like]');
  b.classList.toggle('on', p.likedBy.includes(u)); b.lastChild.textContent = fmt(p.likes + p.likedBy.length);
  if (burst) { const el = reel.querySelector('.burst'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
}

Object.assign(A, {
  'open-reels': (el) => go('reels/' + el.dataset.id),
  'close-reels': () => go('home'),
  'reel-like': (el) => likeReel(el.dataset.id, false),
  'reel-skip': (el) => el.closest('.reel').nextElementSibling?.scrollIntoView({ behavior: 'smooth' }) ?? toast('That\'s all the videos for now'),
  'reel-sound': (el) => { const muted = !$('.reel video').muted; $$('.reel video').forEach((v) => { v.muted = muted; }); el.innerHTML = ic(muted ? 'mute' : 'volume'); },
  'reel-comments': (el) => { UI.open.add('feed:' + el.dataset.id); modal(`<h2>Comments</h2><div data-reel-comments="${esc(el.dataset.id)}">${postCard(getItem('feed', el.dataset.id), 'feed')}</div>`, 'wide'); }
});

Object.assign(F, {
  'good-news': (f) => {
    const text = safeText(f.t.value); if (text === null) return;
    const a = me();
    S.feed.unshift({ id: 'u' + uid(), author: a.username, cat: 'Inspiration', at: Date.now(), likes: 0, likedBy: [], comments: [], text, audience: a.settings.postAudience, commentsMode: a.settings.comments, replies: a.settings.replies });
    save(); toast('Shared to your feed'); R.render();
  }
});
