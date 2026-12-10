/* Ama2K demonstration data.
   EVERYTHING HERE IS FICTIONAL. No real people, no real minors' data.
   In production this would come from a secure backend (e.g. Supabase) and never be mixed with demo data. */

export const DEMO_PASSWORD = 'demo1234';

export const D = {
  ageBands: [
    { id: '13-15', label: '13–15' },
    { id: '16-17', label: '16–17' },
    { id: '18-24', label: '18–24' }
  ],
  interests: ['Music', 'Sport', 'Gaming', 'Art', 'Dance', 'Reading', 'Fashion', 'Coding', 'Movies', 'Nature', 'Cooking', 'Comedy', 'Anime', 'Writing', 'Photography'],
  nameIdeas: ['BravePebble', 'CloudExplorer', 'StarrySoul', 'MoonlitKoala', 'SunnyTaco', 'VelvetLotus', 'MintyMaple', 'LunarLotus', 'PixelBreeze', 'CosmicKiwi', 'NeonMarble', 'QuietMaple'],
  nameParts: {
    adj: ['Cosmic', 'Neon', 'Quiet', 'Sunny', 'Moonlit', 'Bold', 'Velvet', 'Lucky', 'Fizzy', 'Mellow', 'Gentle', 'Brave', 'Pixel', 'Dreamy', 'Lunar', 'Misty', 'Starry', 'Minty'],
    noun: ['Mango', 'Panda', 'Comet', 'Koala', 'Taco', 'Beat', 'Fox', 'Cloud', 'Wave', 'Rocket', 'Lotus', 'Echo', 'Spark', 'Otter', 'Pebble', 'Nova', 'Maple', 'Kiwi']
  },

  categories: [
    { id: 'cyberbullying', label: 'Cyberbullying', icon: 'shield' },
    { id: 'family', label: 'Family', icon: 'home' },
    { id: 'school', label: 'School', icon: 'book' },
    { id: 'friendships', label: 'Friendships', icon: 'users' },
    { id: 'relationships', label: 'Relationships', icon: 'heart' },
    { id: 'wellbeing', label: 'Mental wellbeing', icon: 'leaf' },
    { id: 'general', label: 'General thoughts', icon: 'chat' },
    { id: 'positive', label: 'Positive experiences', icon: 'sun' }
  ],
  supportPrefs: [
    { id: 'listen', label: 'Someone to listen', icon: 'headphones' },
    { id: 'vent', label: 'A place to vent without judgement', icon: 'edit' },
    { id: 'advice', label: 'Advice from someone with experience', icon: 'users' },
    { id: 'trained', label: 'Talk to a trained support person', icon: 'badge' },
    { id: 'community', label: 'Connect with a community', icon: 'globe' }
  ],
  helpTopics: [
    { id: 'cyberbullying', label: 'Cyberbullying', icon: 'shield', sub: 'Hate comments, fake accounts, being targeted' },
    { id: 'extortion', label: 'Extortion', icon: 'lock', sub: 'Someone threatening to share pictures or info' },
    { id: 'family', label: 'Family challenges', icon: 'home', sub: 'Stress or conflict at home' },
    { id: 'school', label: 'School pressure', icon: 'book', sub: 'Exams, marks, expectations' },
    { id: 'friendships', label: 'Friendship problems', icon: 'users', sub: 'Falling out, feeling left out' }
  ],
  feedCats: ['For you', 'Following', 'Music', 'Sport', 'Art', 'Learn', 'Challenges', 'Inspiration', 'Wellbeing'],

  people: [
    { username: 'MoonlitKoala', avatar: 2, code: 'AMA-K7Q2-M4', bio: 'Night owl. Lo-fi and sketchbooks.', interests: ['Music', 'Art'] },
    { username: 'SunnyTaco', avatar: 5, code: 'AMA-T3X9-B1', bio: 'Cooking experiments and bad jokes.', interests: ['Cooking', 'Comedy'] },
    { username: 'QuietComet', avatar: 8, code: 'AMA-C8N4-Z7', bio: 'Space nerd. Learning to code.', interests: ['Coding', 'Reading'] },
    { username: 'BoldBeat', avatar: 11, code: 'AMA-B2W6-R3', bio: 'Amapiano on repeat. Dancer.', interests: ['Music', 'Dance'] },
    { username: 'PixelOtter', avatar: 13, code: 'AMA-P5H1-L8', bio: 'Cosy games and pixel art.', interests: ['Gaming', 'Art'] },
    { username: 'GentleNova', avatar: 4, code: 'AMA-N9D3-Q2', bio: 'Walks, journals and big feelings.', interests: ['Writing', 'Nature'] },
    { username: 'VelvetComet', avatar: 9, code: 'AMA-V4E8-S6', bio: 'Netball captain. Big on team spirit.', interests: ['Sport', 'Fashion'] },
    { username: 'MintyMango', avatar: 6, code: 'AMA-M1F5-T9', bio: 'Photos of clouds and cats.', interests: ['Photography', 'Nature'] },
    { username: 'Ama2K', avatar: 14, code: 'AMA-TEAM-01', bio: 'Official Ama2K account (demo).', interests: [] }
  ],

  demoAccounts: [
    { username: 'BravePebble', role: 'member', label: 'Demo User', desc: 'An ordinary young member', avatar: 0, ageBand: '16-17', code: 'AMA-B7P3-E2',
      bio: 'Football, sketching and way too many playlists.', interests: ['Sport', 'Art', 'Music'] },
    { username: 'CloudExplorer', role: 'moderator', label: 'Demo Moderator', desc: 'Community moderation dashboard', avatar: 10, ageBand: '18-24', code: 'AMA-C2L8-X5',
      bio: 'Volunteer community moderator (demo account).', interests: ['Reading', 'Nature'] },
    { username: 'StarrySoul', role: 'support', label: 'Demo Support', desc: 'Support & referral desk', avatar: 15, ageBand: '18-24', code: 'AMA-S9T4-R1',
      bio: 'Ama2K support team (demo account, not a real counsellor).', interests: ['Writing'] }
  ],

  feed: [
    { id: 'f1', author: 'BoldBeat', cat: 'Music', hoursAgo: 1, media: { video: 'music' }, likes: 312, text: 'Song of the week. What\'s on your playlist right now?',
      comments: [{ id: 'c1', author: 'SunnyTaco', text: 'Anything amapiano, honestly.', likes: 6, replies: [{ id: 'c1r1', author: 'BoldBeat', text: 'Correct answer.', likes: 2 }] }] },
    { id: 'f2', author: 'GentleNova', cat: 'Inspiration', hoursAgo: 2, media: { art: 'sunrise' }, title: 'Tiny wins count', likes: 205,
      text: 'Got out of bed early, made tea, watched the sky turn pink. That\'s it. That\'s the post.',
      comments: [{ id: 'c2', author: 'MintyMango', text: 'This is the energy I needed today.', likes: 4, replies: [] }] },
    { id: 'f3', author: 'PixelOtter', cat: 'Challenges', hoursAgo: 3, media: { video: 'wouldyourather' }, likes: 528, text: 'Would you rather fly or be invisible? Drop your answer in the comments.',
      comments: [{ id: 'c3', author: 'QuietComet', text: 'Fly. Obviously. Invisible is just eavesdropping.', likes: 11, replies: [{ id: 'c3r1', author: 'VelvetComet', text: 'Fair point honestly', likes: 3 }] }] },
    { id: 'f4', author: 'VelvetComet', cat: 'Sport', hoursAgo: 4, media: { art: 'court' }, title: 'We won the regional final!', likes: 189,
      text: 'Netball team came back from 6 goals down. Proud of every single one of us.', comments: [] },
    { id: 'f5', author: 'SunnyTaco', cat: 'Art', hoursAgo: 5, media: { video: 'doodle' }, likes: 207, text: '10 seconds. Draw your mood. Go!', comments: [] },
    { id: 'f6', author: 'QuietComet', cat: 'Learn', hoursAgo: 6, media: { art: 'code' }, title: 'I built my first website', likes: 143,
      text: 'Took me two weeks of free tutorials. It\'s just a page about my favourite planets, but I made it. Ask me anything.',
      comments: [{ id: 'c6', author: 'PixelOtter', text: 'Which tutorials did you use?', likes: 2, replies: [] }] },
    { id: 'f7', author: 'GentleNova', cat: 'Wellbeing', hoursAgo: 8, media: { video: 'breathe' }, likes: 441, text: 'One minute of breathing before your next class.', comments: [] },
    { id: 'f8', author: 'MintyMango', cat: 'Art', hoursAgo: 9, media: { art: 'clouds' }, title: 'Cloud spotting', likes: 98, text: 'This one looks like a sleeping cat. Fight me.', comments: [] },
    { id: 'f9', author: 'MoonlitKoala', cat: 'Learn', hoursAgo: 10, media: { video: 'funfact' }, likes: 389, text: 'Octopuses have three hearts. Your daily fun fact.', comments: [] },
    { id: 'f10', author: 'BoldBeat', cat: 'Challenges', hoursAgo: 12, media: { art: 'dance' }, title: 'Weekend dance challenge', likes: 266,
      text: 'Learn one 8-count this weekend and post a clip of your feet only. No faces needed.', comments: [] },
    { id: 'f11', author: 'GentleNova', cat: 'Inspiration', hoursAgo: 14, media: { video: 'affirmation' }, likes: 615, text: 'A reminder that you\'re allowed to take up space.', comments: [] },
    { id: 'f12', author: 'Ama2K', cat: 'Learn', hoursAgo: 20, media: { video: 'safetytip' }, likes: 174, text: 'Safety tip: blocking on Ama2K is silent. They\'re never told.', comments: [] }
  ],

  stories: [
    { id: 's1', author: 'MoonlitKoala', cat: 'cyberbullying', hoursAgo: 3, likes: 24, pref: 'advice',
      text: 'Someone made a fake account with my nickname and posted mean stuff. I reported it and told my cousin, and it got taken down. If this is happening to you, you\'re not alone.',
      comments: [
        { id: 'sc1', author: 'PixelOtter', text: 'Proud of you for reporting it. That takes guts.', likes: 5, replies: [{ id: 'sc1r1', author: 'MoonlitKoala', text: 'Thank you, it really helped to tell someone.', likes: 3 }] },
        { id: 'sc2', author: 'GentleNova', text: 'Same thing happened to me last year. It does get better.', likes: 4, replies: [] }
      ] },
    { id: 's2', author: 'SunnyTaco', cat: 'family', hoursAgo: 7, likes: 41, pref: 'listen',
      text: 'When home feels loud I put my headphones on and go for a walk. What\'s your safe place?',
      comments: [{ id: 'sc3', author: 'BoldBeat', text: 'Drawing. I fill whole pages and it calms me down.', likes: 6, replies: [{ id: 'sc3r1', author: 'SunnyTaco', text: 'Love that. Might try it.', likes: 1 }] }] },
    { id: 's3', author: 'QuietComet', cat: 'cyberbullying', hoursAgo: 20, likes: 88, pref: 'community',
      text: 'Someone said they would share my pictures unless I paid. I didn\'t pay. I saved the chats, blocked them, told an adult I trust and reported it. It stopped. Please don\'t pay, tell someone.', comments: [] },
    { id: 's4', author: 'BoldBeat', cat: 'school', hoursAgo: 30, likes: 17, pref: 'advice',
      text: 'Exams are crushing me. I study for hours but nothing sticks. Anyone got tips that actually work?',
      comments: [{ id: 'sc4', author: 'QuietComet', text: 'Short sessions (25 min) then a 5 min break helped me a lot. And explain it out loud to your wall.', likes: 9, replies: [] }] },
    { id: 's5', author: 'VelvetComet', cat: 'friendships', hoursAgo: 36, likes: 33, pref: 'vent',
      text: 'My friend group made a new chat without me. I act like I don\'t care but I do.', comments: [] },
    { id: 's6', author: 'MintyMango', cat: 'positive', hoursAgo: 44, likes: 72, pref: 'community',
      text: 'Three months ago I posted here that I felt invisible. Today I joined the photography club and someone asked to sit with me. Small, but huge.',
      comments: [{ id: 'sc6', author: 'GentleNova', text: 'This made me smile so much.', likes: 7, replies: [] }] },
    { id: 's7', author: 'GentleNova', cat: 'wellbeing', hoursAgo: 52, likes: 29, pref: 'listen', sensitive: true, art: 'rain',
      text: 'Some days feel heavy for no reason. Writing it down here instead of keeping it in. (Demo: this post has an image marked sensitive, so it\'s blurred.)', comments: [] }
  ],

  groups: [
    { id: 'cyberbullying', name: 'Cyberbullying Support', icon: 'shield', art: 'waves',
      desc: 'For anyone being bullied or targeted online. Share, heal and get advice from people who get it.',
      rules: ['Be kind. No bullying, ever.', 'What is shared here stays here. No screenshots, recordings or resharing.', 'Never post anyone\'s real name, photo, school or number.', 'Moderators can remove anyone who makes this space unsafe.'],
      moderators: ['CloudExplorer'], members: ['MoonlitKoala', 'PixelOtter', 'GentleNova', 'BoldBeat'], extraCount: 128,
      requests: [{ username: 'NeonFox', avatar: 7, note: 'People keep commenting on my posts.', hoursAgo: 2 }],
      posts: [
        { id: 'g1', author: 'PixelOtter', type: 'topic', text: 'Bonding topic: what helps you switch off from your phone?', hoursAgo: 4, likes: 12, comments: [{ id: 'gc1', author: 'GentleNova', text: 'Walks with music, notifications off.', likes: 3, replies: [] }] },
        { id: 'g2', author: 'MoonlitKoala', type: 'question', text: 'How do you stop reading the mean comments? I keep checking.', hoursAgo: 9, likes: 8, comments: [] }
      ] },
    { id: 'extortion', name: 'Extortion & Online Safety', icon: 'lock', art: 'night',
      desc: 'If someone threatens to leak your pictures or information: it\'s not your fault. Learn what to do and get support.',
      rules: ['Never pay or send more. Talk to a moderator first.', 'No screenshots, recordings or resharing.', 'Give evidence to moderators or the police. Never post it here.', 'No judging. Ever.'],
      moderators: ['CloudExplorer'], members: ['QuietComet', 'GentleNova'], extraCount: 64, requests: [],
      posts: [{ id: 'g3', author: 'QuietComet', type: 'question', text: 'Has anyone reported to the police? What was it like?', hoursAgo: 6, likes: 10, comments: [{ id: 'gc3', author: 'GentleNova', text: 'I went with my aunt. They were kinder than I expected.', likes: 5, replies: [] }] }] },
    { id: 'family', name: 'Family Matters', icon: 'home', art: 'hills',
      desc: 'Fighting at home, divorce, money stress, feeling unheard. A calm space to talk it through.',
      rules: ['Respect everyone\'s family situation.', 'No screenshots, recordings or resharing.', 'No names, schools, addresses or numbers.', 'If someone is in danger, tell a moderator right away.'],
      moderators: ['CloudExplorer'], members: ['SunnyTaco', 'BoldBeat', 'MoonlitKoala'], extraCount: 97,
      requests: [{ username: 'LunarKiwi', avatar: 12, note: 'Parents are divorcing and I have no one to talk to.', hoursAgo: 5 }],
      posts: [{ id: 'g4', author: 'BoldBeat', type: 'positive', art: 'paint', text: 'Painted this when things were rough at home. Feels good to make something.', hoursAgo: 12, likes: 15, comments: [] }] },
    { id: 'school', name: 'School Pressure', icon: 'book', art: 'code',
      desc: 'Exams, marks, expectations and burnout. Study tips, motivation and someone to say "same".',
      rules: ['Encourage, don\'t compare.', 'No sharing test answers or cheating.', 'No names of schools or teachers.', 'No screenshots or resharing.'],
      moderators: ['CloudExplorer'], members: ['BravePebble', 'QuietComet', 'BoldBeat', 'VelvetComet'], extraCount: 211, requests: [],
      posts: [
        { id: 'g5', author: 'QuietComet', type: 'topic', text: 'Study-with-me tonight at 7? Post your goal for the session below.', hoursAgo: 2, likes: 19, comments: [{ id: 'gc5', author: 'VelvetComet', text: 'Maths chapter 4 or bust.', likes: 4, replies: [{ id: 'gc5r', author: 'QuietComet', text: 'You got this', likes: 1 }] }] },
        { id: 'g6', author: 'VelvetComet', type: 'question', text: 'How do you deal with parents comparing you to your siblings?', hoursAgo: 15, likes: 11, comments: [] }
      ] },
    { id: 'friends', name: 'Friendship & Relationships', icon: 'heart', art: 'dance',
      desc: 'Friend drama, crushes, breakups and healthy relationships. Advice without judgement.',
      rules: ['Healthy relationships only: no pressure, no control.', 'No sharing other people\'s messages or photos.', 'No screenshots or resharing.', 'Be honest, be kind.'],
      moderators: ['CloudExplorer'], members: ['VelvetComet', 'MintyMango', 'SunnyTaco'], extraCount: 143, requests: [],
      posts: [{ id: 'g7', author: 'MintyMango', type: 'question', text: 'Is it normal that my best friend checks my phone? It feels weird.', hoursAgo: 8, likes: 14, comments: [{ id: 'gc7', author: 'SunnyTaco', text: 'You\'re allowed privacy, even with friends. It\'s ok to say no.', likes: 8, replies: [] }] }] },
    { id: 'positive', name: 'Positive Connections', icon: 'sun', art: 'sunrise',
      desc: 'Good vibes only. Wins, gratitude, creative stuff and making new friends.',
      rules: ['Keep it positive and kind.', 'Only post your own photos and work. No faces.', 'No screenshots or resharing.'],
      moderators: ['CloudExplorer'], members: ['BravePebble', 'MintyMango', 'GentleNova', 'PixelOtter', 'SunnyTaco'], extraCount: 356, requests: [],
      posts: [{ id: 'g8', author: 'MintyMango', type: 'positive', art: 'clouds', text: 'Gratitude thread: one good thing from today. I\'ll start: my cat sat on my homework.', hoursAgo: 3, likes: 27, comments: [{ id: 'gc8', author: 'PixelOtter', text: 'Finally beat the level I was stuck on for a week.', likes: 6, replies: [] }] }] }
  ],

  /* Written for this prototype. Have them reviewed by GRIT and experts before launch. */
  guides: [
    { id: 'online-safety', title: 'Online safety basics', cat: 'Online safety', icon: 'shield', minutes: 3,
      summary: 'Simple habits that make you much harder to target online.',
      sections: [
        { h: 'Protect your accounts', list: ['Use a different password for important apps.', 'Turn on two-step verification where you can.', 'Never share codes sent to your phone, even with friends.'] },
        { h: 'Keep personal info private', list: ['Leave your school, address and number off your profiles.', 'Turn off location tags on posts.', 'Think before posting photos with uniforms, house numbers or street signs.'] },
        { h: 'Trust your gut', p: 'If a chat makes you uncomfortable, you can leave, block and report. You never owe anyone a reply.' }
      ] },
    { id: 'cyberbullying', title: 'Cyberbullying: what it is and what to do', cat: 'Cyberbullying', icon: 'chat', minutes: 4,
      summary: 'How to recognise cyberbullying and the steps that help it stop.',
      sections: [
        { h: 'It can look like', list: ['Mean comments or messages, again and again.', 'Fake accounts pretending to be you.', 'Being left out on purpose or talked about in group chats.', 'Sharing your photos or secrets without permission.'] },
        { h: 'What helps', list: ['Don\'t reply when you\'re angry. Step away.', 'Save evidence: what was sent, the date and the username.', 'Block and report the account.', 'Tell an adult you trust.'] },
        { h: 'Remember', p: 'It is not your fault, and you don\'t have to deal with it alone.' }
      ] },
    { id: 'extortion', title: 'Extortion and blackmail (sextortion)', cat: 'Extortion', icon: 'lock', minutes: 4,
      summary: 'Someone threatening to share your pictures unless you pay or send more? Do this.',
      sections: [
        { h: 'Do these things', list: ['Stop replying. Don\'t pay and don\'t send anything more.', 'Don\'t delete the chat. Keep it as evidence.', 'Block and report the account on every app they use.', 'Tell an adult you trust, or call Childline on 116.', 'You can report it to the police.'] },
        { h: 'Why not pay?', p: 'Paying almost never makes it stop. It usually leads to more demands.' },
        { h: 'You are not in trouble', p: 'The person threatening you is the one doing something wrong.' }
      ] },
    { id: 'privacy', title: 'Privacy and digital security', cat: 'Privacy', icon: 'eye-off', minutes: 3,
      summary: 'Lock down your phone and apps in ten minutes.',
      sections: [
        { h: 'Your phone', list: ['Use a screen lock (PIN or pattern).', 'Keep your phone and apps updated.', 'Check which apps can see your location, photos and microphone.'] },
        { h: 'Your apps', list: ['Set accounts to private where you can.', 'Review who can message and tag you.', 'Remove old posts that show where you live or study.'] }
      ] },
    { id: 'threats', title: 'When someone threatens you online', cat: 'Threats', icon: 'alert', minutes: 2,
      summary: 'Threats are serious. Here\'s what to do straight away.',
      sections: [{ h: 'Straight away', list: ['If you\'re in danger right now, call 10111 or 112.', 'Don\'t reply to the threat.', 'Keep the messages and the account name.', 'Tell an adult you trust.', 'Open the Panic Button in Ama2K to see your emergency options.'] }] },
    { id: 'find-help', title: 'Where to find help', cat: 'Getting help', icon: 'support', minutes: 2,
      summary: 'Free helplines, trusted adults and services near you.',
      sections: [
        { h: 'People who can help', list: ['A parent, guardian, aunt, uncle or older sibling.', 'A teacher, school counsellor or coach.', 'A free helpline (see the directory).', 'Clinics, social workers and police stations near you.'] },
        { h: 'On Ama2K', p: 'The Help Centre connects you with peers or trained support, and the directory lists helplines and services near you.' }
      ] },
    { id: 'peer', title: 'Peer experiences', cat: 'Stories', icon: 'book', minutes: 2,
      summary: 'Stories from members about getting through tough times.',
      sections: [{ h: 'Read stories in Vent Hub', p: 'Members share what happened and what helped. Open the Vent Hub to read stories and reply with support.' }] },
    { id: 'emergency', title: 'Emergency information', cat: 'Emergency', icon: 'phone', minutes: 1,
      summary: 'The numbers to know if you or someone else is in danger.',
      sections: [{ h: 'In an emergency', list: ['Police: 10111', 'Ambulance & fire: 10177', 'From any cellphone: 112', 'Childline: 116'] }, { h: 'Note', p: 'Ama2K is not an emergency service. In an emergency, always call these numbers directly.' }] }
  ],

  helplines: [
    { id: 'h1', name: 'Police (SAPS) emergency', number: '10111', note: 'Emergencies, 24/7', tag: 'Emergency' },
    { id: 'h2', name: 'Ambulance & fire', number: '10177', note: 'Medical emergencies', tag: 'Emergency' },
    { id: 'h3', name: 'Emergency from any cellphone', number: '112', note: 'From cellphones', tag: 'Emergency' },
    { id: 'h4', name: 'Childline South Africa', number: '116', note: 'Free, for children and teens', tag: 'Children & teens' },
    { id: 'h5', name: 'SAPS Crime Stop', number: '0860010111', display: '08600 10111', note: 'Report crime anonymously', tag: 'Anonymous' },
    { id: 'h6', name: 'SADAG Suicide Crisis Helpline', number: '0800567567', display: '0800 567 567', note: 'Mental health crisis support', tag: 'Mental health' },
    { id: 'h7', name: 'GBV Command Centre', number: '0800428428', display: '0800 428 428', note: 'Gender-based violence support', tag: 'GBV' },
    { id: 'h8', name: 'LifeLine South Africa', number: '0861322322', display: '0861 322 322', note: 'Counselling', tag: 'Counselling' }
  ],
  helplineSource: 'Publicly listed numbers. Not yet verified for this prototype: confirm each one with the provider before launch.',

  referrals: [
    { id: 'ama-team', name: 'Ama2K support team', kind: 'demo', desc: 'In-app chat with a trained support person.', note: 'Demonstration only. In this prototype the reply comes from the Demo Support account, not a real professional.' },
    { id: 'childline', name: 'Childline South Africa', kind: 'public', number: '116', desc: 'Counselling line for children and teens.' },
    { id: 'sadag', name: 'SADAG', kind: 'public', number: '0800567567', display: '0800 567 567', desc: 'Depression, anxiety and suicide crisis support.' },
    { id: 'lifeline', name: 'LifeLine South Africa', kind: 'public', number: '0861322322', display: '0861 322 322', desc: 'Telephone counselling.' },
    { id: 'school-counsellor', name: 'Your school counsellor', kind: 'demo', desc: 'Most schools can refer you to a counsellor or social worker.', note: 'General suggestion, not a connected service.' }
  ],

  placeTypes: [
    { id: 'police', label: 'Police stations', icon: 'shield', q: '["amenity"="police"]' },
    { id: 'hospital', label: 'Hospitals & clinics', icon: 'plus', q: '["amenity"~"^(hospital|clinic)$"]' },
    { id: 'psych', label: 'Psychologists & counselling', icon: 'chat', q: '["healthcare"~"psychotherapist|psychologist|counselling"]' },
    { id: 'social', label: 'Support organisations', icon: 'users', q: '["amenity"="social_facility"]' }
  ],

  conversations: [
    { id: 'MoonlitKoala', msgs: [
      { from: 'them', text: 'hey! did you see the sunrise post in the feed?', h: 5 },
      { from: 'me', text: 'yes it was so pretty', h: 5 },
      { from: 'them', text: 'we should do a cloud-spotting challenge this weekend', h: 4 }] },
    { id: 'SunnyTaco', msgs: [{ from: 'them', text: 'Made the pancakes from that recipe. Disaster. 10/10 would do again', h: 26 }] }
  ],
  friendReplies: ['haha same', 'omg yes', 'that sounds fun!', 'I get that', 'tell me more', 'ok cool, talk later?', 'proud of you fr'],

  reports: [
    { id: 'r1', kind: 'comment', target: 'Comment in Cyberbullying Support', about: 'TrollAccount77', reason: 'Harassment', details: '"nobody likes you" on a member\'s post', status: 'open', hoursAgo: 1, by: 'MoonlitKoala' },
    { id: 'r2', kind: 'account', target: 'Account', about: 'FreeGiftCards', reason: 'Suspicious account', details: 'Sending links to many members', status: 'open', hoursAgo: 3, by: 'PixelOtter' },
    { id: 'r3', kind: 'message', target: 'Direct message', about: 'NoName_404', reason: 'Threats', details: 'Threatened to share a member\'s photos', status: 'reviewing', hoursAgo: 6, by: 'QuietComet', serious: true }
  ],
  referralRequests: [
    { id: 'rr1', from: 'GentleNova', topic: 'Mental wellbeing', urgency: 'Soon', contact: 'In-app chat', note: 'Been feeling low for a few weeks.', status: 'new', hoursAgo: 2 }
  ],

  notifications: [
    { text: 'MoonlitKoala liked your comment', h: 1, link: 'home' },
    { text: 'New post in School Pressure', h: 2, link: 'community/school' },
    { text: 'Tip: you can turn on voice activation for the Panic Button', h: 20, link: 'safety' }
  ],
  trending: [
    { label: 'Weekend dance challenge', count: '2.4k posts', link: 'home/Challenges' },
    { label: 'Exam season survival', count: '1.1k posts', link: 'vent' },
    { label: 'Cloud spotting', count: '860 posts', link: 'home/Art' },
    { label: 'Online safety tips', count: '540 reads', link: 'resources' }
  ],
  tips: [
    'Blocking is silent: the other person is never told.',
    'You can hide any post from your feed with the … menu.',
    'Your real name, school and number are never shown on Ama2K.',
    'Not sure about a message? Use Second Thought before you send it.'
  ],

  peerMatches: [
    { username: 'GentleNova', avatar: 4, line: 'Went through something similar last year' },
    { username: 'QuietComet', avatar: 8, line: 'Happy to listen, no advice unless you ask' },
    { username: 'MintyMango', avatar: 6, line: 'Also dealing with this right now' }
  ],
  peerReplies: ['I\'m here. Take your time.', 'That sounds really heavy. Thanks for telling me.', 'I went through something similar. Telling one person I trust helped me.', 'How long has this been going on?', 'Your feelings make total sense.'],

  aiOffline: [
    'I hear you. That sounds like a lot. Want to tell me a bit more about what happened?',
    'Something that helps: keep the messages, block the account, and tell an adult you trust. The Resources section has a full guide.',
    'You don\'t have to handle this alone. The Help Centre can connect you with peers or trained support, and Childline (116) is free.',
    'In Ama2K you can choose who comments on and messages you in the Control Centre.'
  ],

  grit: {
    url: 'https://www.grit-gbv.org/',
    about: 'GRIT (Gender Rights in Tech) is a South African non-profit that uses technology to help prevent and respond to gender-based violence, including abuse that happens online.',
    sections: [
      { icon: 'support', title: 'Support services', text: 'Tools and referral pathways for people affected by gender-based violence. Check the official GRIT website for what is currently available and how to access it.' },
      { icon: 'shield', title: 'Digital safety', text: 'Guidance on staying safe online, protecting your privacy and responding to online abuse.' },
      { icon: 'book', title: 'Programmes', text: 'Community and youth programmes. Current details are published by GRIT.' },
      { icon: 'link', title: 'Verified referral pathways', text: 'In a live version, Ama2K would only refer to GRIT through pathways GRIT has approved.' }
    ]
  }
};
