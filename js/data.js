/* Ama2K — demo data (prototype only).
   Everything here is sample content so the prototype feels alive.
   In a real launch this comes from a secure backend. */

window.AMA_DATA = {
  avatars: ['🦊','🐼','🐨','🐯','🦁','🐸','🐙','🦄','🐧','🐢','🦋','🐝','🌵','🌻','🍉','🌮','🍩','🎧','🎮','🛹','⚽','🏀','🎨','🎸','🚀','☄️','🌙','⭐','🌈','👾','🤖','👻'],

  interests: ['Music','Sport','Gaming','Art','Dance','Reading','Fashion','Coding','Movies','Nature','Cooking','Comedy','Anime','Faith','Writing','Fitness'],

  personality: ['Chill','Creative','Funny','Deep thinker','Adventurous','Quiet','Loud & proud','Kind','Night owl','Early bird'],

  nameParts: {
    adj: ['Cosmic','Neon','Quiet','Sunny','Moonlit','Bold','Velvet','Lucky','Fizzy','Mellow','Electric','Gentle','Brave','Pixel','Turbo','Dreamy','Chill','Lunar','Solar','Misty'],
    noun: ['Mango','Panda','Comet','Koala','Taco','Beat','Fox','Cloud','Wave','Tiger','Rocket','Lotus','Echo','Spark','Otter','Pebble','Nova','Breeze','Falcon','Kiwi']
  },

  categories: [
    { id: 'cyberbullying', label: 'Cyberbullying', emoji: '🛡️' },
    { id: 'extortion', label: 'Extortion / blackmail', emoji: '🔐' },
    { id: 'family', label: 'Family issues', emoji: '🏠' },
    { id: 'school', label: 'School pressure', emoji: '📚' },
    { id: 'lonely', label: 'Feeling lonely', emoji: '🌧️' },
    { id: 'relationships', label: 'Relationships', emoji: '💔' },
    { id: 'identity', label: 'Who I am', emoji: '🌈' },
    { id: 'grief', label: 'Loss & grief', emoji: '🕊️' },
    { id: 'other', label: 'Something else', emoji: '💭' }
  ],

  /* South African numbers. CHECK EVERY NUMBER BEFORE LAUNCH. */
  emergency: [
    { name: 'Police (SAPS) emergency', number: '10111', note: '24/7', tag: 'Emergency' },
    { name: 'Ambulance & fire', number: '10177', note: '24/7', tag: 'Emergency' },
    { name: 'Emergency from any cellphone', number: '112', note: 'Works without airtime', tag: 'Emergency' },
    { name: 'Childline South Africa', number: '116', note: 'Free, for children & teens', tag: 'Anonymous' },
    { name: 'SAPS Crime Stop (anonymous tips)', number: '0860010111', display: '08600 10111', note: 'Report crime without giving your name', tag: 'Anonymous' },
    { name: 'SADAG Suicide Crisis Helpline', number: '0800567567', display: '0800 567 567', note: 'Free, 24/7', tag: 'Mental health' },
    { name: 'GBV Command Centre', number: '0800428428', display: '0800 428 428', note: 'Gender-based violence, 24/7', tag: 'GBV' },
    { name: 'LifeLine', number: '0861322322', display: '0861 322 322', note: 'Counselling, 24/7', tag: 'Mental health' }
  ],

  nearby: [
    { id: 'police', label: 'Police stations', emoji: '🚓', q: 'police station' },
    { id: 'hospital', label: 'Hospitals & clinics', emoji: '🏥', q: 'hospital clinic' },
    { id: 'psych', label: 'Psychologists', emoji: '🧠', q: 'psychologist' },
    { id: 'social', label: 'Social workers', emoji: '🤝', q: 'social worker services' }
  ],

  directory: [
    { username: 'MoonlitKoala', avatar: '🐨', code: 'AMA-K7Q2-M4' },
    { username: 'SunnyTaco', avatar: '🌮', code: 'AMA-T3X9-B1' },
    { username: 'QuietComet', avatar: '☄️', code: 'AMA-C8N4-Z7' },
    { username: 'BoldBeat', avatar: '🎧', code: 'AMA-B2W6-R3' },
    { username: 'PixelOtter', avatar: '👾', code: 'AMA-P5H1-L8' },
    { username: 'GentleNova', avatar: '⭐', code: 'AMA-N9D3-Q2' }
  ],

  posts: [
    { id: 'p1', author: 'MoonlitKoala', avatar: '🐨', category: 'cyberbullying', hoursAgo: 3,
      text: 'Someone made a fake account with my nickname and posted mean stuff. I felt so small. I reported it and told my cousin, and it got taken down. If this is you right now, you are not alone 💜',
      likes: 24, comments: [
        { author: 'PixelOtter', avatar: '👾', text: 'Proud of you for reporting it. That takes guts.' },
        { author: 'GentleNova', avatar: '⭐', text: 'Same thing happened to me last year. It does get better 🫶' }
      ] },
    { id: 'p2', author: 'SunnyTaco', avatar: '🌮', category: 'family', hoursAgo: 7,
      text: 'My parents argue a lot and I put my headphones on and go for a walk. Music is my safe place. What do you all do when home feels loud?',
      likes: 41, comments: [
        { author: 'BoldBeat', avatar: '🎧', text: 'Drawing. I fill whole pages and it calms me down.' }
      ] },
    { id: 'p3', author: 'QuietComet', avatar: '☄️', category: 'extortion', hoursAgo: 20,
      text: 'Someone said they would share my pics unless I paid. I did NOT pay. I saved the chats as proof, blocked them, told an adult I trust and reported it. It stopped. Please, do not pay, tell someone.',
      likes: 88, comments: [
        { author: 'MoonlitKoala', avatar: '🐨', text: 'This needs to be seen by everyone. Thank you.' }
      ] },
    { id: 'p4', author: 'BoldBeat', avatar: '🎧', category: 'school', hoursAgo: 30,
      text: 'Exams are crushing me. I study but nothing sticks. Anyone got tips that actually work?',
      likes: 17, comments: [] },
    { id: 'p5', author: 'GentleNova', avatar: '⭐', category: 'other', hoursAgo: 40,
      text: '(Demo) This post has an image marked as sensitive, so Ama2K blurs it.',
      sensitive: true, image: 'demo-sensitive', likes: 3, comments: [] }
  ],

  groups: [
    { id: 'cyberbullying', name: 'Cyberbullying Support', emoji: '🛡️', color: 'violet',
      desc: 'For people who are being, or have been, bullied online. Share, heal and get advice.',
      rules: ['Be kind. No bullying, ever.', 'What is shared here stays here. No screenshots, recordings or resharing.', 'Never post anyone\'s real name, photo, school or number.', 'Only post photos without faces.', 'Moderators can remove anyone who makes this space unsafe.'],
      members: ['MoonlitKoala','PixelOtter','GentleNova','BoldBeat'],
      requests: [{ username: 'NeonFox', avatar: '🦊', verified: true }],
      posts: [
        { author: 'PixelOtter', avatar: '👾', type: 'topic', text: 'Bonding topic: What song gets you through a bad day? 🎶', comments: [{ author: 'GentleNova', avatar: '⭐', text: '"Rise Up", every time.' }] },
        { author: 'MoonlitKoala', avatar: '🐨', type: 'question', text: 'How do you stop reading the mean comments? I keep checking.', comments: [] },
        { author: 'GentleNova', avatar: '⭐', type: 'positive', image: 'demo-sunset', text: 'Sunset from my walk today. Little wins 🌅', comments: [] }
      ] },
    { id: 'extortion', name: 'Extortion & Blackmail Support', emoji: '🔐', color: 'pink',
      desc: 'If someone is threatening to leak your pictures or info, you are not alone and it is not your fault.',
      rules: ['Never pay or send more pictures. Talk to us first.', 'No screenshots, recordings or resharing.', 'Never share proof publicly. Give it to the moderators or the police.', 'No judging. Ever.', 'Moderators verify every member.'],
      members: ['QuietComet','GentleNova'],
      requests: [],
      posts: [
        { author: 'QuietComet', avatar: '☄️', type: 'question', text: 'Has anyone reported to the police? What was it like?', comments: [{ author: 'GentleNova', avatar: '⭐', text: 'I went with my aunt. They were kinder than I expected.' }] }
      ] },
    { id: 'family', name: 'Family Issues', emoji: '🏠', color: 'mint',
      desc: 'Fighting at home, divorce, money stress, feeling unheard. Talk to people who get it.',
      rules: ['Respect everyone\'s family situation.', 'No screenshots, recordings or resharing.', 'No personal details: names, schools, addresses or numbers.', 'If someone is in danger, tell a moderator right away.'],
      members: ['SunnyTaco','BoldBeat','MoonlitKoala'],
      requests: [{ username: 'LunarKiwi', avatar: '🥝', verified: false }],
      posts: [
        { author: 'SunnyTaco', avatar: '🌮', type: 'topic', text: 'Bonding topic: Describe your dream chill spot 🏝️', comments: [] },
        { author: 'BoldBeat', avatar: '🎧', type: 'positive', image: 'demo-art', text: 'Painted this when things were rough. Feels good to make something.', comments: [] }
      ] }
  ],

  peerReplies: {
    listen: ['I\'m here. Take your time. 💜', 'That sounds really heavy. I\'m listening.', 'Thank you for trusting us with this.', 'You don\'t have to have the right words. Just keep going if you want.'],
    vent: ['Let it all out, no judging here.', 'That is so unfair. Your feelings make sense.', 'Wow, I\'d be upset too.', 'Keep going, we\'ve got you 🫶'],
    talk: ['I went through something similar. What helped me was telling one person I trust.', 'Can I ask how long this has been going on?', 'Have you been able to talk to anyone at home or school about it?', 'You\'re not alone in this, honestly. A lot of us here have felt the same.'],
    expert: ['Hi, I\'m a peer listener with training. Thanks for reaching out.', 'What you\'re feeling is valid. Can you tell me a bit more about what\'s happening right now?', 'If you ever feel unsafe, I can share numbers you can call for free, any time.']
  },

  friendReplies: ['Haha true 😂', 'Same here honestly', 'How are you doing today?', 'That\'s so cool!', 'Sending good vibes ✨', 'I get that 💜']
};
