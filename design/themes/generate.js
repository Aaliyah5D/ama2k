// Renders Ama2K theme boards (Home, Vent Hub, Help Centre) to PNG.
// Run from the repo root:  node design/themes/generate.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT = __dirname;

const themes = [
  {
    file: 'neon-pulse', name: 'Neon Pulse',
    desc: 'Jet black with electric neon green and hot pink. Loud, bold and built for night owls.',
    page: '#050506', pageText: '#ffffff', pageMuted: '#9a9aa2',
    screen: '#0a0a0b', text: '#ffffff', muted: '#8d8d96',
    card: '#141416', cardBorder: '#232327', tile: '#1e1e22',
    accent: '#39ff14', onAccent: '#061200', logo: '#39ff14',
    help: '#ff2e93', onHelp: '#ffffff',
    tag1: ['rgba(57,255,20,.12)', '#39ff14'], tag2: ['rgba(255,46,147,.14)', '#ff5fae'],
    safe: ['rgba(57,255,20,.10)', '#c9ffbd'], nav: '#0d0d0f',
    glow: '0 0 18px rgba(57,255,20,.45)', helpGlow: '0 0 18px rgba(255,46,147,.55)',
    head: 'Inter Display', headWeight: 800,
    swatches: [['Jet', '#0a0a0b'], ['Graphite', '#1e1e22'], ['Neon', '#39ff14'], ['Hot pink', '#ff2e93'], ['White', '#ffffff']],
  },
  {
    file: 'black-gold', name: 'Black & Gold',
    desc: 'Onyx black with warm gold and a classic serif. Feels premium, calm and private.',
    page: '#0b0a08', pageText: '#f3e5ab', pageMuted: '#a39a80',
    screen: 'linear-gradient(180deg,#14120e 0%,#0c0b09 100%)', text: '#f6efd9', muted: '#a8a08a',
    card: '#1a1813', cardBorder: '#2e2a20', tile: '#25221a',
    accent: '#d4af37', onAccent: '#1a1406', logo: '#d4af37',
    help: '#b8323f', onHelp: '#fff4e0',
    tag1: ['rgba(212,175,55,.14)', '#e7c766'], tag2: ['rgba(243,229,171,.10)', '#f3e5ab'],
    safe: ['rgba(212,175,55,.10)', '#efdca0'], nav: '#100f0c',
    glow: '0 0 0 1px rgba(212,175,55,.35)', helpGlow: '0 6px 16px rgba(184,50,63,.35)',
    head: 'DejaVu Serif', headWeight: 700, gradAccent: 'linear-gradient(135deg,#f3d77a 0%,#d4af37 45%,#a8841f 100%)',
    swatches: [['Onyx', '#0e0d0b'], ['Bronze', '#25221a'], ['Gold', '#d4af37'], ['Champagne', '#f3e5ab'], ['Garnet', '#b8323f']],
  },
  {
    file: 'baby-blue', name: 'Baby Blue',
    desc: 'Airy baby blue with a confident cobalt accent. Light, clean and reassuring.',
    page: '#e9f3ff', pageText: '#12213f', pageMuted: '#5a6b8c',
    screen: '#f2f8ff', text: '#12213f', muted: '#62728f',
    card: '#ffffff', cardBorder: '#d6e7fb', tile: '#dcecff',
    accent: '#2f6bff', onAccent: '#ffffff', logo: '#2f6bff',
    help: '#ff5c8a', onHelp: '#ffffff',
    tag1: ['#dcecff', '#2f6bff'], tag2: ['#ffe3ec', '#e0457a'],
    safe: ['#dcecff', '#24406e'], nav: '#ffffff',
    glow: '0 6px 18px rgba(47,107,255,.18)', helpGlow: '0 8px 18px rgba(255,92,138,.35)',
    head: 'Inter Display', headWeight: 700,
    swatches: [['Cloud', '#f2f8ff'], ['Baby blue', '#a7d3ff'], ['Cobalt', '#2f6bff'], ['Navy', '#12213f'], ['Blush', '#ff5c8a']],
  },
  {
    file: 'verde-mantis', name: 'Verde Mantis',
    desc: 'Fresh mantis green with deep forest text and a sunny gold. Natural and hopeful.',
    page: '#eef5e6', pageText: '#1f3a1a', pageMuted: '#5f7458',
    screen: '#f6faf0', text: '#1f3a1a', muted: '#66795f',
    card: '#ffffff', cardBorder: '#dbe9cf', tile: '#e4f2d8',
    accent: '#74c365', onAccent: '#0f2a0a', logo: '#4e9f3d',
    help: '#e8603c', onHelp: '#ffffff',
    tag1: ['#e4f2d8', '#3f8a30'], tag2: ['#fdf1cf', '#9a7310'],
    safe: ['#e4f2d8', '#2c5224'], nav: '#ffffff',
    glow: '0 6px 18px rgba(116,195,101,.25)', helpGlow: '0 8px 18px rgba(232,96,60,.32)',
    head: 'Caladea', headWeight: 700,
    swatches: [['Leaf', '#f6faf0'], ['Mantis', '#74c365'], ['Forest', '#1f3a1a'], ['Sunny', '#f2c14e'], ['Ember', '#e8603c']],
  },
  {
    file: 'royal-purple', name: 'Royal Purple',
    desc: 'Deep velvet purple with lilac panels and gold highlights. Rich, warm and safe.',
    page: '#160b2b', pageText: '#ffffff', pageMuted: '#b7a6dc',
    screen: 'radial-gradient(420px 260px at 100% 0%, rgba(167,105,255,.35), transparent 60%), linear-gradient(180deg,#22113f 0%,#170b2d 100%)',
    text: '#f6f0ff', muted: '#b3a3d6',
    card: '#2a1850', cardBorder: '#3d2770', tile: '#3a2468',
    accent: '#a769ff', onAccent: '#ffffff', logo: '#f5c542',
    help: '#ff4f7b', onHelp: '#ffffff',
    tag1: ['rgba(167,105,255,.2)', '#d2b4ff'], tag2: ['rgba(245,197,66,.16)', '#f5c542'],
    safe: ['rgba(245,197,66,.12)', '#f8e0a0'], nav: '#1c0f37',
    glow: '0 0 0 1px rgba(167,105,255,.5), 0 8px 22px rgba(167,105,255,.35)', helpGlow: '0 8px 20px rgba(255,79,123,.4)',
    head: 'Inter Display', headWeight: 800,
    swatches: [['Velvet', '#170b2d'], ['Plum', '#2a1850'], ['Purple', '#a769ff'], ['Gold', '#f5c542'], ['Help', '#ff4f7b']],
  },
  {
    file: 'electric-blue', name: 'Electric Blue',
    desc: 'Midnight navy, electric blue and a neon green "safe" signal. Techy and focused.',
    page: '#050c1f', pageText: '#ffffff', pageMuted: '#8fa3cc',
    screen: 'radial-gradient(380px 260px at 0% 0%, rgba(30,107,255,.35), transparent 60%), linear-gradient(180deg,#0a1633 0%,#060e24 100%)',
    text: '#eef4ff', muted: '#8ea2c9',
    card: '#0f1f45', cardBorder: '#1c3266', tile: '#17295a',
    accent: '#1e6bff', onAccent: '#ffffff', logo: '#5aa0ff',
    help: '#ff4d6d', onHelp: '#ffffff',
    tag1: ['rgba(30,107,255,.22)', '#8fbaff'], tag2: ['rgba(57,255,20,.12)', '#7dff66'],
    safe: ['rgba(57,255,20,.10)', '#b8ffab'], nav: '#08132d',
    glow: '0 0 0 1px rgba(90,160,255,.6), 0 0 20px rgba(30,107,255,.45)', helpGlow: '0 0 18px rgba(255,77,109,.45)',
    head: 'Inter Display', headWeight: 800,
    swatches: [['Midnight', '#060e24'], ['Navy', '#0f1f45'], ['Electric', '#1e6bff'], ['Baby blue', '#a7d3ff'], ['Neon safe', '#39ff14']],
  },
  {
    file: 'cotton-candy', name: 'Cotton Candy',
    desc: 'Bubblegum pink and baby blue with frosted glass cards. Soft, playful and friendly.',
    page: '#fbeef6', pageText: '#3a1f3a', pageMuted: '#8a6c88',
    screen: 'radial-gradient(320px 280px at 0% 10%, rgba(255,126,182,.55), transparent 65%), radial-gradient(320px 300px at 100% 80%, rgba(140,200,255,.65), transparent 65%), linear-gradient(180deg,#fff2f8 0%,#eef6ff 100%)',
    text: '#3a1f3a', muted: '#7d6380',
    card: 'rgba(255,255,255,.62)', cardBorder: 'rgba(255,255,255,.9)', tile: 'rgba(255,255,255,.85)',
    accent: '#ff5fa2', onAccent: '#ffffff', logo: '#ff5fa2',
    help: '#ff3b6b', onHelp: '#ffffff',
    tag1: ['rgba(255,95,162,.16)', '#e23f86'], tag2: ['rgba(110,180,255,.22)', '#2f73c9'],
    safe: ['rgba(167,211,255,.45)', '#24406e'], nav: 'rgba(255,255,255,.7)',
    glow: '0 8px 22px rgba(255,95,162,.28)', helpGlow: '0 8px 18px rgba(255,59,107,.35)',
    head: 'Inter Display', headWeight: 800, glass: true,
    gradAccent: 'linear-gradient(135deg,#ff7eb6 0%,#8cc8ff 100%)',
    swatches: [['Bubblegum', '#ff7eb6'], ['Baby blue', '#a7d3ff'], ['Candy', '#ff5fa2'], ['Plum', '#3a1f3a'], ['Cream', '#fff2f8']],
  },
];

