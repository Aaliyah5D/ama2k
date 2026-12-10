# Ama2K

A privacy-first social and support space for young people: share good moments, vent safely, join private communities, find peer or trained support, and reach help fast with the Panic Button.

This is a **clickable prototype**. All data is stored only in your browser (localStorage). Other members, peer matching, alerts and the support team are **simulated** and clearly labelled in the app.

## Demo accounts (password for all: `demo1234`)

| Account | Role | What to try |
|---|---|---|
| `BravePebble` | Member (16–17) | Feed, Vent Hub, communities, messages, Help Centre, Panic Button |
| `CloudExplorer` | Moderator | Moderation dashboard: join requests, reports, content, members, rules, escalations |
| `StarrySoul` | Support team | Support desk: referral requests, escalations, demo panic alerts |

The login page shows these accounts and logs in with one tap. You can also create your own account: only a username, password and age group are required.

## Features

- **Sign-up**: a name that doesn't reveal who you are (with suggestions), any password, and an age group. Email, interests, avatar, bio and emergency contact are optional, each with an info button. No ID, address, school, photo or phone number is ever asked for.
- **Home**: greeting and "What's something good happening today?", category feed, video posts with a full-screen vertical viewer, like, comment and reply, save, follow, skip, hide, report, and per-post audience and comment controls.
- **Vent Hub**: "What's on your mind?" editor with 8 categories, optional image (location data is removed), visibility and comment controls, threaded replies, and "What would help you most right now?" guidance. There are no AI comments.
- **Communities**: 6 private groups with rules, moderators, member counts, join requests, members-only posts and report/block. Content can't be reshared.
- **Help Centre**: 4 pathways (someone to listen, vent, similar experiences, trained support), simulated peer matching, and a referral request that goes to the demo Support desk.
- **Panic Button**: on every screen, with a configurable countdown, cancel, and options for contact, support and location. The result screen states plainly that nothing real was sent and that police and ambulance were not contacted. Optional voice activation. Shake and drop gestures are off by default and simulated.
- **Resources**: search, guides, a saved library, a helpline list, a nearby-services directory (OpenStreetMap, with your permission), and a GRIT (Gender Rights in Tech) section linking to https://www.grit-gbv.org/.
- **Messages**: chat by exact username or invite code only, block, report, and contact permissions. The **Ama Assistant** (AI) is optional and opens only when you choose; it never reads your chats. **Second Thought** is a user-initiated message check, shown as a concept that needs GRIT consent, privacy and ethics review.
- **My Space** and the **Control Centre**: profile, privacy, comment controls (everyone, connections, group members or nobody), word filters, content and age-group preferences, notifications, blocked accounts (blocking is silent), report status, an evidence locker with download, password, and theme (light, dark or match device).
- **Moderator and Support dashboards**: see both sides of each flow. For example, a member's join request can be approved by CloudExplorer, and a referral can be accepted by StarrySoul, which opens a chat with the member.

## Honest limitations (read before any real launch)

- **Screenshots cannot be prevented** on the web. Ama2K uses deterrents only: a username watermark in private spaces, and blocked copy and print.
- **Simulated features**: other members, peer matching, emergency-contact alerts, location sharing in alerts, the support team, and the gestures. Nothing contacts police, an ambulance, GRIT or any real person.
- **Helpline numbers are not yet verified.** They are marked in the app and must be checked against official sources before launch.
- **GRIT content is a placeholder.** Ama2K is not integrated with GRIT, and the wording must be agreed with GRIT.
- Anonymity is not absolute. A real launch needs POPIA compliance, a safeguarding policy, trained moderators and a legal review.
- Use only fictional data in this prototype: no real names, contacts or research data.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. The Ama Assistant uses offline demo replies locally.

## Publish (GitHub + Vercel)

1. Push this repository to GitHub.
2. On https://vercel.com, choose **Add New → Project**, import the repository, set the framework preset to **Other** with no build command, and deploy.
3. Optional, for the real assistant: in **Project → Settings → Environment Variables**, add `ANTHROPIC_API_KEY`, then redeploy. The key stays on the server (`api/chat.js`) and is never sent to the browser.

## Structure

```
index.html            entry point (ES modules, no build step)
css/styles.css        design system: tokens, light/dark, layout, components
js/core.js            state, routing, icons, avatars, safety helpers, UI primitives
js/demo-data.js       fictional demo content
js/components.js      posts, comments, report/block
js/main.js            app shell, navigation, events
js/views/*.js         one module per section
api/chat.js           serverless AI endpoint (Vercel)
```
