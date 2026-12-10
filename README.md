# Ama2K

A fun, anonymous social space for teenagers: watch short clips, chat with friends, join communities, and get support when you need it. This is a clickable prototype. Everything is stored only in the browser.

## What's inside

| Tab | What it does |
|---|---|
| **Feed** | Full-screen short videos. Swipe or tap **Skip** to move on, double-tap or tap the heart to like, comment (personal info hidden automatically). No resharing. |
| **Chats** | WhatsApp-style chats with friends found by unique code (`AMA-XXXX-XX`) or fake name. **Ama AI** is optional: chat with it on its own, add it to a chat (it only answers messages with `@ama`), or turn it off in Settings. |
| **Groups** | Fun communities (instant join) and private support groups (cyberbullying, extortion, family). Moderators accept requests, remove members and write rules. No ID needed. |
| **Support** | Mood check-in, Help Centre (matched with people going through the same thing), Vent Hub, optional expert, helplines, help near you, stories, GRIT. |
| **Me** | Profile, unique code, library of liked posts, settings and privacy, blocked accounts with chat backups. |

**Get help button**: always on screen. It opens a **panic button** (press and hold for 2 seconds). This offers: call police 10111, alert your emergency contact (with your location), or call 112 and Childline 116.

**Sign-up** asks only for a fake name, an avatar, your age and any password. Emergency contact, real name (private), location, interests and two-step verification can be added later under **Me → Finish your profile**.

### Safety features
- Real name, school, phone, ID, email and address are hidden automatically in posts, comments and chats.
- **Blackmail barrier:** threatening messages ("send pics or I'll leak…") are blocked from being sent.
- Silent block, a chat backup kept as evidence (downloadable), unblock, and anonymous reports.
- Sensitive pictures are blurred and locked for under-18s. Photos with faces are refused where the browser supports face detection, and location data is stripped from pictures.
- Search only works by exact fake name or code, never by real name.
- Screenshot deterrents: the screen hides when you leave the app, copying and printing are disabled, and there's a watermark in private chats.

## Run it locally
Open a terminal in this folder:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000. Ama AI uses offline demo replies locally, unless you run `vercel dev` with an API key (below).

## Publish (GitHub + Vercel)
1. Push this folder to your GitHub repository (or use **Add file → Upload files** on github.com).
2. Go to https://vercel.com, sign in with GitHub, click **Add New → Project** and import the repository.
3. Framework preset: **Other**. Leave the build command empty. Click **Deploy**.
4. **To turn on the real Ama AI:**
   - Create an API key at https://console.anthropic.com.
   - In Vercel, go to **Project → Settings → Environment Variables** and add `ANTHROPIC_API_KEY` with your key.
   - Redeploy.
5. Every push to GitHub redeploys automatically.

`api/chat.js` is a Vercel serverless function that calls Claude through the official Anthropic SDK. The key stays on the server and is never sent to the browser. If no key is set, the app quietly uses offline demo replies.

## Prototype limits (before a real launch)
- No real backend: accounts, friends, groups and other members are simulated on one device.
- OTP codes, moderator approval, expert matching and peer replies are simulated.
- The panic alert opens the phone's SMS app with the message ready. A live app would send it automatically through an SMS service.
- Web pages can't truly block screenshots. A native app (e.g. Android `FLAG_SECURE`) can.
- Passwords have no rules, as requested. A live app should still rate-limit logins.
- Check every helpline number, and agree any GRIT partnership before launch. Users under 18 need guardian consent under POPIA.
- Feed videos in `media/` are original placeholder clips made for this prototype.