function statusBar() {
  return `<div class="status"><span>9:41</span><span class="sig">●●● ▮</span></div>`;
}
function nav(active) {
  const items = [['🏠', 'Home'], ['💭', 'Vent'], ['👥', 'Groups'], ['🧭', 'Resources'], ['🙂', 'Me']];
  return `<div class="nav">${items.map(([i, l]) => `<div class="ni ${l === active ? 'on' : ''}"><div class="nic">${i}</div>${l}</div>`).join('')}</div>`;
}
function home() {
  const moods = ['😄', '🙂', '😐', '😔', '😢', '😡'];
  const rows = [['👂', 'Someone to listen', 'No advice unless you ask'], ['💭', 'A place to vent', 'Let it out, zero judging'],
    ['💬', 'Talk to someone', "People who've been there"], ['🧑‍⚕️', 'Talk to an expert', 'Trained listener or counsellor']];
  return `<div class="screen">${statusBar()}<div class="body">
    <div class="hdr"><div class="logo">ama<b>2k</b></div><div class="ib">👥</div><div class="ib">⚙️</div></div>
    <h1>Hey, BravePebble 👋</h1><div class="mut">How are you feeling today?</div>
    <div class="card moods">${moods.map((m, i) => `<div class="mood ${i === 2 ? 'sel' : ''}">${m}</div>`).join('')}</div>
    <div class="label">WHAT DO YOU NEED RIGHT NOW?</div>
    ${rows.map(([i, t, s]) => `<div class="card row"><div class="tile">${i}</div><div class="rt"><div class="t">${t}</div><div class="s">${s}</div></div><div class="chev">›</div></div>`).join('')}
    </div><div class="help">Get help</div>${nav('Home')}</div>`;
}
function post(av, name, time, tag, tagCls, text, likes, comments, filled) {
  return `<div class="card post"><div class="ph"><div class="av">${av}</div><div><div class="t">${name}</div><div class="s">${time}</div></div><div class="tag ${tagCls}">${tag}</div></div>
  <div class="ptext">${text}</div><div class="pf"><span>${filled ? '♥' : '♡'} ${likes}</span><span>💬 ${comments}</span><b>Talk now</b></div></div>`;
}
function vent() {
  return `<div class="screen">${statusBar()}<div class="body">
    <div class="hdr"><h2>Vent Hub</h2><div class="ib">🔍</div></div>
    <div class="card compose"><div class="av">🐯</div><span>What's on your mind?</span></div>
    <div class="chips"><div class="chip on">All</div><div class="chip">Cyberbullying</div><div class="chip">Family</div><div class="chip">School</div></div>
    ${post('🐨', 'MoonlitKoala', '3h ago', 'Cyberbullying', 'tg1', "Someone made a fake account with my nickname. I reported it and told my cousin, and it got taken down. You're not alone.", 24, 2)}
    ${post('🌮', 'SunnyTaco', '7h ago', 'Family', 'tg2', "When home feels loud I put my headphones on and go for a walk. What's your safe place?", 41, 1, true)}
    </div><div class="help">Get help</div>${nav('Vent')}</div>`;
}
function helpc() {
  const opts = [['🛡️', 'Cyberbullying', 142], ['🔐', 'Extortion or blackmail', 58], ['🏠', 'Family issues', 97], ['📚', 'School pressure', 120]];
  return `<div class="screen">${statusBar()}<div class="body">
    <div class="hdr hc"><div class="ib">←</div><div class="ht">Help Centre</div><div class="ib ghost"></div></div>
    <div class="prog"><i class="f"></i><i class="f"></i><i></i></div>
    <h1>What's it about?</h1><div class="mut">We'll match you with people going through the same thing.</div>
    ${opts.map(([i, t, n], k) => `<div class="card opt ${k === 0 ? 'sel' : ''}"><div class="tile">${i}</div><div class="rt"><div class="t">${t}</div><div class="s">${n} people here now</div></div><div class="radio"></div></div>`).join('')}
    <div class="safe">🔒<span>You stay anonymous. Only your fake name and avatar are shown, and personal info is hidden automatically.</span></div>
    <div class="cta">Match me</div>
    </div></div>`;
}

