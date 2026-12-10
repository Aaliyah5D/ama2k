/* Ama2K — demo data (prototype only). In a real launch this comes from a secure backend. */
window.AMA_DATA = {
  avatars: ['🦊','🐼','🐨','🐯','🐸','🐙','🦄','🐧','🦋','🌻','🍉','🌮','🎧','🚀','🌙','👾'],

  interests: ['Music','Sport','Gaming','Art','Dance','Reading','Fashion','Coding','Movies','Nature','Cooking','Comedy','Anime','Writing'],

  nameParts: {
    adj: ['Cosmic','Neon','Quiet','Sunny','Moonlit','Bold','Velvet','Lucky','Fizzy','Mellow','Gentle','Brave','Pixel','Dreamy','Lunar','Misty'],
    noun: ['Mango','Panda','Comet','Koala','Taco','Beat','Fox','Cloud','Wave','Rocket','Lotus','Echo','Spark','Otter','Pebble','Nova']
  },

  /* Topics used by the Help Centre and Vent Hub. icon = name in the app's icon set */
  topics: [
    { id: 'cyberbullying', label: 'Cyberbullying', icon: 'shield', sub: 'Hate comments, being targeted online' },
    { id: 'extortion', label: 'Extortion or blackmail', icon: 'lock', sub: 'Someone threatening to share pics' },
    { id: 'family', label: 'Family issues', icon: 'home', sub: 'Stress or conflict at home' },
    { id: 'school', label: 'School pressure', icon: 'book', sub: 'Exams, marks, expectations' },
    { id: 'lonely', label: 'Feeling lonely', icon: 'user', sub: 'No one to talk to' },
    { id: 'relationships', label: 'Relationships', icon: 'heart', sub: 'Friends, crushes, breakups' },
    { id: 'other', label: 'Something else', icon: 'chat', sub: "Tell us when you're in" }
  ],

  /* South African numbers. CHECK EVERY NUMBER BEFORE LAUNCH. */
  emergency: [
    { name: 'Police (SAPS)', number: '10111', note: 'Emergencies, 24/7', tag: 'Emergency' },
    { name: 'Ambulance & fire', number: '10177', note: '24/7', tag: 'Emergency' },
    { name: 'Any cellphone', number: '112', note: 'Works without airtime', tag: 'Emergency' },
    { name: 'Childline South Africa', number: '116', note: 'Free, for children & teens', tag: 'Anonymous' },
    { name: 'SAPS Crime Stop', number: '0860010111', display: '08600 10111', note: 'Report crime without your name', tag: 'Anonymous' },
    { name: 'SADAG Suicide Crisis Line', number: '0800567567', display: '0800 567 567', note: 'Free, 24/7', tag: 'Mental health' },
    { name: 'GBV Command Centre', number: '0800428428', display: '0800 428 428', note: 'Gender-based violence, 24/7', tag: 'GBV' },
    { name: 'LifeLine', number: '0861322322', display: '0861 322 322', note: 'Counselling, 24/7', tag: 'Mental health' }
  ],

  nearby: [
    { label: 'Police stations', icon: 'shield', q: 'police station' },
    { label: 'Hospitals & clinics', icon: 'plus', q: 'hospital clinic' },
    { label: 'Psychologists', icon: 'chat', q: 'psychologist' },
    { label: 'Social workers', icon: 'users', q: 'social worker services' }
  ],

  directory: [
    { username: 'MoonlitKoala', avatar: '🐨', code: 'AMA-K7Q2-M4' },
    { username: 'SunnyTaco', avatar: '🌮', code: 'AMA-T3X9-B1' },
    { username: 'QuietComet', avatar: '🚀', code: 'AMA-C8N4-Z7' },
    { username: 'BoldBeat', avatar: '🎧', code: 'AMA-B2W6-R3' },
    { username: 'PixelOtter', avatar: '👾', code: 'AMA-P5H1-L8' },
    { username: 'GentleNova', avatar: '🌙', code: 'AMA-N9D3-Q2' }
  ],

  /* Feed clips: original animations made for this prototype (no people, no faces). */
  videos: [
    { id: 'v1', file: 'music', author: 'BoldBeat', avatar: '🎧', tag: 'Music', caption: 'Song of the week. What\'s on your playlist?', likes: 312 },
    { id: 'v2', file: 'wouldyourather', author: 'PixelOtter', avatar: '👾', tag: 'Fun', caption: 'Fly or be invisible? Like to vote, skip if you can\'t choose', likes: 528 },
    { id: 'v3', file: 'doodle', author: 'SunnyTaco', avatar: '🌮', tag: 'Art', caption: '10 seconds. Draw your mood. Go!', likes: 207 },
    { id: 'v4', file: 'breathe', author: 'GentleNova', avatar: '🌙', tag: 'Wellbeing', caption: 'One minute of breathing before your next class', likes: 441 },
    { id: 'v5', file: 'funfact', author: 'MoonlitKoala', avatar: '🐨', tag: 'Fun fact', caption: 'Three hearts and still single 🐙', likes: 389 },
    { id: 'v6', file: 'affirmation', author: 'GentleNova', avatar: '🌙', tag: 'Wellbeing', caption: 'Screenshot this in your mind (you can\'t screenshot here)', likes: 615 },
    { id: 'v7', file: 'safetytip', author: 'Ama2K', avatar: '💗', tag: 'Safety tip', caption: 'Blocking on Ama2K is silent. They are never told.', likes: 174 }
  ],

  posts: [
    { id: 'p1', author: 'MoonlitKoala', avatar: '🐨', topic: 'cyberbullying', hoursAgo: 3,
      text: 'Someone made a fake account with my nickname. I reported it and told my cousin, and it got taken down. You\'re not alone.',
      likes: 24, comments: [
        { author: 'PixelOtter', avatar: '👾', text: 'Proud of you for reporting it. That takes guts.' },
        { author: 'GentleNova', avatar: '🌙', text: 'Same thing happened to me last year. It does get better.' }
      ] },
    { id: 'p2', author: 'SunnyTaco', avatar: '🌮', topic: 'family', hoursAgo: 7,
      text: 'When home feels loud I put my headphones on and go for a walk. What\'s your safe place?',
      likes: 41, comments: [{ author: 'BoldBeat', avatar: '🎧', text: 'Drawing. I fill whole pages and it calms me down.' }] },
    { id: 'p3', author: 'QuietComet', avatar: '🚀', topic: 'extortion', hoursAgo: 20,
      text: 'Someone said they would share my pics unless I paid. I didn\'t pay. I saved the chats, blocked them, told an adult I trust and reported it. It stopped. Don\'t pay, tell someone.',
      likes: 88, comments: [] },
    { id: 'p4', author: 'BoldBeat', avatar: '🎧', topic: 'school', hoursAgo: 30,
      text: 'Exams are crushing me. I study but nothing sticks. Anyone got tips that actually work?', likes: 17, comments: [] },
    { id: 'p5', author: 'GentleNova', avatar: '🌙', topic: 'other', hoursAgo: 40,
      text: '(Demo) This post has an image marked as sensitive, so it is blurred.', sensitive: true, image: 'demo-sensitive', likes: 3, comments: [] }
  ],

  groups: [
    /* Fun communities: open to everyone */
    { id: 'music', kind: 'fun', name: 'Music Lovers', icon: 'music', desc: 'Share songs, playlists and what you\'re listening to.',
      rules: ['Be kind.', 'No screenshots or resharing.', 'No real names, schools or numbers.'], members: ['BoldBeat', 'SunnyTaco', 'PixelOtter'], requests: [],
      posts: [{ author: 'BoldBeat', avatar: '🎧', type: 'topic', text: 'Bonding topic: the song that got you through this week?', comments: [{ author: 'SunnyTaco', avatar: '🌮', text: 'Anything amapiano, honestly.' }] }] },
    { id: 'gaming', kind: 'fun', name: 'Gamers', icon: 'gamepad', desc: 'Find people to play with, share wins and fails.',
      rules: ['Be kind.', 'No screenshots or resharing.', 'Never share your real gamer tag with strangers.'], members: ['PixelOtter', 'QuietComet'], requests: [],
      posts: [{ author: 'PixelOtter', avatar: '👾', type: 'question', text: 'Cosy game recommendations for a stressful week?', comments: [] }] },
    { id: 'art', kind: 'fun', name: 'Creative Corner', icon: 'palette', desc: 'Drawings, writing, photos of things you made. No faces.',
      rules: ['Be kind.', 'Only post your own work.', 'No photos with faces.'], members: ['SunnyTaco', 'GentleNova'], requests: [],
      posts: [{ author: 'GentleNova', avatar: '🌙', type: 'positive', image: 'demo-sunset', text: 'Sunset from my walk today. Little wins.', comments: [] }] },
    /* Support groups: private, moderators accept requests */
    { id: 'cyberbullying', kind: 'support', name: 'Cyberbullying Support', icon: 'shield', desc: 'For anyone being bullied online. Share, heal and get advice.',
      rules: ['Be kind. No bullying, ever.', 'What is shared here stays here. No screenshots, recordings or resharing.', 'Never post anyone\'s real name, photo, school or number.', 'Moderators can remove anyone who makes this space unsafe.'],
      members: ['MoonlitKoala', 'PixelOtter', 'GentleNova', 'BoldBeat'], requests: [{ username: 'NeonFox', avatar: '🦊' }],
      posts: [
        { author: 'PixelOtter', avatar: '👾', type: 'topic', text: 'Bonding topic: what helps you switch off from your phone?', comments: [{ author: 'GentleNova', avatar: '🌙', text: 'Walks with music, no notifications.' }] },
        { author: 'MoonlitKoala', avatar: '🐨', type: 'question', text: 'How do you stop reading the mean comments? I keep checking.', comments: [] }
      ] },
    { id: 'extortion', kind: 'support', name: 'Extortion & Blackmail Support', icon: 'lock', desc: 'If someone threatens to leak your pictures or info: it\'s not your fault.',
      rules: ['Never pay or send more pictures. Talk to us first.', 'No screenshots, recordings or resharing.', 'Give proof to moderators or the police, never post it.', 'No judging. Ever.'],
      members: ['QuietComet', 'GentleNova'], requests: [],
      posts: [{ author: 'QuietComet', avatar: '🚀', type: 'question', text: 'Has anyone reported to the police? What was it like?', comments: [{ author: 'GentleNova', avatar: '🌙', text: 'I went with my aunt. They were kinder than I expected.' }] }] },
    { id: 'family', kind: 'support', name: 'Family Issues', icon: 'home', desc: 'Fighting at home, divorce, money stress, feeling unheard.',
      rules: ['Respect everyone\'s family situation.', 'No screenshots, recordings or resharing.', 'No names, schools, addresses or numbers.', 'If someone is in danger, tell a moderator right away.'],
      members: ['SunnyTaco', 'BoldBeat', 'MoonlitKoala'], requests: [{ username: 'LunarKiwi', avatar: '🦋' }],
      posts: [{ author: 'BoldBeat', avatar: '🎧', type: 'positive', image: 'demo-art', text: 'Painted this when things were rough. Feels good to make something.', comments: [] }] }
  ],

  /* Help Centre demo replies from other members (simulated in this prototype). */
  peerReplies: {
    listen: ['I\'m here. Take your time.', 'That sounds really heavy. I\'m listening.', 'Thank you for trusting us with this.'],
    vent: ['Let it all out, no judging here.', 'That is so unfair. Your feelings make sense.', 'I\'d be upset too. Keep going.'],
    talk: ['I went through something similar. Telling one person I trust helped me.', 'How long has this been going on?', 'Have you been able to talk to anyone at home or school?'],
    expert: ['Hi, I\'m a trained peer listener. Thanks for reaching out.', 'What you\'re feeling is valid. Can you tell me a bit more?', 'If you ever feel unsafe, tap Get help and use the panic button.']
  },

  /* Used only when the AI service isn't connected (e.g. running locally). */
  aiOffline: [
    'I hear you. That sounds like a lot. Want to tell me a bit more about what happened?',
    'That makes sense. Something small that can help: take three slow breaths, then write down one thing you can control today.',
    'You don\'t have to handle this alone. Talking to someone you trust, or using the Help Centre, can really help.',
    'Fun idea: open the Feed and try the 10-second doodle challenge. Draw exactly how today feels.'
  ]
};
