# Ama2K 💜

A safe, anonymous space for young people to **vent, get help and find their people**.

> **This is a clickable prototype.** All data stays in the visitor's own browser (localStorage).
> Other members, OTP codes, ID checks, face age checks and expert matching are **simulated**.
> See "Before a real launch" below.

## Features in the prototype

| Area | What it does |
|---|---|
| **Sign up** | First and last name, age, location, optional ID number (with an "I don't have documents" option), strong password with a live meter, emergency contact, OTP second step (SMS or email). Each field has an **i** button that explains why it's needed. |
| **Secret identity** | "Pick a fake name that does not show who you are", with suggestions. It blocks names containing your real name or long numbers. Emoji avatar (never a photo), interests, personality and bio. The bio is checked for schools, phone numbers, addresses and ID numbers. |
| **Help Centre** | Prompts for listening, venting, talking to someone or talking to an expert. You pick a topic and get grouped with people going through the same thing. Chats aren't saved and personal info is hidden automatically. |
| **Vent Hub** | Post your thoughts or feelings, get responses, like posts, and optionally ask a verified expert to contact you privately. Per-post controls for who can see it and who can comment. No reshare button. |
| **Resource Centre** | Searches experiences, helplines and services. Emergency and anonymous numbers. Map search for police, hospitals, psychologists and social workers near you. Blackmail barrier guide, GRIT (Gender Rights in Tech) card, Stories tab and a **Library** of everything you liked. |
| **Groups** | Cyberbullying, Extortion & Blackmail, and Family Issues. Only members can see posts. Joining needs an ID or birth certificate plus a face age check. Members can post positive pictures, questions and bonding topics. Moderator tools let you accept requests, remove members and write the rules. |
| **Friends** | Each person gets a unique code (e.g. `AMA-K7Q2-M4`). You can only search by exact username or code, never by real name. |
| **Block & report** | Blocking is silent: they're not notified, can't see you and can't contact you. The chat is backed up, and you can download it as evidence. You can unblock in Settings. You can report posts, comments, users and chats. |
| **Safety** | Hides phone, ID, email, address, school and real names automatically. Blocks threat and blackmail messages. Blurs sensitive images (locked for under-18s). Photos must have no faces (uses the browser's face detector where available). Re-encoding photos strips their location data. Copy, right-click, print and screenshot keys are blocked. The app hides itself when you switch away and watermarks your fake name on screen. |

Demo tips: add the friend code `AMA-K7Q2-M4` or the username `SunnyTaco`. In a group, tap 🛡 to see the moderator tools.

## Run it on your computer

There's no build step. From this folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

---

## 🚀 Publish it: GitHub + Vercel (step by step)

### 1. Put it on GitHub
1. Create a free account at https://github.com.
2. Click **+ → New repository**, name it `ama2k`, choose **Public** or **Private**, and **don't** add a README. Click **Create repository**.
3. In a terminal, from inside the `ama2k` folder, run:

```bash
git init
```

```bash
git add .
```

```bash
git commit -m "Ama2K prototype"
```

```bash
git branch -M main
```

```bash
git remote add origin https://github.com/YOUR-USERNAME/ama2k.git
```

```bash
git push -u origin main
```

*(No terminal? On the new repo page, click **"uploading an existing file"** and drag in every file and folder.)*

### 2. Make it live on Vercel
1. Go to https://vercel.com and **Sign up with GitHub**.
2. Click **Add New… → Project** and **Import** the `ama2k` repo.
3. Framework preset: **Other**. Leave the build command and output directory **empty**.
4. Click **Deploy**. About 30 seconds later you get a live link like `https://ama2k.vercel.app`.
5. Every time you `git push`, Vercel updates the site automatically.
6. Optional: add your own domain under **Project → Settings → Domains**.

`vercel.json` already adds security headers. They stop other sites from embedding Ama2K and block outside scripts.

---

## ⚠️ Before a real launch (important for a youth safety app)

1. **Backend and accounts.** Use a real database with authentication, such as Supabase or Firebase. Store only **salted password hashes**, and encrypt private details (name, ID, location, emergency contact).
2. **OTP.** Send codes through an SMS or email provider such as Twilio, Clickatell or SendGrid.
3. **Home Affairs ID and face age checks.** These need an approved identity-verification provider that connects to DHA records, plus a face age-estimation service. Collect documents only with consent and delete them after checking.
4. **Law (POPIA).** Most users are children, so you need **parent or guardian consent** for under-18s, a privacy policy, terms of use and an information officer. Get legal advice.
5. **Screenshots.** **A website cannot fully block screenshots or screen recording.** The prototype only makes it harder. For real blocking, build a mobile app (React Native, Flutter or Capacitor). Android can block screenshots with `FLAG_SECURE`; iOS can only detect them and warn.
6. **Moderation and experts.** You need trained human moderators, vetted counsellors (for example, partnering with SADAG, Childline or LifeLine), an escalation plan for anyone at risk, and an automatic nudity filter for images.
7. **Partners and numbers.** Confirm every helpline number in `js/data.js`. Get permission from **GRIT** before calling them a partner or integrating their services.
8. **Real-time chat.** Use WebSockets, such as Supabase Realtime or Firebase, to replace the simulated replies.

## Files

```
index.html        page shell
css/styles.css    colours and layout
js/data.js        demo content, helplines, groups
js/app.js         the app (screens, safety filters, privacy)
assets/logo.svg   logo / favicon
vercel.json       security headers for Vercel
```

### Colour palette
Night violet `#120D26` · Electric violet `#8B5CF6` · Bubblegum pink `#FF5FA2` · Mint `#2DE2B0` · Sunshine `#FFC94D` · Sky `#4CC9F0`