function page(t) {
  const acc = t.gradAccent || t.accent;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1000px;height:744px;overflow:hidden;background:${t.page};font-family:Inter,'Noto Color Emoji',sans-serif;color:${t.text};-webkit-font-smoothing:antialiased}
  .board{position:relative;padding:30px 44px 0}
  .top{display:flex;justify-content:space-between;align-items:flex-start;height:74px}
  .top h0{display:block;font-family:'${t.head}',Inter,serif;font-weight:${t.headWeight};font-size:34px;letter-spacing:-.8px;color:${t.pageText}}
  .top p{color:${t.pageMuted};font-size:14px;margin-top:6px;max-width:560px}
  .sw{display:flex;gap:4px}
  .sw div{text-align:center;font-size:10.5px;color:${t.pageMuted};width:60px;white-space:nowrap}
  .sw i{display:block;width:44px;height:44px;border-radius:10px;margin:0 auto 6px;border:1px solid rgba(128,128,128,.25)}
  .phones{display:flex;justify-content:center;gap:58px;margin-top:18px}
  .pw{text-align:center;color:${t.pageMuted};font-size:13px;font-weight:500}
  .phone{text-align:left;width:270px;height:572px;border-radius:42px;background:#111;padding:7px;outline:1px solid rgba(255,255,255,.07);box-shadow:0 30px 60px rgba(0,0,0,.28);margin-bottom:14px}
  .screen{position:relative;height:100%;border-radius:35px;overflow:hidden;background:${t.screen};display:flex;flex-direction:column}
  .status{display:flex;justify-content:space-between;padding:13px 22px 0;font-size:10.5px;font-weight:600;color:${t.text}}
  .sig{letter-spacing:-1px}
  .body{padding:14px 14px 0;flex:1}
  .hdr{display:flex;align-items:center;gap:6px;margin-bottom:14px}
  .hdr h2{flex:1;font-family:'${t.head}',Inter,serif;font-weight:${t.headWeight};font-size:16px}
  .logo{flex:1;font-family:'${t.head}',Inter,serif;font-weight:${t.headWeight};font-size:15px;letter-spacing:-.3px}
  .logo b{color:${t.logo}}
  .ib{width:27px;height:27px;border-radius:9px;background:${t.card};border:1px solid ${t.cardBorder};display:grid;place-items:center;font-size:11px;color:${t.text}}
  .ib.ghost{visibility:hidden}
  .hc .ht{flex:1;text-align:center;font-weight:600;font-size:12.5px}
  h1{font-family:'${t.head}',Inter,serif;font-weight:${t.headWeight};font-size:18px;letter-spacing:-.3px;margin-bottom:3px}
  .mut{color:${t.muted};font-size:10.5px;line-height:1.35;margin-bottom:12px}
  .card{background:${t.card};border:1px solid ${t.cardBorder};border-radius:12px;${t.glass ? 'backdrop-filter:blur(14px);box-shadow:0 4px 16px rgba(120,80,140,.08);' : ''}}
  .moods{display:flex;justify-content:space-between;padding:10px 9px;margin-bottom:16px}
  .mood{width:30px;height:30px;border-radius:50%;background:${t.tile};display:grid;place-items:center;font-size:15px;border:1.5px solid transparent}
  .mood.sel{border-color:${t.accent};box-shadow:${t.glow}}
  .label{font-size:8.5px;letter-spacing:.8px;font-weight:600;color:${t.muted};margin-bottom:7px}
  .row,.opt{display:flex;align-items:center;gap:10px;padding:9px 10px;margin-bottom:6px}
  .tile{width:26px;height:26px;border-radius:8px;background:${t.tile};display:grid;place-items:center;font-size:13px;flex:none}
  .rt{flex:1;min-width:0}
  .t{font-weight:600;font-size:11px}
  .s{font-size:9px;color:${t.muted};margin-top:1px}
  .chev{color:${t.muted};font-size:14px}
  .help{position:absolute;right:12px;bottom:66px;background:${t.help};color:${t.onHelp};font-weight:600;font-size:10.5px;padding:7px 12px;border-radius:999px;box-shadow:${t.helpGlow}}
  .nav{display:flex;justify-content:space-around;padding:8px 6px 18px;background:${t.nav};border-top:1px solid ${t.cardBorder};font-size:8px;color:${t.muted}}
  .ni{text-align:center;opacity:.75}.nic{font-size:14px;filter:grayscale(1);margin-bottom:1px}
  .ni.on{color:${t.logo};font-weight:600;opacity:1}.ni.on .nic{filter:none}
  .compose{display:flex;align-items:center;gap:9px;padding:10px;color:${t.muted};font-size:11px;margin-bottom:10px}
  .av{width:26px;height:26px;border-radius:50%;background:${t.tile};display:grid;place-items:center;font-size:13px;flex:none}
  .chips{display:flex;gap:5px;margin-bottom:10px}
  .chip{font-size:9.5px;padding:5px 9px;border-radius:999px;border:1px solid ${t.cardBorder};background:${t.card};white-space:nowrap}
  .chip.on{background:${acc};color:${t.onAccent};border-color:transparent;font-weight:600;box-shadow:${t.glow}}
  .post{padding:11px;margin-bottom:9px}
  .ph{display:flex;align-items:center;gap:8px;margin-bottom:8px}
  .ph>div:nth-child(2){flex:1}
  .tag{font-size:8.5px;font-weight:600;padding:3px 7px;border-radius:999px}
  .tg1{background:${t.tag1[0]};color:${t.tag1[1]}}.tg2{background:${t.tag2[0]};color:${t.tag2[1]}}
  .ptext{font-size:10.5px;line-height:1.5;padding-bottom:8px;border-bottom:1px solid ${t.cardBorder}}
  .pf{display:flex;gap:12px;align-items:center;font-size:9.5px;color:${t.muted};padding-top:7px}
  .pf b{margin-left:auto;color:${t.logo};font-size:10px}
  .prog{display:flex;gap:4px;margin-bottom:14px}.prog i{flex:1;height:3px;border-radius:2px;background:${t.cardBorder}}.prog i.f{background:${acc}}
  .opt{padding:10px}
  .opt.sel{border:1.5px solid ${t.accent};box-shadow:${t.glow}}
  .radio{width:12px;height:12px;border-radius:50%;border:1.5px solid ${t.muted};flex:none}
  .opt.sel .radio{border:none;background:${t.accent}}
  .safe{display:flex;gap:7px;background:${t.safe[0]};color:${t.safe[1]};border-radius:12px;padding:10px;font-size:9.5px;line-height:1.45;margin:10px 0 12px}
  .cta{background:${acc};color:${t.onAccent};text-align:center;font-weight:700;font-size:12px;padding:12px;border-radius:12px;box-shadow:${t.glow}}
  </style></head><body><div class="board">
  <div class="top"><div><h0>Ama2K — ${t.name}</h0><p>${t.desc}</p></div>
  <div class="sw">${t.swatches.map(([n, c]) => `<div><i style="background:${c}"></i>${n}</div>`).join('')}</div></div>
  <div class="phones">
    <div class="pw"><div class="phone">${home()}</div>Home</div>
    <div class="pw"><div class="phone">${vent()}</div>Vent Hub</div>
    <div class="pw"><div class="phone">${helpc()}</div>Help Centre</div>
  </div></div></body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 744 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  const only = process.argv[2];
  for (const t of themes) {
    if (only && t.file !== only) continue;
    fs.writeFileSync(path.join(OUT, `${t.file}.html`), page(t));
    await p.setContent(page(t), { waitUntil: 'load' });
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, `ama2k-${t.file}.png`) });
    fs.unlinkSync(path.join(OUT, `${t.file}.html`));
    console.log('wrote', `ama2k-${t.file}.png`);
  }
  await browser.close();
})();
