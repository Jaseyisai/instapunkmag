import { useState, useEffect, useRef, useMemo } from "react";
import PunkTypeQuiz from "./components/PunkTypeQuiz.jsx";

const SECTIONS = ["HOME", "HISTORY", "MUSIC", "FASHION", "STORES", "ARTICLES", "WOMEN IN PUNK", "CHRISTIAN PUNK", "GALLERY", "MEDIA", "MEET SID"];

const NAV_LABELS = {
  HOME: "Home",
  HISTORY: "History",
  MUSIC: "Music",
  FASHION: "Fashion",
  STORES: "Stores",
  ARTICLES: "Articles",
  "WOMEN IN PUNK": "Women",
  "CHRISTIAN PUNK": "Christian",
  GALLERY: "Gallery",
  MEDIA: "Media",
  "MEET SID": "Meet",
};

const PRIMARY_SECTIONS = ["HOME", "MUSIC", "FASHION", "STORES", "ARTICLES", "MEDIA", "MEET SID"];

const rotateArray = (arr, index) => {
  if (!Array.isArray(arr) || arr.length === 0) return arr;
  const mod = ((index % arr.length) + arr.length) % arr.length;
  return [...arr.slice(mod), ...arr.slice(0, mod)];
};

const getMonthlyRotationBucket = () => {
  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth();
  return month * 2 + (day >= 23 ? 1 : 0);
};
const MORE_SECTIONS = ["HISTORY", "WOMEN IN PUNK", "CHRISTIAN PUNK", "GALLERY"];

const PUNK_QUIZ_QUESTIONS = [
  {
    question: "What kind of show are you most likely to attend?",
    options: [
      { label: "A political punk rally with chants and DIY zines", type: "anarcho" },
      { label: "A classic basement set with raw melodies", type: "classic" },
      { label: "A riot grrrl all-female bill with handmade merch", type: "riot" },
      { label: "A hardcore slam-dance pit with sweat and speed", type: "hardcore" },
    ],
  },
  {
    question: "What would you write on the back of your jacket?",
    options: [
      { label: "Smash the system", type: "anarcho" },
      { label: "Loud, proud, no regrets", type: "classic" },
      { label: "Girls to the front", type: "riot" },
      { label: "Break the set, leave everything", type: "hardcore" },
    ],
  },
  {
    question: "Which DIY project sounds the most like you?",
    options: [
      { label: "Printing zines and dropping flyers", type: "anarcho" },
      { label: "Distressing a vintage band tee", type: "classic" },
      { label: "Sewing patches and safety pin art", type: "riot" },
      { label: "Spiking boots and customizing gear", type: "hardcore" },
    ],
  },
  {
    question: "How do you describe your energy?",
    options: [
      { label: "Angry, idealistic, and disruptive", type: "anarcho" },
      { label: "Rebellious with a sense of heritage", type: "classic" },
      { label: "Fierce, empathetic, and loud", type: "riot" },
      { label: "Fast, heavy, and unfiltered", type: "hardcore" },
    ],
  },
];

const MUSIC_QUIZ_QUESTIONS = [
  {
    question: "What kind of punk show do you want to be at?",
    options: [
      { label: "A politically charged chant-along", type: "anarcho" },
      { label: "A rowdy classic club night", type: "classic" },
      { label: "A loud Riot Grrrl all-female bill", type: "riot" },
      { label: "A fast hardcore pit full of sweat", type: "hardcore" },
    ],
  },
  {
    question: "Your ideal punk anthem says:",
    options: [
      { label: "Smash the system and start a movement", type: "anarcho" },
      { label: "Loud, proud, and fully uncensored", type: "classic" },
      { label: "Girls to the front — we own this stage", type: "riot" },
      { label: "Faster, heavier, and no apologies", type: "hardcore" },
    ],
  },
  {
    question: "What feels most like a punk record to you?",
    options: [
      { label: "Political lyrics with jagged guitars", type: "anarcho" },
      { label: "A simple, unforgettable chant", type: "classic" },
      { label: "A fierce feminist rally cry", type: "riot" },
      { label: "An adrenaline rush in under two minutes", type: "hardcore" },
    ],
  },
  {
    question: "Which band name would you spray-paint on a wall?",
    options: [
      { label: "Crass or Fugazi", type: "anarcho" },
      { label: "The Ramones or The Clash", type: "classic" },
      { label: "Bikini Kill or Sleater-Kinney", type: "riot" },
      { label: "Black Flag or Minor Threat", type: "hardcore" },
    ],
  },
];

const MUSIC_QUIZ_RESULTS = {
  anarcho: {
    title: "Anarcho Punk",
    description: "You lean toward protest, politics, and DIY rebellion. Your music is a call to action, not a trend.",
  },
  classic: {
    title: "Classic Punk",
    description: "You dig the original sound of the scene: raw, catchy, and full of attitude. You’re loyal to punk's first real fire.",
  },
  riot: {
    title: "Riot Grrrl",
    description: "You want punk that’s fierce, feminist, and community-driven. Your music is loud, proud, and built for the front line.",
  },
  hardcore: {
    title: "Hardcore Punk",
    description: "You crave speed, intensity, and a pit that leaves you breathless. Your punk is about energy that hits like a freight train.",
  },
};

const MUSIC_INITIAL_POLL_COUNTS = {
  anarcho: 19,
  classic: 24,
  riot: 14,
  hardcore: 18,
};

const MEDIA_QUIZ_QUESTIONS = [
  {
    question: "What kind of punk narrative are you most likely to binge?",
    options: [
      { label: "A gritty music documentary", type: "documentary" },
      { label: "A punk autobiography", type: "book" },
      { label: "A raw zine piece", type: "zine" },
      { label: "A film that lives in the pit", type: "film" },
    ],
  },
  {
    question: "What line would make you pause and rewind?",
    options: [
      { label: "The system is broken and we built our own", type: "documentary" },
      { label: "I never played the game, I burned the table", type: "book" },
      { label: "This is our story, not theirs", type: "zine" },
      { label: "One more song, one more fight", type: "film" },
    ],
  },
  {
    question: "What mood are you in for punk media?",
    options: [
      { label: "A real-life scene deep dive", type: "documentary" },
      { label: "A memoir with spray paint on every page", type: "book" },
      { label: "A handmade, angry xerox zine", type: "zine" },
      { label: "A loud and cinematic live set", type: "film" },
    ],
  },
  {
    question: "What do you want to learn next?",
    options: [
      { label: "How punk changed culture", type: "documentary" },
      { label: "What it felt like to be there", type: "book" },
      { label: "How to make something yourself", type: "zine" },
      { label: "What happens on stage after the first chord", type: "film" },
    ],
  },
];

const MEDIA_QUIZ_RESULTS = {
  documentary: {
    title: "Punk Documentarian",
    description: "You love the real stories behind the music. You want the truth, the chaos, and the people who lived it.",
  },
  book: {
    title: "Punk Bookworm",
    description: "You crave punk history and first-person stories. You read to understand the movement's heart and why it still matters.",
  },
  zine: {
    title: "DIY Zine Collector",
    description: "You live for handmade, raw, urgent expression. You trust the underground press more than mainstream narratives.",
  },
  film: {
    title: "Punk Film Fan",
    description: "You want the spectacle, the sound, and the look. Films are how you feel the scene and relive its intensity.",
  },
};

const MEDIA_INITIAL_POLL_COUNTS = {
  documentary: 20,
  book: 22,
  zine: 16,
  film: 24,
};

const HISTORY_QUIZ_QUESTIONS = [
  {
    question: "Which era of punk history pulls you in the most?",
    options: [
      { label: "The radical protest of the '70s UK scene", type: "anarcho" },
      { label: "The early New York basement crunch", type: "classic" },
      { label: "The feminist Riot Grrrl revolution", type: "riot" },
      { label: "The DIY hardcore explosion of the '80s", type: "hardcore" },
    ],
  },
  {
    question: "What kind of punk artifact would you keep forever?",
    options: [
      { label: "A protest zine with a handwritten manifesto", type: "anarcho" },
      { label: "A first-press single from The Clash or The Ramones", type: "classic" },
      { label: "A Riot Grrrl flyer stapled with safety pins", type: "riot" },
      { label: "A hardcore show wristband ripped from a sold-out pit", type: "hardcore" },
    ],
  },
  {
    question: "What story do you want to hear from punk's past?",
    options: [
      { label: "How punk smashed institutions and built its own networks", type: "anarcho" },
      { label: "The first time a band played louder than the audience", type: "classic" },
      { label: "When women refused to be pushed to the back", type: "riot" },
      { label: "How the scene got faster, tougher, and more urgent", type: "hardcore" },
    ],
  },
  {
    question: "What makes punk history feel alive to you?",
    options: [
      { label: "The politics behind the music", type: "anarcho" },
      { label: "The sound that changed everything", type: "classic" },
      { label: "The voices that challenged gender norms", type: "riot" },
      { label: "The energy of the underground mosh pit", type: "hardcore" },
    ],
  },
];

const HISTORY_QUIZ_RESULTS = {
  anarcho: {
    title: "Punk Historian",
    description: "You connect punk to protest and politics. You see the music as a tool for change, not just a sound.",
  },
  classic: {
    title: "Classic Archivist",
    description: "You are drawn to punk's first wave and its raw power. You honor the pioneers and the records that started it all.",
  },
  riot: {
    title: "Riot Grrrl Scholar",
    description: "You value punk that centers women, community, and rebellion. Your history is told through voices that refused to stay silent.",
  },
  hardcore: {
    title: "Hardcore Historian",
    description: "You live for punk's fastest, fiercest chapter. You appreciate how the scene became louder, tighter, and more confrontational.",
  },
};

const HISTORY_INITIAL_POLL_COUNTS = {
  anarcho: 18,
  classic: 27,
  riot: 22,
  hardcore: 21,
};

const WOMEN_QUIZ_QUESTIONS = [
  {
    question: "What part of punk's women-led story inspires you most?",
    options: [
      { label: "The Riot Grrrl manifesto and its fury", type: "riot" },
      { label: "The early women who defined the sound", type: "classic" },
      { label: "The DIY zines and underground networks", type: "anarcho" },
      { label: "The hard-hitting energy of women in hardcore", type: "hardcore" },
    ],
  },
  {
    question: "What slogan would you spray-paint on a women's punk flyer?",
    options: [
      { label: "Girls to the front", type: "riot" },
      { label: "Respect the original rebellion", type: "classic" },
      { label: "Create your own scene", type: "anarcho" },
      { label: "Break the rules and start the pit", type: "hardcore" },
    ],
  },
  {
    question: "How do you want to show up in punk?",
    options: [
      { label: "As a community builder and organizer", type: "anarcho" },
      { label: "As someone who honors the culture's roots", type: "classic" },
      { label: "As a fierce vocal leader on stage", type: "riot" },
      { label: "As a raw force that demands attention", type: "hardcore" },
    ],
  },
  {
    question: "Pick your ideal women-in-punk moment:",
    options: [
      { label: "A zine table overflowing with hand-copied manifestos", type: "anarcho" },
      { label: "A legendary all-female set at CBGB", type: "classic" },
      { label: "A Riot Grrrl group hug after a show", type: "riot" },
      { label: "A sweat-soaked hardcore basement show that shatters expectations", type: "hardcore" },
    ],
  },
];

const WOMEN_QUIZ_RESULTS = {
  anarcho: {
    title: "DIY Feminist",
    description: "You believe women build scenes from the ground up. Your punk is handmade, fierce, and community-first.",
  },
  classic: {
    title: "Legendary Frontwoman",
    description: "You honor the women who shaped punk's first wave. Your aesthetic is classic, loud, and unforgettable.",
  },
  riot: {
    title: "Riot Grrrl Rebel",
    description: "You are loud, politically sharp, and unafraid to challenge the status quo. For you, punk is a feminist act.",
  },
  hardcore: {
    title: "Hardcore Sister",
    description: "You bring intensity and conviction to every show. Your punk is fearless, fast, and impossible to ignore.",
  },
};

const WOMEN_INITIAL_POLL_COUNTS = {
  anarcho: 20,
  classic: 16,
  riot: 28,
  hardcore: 18,
};

const CHRISTIAN_QUIZ_QUESTIONS = [
  {
    question: "What kind of Christian punk energy do you bring?",
    options: [
      { label: "A prophetic, community-minded protest", type: "anarcho" },
      { label: "A classic faith-driven anthem", type: "classic" },
      { label: "A radical, hopeful riot cry", type: "riot" },
      { label: "A heavy, raw hardcore testimony", type: "hardcore" },
    ],
  },
  {
    question: "What is the loudest part of your faith?",
    options: [
      { label: "Justice for the oppressed", type: "anarcho" },
      { label: "Belief wrapped in tradition and truth", type: "classic" },
      { label: "Love, rage, and sisterhood united", type: "riot" },
      { label: "Strength found in the center of the pit", type: "hardcore" },
    ],
  },
  {
    question: "What phrase belongs on your Christian punk patch?",
    options: [
      { label: "Faith without compromise", type: "anarcho" },
      { label: "Born again, still loud", type: "classic" },
      { label: "Grace is radical", type: "riot" },
      { label: "Break walls, build altars", type: "hardcore" },
    ],
  },
  {
    question: "How do you want your message to land?",
    options: [
      { label: "A prophetic call to action", type: "anarcho" },
      { label: "A melodic exclamation of hope", type: "classic" },
      { label: "A bold statement of inclusion", type: "riot" },
      { label: "A powerful, uncompromising challenge", type: "hardcore" },
    ],
  },
];

const CHRISTIAN_QUIZ_RESULTS = {
  anarcho: {
    title: "Prophetic Punk",
    description: "Your faith is forceful and justice-oriented. You see punk as a way to speak truth to power with love and fury.",
  },
  classic: {
    title: "Faithful Punk",
    description: "Your punk is grounded in tradition and sincerity. You believe enduring melody and message are both essential.",
  },
  riot: {
    title: "Riot Gospel",
    description: "You blend punk energy with radical compassion. Your message is loud, inclusive, and unapologetically hopeful.",
  },
  hardcore: {
    title: "Hardcore Believer",
    description: "Your faith is intense and raw. You embrace the pit as a place to confess, challenge, and release.",
  },
};

const CHRISTIAN_INITIAL_POLL_COUNTS = {
  anarcho: 15,
  classic: 18,
  riot: 20,
  hardcore: 22,
};

const PUNK_BANDS = [
  { name: "The Clash", era: "1976–1986", origin: "London, UK", genre: "Punk Rock / Post-Punk", desc: "One of the most influential punk bands ever, blending punk with reggae, ska, and rockabilly." },
  { name: "Sex Pistols", era: "1975–1978", origin: "London, UK", genre: "Punk Rock", desc: "Sparked the UK punk explosion. 'Never Mind the Bollocks' remains a defining moment in rock history." },
  { name: "Ramones", era: "1974–1996", origin: "New York, USA", genre: "Punk Rock / Proto-Punk", desc: "The founding fathers of American punk. Fast, loud, short songs that defined the genre." },
  { name: "Dead Kennedys", era: "1978–1986", origin: "San Francisco, USA", genre: "Hardcore Punk", desc: "Savage political satire wrapped in blistering hardcore punk. Jello Biafra's lyrics cut like a razor." },
  { name: "Black Flag", era: "1976–1986", origin: "Los Angeles, USA", genre: "Hardcore Punk", desc: "Henry Rollins-era Black Flag defined American hardcore and DIY touring ethics." },
  { name: "Buzzcocks", era: "1976–2019", origin: "Manchester, UK", genre: "Punk Rock / Pop Punk", desc: "Brought melody and romantic angst to punk, influencing pop-punk for decades." },
  { name: "X-Ray Spex", era: "1976–1995", origin: "London, UK", genre: "Punk Rock / New Wave", desc: "Poly Styrene's sax-driven punk was years ahead of its time — feminist, joyful, chaotic." },
  { name: "Siouxsie and the Banshees", era: "1976–1996", origin: "London, UK", genre: "Post-Punk / Gothic Rock", desc: "Evolved from punk's raw edge into the founders of goth rock. Darkly majestic." },
];

const RIOT_GRRRL_TIMELINE = [
  { year: "1989–1990", event: "The Seeds Are Planted", detail: "Kathleen Hanna, Tobi Vail, and Kathi Wilcox form Bikini Kill in Olympia, WA. Calvin Johnson's K Records scene and Evergreen State College become the incubator for a new kind of feminist punk." },
  { year: "1991", event: "The Movement Is Named", detail: "Bikini Kill publish their first zine. The term 'Riot Grrrl' emerges — a deliberate misspelling combining girl power with a growl. Bratmobile forms in Eugene, OR." },
  { year: "1992", event: "DC and the Explosion", detail: "Riot Grrrl weekly meetings begin in Washington DC. Heavens to Betsy, Excuse 17, and dozens of bands emerge. The International Pop Underground Convention brings it all together." },
  { year: "1993", event: "Media Attention & Backlash", detail: "Mainstream press discovers Riot Grrrl and immediately misrepresents it. Bikini Kill and others declare a media blackout, refusing interviews. The movement turns inward and deeper." },
  { year: "1994–1996", event: "Fragmentation & Evolution", detail: "Bikini Kill releases 'Pussy Whipped'. Sleater-Kinney forms in Olympia. Le Tigre germinates. The movement spreads globally through zine networks even as the original scene shifts." },
  { year: "1997–2000", event: "Post-Grrrl", detail: "Bikini Kill breaks up in 1997. But the seeds have spread — feminist punk is now a permanent part of the landscape. Sleater-Kinney releases 'Dig Me Out', their masterpiece." },
  { year: "2000s–Now", event: "The Ongoing Legacy", detail: "Le Tigre tours. Julie Ruin records. Kathleen Hanna's story is told in The Punk Singer documentary. A new generation of bands — Wet Leg, Amyl and the Sniffers, Scowl — carry the fire forward." },
];

const RIOT_GRRRL_BANDS = [
  { name: "Bikini Kill", origin: "Olympia, WA", years: "1990–1997, 2019–present", desc: "The band that started it all. Kathleen Hanna's snarl, Tobi Vail's drums, and the Rebel Girl riff changed everything. Their reunion proved the fire never went out.", emoji: "⚡" },
  { name: "Sleater-Kinney", origin: "Olympia, WA", years: "1994–2006, 2014–present", desc: "Corin Tucker and Carrie Brownstein built something that transcended Riot Grrrl entirely. 'Dig Me Out' is one of the greatest rock albums ever made, full stop.", emoji: "🎸" },
  { name: "Bratmobile", origin: "Eugene / Washington DC", years: "1991–1994, 1999–2003", desc: "Rawer and more chaotic than Bikini Kill, Bratmobile were the beating heart of the DC Riot Grrrl scene. Allison Wolfe's vocals were pure confrontation.", emoji: "✊" },
  { name: "Heavens to Betsy", origin: "Olympia, WA", years: "1991–1994", desc: "Corin Tucker's pre-Sleater-Kinney band. Spare, powerful, and emotionally devastating. Their 'Calculated' LP is criminally underheard.", emoji: "💥" },
  { name: "Le Tigre", origin: "New York, NY", years: "1999–2005, 2023–present", desc: "Kathleen Hanna's post-Bikini Kill project fused feminist punk with electronic dance music. Political, danceable, and ahead of its time.", emoji: "🐯" },
  { name: "Excuse 17", origin: "Olympia, WA", years: "1992–1995", desc: "Carrie Brownstein's first band before Sleater-Kinney. Noisy, smart, and deeply embedded in the Olympia scene.", emoji: "🔊" },
  { name: "Team Dresch", origin: "Portland, OR", years: "1993–1998, 2004–present", desc: "Openly queer punk at a time when that was genuinely radical. Donna Dresch and co. made some of the most honest music of the era.", emoji: "🏳️‍🌈" },
  { name: "Bangs", origin: "Portland, OR", years: "1999–2002", desc: "Post-Riot Grrrl Portland power-pop punk. Short-lived but brilliant — three albums of melodic noise that aged beautifully.", emoji: "🎵" },
];

const WOMEN_LEGENDS = [
  { name: "Patti Smith", role: "The Godmother", years: "1974–present", desc: "Before Riot Grrrl, before punk was even named, Patti Smith was reinventing what a woman could do on a stage. 'Horses' is year zero for everything that followed.", emoji: "📖" },
  { name: "Siouxsie Sioux", role: "Siouxsie and the Banshees", years: "1976–1996", desc: "The original goth queen. Siouxsie defined post-punk's visual and sonic aesthetic and influenced everyone from Madonna to Billie Eilish.", emoji: "🖤" },
  { name: "Poly Styrene", role: "X-Ray Spex", years: "1976–2011", desc: "A mixed-race woman in 1977 punk screaming about plastic, consumerism, and identity. Decades ahead of everyone. 'Oh Bondage Up Yours!' remains perfect.", emoji: "🎤" },
  { name: "Debbie Harry", role: "Blondie", years: "1974–present", desc: "Blondie walked the line between punk and pop better than anyone. Debbie Harry's cool detachment was its own kind of radical.", emoji: "💿" },
  { name: "Joan Jett", role: "The Runaways / Joan Jett & the Blackhearts", years: "1975–present", desc: "Started in the all-female Runaways at 15. Still recording and touring. 'Bad Reputation' is not just a song, it's a philosophy.", emoji: "🎸" },
  { name: "Exene Cervenka", role: "X", years: "1977–present", desc: "Los Angeles punk royalty. X's dual-vocal attack with John Doe is one of punk's greatest sounds, and Exene's literary lyrics set them apart completely.", emoji: "✍️" },
  { name: "Kim Gordon", role: "Sonic Youth", years: "1981–2011", desc: "Bass, guitar, vocals, and an art-world cool that made Sonic Youth something entirely their own. Gordon's memoir 'Girl in a Band' is essential reading.", emoji: "🎨" },
  { name: "Corin Tucker", role: "Heavens to Betsy / Sleater-Kinney", years: "1991–present", desc: "One of rock's greatest voices — raw, wailing, and utterly distinctive. From Riot Grrrl beginnings to arena stages with Sleater-Kinney.", emoji: "🌟" },
];

const NEW_WOMEN_PUNK_CARDS = [
  { title: "Amyl and the Sniffers", genre: "Pub Rock / Punk", desc: "Amy Taylor is the most electrifying frontwoman in punk right now. Australia's finest export since AC/DC — raw, ferocious, and completely in control.", emoji: "🔥" },
  { title: "Scowl", genre: "Hardcore Punk", desc: "Kat Moss and Santa Cruz hardcore at its most ferocious. One of the most exciting new voices in the scene — politically sharp and physically intense.", emoji: "✊" },
  { title: "Wet Leg", genre: "Indie Punk / Post-Punk", desc: "Rhian Teasdale and Hester Chambers from the Isle of Wight. Deadpan, witty, and deceptively sharp. Their debut album was one of the best of 2022.", emoji: "🎸" },
  { title: "Destroy Boys", genre: "Punk Rock", desc: "Sacramento trio who grew up DIY and never forgot it. Alexia Roditis' vocals tear through every song. Loud, melodic, and entirely their own thing.", emoji: "💥" },
  { title: "Surfbort", genre: "Garage Punk", desc: "Brooklyn's Dani Miller is one of punk's great characters — chaotic, joyful, and completely unhinged in the best way possible.", emoji: "🌊" },
  { title: "The Linda Lindas", genre: "Punk Rock / Power Pop", desc: "Four girls from LA who went viral in a library and then delivered one of punk's most joyful albums. The youngest band on this list and already legends.", emoji: "⭐" },
  { title: "Chubby and the Gang", genre: "Oi! / Street Punk", desc: "London street punk with Charlie Manning-Walker on vocals. Angry, working-class, and brutally catchy. The UK scene's best kept secret going mainstream.", emoji: "🇬🇧" },
  { title: "Militarie Gun", genre: "Hardcore / Post-Hardcore", desc: "Though fronted by Ian Shelton, Militarie Gun's scene is deeply rooted in feminist hardcore values. Their hooks are undeniable.", emoji: "🎯" },
];

const WOMEN_PUNK_ARTICLES = [
  { title: "Riot Grrrl: The Movement That Changed Everything", category: "History", excerpt: "In 1991 a group of women in Olympia, Washington decided punk had a problem. What they built in response reshaped music, feminism, and DIY culture permanently.", readTime: "10 min read", emoji: "✊" },
  { title: "The Zines That Started a Revolution", category: "Culture", excerpt: "Before the internet, Riot Grrrl spread through photocopied zines passed hand to hand at shows. The underground press that built a global feminist punk movement.", readTime: "7 min read", emoji: "📋" },
  { title: "Patti Smith: Before Punk Had a Name", category: "History", excerpt: "In 1975, Patti Smith released Horses and invented something that didn't have a name yet. Every woman in punk owes her a debt.", readTime: "8 min read", emoji: "📖" },
  { title: "The Linda Lindas and Punk's Next Generation", category: "New Music", excerpt: "Four girls from LA, a library, a viral moment, and a debut album that proved punk's future is in good hands. Meet the next wave.", readTime: "6 min read", emoji: "⭐" },
  { title: "Siouxsie Sioux: Architect of Darkness", category: "Legend", excerpt: "She turned punk's raw energy into something gothic, operatic, and timeless. Without Siouxsie there is no Cure, no Bauhaus, no modern goth aesthetic.", readTime: "8 min read", emoji: "🖤" },
  { title: "Amy Taylor and the Return of the Frontwoman", category: "New Music", excerpt: "Amyl and the Sniffers' Amy Taylor is the most charismatic punk frontwoman of her generation. How she became the face of punk's global revival.", readTime: "7 min read", emoji: "🔥" },
];

const NEW_MUSIC_CARDS = [
  { title: "Amyl and the Sniffers", genre: "Pub Rock / Punk", desc: "Australia's most ferocious band right now. Raw, sweaty, and absolutely unhinged live.", emoji: "🔥" },
  { title: "Scowl", genre: "Hardcore Punk", desc: "Santa Cruz hardcore with Kat Moss on vocals. Aggressive, political, and one of the most exciting new hardcore acts in years.", emoji: "⚡" },
  { title: "IDLES", genre: "Post-Punk / Art Punk", desc: "Bristol's finest. Brutalist anthems about toxic masculinity, Brexit, and grief. Cathartic punk for the modern age.", emoji: "✊" },
  { title: "Militarie Gun", genre: "Hardcore / Post-Hardcore", desc: "Los Angeles hardcore that somehow sounds like a massive pop record. Hooks sharp enough to draw blood.", emoji: "🎸" },
  { title: "Destroy Boys", genre: "Punk Rock", desc: "Sacramento trio who grew up DIY and never forgot it. Loud, melodic, and completely their own thing.", emoji: "💥" },
  { title: "The Chats", genre: "Garage Punk", desc: "Three Australians who recorded their debut in a shed. The songs are two minutes long. Every one is perfect.", emoji: "🍺" },
];

const TIMELINE = [
  { year: "1974–1975", event: "Proto-Punk Emerges", detail: "The Ramones form in NYC. Television and Patti Smith play CBGB. The blueprint is laid." },
  { year: "1976", event: "Year Zero", detail: "Sex Pistols sign to EMI. The Clash, Buzzcocks, and Siouxsie all form. UK punk explodes." },
  { year: "1977", event: "The Summer of Hate", detail: "'God Save the Queen' hits #1 in the UK despite a BBC ban. Punk is everywhere and everyone is angry." },
  { year: "1978–1980", event: "Hardcore Rises", detail: "Black Flag, Dead Kennedys, and Minor Threat emerge. Faster, harder, more political." },
  { year: "1981–1985", event: "DIY & Zine Culture", detail: "Photocopy zines spread punk philosophy. Independent labels like SST and Dischord thrive." },
  { year: "1991–1994", event: "Punk Goes Mainstream", detail: "Nirvana and Green Day bring punk to the masses. Debates rage about authenticity." },
  { year: "2000s–Now", event: "Global Punk", detail: "Punk scenes flourish in Japan, Brazil, Indonesia, Nigeria, and beyond. The spirit never dies." },
];

const FASHION_ITEMS = [
  { category: "Footwear", items: [
    { name: "Dr. Martens 1460", desc: "The original bovver boot. Steel-toed, air-cushioned, immortal.", icon: "👢" },
    { name: "Converse Chuck Taylor", desc: "Lo-top or hi-top, the canvas sneaker of every punk stage.", icon: "👟" },
    { name: "Creepers", desc: "Thick-soled brothel creepers born in rockabilly, adopted by punk.", icon: "👞" },
    { name: "Vans Old Skool", desc: "West Coast skate/punk staple. Side stripe. Forever.", icon: "👟" },
  ]},
  { category: "Clothing", items: [
    { name: "Ripped Denim", desc: "Slashed jeans with patches, band names, and safety pins.", icon: "👖" },
    { name: "Leather Jacket", desc: "The Perfecto moto jacket, studded and painted — a wearable manifesto.", icon: "🧥" },
    { name: "Band Tee", desc: "Faded, cut up, or bleached. The uniform of the converted.", icon: "👕" },
    { name: "Tartan / Plaid", desc: "McLaren and Westwood weaponized tartan as anti-establishment irony.", icon: "🟥" },
  ]},
  { category: "Accessories", items: [
    { name: "Spiked Collar", desc: "Borrowed from BDSM, worn as defiance. The original choker.", icon: "🔗" },
    { name: "Safety Pins", desc: "Structural, decorative, symbolic — punk's Swiss army knife.", icon: "📌" },
    { name: "Studded Belt", desc: "Pyramid or spike studs on leather. Functional and aggressive.", icon: "🔩" },
    { name: "Mohawk / Liberty Spikes", desc: "Hair as sculpture. Egg whites, gelatin, or glue — whatever works.", icon: "💈" },
  ]},
];

const DIY_PROJECTS = [
  {
    title: "The Studded Leather Jacket",
    difficulty: "INTERMEDIATE",
    time: "3–5 hours",
    cost: "$15–$40",
    emoji: "🧥",
    tools: ["Thrifted leather or faux-leather jacket", "Pyramid or spike studs (bulk pack)", "Awl or leather punch", "Pliers", "Marker or chalk"],
    steps: [
      "Plan your stud pattern on paper first — rows, chaos, symbols, or band logos. Transfer the design to the jacket with chalk.",
      "Use the awl or leather punch to make a small hole at each marked point. Apply even pressure — don't rush or the leather will tear.",
      "Push each stud prong through the hole from the outside. On the inside, use pliers to fold the prongs flat against the liner.",
      "For spike studs, screw the spike onto the post from outside. Tighten firmly but don't over-torque.",
      "Add painted details with fabric or leather paint using a stiff brush or stencil. Seal with a matte fabric sealer.",
    ],
    tips: "Thrift stores are the best source for jackets — look for real leather when possible. Faux leather works but prongs can tear over time. Bulk stud packs on Amazon or AliExpress cost a fraction of craft store prices.",
  },
  {
    title: "Ripped & Patched Denim",
    difficulty: "BEGINNER",
    time: "1–2 hours",
    cost: "$0–$10",
    emoji: "👖",
    tools: ["Old jeans or jacket", "Scissors or seam ripper", "Sandpaper (medium grit)", "Fabric patches or old band tees", "Needle & thread or fabric glue", "Safety pins"],
    steps: [
      "Lay jeans flat and mark tear locations with chalk — knees, thighs, and back pockets work best. Cut horizontal slits, then pull threads vertically to create fringe.",
      "Rub sandpaper along edges, hems, and pocket corners to distress the fabric. The more uneven, the more authentic it looks.",
      "Cut patches from old band tees, thrift store finds, or printed fabric. Size them slightly larger than the holes or areas you want to cover.",
      "Sew patches on by hand with a visible running stitch in contrasting thread — imperfect stitching is the goal. Or use fabric glue for a faster bond.",
      "Add safety pins along seams, through patch edges, or clustered at the waistband for a classic punk accent.",
      "Write band names, slogans, or symbols with a fabric marker or fabric paint pen directly on the denim.",
    ],
    tips: "Washing the finished piece once or twice will naturally fray the rips further. The more you wear it, the better it looks. Never dry-clean punk denim.",
  },
  {
    title: "Screen-Printed Band Tee",
    difficulty: "INTERMEDIATE",
    time: "2–4 hours + drying time",
    cost: "$20–$50 for supplies (reusable)",
    emoji: "👕",
    tools: ["Plain tee (thrifted or blank)", "Speedball screen printing ink", "Silk screen frame (or DIY with embroidery hoop + sheer curtain)", "Squeegee or old credit card", "Transparency film + printer", "Photo emulsion kit (Mod Podge works for basic designs)", "Painter's tape"],
    steps: [
      "Design your image in black and white on a computer. Simple, high-contrast graphics work best for beginners. Print onto transparency film.",
      "Coat your screen with photo emulsion in a dark room. Let it dry completely (1–2 hours). Tape your transparency to the screen.",
      "Expose the screen to bright light for 1–2 minutes. The emulsion hardens everywhere except under the black ink of your design.",
      "Rinse the screen with water — the unexposed areas wash away, leaving open mesh in the shape of your design.",
      "Lay the tee flat with cardboard inside to prevent bleed-through. Place the screen on top. Apply a line of ink above the design.",
      "Pull the squeegee firmly across the screen in one smooth stroke. Lift the screen straight up. Repeat if needed for opacity.",
      "Heat-set the ink with an iron (medium heat, no steam) or a heat gun to make it permanent and washable.",
    ],
    tips: "The Mod Podge method skips emulsion entirely — paint Mod Podge directly onto the screen in the negative space of your design. Cheaper but less durable. Great for one-off prints.",
  },
  {
    title: "DIY Spiked Collar & Cuffs",
    difficulty: "BEGINNER",
    time: "45 min – 1 hour",
    cost: "$8–$20",
    emoji: "🔗",
    tools: ["Wide leather or faux-leather strip (belt or craft store)", "Spike or pyramid studs", "Hole punch", "Pliers", "Belt buckle or D-rings + Chicago screws", "Ruler & marker"],
    steps: [
      "Cut the leather strip to your neck or wrist measurement plus 2 inches. Round or cut the ends at an angle for a clean finish.",
      "Mark stud positions evenly along the center of the strip with a ruler and marker. Punch a hole at each mark.",
      "Insert studs from the front, fold prongs flat on the back with pliers. For screw-back spikes, insert the post and tighten the spike from outside.",
      "Punch holes at one end for the buckle tongue. Attach a belt buckle using a Chicago screw or by folding the leather over a bar and stitching.",
      "Optional: add D-rings, chains, or a padlock for extra detail. Layer two collars at different widths for a stacked look.",
    ],
    tips: "Hardware stores sell leather strapping cheaply. Old belts from thrift stores are ideal — they're already the right width and thickness. For wrist cuffs, duplicate the process with a shorter strip.",
  },
  {
    title: "Bleach & Dye Destruction Tee",
    difficulty: "BEGINNER",
    time: "30 min + drying",
    cost: "$3–$10",
    emoji: "🎨",
    tools: ["Dark cotton tee", "Household bleach (undiluted)", "Spray bottle", "Rubber gloves", "Drop cloth or trash bags", "Optional: Rit dye in red or yellow", "Stencils (tape, paper cutouts)"],
    steps: [
      "Work outside or in a very well-ventilated space. Lay the tee on the drop cloth. Put on rubber gloves — bleach will burn and stain skin and clothing.",
      "For a splatter effect: dip a brush in bleach and flick it at the tee from 12–18 inches. For a spray effect: fill a spray bottle with bleach and mist from different angles.",
      "For stenciled designs: cut a shape from cardstock or use tape to block areas. Apply bleach carefully inside the stencil with a brush.",
      "Wait 10–20 minutes. Watch the color change — black becomes orange-red, navy becomes pale blue, dark red becomes pink. Rinse thoroughly in cold water.",
      "Optional second step: while still damp, apply diluted fabric dye over the bleached areas for a two-tone or color-explosion effect.",
      "Machine wash cold on its own (bleach will continue to affect other fabrics). Air dry.",
    ],
    tips: "Never mix bleach with ammonia-based cleaners — toxic fumes. Rinse the spray bottle thoroughly after use. Old band tees that are already faded bleach beautifully into a washed-out look.",
  },
  {
    title: "The Battle Vest (Cut-Off)",
    difficulty: "BEGINNER",
    time: "1 hour + ongoing",
    cost: "$5–$15 to start",
    emoji: "🦺",
    tools: ["Denim jacket (thrift store)", "Scissors", "Seam ripper", "Iron-on or sew-on patches", "Fabric paint or markers", "Safety pins, pins, badges"],
    steps: [
      "Cut the sleeves off the jacket close to the shoulder seam using sharp scissors. Use a seam ripper to remove any remaining threads cleanly.",
      "Fray the armhole edges and hem by rubbing with sandpaper or pulling threads with a pin. Wash once to encourage natural fraying.",
      "Iron-on patches go on the back panel first — this is your canvas. Layout before committing: spread all patches on a table to plan placement.",
      "Sew patches around the edges after ironing for permanence. A backstitch in visible thread adds to the handmade aesthetic.",
      "Add painted elements: stencil an anarchy symbol, paint band logos freehand, or write slogans with a paint pen.",
      "The battle vest is never finished. Add pins, buttons, and badges over time. It should tell the story of shows you've attended.",
    ],
    tips: "The back panel is the centerpiece — usually one large patch or a hand-painted mural. Side panels and front lapels are for collections of smaller pins and patches. There are no rules, only your own history.",
  },
];

const DIY_TOOLS_ESSENTIALS = [
  { name: "Leather Punch / Awl", use: "Making holes for studs, rivets, eyelets, and lacing in leather and thick fabric.", emoji: "🔨" },
  { name: "Flat-Nose Pliers", use: "Folding stud prongs, bending wire, and tightening hardware without marring surfaces.", emoji: "🔧" },
  { name: "Fabric Paint (Tulip / Jacquard)", use: "Painting designs directly on fabric. Heat-set for permanence. Available in metallics, neons, and matte black.", emoji: "🎨" },
  { name: "Seam Ripper", use: "Removing stitching cleanly. Essential for deconstructing garments and removing logos.", emoji: "✂️" },
  { name: "Heavy-Duty Needle & Thread", use: "Hand-sewing patches onto denim and leather. Use upholstery thread for strength. Visible stitches are part of the aesthetic.", emoji: "🪡" },
  { name: "Speedball Screen Printing Ink", use: "Fabric-ready, vibrant, washable. Available at craft stores. Works on any natural fiber.", emoji: "🖨️" },
  { name: "Safety Pins (bulk)", use: "Structural, decorative, and symbolic. Keep a bag of assorted sizes at all times.", emoji: "📌" },
  { name: "Bleach + Spray Bottle", use: "Controlled destruction of dark fabrics. Transform a $2 thrift tee into something striking.", emoji: "💧" },
];

const ARTICLES = [
  {
    title: "The Anatomy of a Perfect Punk Riff",
    category: "Music",
    excerpt: "Three chords, maximum fury. How punk distilled rock and roll down to its bare bones — and why that simplicity turned out to be the most radical thing anyone ever did with a guitar.",
    readTime: "7 min read",
    emoji: "🎸",
  },
  {
    title: "Punk Venues: The Dying Heartbeat of the Scene",
    category: "Culture",
    excerpt: "From CBGB to your city's basement — the small venues where punk lives are disappearing fast. Why saving them matters more than any reunion tour.",
    readTime: "6 min read",
    emoji: "🏚️",
  },
  {
    title: "How to Build a Battle Jacket That Tells Your Story",
    category: "DIY",
    excerpt: "The cut-off denim vest is punk's most personal canvas. A guide to sourcing patches, planning your back panel, and building a wearable autobiography one pin at a time.",
    readTime: "5 min read",
    emoji: "🦺",
  },
  {
    title: "Ska Punk: The Genre Everyone Pretends to Forget",
    category: "Music",
    excerpt: "Horns, checkered patterns, and mosh pits — ska punk had its moment and the internet will never let it live it down. But here's the thing: it was actually great.",
    readTime: "8 min read",
    emoji: "🎺",
  },
  {
    title: "Faith and Fury: Inside the Christian Hardcore Scene",
    category: "Faith",
    excerpt: "Long before Underoath played arenas, Christian hardcore was a sweaty secret shared between believers in basements. The theology was heavy. The breakdowns were heavier.",
    readTime: "9 min read",
    emoji: "✝️",
  },
  {
    title: "Dr. Martens: From Factory Floors to Punk Icons",
    category: "Fashion",
    excerpt: "Klaus Märtens designed them for his sore ankle. British skinheads adopted them. Punks made them immortal. The strange, working-class journey of the world's most rebellious boot.",
    readTime: "6 min read",
    emoji: "👢",
  },
];

const CHRISTIAN_PUNK_BANDS = [
  { name: "Underøath", genre: "Post-Hardcore / Metalcore", note: "Tampa's finest. 'They're Only Chasing Safety' is a landmark record." },
  { name: "MxPx", genre: "Pop Punk", note: "Bremerton, WA. Infectiously melodic Christian pop-punk since 1992." },
  { name: "The Chariot", genre: "Hardcore / Post-Hardcore", note: "Chaotic, physical, spiritually intense. Mosh pits as liturgy." },
  { name: "Norma Jean", genre: "Metalcore / Hardcore", note: "Reinvented themselves as a genre-defying force. Heavy theology, heavier riffs." },
  { name: "Switchfoot", genre: "Alternative / Post-Grunge", note: "San Diego surfers. Mainstream crossover with deep spiritual roots." },
  { name: "Five Iron Frenzy", genre: "Ska Punk", note: "Denver's ska-punk legends with satirical, compassionate Christian lyrics." },
  { name: "Anberlin", genre: "Post-Hardcore / Alternative", note: "Melodic Florida post-hardcore. Passionate live performances, thoughtful faith." },
  { name: "Project 86", genre: "Christian Hardcore / Post-Hardcore", note: "Aggressive, literary, and spiritually complex. A thinking-person's hardcore." },
];

const NEW_CHRISTIAN_MUSIC_CARDS = [
  { title: "Underøath", genre: "Post-Hardcore / Metalcore", desc: "Tampa's most important band returned harder and heavier than ever. Their faith journey and musical evolution is one of the most compelling stories in hardcore.", emoji: "✝️" },
  { title: "Norma Jean", genre: "Metalcore / Hardcore", desc: "Still one of the heaviest bands on the planet. Bless the Martyr and Kiss the Child changed Christian hardcore forever and they've never stopped pushing.", emoji: "🔥" },
  { title: "Five Iron Frenzy", genre: "Ska Punk", desc: "Denver's beloved ska-punk legends reunited and proved they never lost a step. Horns blazing, faith intact, and funnier than ever.", emoji: "🎺" },
  { title: "Switchfoot", genre: "Alternative / Post-Grunge", desc: "Three decades in and still writing anthems. Switchfoot's ability to write songs about faith that resonate with everyone is genuinely remarkable.", emoji: "🌊" },
  { title: "MxPx", genre: "Pop Punk", desc: "Bremerton's finest have been playing Christian pop-punk since 1992 and show no signs of slowing down. Melodic, joyful, and relentlessly positive.", emoji: "⚡" },
  { title: "The Devil Wears Prada", genre: "Metalcore / Deathcore", desc: "Ohio metalcore titans whose blend of brutal breakdowns and Christian themes helped define an era. Their comeback material is some of their best work.", emoji: "💥" },
];

const PUNK_BOOKS = [
  { title: "Please Kill Me: The Uncensored Oral History of Punk", author: "Legs McNeil & Gillian McCain", year: "1996", genre: "Oral History", desc: "The definitive oral history of punk told entirely in the words of the people who lived it. Raw, funny, tragic, and essential.", emoji: "📖", buy: "https://www.amazon.com/s?k=Please+Kill+Me+punk+oral+history" },
  { title: "England's Dreaming", author: "Jon Savage", year: "1991", genre: "Cultural History", desc: "The most thorough and scholarly account of UK punk ever written. Jon Savage traces punk from its roots to its legacy with brilliant cultural analysis.", emoji: "📚", buy: "https://www.amazon.com/s?k=England%27s+Dreaming+Jon+Savage" },
  { title: "Punk: An Aesthetic", author: "Johan Kugelberg & Jon Savage", year: "2012", genre: "Art / Photography", desc: "A stunning visual document of punk's graphic art, zines, posters, and photography. Essential for anyone interested in punk's visual culture.", emoji: "🎨", buy: "https://www.amazon.com/s?k=Punk+An+Aesthetic+Kugelberg" },
  { title: "Our Band Could Be Your Life", author: "Michael Azerrad", year: "2001", genre: "Music History", desc: "Thirteen bands, one era, one movement. Azerrad chronicles American indie and hardcore from 1981–1991 through bands like Black Flag, Husker Du, and Sonic Youth.", emoji: "📖", buy: "https://www.amazon.com/s?k=Our+Band+Could+Be+Your+Life+Azerrad" },
  { title: "Rotten: No Irish, No Blacks, No Dogs", author: "John Lydon", year: "1994", genre: "Autobiography", desc: "John Lydon's furious, funny, and surprisingly moving autobiography. Essential first-person history of the Sex Pistols from the man who was there.", emoji: "📚", buy: "https://www.amazon.com/s?k=Rotten+No+Irish+No+Blacks+No+Dogs" },
  { title: "We Got the Neutron Bomb", author: "Marc Spitz & Brendan Mullen", year: "2001", genre: "Oral History", desc: "The oral history of LA punk — X, the Germs, Black Flag, and the wild, sun-bleached California scene that parallel the UK explosion.", emoji: "📖", buy: "https://www.amazon.com/s?k=We+Got+the+Neutron+Bomb+LA+punk" },
  { title: "The Riot Grrrl Collection", author: "Lisa Darms (ed.)", year: "2013", genre: "Feminism / Zines", desc: "An archive of Riot Grrrl zines, manifestos, and ephemera from the early 1990s feminist punk movement. Angry, brilliant, and vital.", emoji: "📚", buy: "https://www.amazon.com/s?k=Riot+Grrrl+Collection+Lisa+Darms" },
  { title: "American Hardcore: A Tribal History", author: "Steven Blush", year: "2001", genre: "Music History", desc: "The bible of American hardcore punk. Blush interviews hundreds of musicians and scene participants to document the explosive 1980–1986 hardcore era.", emoji: "📖", buy: "https://www.amazon.com/s?k=American+Hardcore+Tribal+History+Blush" },
];

const PUNK_FILMS = [
  { title: "Sid and Nancy", year: "1986", director: "Alex Cox", genre: "Drama", desc: "Gary Oldman as Sid Vicious in the tragic love story of punk's most notorious couple. Brutal, romantic, and unforgettable.", emoji: "🎬", watch: "https://www.amazon.com/s?k=Sid+and+Nancy+1986+film" },
  { title: "Repo Man", year: "1984", director: "Alex Cox", genre: "Sci-Fi / Punk", desc: "The ultimate cult punk film. Emilio Estevez repossesses cars in a paranoid, alien-infused LA. The Plugz and Iggy Pop on the soundtrack.", emoji: "🎬", watch: "https://www.amazon.com/s?k=Repo+Man+1984+film" },
  { title: "Suburbia", year: "1983", director: "Penelope Spheeris", genre: "Drama", desc: "Runaway teens form a punk squat in the LA suburbs. Raw, unpolished, and painfully authentic. Spheeris shot it like a documentary.", emoji: "🎬", watch: "https://www.amazon.com/s?k=Suburbia+1983+punk+film" },
  { title: "The Decline of Western Civilization", year: "1981", director: "Penelope Spheeris", genre: "Documentary / Drama", desc: "Part documentary, part narrative — Spheeris captures the LA punk scene in its rawest form. X, Black Flag, the Germs, and Circle Jerks all appear.", emoji: "🎬", watch: "https://www.amazon.com/s?k=Decline+Western+Civilization+1981" },
  { title: "SLC Punk!", year: "1998", director: "James Merendino", genre: "Comedy / Drama", desc: "Two punk outsiders navigate Salt Lake City in 1985. Funny, heartfelt, and surprisingly deep on what punk identity actually means.", emoji: "🎬", watch: "https://www.amazon.com/s?k=SLC+Punk+1998" },
  { title: "Green Room", year: "2015", director: "Jeremy Saulnier", genre: "Thriller", desc: "A punk band accidentally witnesses a murder at a neo-Nazi venue. Brutal, tense, and unexpectedly moving. Patrick Stewart is terrifying.", emoji: "🎬", watch: "https://www.amazon.com/s?k=Green+Room+2015+film" },
];

const PUNK_SHORT_FILMS = [
  { title: "The Filth and the Fury Clips", year: "1977", director: "Various", genre: "Archive Footage", desc: "Raw TV appearances and street interviews from the height of UK punk. The Bill Grundy incident. The chaos. The realness.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=sex+pistols+1977+tv+appearances" },
  { title: "Punk in London", year: "1977", director: "Wolfgang Büld", genre: "Documentary Short", desc: "German filmmaker Wolfgang Büld captured the London punk scene at its peak in summer 1977. Intimate street-level footage of the movement.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=Punk+in+London+1977+Wolfgang+Buld" },
  { title: "DOA: A Right of Passage", year: "1980", director: "Lech Kowalski", genre: "Concert Film", desc: "Sex Pistols US tour footage plus interviews with punk figures. Raw, chaotic, and essential. The American punk dream collapsing in real time.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=DOA+Right+of+Passage+1980+punk" },
  { title: "The Clash: Westway to the World", year: "2000", director: "Don Letts", genre: "Short Documentary", desc: "Don Letts' intimate portrait of The Clash. Band members reflect on their rise, politics, and legacy. Honest and deeply moving.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=Clash+Westway+to+the+World" },
  { title: "Afro-Punk Short Films", year: "2003", director: "James Spooner", genre: "Documentary Short", desc: "Short films exploring Black identity in the punk and hardcore scene. The foundation for the Afropunk Festival and movement.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=Afropunk+documentary+James+Spooner" },
  { title: "CBGB & OMFUG: The Early Years", year: "Various", director: "Various", genre: "Archive", desc: "Archival footage and fan films from the legendary Bowery venue. The Ramones, Television, Blondie — in their natural habitat.", emoji: "🎞️", watch: "https://www.youtube.com/results?search_query=CBGB+early+footage+punk+1970s" },
];

const PUNK_DOCUMENTARIES = [
  { title: "The Filth and the Fury", year: "2000", director: "Julien Temple", genre: "Documentary", desc: "The definitive Sex Pistols documentary, told entirely by the band themselves. Corrects the myths. Essential viewing.", emoji: "🎥", watch: "https://www.amazon.com/s?k=The+Filth+and+the+Fury+documentary" },
  { title: "American Hardcore", year: "2006", director: "Paul Rachman", genre: "Documentary", desc: "Based on Steven Blush's book — interviews with Black Flag, Minor Threat, Bad Brains, and dozens more. The hardcore story finally told properly.", emoji: "🎥", watch: "https://www.amazon.com/s?k=American+Hardcore+2006+documentary" },
  { title: "Afropunk", year: "2003", director: "James Spooner", genre: "Documentary", desc: "Explores Black identity within the punk and hardcore scene. Sparked a global movement and the Afropunk Festival. Groundbreaking.", emoji: "🎥", watch: "https://www.amazon.com/s?k=Afropunk+documentary+2003" },
  { title: "The Punk Singer", year: "2013", director: "Sini Anderson", genre: "Documentary", desc: "The story of Kathleen Hanna — Bikini Kill, Le Tigre, and Riot Grrrl. Honest, inspiring, and infuriating in the best way.", emoji: "🎥", watch: "https://www.amazon.com/s?k=The+Punk+Singer+documentary+Kathleen+Hanna" },
  { title: "End of the Century: The Story of the Ramones", year: "2003", director: "Jim Fields & Michael Gramaglia", genre: "Documentary", desc: "The full Ramones story — dysfunction, genius, tragedy. One of the greatest rock documentaries ever made.", emoji: "🎥", watch: "https://www.amazon.com/s?k=End+of+Century+Ramones+documentary" },
  { title: "The Decline of Western Civilization", year: "1981", director: "Penelope Spheeris", genre: "Documentary", desc: "The essential LA punk document. X, Black Flag, Germs, Fear — all captured raw in their prime. Spheeris never flinched.", emoji: "🎥", watch: "https://www.amazon.com/s?k=Decline+Western+Civilization+documentary" },
  { title: "Gimme Danger", year: "2016", director: "Jim Jarmusch", genre: "Documentary", desc: "Jim Jarmusch's love letter to Iggy Pop and the Stooges — punk's primal ancestors. Beautiful, funny, and essential pre-punk history.", emoji: "🎥", watch: "https://www.amazon.com/s?k=Gimme+Danger+Iggy+Pop+documentary" },
  { title: "Salad Days: A Decade of Punk in Washington DC", year: "2014", director: "Scott Crawford", genre: "Documentary", desc: "The DC hardcore story — Minor Threat, Bad Brains, Fugazi, and the straight edge movement told by the people who built it.", emoji: "🎥", watch: "https://www.amazon.com/s?k=Salad+Days+DC+punk+documentary" },
];

const GALLERY_PROMPTS = [
  { prompt: "punk rock concert crowd moshing stage lights dramatic dark atmosphere", alt: "Punk show" },
  { prompt: "studded leather punk jacket spikes patches close up detail photography", alt: "Studded leather jacket" },
  { prompt: "electric guitar close up distortion pedals dark moody punk rock aesthetic", alt: "Guitar close up" },
  { prompt: "punk rock band performing on stage dramatic lighting crowd energy", alt: "Band on stage" },
  { prompt: "punk fashion mohawk hair colorful spikes street style portrait", alt: "Punk style portrait" },
  { prompt: "vintage vinyl records punk albums underground record store aesthetic", alt: "Vinyl records" },
  { prompt: "punk zine collage cut and paste typography anarchy symbols photocopied", alt: "Punk zine" },
  { prompt: "Dr Martens boots worn leather laces punk fashion street photography", alt: "Dr Martens boots" },
];

const PUNK_PHOTOGRAPHERS = [
  {
    name: "Joe Strummer & Pennie Smith",
    era: "1976–1982",
    known: "The Clash",
    bio: "Pennie Smith's iconic shot of Paul Simonon smashing his bass at the Palladium became one of rock photography's most defining images — used on the London Calling cover. Her work captured punk's raw physicality better than almost anyone.",
    emoji: "📷",
    gallery: "https://www.gettyimages.com/search/2/image?phrase=pennie+smith+punk",
  },
  {
    name: "Bob Gruen",
    era: "1970s–present",
    known: "New York Punk Scene",
    bio: "New York's premier rock photographer. Gruen documented the CBGB era from inside — the Ramones, Blondie, New York Dolls, and countless others. His images define what early American punk looked like.",
    emoji: "📸",
    gallery: "https://www.bobgruen.com",
  },
  {
    name: "Roberta Bayley",
    era: "1975–1982",
    known: "CBGB Scene",
    bio: "The door person at CBGB who became one of punk's most important photographers. Shot the Ramones' debut album cover. Her intimate access produced some of the most honest images of the early punk scene.",
    emoji: "🎞️",
    gallery: "https://www.gettyimages.com/search/2/image?phrase=roberta+bayley+punk",
  },
  {
    name: "Dennis Morris",
    era: "1976–1980",
    known: "Sex Pistols / Jamaican Reggae",
    bio: "Started photographing Bob Marley at 13, then became the Sex Pistols' official photographer at 16. His images of the Pistols and the early UK punk scene are unmatched in their intimacy and raw energy.",
    emoji: "📷",
    gallery: "https://www.dennismorris.com",
  },
  {
    name: "Glen E. Friedman",
    era: "1978–present",
    known: "Hardcore / Skateboarding",
    bio: "Documented the birth of both hardcore punk and skateboarding. His photos of Black Flag, Minor Threat, Bad Brains, and the Beastie Boys defined the visual language of American hardcore. Pure DIY ethos.",
    emoji: "📸",
    gallery: "https://www.burningflags.com",
  },
  {
    name: "Virginia Turbett",
    era: "1976–1984",
    known: "UK Punk Scene",
    bio: "One of the few women photographing the UK punk scene from the inside. Turbett's shots of The Clash, Buzzcocks, and Siouxsie capture the fashion and fury of punk's first wave with remarkable intimacy.",
    emoji: "🎞️",
    gallery: "https://www.gettyimages.com/search/2/image?phrase=virginia+turbett+punk",
  },
];

const PUNK_PHOTO_GALLERIES = [
  { name: "Getty Images — Punk Archive", desc: "Vast archive of professional punk photography spanning 1976 to present. Thousands of images from both UK and US scenes.", url: "https://www.gettyimages.com/search/2/image?phrase=punk+rock+1970s", emoji: "🖼️" },
  { name: "Bob Gruen Photography", desc: "The official site of New York's greatest rock photographer. Decades of punk, rock, and street photography.", url: "https://www.bobgruen.com", emoji: "📷" },
  { name: "Glen E. Friedman — Burning Flags", desc: "Hardcore punk and skateboarding photography from one of the scene's most important visual chroniclers.", url: "https://www.burningflags.com", emoji: "🔥" },
  { name: "Dennis Morris Official", desc: "Sex Pistols, Bob Marley, and UK punk era photography from the teenager who was there for all of it.", url: "https://www.dennismorris.com", emoji: "📸" },
  { name: "Punk77 Photo Archive", desc: "Fan-curated archive of UK punk photography from 1976–1979. Raw, real, and priceless historical documentation.", url: "https://www.punk77.co.uk", emoji: "🎞️" },
  { name: "CBGB Photo Archives", desc: "Images from the legendary New York venue that launched American punk. Artists, crowds, and chaos from the Bowery.", url: "https://www.gettyimages.com/search/2/image?phrase=cbgb+punk", emoji: "🏚️" },
];

// Punk Chatbot Component
function PunkChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Oi! I'm SID — your punk culture expert. Ask me anything about punk history, bands, subgenres, fashion, DIY, Christian punk, documentaries... whatever you want to know. 🤘" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMessage = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // Only send role/content to API, exclude the greeting from history
      const apiMessages = newMessages
        .filter((m, i) => !(i === 0 && m.role === "assistant"))
        .map(m => ({ role: m.role, content: m.content }));

      const response = await fetch("/api/punk-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "Something went wrong. Try again in a sec. ⚡" }]);
    }
    setLoading(false);
  }

  const SUGGESTIONS = [
    "Best hardcore bands of the 80s?",
    "What is straight edge?",
    "Difference between Oi! and street punk?",
    "Best punk documentaries?",
    "Christian punk bands to know?",
    "How do I build a battle jacket?",
  ];

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">S</div>
              <div>
                <div className="chat-name">SID</div>
                <div className="chat-status">● Punk Culture Expert</div>
              </div>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role === "user" ? "chat-msg-user" : "chat-msg-bot"}`}>
                {msg.role === "assistant" && <div className="chat-msg-avatar">S</div>}
                <div className="chat-msg-bubble">{msg.content}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg chat-msg-bot">
                <div className="chat-msg-avatar">S</div>
                <div className="chat-msg-bubble chat-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} className="chat-suggestion" onClick={() => { setInput(s); }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-row">
            <input
              className="chat-input"
              type="text"
              placeholder="Ask SID anything about punk..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
            />
            <button className="chat-send" onClick={sendMessage} disabled={loading || !input.trim()}>
              ▶
            </button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button className={`chat-fab ${open ? "chat-fab-open" : ""}`} onClick={() => setOpen(o => !o)}>
        {open ? "✕" : "🤘"}
        {!open && <span className="chat-fab-label">ASK SID</span>}
      </button>
    </>
  );
}

// Gallery Image Component — static by default, AI on demand
function GalleryImage({ prompt, alt, span, useAI }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const seed = useRef(Math.floor(Math.random() * 999999));

  // Punk culture specific images - concert/music/alternative themed
  const staticImages = [
    { src: "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Concert crowd moshing" },
    { src: "https://images.pexels.com/photos/1626481/pexels-photo-1626481.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Punk show energy" },
    { src: "https://images.pexels.com/photos/1327878/pexels-photo-1327878.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Band performing live" },
    { src: "https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Stage lights and crowd" },
    { src: "https://images.pexels.com/photos/1477166/pexels-photo-1477166.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Guitarist shredding" },
    { src: "https://images.pexels.com/photos/1644616/pexels-photo-1644616.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Underground show" },
    { src: "https://images.pexels.com/photos/995301/pexels-photo-995301.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Guitar detail" },
    { src: "https://images.pexels.com/photos/761963/pexels-photo-761963.jpeg?auto=compress&cs=tinysrgb&w=800", caption: "Live music atmosphere" },
  ];

  const imgIndex = GALLERY_PROMPTS.findIndex(g => g.prompt === prompt);
  const staticEntry = staticImages[imgIndex >= 0 ? imgIndex % staticImages.length : 0];
  const staticSrc = staticEntry.src;

  useEffect(() => {
    if (!useAI) return;
    let cancelled = false;
    async function fetchImage() {
      setLoading(true);
      try {
        const response = await fetch("/api/generate-image", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, seed: seed.current }),
        });
        if (!response.ok) throw new Error("Failed");
        const blob = await response.blob();
        if (!cancelled) { setImgSrc(URL.createObjectURL(blob)); setLoading(false); }
      } catch (e) {
        if (!cancelled) { setError(true); setLoading(false); }
      }
    }
    fetchImage();
    return () => { cancelled = true; };
  }, [useAI, prompt]);

  const displaySrc = imgSrc || staticSrc;

  return (
    <div className="gallery-item" style={span ? { gridColumn: `span ${span}` } : {}}>
      {loading && (
        <div className="gallery-placeholder">
          <div className="gallery-spinner" />
          <span>Generating...</span>
        </div>
      )}
      {!loading && (
        <>
          <img src={displaySrc} alt={alt} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div className="gallery-overlay" />
        </>
      )}
    </div>
  );
}
function DIYWorkshop() {
  const [openCard, setOpenCard] = useState(null);
  const [filter, setFilter] = useState("ALL");

  const difficulties = ["ALL", "BEGINNER", "INTERMEDIATE"];
  const filtered = filter === "ALL" ? DIY_PROJECTS : DIY_PROJECTS.filter(p => p.difficulty === filter);

  return (
    <div>
      <div className="diy-filter-bar">
        {difficulties.map(d => (
          <button key={d} className={`diy-filter-btn ${filter === d ? "active" : ""}`} onClick={() => setFilter(d)}>
            {d}
          </button>
        ))}
      </div>

      <div className="diy-projects-grid">
        {filtered.map((project, i) => {
          const isOpen = openCard === i;
          return (
            <div key={i} className="diy-card">
              <div className="diy-card-header" onClick={() => setOpenCard(isOpen ? null : i)}>
                <div className="diy-card-emoji">{project.emoji}</div>
                <div className="diy-card-meta">
                  <div className={`diy-difficulty ${project.difficulty}`}>{project.difficulty}</div>
                </div>
              </div>
              <div className="diy-card-title" onClick={() => setOpenCard(isOpen ? null : i)} style={{cursor:"pointer"}}>{project.title}</div>
              <div className="diy-card-stats">
                <div className="diy-stat">TIME<span>{project.time}</span></div>
                <div className="diy-stat">COST<span>{project.cost}</span></div>
              </div>

              <div className={`diy-card-body ${isOpen ? "open" : ""}`}>
                <div className="diy-tools-list">
                  <div className="diy-tools-label">// YOU'LL NEED</div>
                  {project.tools.map((t, j) => <span key={j} className="diy-tool-chip">{t}</span>)}
                </div>
                <div className="diy-steps-label">// STEPS</div>
                {project.steps.map((step, j) => (
                  <div key={j} className="diy-step">
                    <div className="diy-step-num">{j + 1}</div>
                    <div className="diy-step-text">{step}</div>
                  </div>
                ))}
                <div className="diy-tip">{project.tips}</div>
              </div>

              <button className="diy-toggle-btn" onClick={() => setOpenCard(isOpen ? null : i)}>
                {isOpen ? "▲ COLLAPSE" : "▼ EXPAND TUTORIAL"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="punk-divider"><span>// THE ESSENTIAL DIY TOOLKIT //</span></div>
      <div className="diy-tools-essentials">
        {DIY_TOOLS_ESSENTIALS.map((tool, i) => (
          <div key={i} className="diy-tool-card">
            <div className="diy-tool-emoji">{tool.emoji}</div>
            <div>
              <div className="diy-tool-name">{tool.name}</div>
              <div className="diy-tool-use">{tool.use}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Show Finder Component
function ShowFinder() {
  const [location, setLocation] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function findShows() {
    if (!location.trim()) return;
    setLoading(true);
    setResults(null);
    try {
      const response = await fetch("/api/find-shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location }),
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([{ venue: "Search Error", band: "", genre: "", vibe: data.error || "Could not find shows. Try a nearby city.", tip: "" }]);
      }
    } catch (e) {
      setResults([{ venue: "Search Error", band: "", genre: "", vibe: "Could not connect. Please try again.", tip: "" }]);
    }
    setLoading(false);
  }

  return (
    <div className="store-finder">
      <div className="finder-controls">
        <input
          type="text"
          placeholder="Enter your city or zip code..."
          value={location}
          onChange={e => setLocation(e.target.value)}
          onKeyDown={e => e.key === "Enter" && findShows()}
          className="finder-input"
        />
        <button onClick={findShows} className="finder-btn" disabled={loading}>
          {loading ? "SEARCHING..." : "FIND SHOWS"}
        </button>
      </div>

      {loading && (
        <div className="finder-loading">
          <div className="loading-bars">
            {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
          </div>
          <p>Scanning the underground...</p>
        </div>
      )}

      {results && (
        <div className="show-results">
          {results.map((show, i) => (
            <div key={i} className="show-card">
              <div className="show-header">
                <div>
                  <div className="show-band">{show.band}</div>
                  <div className="show-venue">📍 {show.venue}</div>
                </div>
                <span className="store-type-badge">{show.genre}</span>
              </div>
              <p className="store-reason">{show.vibe}</p>
              {show.tip && <p className="show-tip">💡 {show.tip}</p>}
            </div>
          ))}
        </div>
      )}

      {!results && !loading && (
        <div className="finder-placeholder">
          <div className="anarchy-symbol">🎸</div>
          <p>Enter your location to find punk shows and venues near you</p>
        </div>
      )}
    </div>
  );
}

// Music Feature Reader Component
function MusicReader({ track, onClose }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchFeature() {
      try {
        const response = await fetch("/api/generate-music", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: track.title, genre: track.genre, desc: track.desc }),
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        setContent(data);
      } catch (e) {
        setError("Could not load feature. Please try again.");
      }
      setLoading(false);
    }
    fetchFeature();
  }, [track]);

  return (
    <div className="article-reader-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="article-reader">
        <button className="article-reader-close" onClick={onClose}>✕ CLOSE</button>

        {loading && (
          <div className="article-reader-loading">
            <div className="loading-bars">
              {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
            </div>
            <p>Generating music feature...</p>
          </div>
        )}

        {error && <div className="article-reader-error">{error}</div>}

        {content && (
          <div className="article-reader-content">
            <div className="ar-category">{track.genre}</div>
            <h1 className="ar-headline">{content.headline || track.title}</h1>
            <p className="ar-standfirst">{content.standfirst}</p>
            <div className="ar-meta">
              <span>{track.emoji}</span>
              <span>Music Feature</span>
              <span>Insta Punk Mag</span>
            </div>
            <div className="ar-divider" />
            {content.body && content.body.split("\n\n").map((para, i) => {
              if (i === 2 && content.pullquote) {
                return (
                  <div key={i}>
                    <blockquote className="ar-pullquote">{content.pullquote}</blockquote>
                    <p className="ar-para">{para}</p>
                  </div>
                );
              }
              return <p key={i} className="ar-para">{para}</p>;
            })}
            {content.listenTo && (
              <div style={{marginTop:"1.5rem", padding:"1rem", background:"rgba(204,0,0,0.07)", borderLeft:"3px solid var(--red)"}}>
                <div className="diy-tools-label" style={{marginBottom:"0.5rem"}}>// LISTEN TO</div>
                {content.listenTo.map((item, i) => (
                  <a
                    key={i}
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display:"block", fontFamily:"'Share Tech Mono', monospace",
                      fontSize:"0.78rem", color:"var(--red)", marginBottom:"0.5rem",
                      textDecoration:"none", transition:"color 0.15s",
                    }}
                    onMouseOver={e => e.target.style.color = "#ff4444"}
                    onMouseOut={e => e.target.style.color = "var(--red)"}
                  >
                    ▶ {item}
                  </a>
                ))}
              </div>
            )}
            {content.tags && (
              <div className="ar-tags">
                {content.tags.map((tag, i) => <span key={i} className="ar-tag">#{tag}</span>)}
              </div>
            )}
            <div className="ar-kofi">
              <p className="ar-kofi-text">Enjoyed this feature? Help keep Insta Punk Mag alive and independent.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">
                ☕ BUY US A COFFEE ON KO-FI
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Women in Punk Show Finder
function WomenShowFinder() {
  const [location, setLocation] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function findShows() {
    if (!location.trim()) return;
    setLoading(true); setResults(null);
    try {
      const response = await fetch("/api/find-women-shows", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location }),
      });
      const data = await response.json();
      setResults(Array.isArray(data) ? data : [{ venue: "Search Error", band: "", genre: "", vibe: data.error || "Try a nearby city.", tip: "" }]);
    } catch (e) {
      setResults([{ venue: "Search Error", band: "", genre: "", vibe: "Could not connect. Please try again.", tip: "" }]);
    }
    setLoading(false);
  }

  return (
    <div className="store-finder">
      <div className="finder-controls">
        <input type="text" placeholder="Enter your city or zip code..." value={location}
          onChange={e => setLocation(e.target.value)} onKeyDown={e => e.key === "Enter" && findShows()}
          className="finder-input" style={{borderColor:"#ff6b9d"}} />
        <button onClick={findShows} className="finder-btn" disabled={loading}
          style={{background:"#b5005b"}}>{loading ? "SEARCHING..." : "FIND SHOWS"}</button>
      </div>
      {loading && (
        <div className="finder-loading">
          <div className="loading-bars">{[...Array(8)].map((_, i) => <span key={i} style={{animationDelay:`${i*0.1}s`, background:"#ff6b9d"}} />)}</div>
          <p>Finding the women who shred...</p>
        </div>
      )}
      {results && (
        <div className="show-results">
          {results.map((show, i) => (
            <div key={i} className="show-card" style={{borderLeftColor:"#ff6b9d"}}>
              <div className="show-header">
                <div>
                  <div className="show-band" style={{color:"#ff6b9d"}}>{show.band}</div>
                  <div className="show-venue">📍 {show.venue}</div>
                </div>
                <span className="store-type-badge" style={{color:"#ff6b9d"}}>{show.genre}</span>
              </div>
              <p className="store-reason">{show.vibe}</p>
              {show.tip && <p className="show-tip" style={{color:"#ff6b9d"}}>💡 {show.tip}</p>}
            </div>
          ))}
        </div>
      )}
      {!results && !loading && (
        <div className="finder-placeholder">
          <div className="anarchy-symbol" style={{color:"#ff6b9d"}}>♀</div>
          <p>Enter your location to find female-fronted punk shows near you</p>
        </div>
      )}
    </div>
  );
}

// Women in Punk Music Reader
function WomenMusicReader({ track, onClose }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchFeature() {
      try {
        const response = await fetch("/api/generate-women-music", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: track.title, genre: track.genre, desc: track.desc }),
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        setContent(data);
      } catch (e) { setError("Could not load feature. Please try again."); }
      setLoading(false);
    }
    fetchFeature();
  }, [track]);

  return (
    <div className="article-reader-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="article-reader" style={{borderTopColor:"#ff6b9d"}}>
        <button className="article-reader-close" onClick={onClose}>✕ CLOSE</button>
        {loading && (
          <div className="article-reader-loading">
            <div className="loading-bars">{[...Array(8)].map((_, i) => <span key={i} style={{animationDelay:`${i*0.1}s`, background:"#ff6b9d"}} />)}</div>
            <p>Generating feature...</p>
          </div>
        )}
        {error && <div className="article-reader-error">{error}</div>}
        {content && (
          <div className="article-reader-content">
            <div className="ar-category" style={{color:"#ff6b9d"}}>{track.genre}</div>
            <h1 className="ar-headline">{content.headline || track.title}</h1>
            <p className="ar-standfirst">{content.standfirst}</p>
            <div className="ar-meta"><span>{track.emoji}</span><span>Women in Punk</span><span>Insta Punk Mag</span></div>
            <div className="ar-divider" style={{background:"linear-gradient(90deg,#ff6b9d,transparent)"}} />
            {content.body && content.body.split("\n\n").map((para, i) => {
              if (i === 2 && content.pullquote) return (
                <div key={i}>
                  <blockquote className="ar-pullquote" style={{borderLeftColor:"#ff6b9d", background:"rgba(255,107,157,0.07)"}}>{content.pullquote}</blockquote>
                  <p className="ar-para">{para}</p>
                </div>
              );
              return <p key={i} className="ar-para">{para}</p>;
            })}
            {content.listenTo && (
              <div style={{marginTop:"1.5rem", padding:"1rem", background:"rgba(255,107,157,0.07)", borderLeft:"3px solid #ff6b9d"}}>
                <div className="diy-tools-label" style={{marginBottom:"0.5rem", color:"#ff6b9d"}}>// LISTEN TO</div>
                {content.listenTo.map((item, i) => (
                  <a key={i} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item)}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{display:"block", fontFamily:"'Share Tech Mono', monospace", fontSize:"0.78rem", color:"#ff6b9d", marginBottom:"0.5rem", textDecoration:"none"}}>
                    ▶ {item}
                  </a>
                ))}
              </div>
            )}
            {content.tags && <div className="ar-tags">{content.tags.map((tag, i) => <span key={i} className="ar-tag" style={{borderColor:"#ff6b9d", color:"#ff6b9d"}}>#{tag}</span>)}</div>}
            <div className="ar-kofi">
              <p className="ar-kofi-text">Enjoyed this feature? Help keep Insta Punk Mag alive and independent.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">☕ BUY US A COFFEE ON KO-FI</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Christian Show Finder Component
function ChristianShowFinder() {
  const [location, setLocation] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function findShows() {
    if (!location.trim()) return;
    setLoading(true);
    setResults(null);
    try {
      const response = await fetch("/api/find-christian-shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location }),
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([{ venue: "Search Error", band: "", genre: "", vibe: data.error || "Could not find shows. Try a nearby city.", tip: "" }]);
      }
    } catch (e) {
      setResults([{ venue: "Search Error", band: "", genre: "", vibe: "Could not connect. Please try again.", tip: "" }]);
    }
    setLoading(false);
  }

  return (
    <div className="store-finder">
      <div className="finder-controls">
        <input
          type="text"
          placeholder="Enter your city or zip code..."
          value={location}
          onChange={e => setLocation(e.target.value)}
          onKeyDown={e => e.key === "Enter" && findShows()}
          className="finder-input"
          style={{borderColor: "var(--christian-purple)"}}
        />
        <button onClick={findShows} className="finder-btn" disabled={loading}
          style={{background: "var(--christian-purple)"}}>
          {loading ? "SEARCHING..." : "FIND SHOWS"}
        </button>
      </div>

      {loading && (
        <div className="finder-loading">
          <div className="loading-bars">
            {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s`, background: "var(--christian-gold)" }} />)}
          </div>
          <p>Searching the faithful underground...</p>
        </div>
      )}

      {results && (
        <div className="show-results">
          {results.map((show, i) => (
            <div key={i} className="show-card" style={{borderLeftColor: "var(--christian-gold)"}}>
              <div className="show-header">
                <div>
                  <div className="show-band" style={{color: "var(--christian-gold)"}}>{show.band}</div>
                  <div className="show-venue">📍 {show.venue}</div>
                </div>
                <span className="store-type-badge" style={{color: "var(--christian-gold)"}}>{show.genre}</span>
              </div>
              <p className="store-reason">{show.vibe}</p>
              {show.tip && <p className="show-tip" style={{color: "var(--christian-gold)"}}>💡 {show.tip}</p>}
            </div>
          ))}
        </div>
      )}

      {!results && !loading && (
        <div className="finder-placeholder">
          <div className="anarchy-symbol" style={{color: "var(--christian-gold)"}}>✝️</div>
          <p>Enter your location to find Christian punk and hardcore shows near you</p>
        </div>
      )}
    </div>
  );
}

// Christian Music Feature Reader Component
function ChristianMusicReader({ track, onClose }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchFeature() {
      try {
        const response = await fetch("/api/generate-christian-music", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: track.title, genre: track.genre, desc: track.desc }),
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        setContent(data);
      } catch (e) {
        setError("Could not load feature. Please try again.");
      }
      setLoading(false);
    }
    fetchFeature();
  }, [track]);

  return (
    <div className="article-reader-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="article-reader" style={{borderTopColor: "var(--christian-gold)"}}>
        <button className="article-reader-close" onClick={onClose}>✕ CLOSE</button>

        {loading && (
          <div className="article-reader-loading">
            <div className="loading-bars">
              {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s`, background: "var(--christian-gold)" }} />)}
            </div>
            <p>Generating music feature...</p>
          </div>
        )}

        {error && <div className="article-reader-error">{error}</div>}

        {content && (
          <div className="article-reader-content">
            <div className="ar-category" style={{color: "var(--christian-gold)"}}>{track.genre}</div>
            <h1 className="ar-headline">{content.headline || track.title}</h1>
            <p className="ar-standfirst">{content.standfirst}</p>
            <div className="ar-meta">
              <span>{track.emoji}</span>
              <span>Music Feature</span>
              <span>Insta Punk Mag</span>
            </div>
            <div className="ar-divider" style={{background: "linear-gradient(90deg, var(--christian-gold), transparent)"}} />
            {content.body && content.body.split("\n\n").map((para, i) => {
              if (i === 2 && content.pullquote) {
                return (
                  <div key={i}>
                    <blockquote className="ar-pullquote" style={{borderLeftColor: "var(--christian-gold)", background: "rgba(201,168,76,0.07)"}}>{content.pullquote}</blockquote>
                    <p className="ar-para">{para}</p>
                  </div>
                );
              }
              return <p key={i} className="ar-para">{para}</p>;
            })}
            {content.listenTo && (
              <div style={{marginTop:"1.5rem", padding:"1rem", background:"rgba(201,168,76,0.07)", borderLeft:"3px solid var(--christian-gold)"}}>
                <div className="diy-tools-label" style={{marginBottom:"0.5rem", color: "var(--christian-gold)"}}>// LISTEN TO</div>
                {content.listenTo.map((item, i) => (
                  <a
                    key={i}
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(item)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display:"block", fontFamily:"'Share Tech Mono', monospace",
                      fontSize:"0.78rem", color:"var(--christian-gold)", marginBottom:"0.5rem",
                      textDecoration:"none", transition:"color 0.15s",
                    }}
                    onMouseOver={e => e.target.style.color = "#e8c96d"}
                    onMouseOut={e => e.target.style.color = "var(--christian-gold)"}
                  >
                    ▶ {item}
                  </a>
                ))}
              </div>
            )}
            {content.tags && (
              <div className="ar-tags">
                {content.tags.map((tag, i) => <span key={i} className="ar-tag"  style={{borderColor: "var(--christian-purple)", color: "var(--christian-gold)"}}>#{tag}</span>)}
              </div>
            )}
            <div className="ar-kofi">
              <p className="ar-kofi-text">Enjoyed this feature? Help keep Insta Punk Mag alive and independent.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">
                ☕ BUY US A COFFEE ON KO-FI
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Media Feature Reader Component
function MediaReader({ item, onClose }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchFeature() {
      try {
        const response = await fetch("/api/generate-media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: item.title,
            author: item.author || item.director || "",
            year: item.year,
            genre: item.genre,
            desc: item.desc,
            mediaType: item.mediaType,
          }),
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        setContent(data);
      } catch (e) {
        setError("Could not load feature. Please try again.");
      }
      setLoading(false);
    }
    fetchFeature();
  }, [item]);

  return (
    <div className="article-reader-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="article-reader">
        <button className="article-reader-close" onClick={onClose}>✕ CLOSE</button>

        {loading && (
          <div className="article-reader-loading">
            <div className="loading-bars">
              {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
            </div>
            <p>Generating feature...</p>
          </div>
        )}

        {error && <div className="article-reader-error">{error}</div>}

        {content && (
          <div className="article-reader-content">
            <div className="ar-category">{item.genre} · {item.year}</div>
            <h1 className="ar-headline">{content.headline || item.title}</h1>
            <p className="ar-standfirst">{content.standfirst}</p>
            <div className="ar-meta">
              <span>{item.emoji}</span>
              <span>{item.author || item.director || ""}</span>
              <span>Insta Punk Mag</span>
            </div>
            <div className="ar-divider" />
            {content.body && content.body.split("\n\n").map((para, i) => {
              if (i === 2 && content.pullquote) {
                return (
                  <div key={i}>
                    <blockquote className="ar-pullquote">{content.pullquote}</blockquote>
                    <p className="ar-para">{para}</p>
                  </div>
                );
              }
              return <p key={i} className="ar-para">{para}</p>;
            })}
            {content.whyItMatters && (
              <div style={{marginTop:"1.5rem", padding:"1rem", background:"rgba(245,196,0,0.07)", borderLeft:"3px solid var(--yellow)"}}>
                <div className="diy-tools-label" style={{marginBottom:"0.4rem"}}>// WHY IT MATTERS</div>
                <p style={{fontSize:"0.9rem", color:"#ccc", lineHeight:"1.65", fontWeight:"300"}}>{content.whyItMatters}</p>
              </div>
            )}
            {item.buy && (
              <div style={{marginTop:"1rem"}}>
                <a href={item.buy} target="_blank" rel="noopener noreferrer" className="finder-btn" style={{display:"inline-block", textDecoration:"none", marginRight:"0.75rem"}}>
                  📖 FIND THIS BOOK
                </a>
              </div>
            )}
            {item.watch && (
              <div style={{marginTop:"1rem"}}>
                <a href={item.watch} target="_blank" rel="noopener noreferrer" className="finder-btn" style={{display:"inline-block", textDecoration:"none"}}>
                  ▶ WATCH / FIND THIS
                </a>
              </div>
            )}
            {content.tags && (
              <div className="ar-tags">
                {content.tags.map((tag, i) => <span key={i} className="ar-tag">#{tag}</span>)}
              </div>
            )}
            <div className="ar-kofi">
              <p className="ar-kofi-text">Enjoyed this feature? Help keep Insta Punk Mag alive and independent.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">
                ☕ BUY US A COFFEE ON KO-FI
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Article Reader Component
function ArticleReader({ article, onClose }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const response = await fetch("/api/generate-article", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: article.title, category: article.category, excerpt: article.excerpt }),
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error);
        setContent(data);
      } catch (e) {
        setError("Could not load article. Please try again.");
      }
      setLoading(false);
    }
    fetchArticle();
  }, [article]);

  return (
    <div className="article-reader-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="article-reader">
        <button className="article-reader-close" onClick={onClose}>✕ CLOSE</button>

        {loading && (
          <div className="article-reader-loading">
            <div className="loading-bars">
              {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
            </div>
            <p>Generating article...</p>
          </div>
        )}

        {error && <div className="article-reader-error">{error}</div>}

        {content && (
          <div className="article-reader-content">
            <div className="ar-category">{article.category}</div>
            <h1 className="ar-headline">{content.headline || article.title}</h1>
            <p className="ar-standfirst">{content.standfirst}</p>
            <div className="ar-meta">
              <span>{article.emoji}</span>
              <span>{article.readTime}</span>
              <span>Insta Punk Mag</span>
            </div>
            <div className="ar-divider" />
            {content.body && content.body.split("\n\n").map((para, i) => {
              if (i === 2 && content.pullquote) {
                return (
                  <div key={i}>
                    <blockquote className="ar-pullquote">{content.pullquote}</blockquote>
                    <p className="ar-para">{para}</p>
                  </div>
                );
              }
              return <p key={i} className="ar-para">{para}</p>;
            })}
            {content.tags && (
              <div className="ar-tags">
                {content.tags.map((tag, i) => <span key={i} className="ar-tag">#{tag}</span>)}
              </div>
            )}
            <div className="ar-kofi">
              <p className="ar-kofi-text">Enjoyed this article? Help keep Insta Punk Mag alive and independent.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">
                ☕ BUY US A COFFEE ON KO-FI
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Store Finder Component
function StoreFinder() {
  const [location, setLocation] = useState("");
  const [storeType, setStoreType] = useState("all");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function findStores() {
    if (!location.trim()) return;
    setLoading(true);
    setResults(null);
    try {
      const response = await fetch("/api/find-stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, storeType }),
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setResults(data);
      } else if (data && data.error) {
        setResults([{ name: "Search Error", type: "Error", reason: data.error, items: "" }]);
      } else {
        setResults([{ name: "No Results", type: "Info", reason: "No stores found for that location. Try a nearby city name instead.", items: "" }]);
      }
    } catch (e) {
      setResults([{ name: "Search Error", type: "Error", reason: "Could not connect to the store finder. Please try again in a moment.", items: "" }]);
    }
    setLoading(false);
  }

  return (
    <div className="store-finder">
      <div className="finder-controls">
        <input
          type="text"
          placeholder="Enter your city or zip code..."
          value={location}
          onChange={e => setLocation(e.target.value)}
          onKeyDown={e => e.key === "Enter" && findStores()}
          className="finder-input"
        />
        <select value={storeType} onChange={e => setStoreType(e.target.value)} className="finder-select">
          <option value="all">All Store Types</option>
          <option value="mainstream">Punk / Alt Stores</option>
          <option value="thrift">Thrift & Vintage</option>
        </select>
        <button onClick={findStores} className="finder-btn" disabled={loading}>
          {loading ? "SEARCHING..." : "FIND STORES"}
        </button>
      </div>

      {loading && (
        <div className="finder-loading">
          <div className="loading-bars">
            {[...Array(8)].map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}
          </div>
          <p>Locating the underground...</p>
        </div>
      )}

      {results && (
        <div className="store-results">
          {results.map((store, i) => (
            <div key={i} className={`store-card store-card-${store.type?.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '')}`}>
              <div className="store-header">
                <span className="store-name">{store.name}</span>
                <span className="store-type-badge">{store.type}</span>
              </div>
              <p className="store-reason">{store.reason}</p>
              {store.items && <p className="store-items">📦 {store.items}</p>}
            </div>
          ))}
        </div>
      )}

      {!results && !loading && (
        <div className="finder-placeholder">
          <div className="anarchy-symbol">Ⓐ</div>
          <p>Enter your location to find punk shops, thrift stores, and vintage spots near you</p>
        </div>
      )}
    </div>
  );
}

export default function PunkHub() {
  const [activeSection, setActiveSection] = useState("HOME");
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [selectedChristianTrack, setSelectedChristianTrack] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selectedWomenTrack, setSelectedWomenTrack] = useState(null);
  const [selectedWomenArticle, setSelectedWomenArticle] = useState(null);

  const rotationBucket = useMemo(getMonthlyRotationBucket, []);
  const rotatedArticles = useMemo(() => rotateArray(ARTICLES, rotationBucket % ARTICLES.length), [rotationBucket]);
  const rotatedMusicCards = useMemo(() => rotateArray(NEW_MUSIC_CARDS, rotationBucket % NEW_MUSIC_CARDS.length), [rotationBucket]);
  const rotatedWomenArticles = useMemo(() => rotateArray(WOMEN_PUNK_ARTICLES, rotationBucket % WOMEN_PUNK_ARTICLES.length), [rotationBucket]);
  const rotatedBooks = useMemo(() => rotateArray(PUNK_BOOKS, rotationBucket % PUNK_BOOKS.length), [rotationBucket]);
  const rotatedFilms = useMemo(() => rotateArray(PUNK_FILMS, rotationBucket % PUNK_FILMS.length), [rotationBucket]);
  const rotatedShortFilms = useMemo(() => rotateArray(PUNK_SHORT_FILMS, rotationBucket % PUNK_SHORT_FILMS.length), [rotationBucket]);
  const rotatedDocumentaries = useMemo(() => rotateArray(PUNK_DOCUMENTARIES, rotationBucket % PUNK_DOCUMENTARIES.length), [rotationBucket]);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 200);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const pendingScrollRef = useRef(null);

  const scrollToSection = (sec, targetId = null) => {
    setActiveSection(sec);
    setMenuOpen(false);
    setMoreOpen(false);
    pendingScrollRef.current = targetId;
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // After the active section renders, scroll to any pending in-page target
  // (e.g. a quiz anchor) since its element only exists once the section is shown.
  useEffect(() => {
    const targetId = pendingScrollRef.current;
    if (!targetId) return;
    pendingScrollRef.current = null;
    requestAnimationFrame(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }, [activeSection]);

  return (
    <div className="punk-hub">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Special+Elite&family=Permanent+Marker&family=Oswald:wght@300;400;700&family=Share+Tech+Mono&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --black: #0a0a0a;
          --off-black: #111;
          --dark: #1a1a1a;
          --red: #cc0000;
          --red-hot: #ff1a1a;
          --yellow: #f5c400;
          --white: #f0ece2;
          --grey: #888;
          --mid: #333;
          --christian-gold: #c9a84c;
          --christian-purple: #4a1a6b;
        }

        body { background: var(--black); color: var(--white); font-family: 'Oswald', sans-serif; overflow-x: hidden; }

        .punk-hub { min-height: 100vh; background: var(--black); }

        /* === NOISE OVERLAY === */
        .punk-hub::before {
          content: '';
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none; z-index: 9999; opacity: 0.4;
        }

        /* === HEADER === */
        .punk-header {
          position: sticky; top: 0; z-index: 100;
          background: var(--black);
          border-bottom: 3px solid var(--red);
          padding: 0 1.5rem;
          display: flex; align-items: center; justify-content: space-between;
          gap: 1rem;
          box-shadow: 0 4px 30px rgba(204,0,0,0.4);
        }

        .site-logo {
          font-family: 'Permanent Marker', cursive;
          font-size: clamp(1.4rem, 4vw, 2.2rem);
          color: var(--white);
          letter-spacing: 2px;
          padding: 0.75rem 0;
          text-shadow: 3px 3px 0 var(--red), 5px 5px 0 rgba(204,0,0,0.3);
          white-space: nowrap;
          cursor: pointer;
        }
        .site-logo .sub { font-family: 'Share Tech Mono', monospace; font-size: 0.45em; color: var(--grey); display: block; margin-top: -4px; text-shadow: none; }

        .site-logo.glitch { animation: glitch 0.2s steps(2) forwards; }

        @keyframes glitch {
          0% { clip-path: inset(10% 0 70% 0); transform: translate(-4px, 0); }
          25% { clip-path: inset(50% 0 20% 0); transform: translate(4px, 0); color: var(--yellow); }
          50% { clip-path: inset(30% 0 40% 0); transform: translate(-2px, 0); }
          100% { clip-path: none; transform: translate(0,0); }
        }

        .punk-nav { display: flex; gap: 0; flex-wrap: wrap; }

        .nav-btn {
          background: none; border: none; color: var(--grey);
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.65rem; letter-spacing: 0.08em;
          padding: 1.1rem 0.7rem;
          cursor: pointer; position: relative;
          transition: color 0.15s;
          white-space: nowrap;
        }
        .nav-btn:hover, .nav-btn.active { color: var(--white); }
        .nav-btn.active::after {
          content: '';
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 3px; background: var(--red);
        }
        .nav-btn:hover::before {
          content: '//';
          position: absolute; left: -2px;
          color: var(--red); font-size: 0.6rem;
        }

        .more-dropdown { position: relative; display: inline-flex; }
        .more-trigger { display: inline-flex; align-items: center; }
        .more-list {
          display: none;
          position: absolute;
          top: calc(100% + 0.5rem);
          right: 0;
          min-width: 13rem;
          flex-direction: column;
          background: rgba(8, 8, 8, 0.98);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 0.75rem;
          box-shadow: 0 20px 35px rgba(0, 0, 0, 0.35);
          overflow: hidden;
          z-index: 50;
        }
        .more-dropdown.open .more-list { display: flex; }
        .more-list .nav-btn {
          width: 100%;
          justify-content: flex-start;
          border-radius: 0;
          border: none;
          padding: 0.9rem 1rem;
          background: transparent;
        }
        .more-list .nav-btn:hover,
        .more-list .nav-btn.active { background: rgba(255, 59, 59, 0.18); }

        .quiz-card {
          background: rgba(20, 20, 20, 0.96);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 1rem;
          padding: 1.5rem;
          margin: 2rem 0;
          max-width: 100%;
        }
        .quiz-headline {
          font-family: 'Share Tech Mono', monospace;
          color: var(--red);
          letter-spacing: 0.25em;
          font-size: 0.75rem;
          margin-bottom: 0.5rem;
          text-transform: uppercase;
        }
        .quiz-copy {
          color: rgba(255, 255, 255, 0.82);
          margin-bottom: 1.25rem;
          line-height: 1.6;
        }
        .quiz-question {
          margin-bottom: 1rem;
        }
        .quiz-question-title {
          font-size: 0.95rem;
          margin-bottom: 0.75rem;
          color: #f5f5f5;
        }
        .quiz-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .quiz-option {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: rgba(255, 255, 255, 0.92);
          border-radius: 0.75rem;
          padding: 0.95rem 1rem;
          text-align: left;
          cursor: pointer;
          transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;
        }
        .quiz-option:hover {
          transform: translateY(-1px);
          background: rgba(255, 255, 255, 0.08);
        }
        .quiz-option.active {
          background: rgba(204, 0, 0, 0.2);
          border-color: var(--red);
        }
        .quiz-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-top: 1.25rem;
        }
        .quiz-submit,
        .quiz-reset {
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          color: var(--white);
          padding: 0.9rem 1.25rem;
          border-radius: 0.75rem;
          cursor: pointer;
          transition: background 0.18s ease, border-color 0.18s ease;
        }
        .quiz-submit:hover,
        .quiz-reset:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.22);
        }
        .quiz-submit:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .quiz-result {
          margin-top: 1.75rem;
          padding-top: 1.25rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .quiz-result-title {
          font-size: 1.05rem;
          margin-bottom: 0.65rem;
          color: #ffffff;
        }
        .quiz-poll-title {
          margin-top: 1rem;
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          color: var(--red);
          text-transform: uppercase;
          margin-bottom: 0.75rem;
        }
        .quiz-panel {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 1rem;
          padding: 1rem 1.15rem;
          margin: 1.5rem 0;
          display: grid;
          gap: 0.55rem;
        }
        .quiz-panel-label {
          color: var(--red);
          font-size: 0.75rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .quiz-panel-value {
          font-size: 1.5rem;
          color: #fff;
          font-weight: 700;
        }
        .quiz-panel-copy {
          color: rgba(255, 255, 255, 0.72);
          line-height: 1.55;
        }
        .quiz-poll-summary {
          margin-bottom: 1.5rem;
        }
        .quiz-poll {
          display: grid;
          gap: 0.75rem;
        }
        .section-cta {
          margin: 1.25rem 0 0;
        }
        .quiz-jump-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.8rem 1.2rem;
          background: var(--red);
          color: var(--white);
          border-radius: 999px;
          border: none;
          text-decoration: none;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.75rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          transition: background 0.15s, transform 0.15s;
        }
        .quiz-jump-button:hover {
          background: var(--red-hot);
          transform: translateY(-1px);
        }

        .poll-row {
          display: grid;
          grid-template-columns: auto 1fr auto;
          gap: 0.75rem;
          align-items: center;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.85);
        }
        .poll-bar {
          background: rgba(255, 255, 255, 0.08);
          border-radius: 999px;
          height: 0.8rem;
          overflow: hidden;
        }
        .poll-fill {
          background: var(--red);
          height: 100%;
        }

        .hamburger { display: none; background: none; border: 2px solid var(--red); color: var(--red); padding: 0.3rem 0.6rem; font-size: 1.2rem; cursor: pointer; }

        @media (max-width: 768px) {
          .punk-nav { display: none; }
          .punk-nav.open { display: flex; flex-direction: column; position: absolute; top: 100%; left: 0; right: 0; background: var(--off-black); border-bottom: 3px solid var(--red); z-index: 200; }
          .hamburger { display: block; }
          .nav-btn { padding: 0.8rem 1.5rem; border-bottom: 1px solid var(--mid); }
          .more-dropdown { width: 100%; }
          .more-dropdown.open .more-list {
            position: static;
            border: none;
            box-shadow: none;
            background: transparent;
            padding: 0;
          }
          .more-dropdown.open .more-list .nav-btn {
            padding-left: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          }
          .more-dropdown.open .more-list .nav-btn:last-child {
            border-bottom: none;
          }
          .quiz-options {
            grid-template-columns: 1fr;
          }
          .quiz-option {
            width: 100%;
          }
        }

        /* === HERO === */
        .hero {
          min-height: 80vh;
          background: var(--black);
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          text-align: center; padding: 4rem 1.5rem;
          position: relative; overflow: hidden;
        }

        .hero::before {
          content: '';
          position: absolute; inset: 0;
          pointer-events: none;
          background:
            repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(204,0,0,0.03) 30px, rgba(204,0,0,0.03) 31px),
            repeating-linear-gradient(90deg, transparent, transparent 30px, rgba(204,0,0,0.03) 30px, rgba(204,0,0,0.03) 31px);
        }

        .hero-anarchy {
          font-size: clamp(6rem, 20vw, 14rem);
          line-height: 1;
          color: transparent;
          -webkit-text-stroke: 2px var(--red);
          font-family: 'Permanent Marker', cursive;
          animation: pulse-border 3s ease-in-out infinite;
          position: relative; z-index: 1;
        }

        @keyframes pulse-border {
          0%, 100% { -webkit-text-stroke-color: var(--red); }
          50% { -webkit-text-stroke-color: var(--yellow); }
        }

        .hero-title {
          font-family: 'Special Elite', cursive;
          font-size: clamp(2.5rem, 8vw, 6rem);
          line-height: 0.9;
          text-transform: uppercase;
          margin: 0.5rem 0;
          position: relative; z-index: 1;
        }
        .hero-title em { color: var(--red); font-style: normal; }

        .hero-sub {
          font-family: 'Share Tech Mono', monospace;
          font-size: clamp(0.75rem, 2vw, 1rem);
          color: var(--grey);
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin-top: 1.5rem;
          position: relative; z-index: 1;
        }

        .hero-ctas { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; margin-top: 2.5rem; position: relative; z-index: 1; }
        .hero-quiz-links { display: flex; gap: 0.75rem; flex-wrap: wrap; justify-content: center; margin-top: 1rem; position: relative; z-index: 1; }

        .cta-btn {
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase;
          padding: 0.8rem 2rem;
          cursor: pointer; border: none;
          transition: all 0.15s;
        }
        .cta-primary { background: var(--red); color: var(--white); }
        .cta-primary:hover { background: var(--red-hot); transform: translate(-2px, -2px); box-shadow: 4px 4px 0 var(--yellow); }
        .cta-secondary { background: transparent; color: var(--white); border: 2px solid var(--white); }
        .cta-secondary:hover { background: var(--white); color: var(--black); }

        .diagonal-tape {
          position: absolute; top: 0; right: 0;
          width: 300px; height: 300px;
          pointer-events: none;
          background: repeating-linear-gradient(-45deg, var(--red) 0, var(--red) 2px, transparent 2px, transparent 20px);
          opacity: 0.08;
        }

        /* === SECTION WRAPPER === */
        .section-wrap { max-width: 1100px; margin: 0 auto; padding: 4rem 1.5rem; }

        .section-title {
          font-family: 'Special Elite', cursive;
          font-size: clamp(2rem, 5vw, 3.5rem);
          text-transform: uppercase;
          margin-bottom: 0.5rem;
          position: relative; display: inline-block;
        }
        .section-title::after {
          content: '';
          display: block; height: 4px;
          background: linear-gradient(90deg, var(--red), var(--yellow), transparent);
          margin-top: 0.3rem;
        }

        .section-sub {
          font-family: 'Share Tech Mono', monospace;
          color: var(--grey); font-size: 0.8rem;
          letter-spacing: 0.15em; margin-bottom: 3rem;
        }

        /* === TIMELINE === */
        .timeline { position: relative; padding-left: 2rem; }
        .timeline::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: linear-gradient(to bottom, var(--red), var(--yellow)); }

        .timeline-item { position: relative; margin-bottom: 2.5rem; padding-left: 1.5rem; }
        .timeline-item::before {
          content: '';
          position: absolute; left: -2.4rem; top: 0.4rem;
          width: 12px; height: 12px; background: var(--red);
          transform: rotate(45deg);
        }

        .timeline-year { font-family: 'Share Tech Mono', monospace; color: var(--yellow); font-size: 0.85rem; letter-spacing: 0.1em; }
        .timeline-event { font-family: 'Special Elite', cursive; font-size: 1.3rem; margin: 0.2rem 0; }
        .timeline-detail { color: #aaa; font-weight: 300; font-size: 0.95rem; line-height: 1.6; }

        /* === BAND GRID === */
        .band-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }

        .band-card {
          background: var(--dark);
          border: 1px solid var(--mid);
          border-top: 3px solid var(--red);
          padding: 1.5rem;
          transition: transform 0.15s, border-color 0.15s;
          position: relative; overflow: hidden;
        }
        .band-card::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(204,0,0,0.05) 0%, transparent 60%);
        }
        .band-card:hover { transform: translateY(-4px); border-color: var(--red-hot); }

        .band-name { font-family: 'Special Elite', cursive; font-size: 1.4rem; color: var(--red); }
        .band-era { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--yellow); letter-spacing: 0.1em; margin: 0.2rem 0; }
        .band-genre { font-size: 0.75rem; color: var(--grey); margin-bottom: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; }
        .band-desc { font-size: 0.9rem; color: #ccc; line-height: 1.6; font-weight: 300; }

        /* === FASHION === */
        .fashion-section { margin-bottom: 3rem; }
        .fashion-category { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; letter-spacing: 0.2em; color: var(--yellow); text-transform: uppercase; border-left: 3px solid var(--yellow); padding-left: 0.75rem; margin-bottom: 1.2rem; }

        .fashion-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.75rem; }

        .fashion-item {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 1.2rem; display: flex; gap: 1rem; align-items: flex-start;
          transition: background 0.15s;
        }
        .fashion-item:hover { background: #222; }
        .fashion-icon { font-size: 2rem; flex-shrink: 0; }
        .fashion-name { font-family: 'Special Elite', cursive; font-size: 1.05rem; margin-bottom: 0.3rem; }
        .fashion-desc { font-size: 0.82rem; color: #aaa; line-height: 1.5; font-weight: 300; }

        /* === STORE FINDER === */
        .store-finder { }
        .finder-controls { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 2rem; }

        .finder-input {
          flex: 1; min-width: 200px;
          background: var(--dark); border: 2px solid var(--mid);
          color: var(--white); padding: 0.9rem 1.2rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.9rem;
          outline: none; transition: border-color 0.15s;
        }
        .finder-input:focus { border-color: var(--red); }
        .finder-input::placeholder { color: var(--grey); }

        .finder-select {
          background: var(--dark); border: 2px solid var(--mid);
          color: var(--white); padding: 0.9rem 1rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.8rem;
          outline: none; cursor: pointer;
        }

        .finder-btn {
          background: var(--red); color: var(--white); border: none;
          padding: 0.9rem 1.8rem;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; transition: background 0.15s;
          white-space: nowrap;
        }
        .finder-btn:hover:not(:disabled) { background: var(--red-hot); }
        .finder-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .finder-loading { text-align: center; padding: 3rem; }
        .loading-bars { display: flex; gap: 4px; justify-content: center; margin-bottom: 1rem; }
        .loading-bars span {
          display: block; width: 4px; height: 40px;
          background: var(--red);
          animation: bar-bounce 0.8s ease-in-out infinite alternate;
        }
        @keyframes bar-bounce { from { transform: scaleY(0.2); } to { transform: scaleY(1); } }
        .finder-loading p { font-family: 'Share Tech Mono', monospace; color: var(--grey); font-size: 0.85rem; letter-spacing: 0.1em; }

        .finder-placeholder { text-align: center; padding: 4rem 2rem; border: 2px dashed var(--mid); }
        .anarchy-symbol { font-size: 4rem; color: var(--red); opacity: 0.4; margin-bottom: 1rem; }
        .finder-placeholder p { color: var(--grey); font-family: 'Share Tech Mono', monospace; font-size: 0.85rem; line-height: 1.7; }

        .store-results { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }

        .store-card {
          background: var(--dark); border: 1px solid var(--mid);
          border-left: 4px solid var(--red);
          padding: 1.3rem;
        }
        .store-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.6rem; flex-wrap: wrap; }
        .store-name { font-family: 'Special Elite', cursive; font-size: 1.15rem; }
        .store-type-badge {
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.6rem; letter-spacing: 0.08em;
          background: var(--mid); color: var(--yellow);
          padding: 0.2rem 0.5rem; white-space: nowrap;
        }
        .store-reason { font-size: 0.88rem; color: #ccc; line-height: 1.6; margin-bottom: 0.5rem; font-weight: 300; }
        .store-items { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; color: var(--grey); }

        /* === ARTICLES === */
        .article-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.2rem; }

        .article-card {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 1.5rem; cursor: pointer;
          transition: transform 0.15s, border-color 0.15s;
          position: relative; overflow: hidden;
        }
        .article-card::after {
          content: '→ READ MORE';
          position: absolute; bottom: 1.5rem; right: 1.5rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.65rem;
          color: var(--red); letter-spacing: 0.1em; opacity: 0;
          transition: opacity 0.15s;
        }
        .article-card:hover { transform: translateY(-4px); border-color: var(--grey); }
        .article-card:hover::after { opacity: 1; }

        .article-emoji { font-size: 2.5rem; margin-bottom: 0.75rem; display: block; }
        .article-category { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.15em; color: var(--yellow); text-transform: uppercase; margin-bottom: 0.4rem; }
        .article-title { font-family: 'Special Elite', cursive; font-size: 1.25rem; margin-bottom: 0.7rem; line-height: 1.3; }
        .article-excerpt { font-size: 0.88rem; color: #bbb; line-height: 1.7; font-weight: 300; margin-bottom: 1rem; }
        .article-read-time { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); }

        /* === CHRISTIAN PUNK === */
        .christian-section { background: linear-gradient(135deg, var(--off-black) 0%, #150a1e 100%); border: 2px solid var(--christian-purple); padding: 2.5rem; margin-bottom: 2rem; }

        .christian-intro { font-size: 1rem; color: #ccc; line-height: 1.8; font-weight: 300; max-width: 700px; margin-bottom: 2.5rem; border-left: 3px solid var(--christian-gold); padding-left: 1.25rem; }

        .christian-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }

        .christian-card {
          background: rgba(74,26,107,0.2); border: 1px solid var(--christian-purple);
          border-top: 3px solid var(--christian-gold);
          padding: 1.3rem;
          transition: transform 0.15s;
        }
        .christian-card:hover { transform: translateY(-3px); }
        .christian-band-name { font-family: 'Special Elite', cursive; font-size: 1.15rem; color: var(--christian-gold); margin-bottom: 0.2rem; }
        .christian-genre { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: #a87fd0; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.6rem; }
        .christian-note { font-size: 0.87rem; color: #ccc; line-height: 1.6; font-weight: 300; }

        .christian-values {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 0.75rem; margin-top: 2rem;
        }
        .value-chip {
          background: rgba(201,168,76,0.1); border: 1px solid var(--christian-gold);
          padding: 0.8rem 1rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.75rem;
          color: var(--christian-gold); letter-spacing: 0.05em;
          text-align: center;
        }

        /* === GALLERY === */
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-template-rows: repeat(2, 200px);
          gap: 0.5rem;
        }

        @media (max-width: 600px) {
          .gallery-grid { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 150px); }
        }

        .gallery-item {
          overflow: hidden; position: relative; cursor: pointer;
        }
        .gallery-item:nth-child(1) { grid-column: span 2; grid-row: span 1; }
        .gallery-item:nth-child(5) { grid-column: span 2; }

        .gallery-item img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.4s, filter 0.4s;
          filter: grayscale(40%) contrast(1.1);
        }
        .gallery-item:hover img { transform: scale(1.06); filter: grayscale(0%) contrast(1.2); }
        .gallery-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(204,0,0,0.4), transparent);
          opacity: 0; transition: opacity 0.3s;
        }
        .gallery-item:hover .gallery-overlay { opacity: 1; }

        .video-section { margin-top: 2rem; }
        .video-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }

        .video-embed {
          aspect-ratio: 16/9; background: var(--dark); border: 1px solid var(--mid);
          display: flex; align-items: center; justify-content: center;
          flex-direction: column; gap: 1rem; cursor: pointer;
          position: relative; overflow: hidden;
          transition: border-color 0.15s;
        }
        .video-embed:hover { border-color: var(--red); }
        .video-play { font-size: 3rem; color: var(--red); }
        .video-title { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; color: var(--grey); text-align: center; padding: 0 1rem; letter-spacing: 0.05em; }

        /* === HOME FEATURED === */
        .home-featured { margin-bottom: 3rem; }
        .home-featured-label { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.25em; color: var(--red); margin-bottom: 1rem; }
        .home-featured-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1rem; }
        @media (max-width: 700px) { .home-featured-grid { grid-template-columns: 1fr; } }
        .home-feat-main {
          background: linear-gradient(135deg, #1a0010, #0d000a);
          border: 1px solid rgba(255,107,157,0.3); border-left: 4px solid #ff6b9d;
          padding: 2rem; display: flex; flex-direction: column; justify-content: space-between;
          transition: transform 0.15s;
        }
        .home-feat-main:hover { transform: translateY(-4px); }
        .home-feat-tag { font-family: 'Share Tech Mono', monospace; font-size: 0.62rem; letter-spacing: 0.2em; color: #ff6b9d; margin-bottom: 0.75rem; }
        .home-feat-title { font-family: 'Special Elite', cursive; font-size: clamp(1.8rem, 4vw, 2.8rem); color: var(--white); margin-bottom: 1rem; line-height: 1.1; }
        .home-feat-desc { font-size: 0.9rem; color: #ccc; line-height: 1.75; font-weight: 300; margin-bottom: 1.5rem; flex: 1; }
        .home-feat-cta { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; letter-spacing: 0.15em; color: #ff6b9d; }
        .home-feat-side { display: flex; flex-direction: column; gap: 0.75rem; }
        .home-feat-card {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 1rem 1.2rem; cursor: pointer;
          transition: border-color 0.15s, transform 0.15s;
          flex: 1;
        }
        .home-feat-card:hover { border-color: var(--red); transform: translateX(4px); }
        .home-feat-card-label { font-family: 'Special Elite', cursive; font-size: 1rem; margin-bottom: 0.3rem; }
        .home-feat-card-sub { font-size: 0.8rem; color: var(--grey); line-height: 1.5; font-weight: 300; }

        .home-articles-preview { display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 2rem; }
        .home-article-chip {
          display: flex; align-items: center; gap: 1rem;
          background: var(--dark); border: 1px solid var(--mid);
          padding: 0.9rem 1.2rem; cursor: pointer;
          transition: border-color 0.15s, transform 0.15s;
        }
        .home-article-chip:hover { border-color: var(--red); transform: translateX(4px); }
        .home-chip-emoji { font-size: 1.6rem; flex-shrink: 0; }
        .home-chip-category { font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; letter-spacing: 0.15em; color: var(--yellow); text-transform: uppercase; margin-bottom: 0.2rem; }
        .home-chip-title { font-family: 'Special Elite', cursive; font-size: 1.05rem; }
        .home-chip-arrow { font-family: 'Share Tech Mono', monospace; color: var(--red); margin-left: auto; flex-shrink: 0; font-size: 1rem; }
        .home-see-all {
          background: none; border: 1px solid var(--mid); color: var(--grey);
          font-family: 'Share Tech Mono', monospace; font-size: 0.72rem;
          letter-spacing: 0.15em; padding: 0.7rem; cursor: pointer;
          transition: all 0.15s; text-align: center;
        }
        .home-see-all:hover { border-color: var(--red); color: var(--white); }

        .home-kofi-strip {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 1rem;
          border: 1px solid rgba(255,94,91,0.3); padding: 1.5rem 2rem;
          margin-top: 2rem; background: rgba(255,94,91,0.05);
        }
        .home-kofi-text { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; color: var(--grey); letter-spacing: 0.08em; line-height: 1.6; }

        /* === GALLERY FIX — static images, no AI on load === */
        .sid-page { padding-bottom: 2rem; }

        .sid-hero {
          display: grid; grid-template-columns: 280px 1fr; gap: 3rem;
          align-items: center; margin-bottom: 3rem;
        }
        @media (max-width: 700px) { .sid-hero { grid-template-columns: 1fr; justify-items: center; } }

        /* === SID ROBOT === */
        .sid-robot {
          display: flex; flex-direction: column; align-items: center;
          position: relative; animation: sid-bob 3s ease-in-out infinite;
          filter: drop-shadow(0 0 20px rgba(204,0,0,0.4));
        }
        @keyframes sid-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }

        .sid-robot-antenna {
          width: 4px; height: 30px; background: var(--grey);
          margin-bottom: -2px; position: relative;
        }
        .sid-antenna-ball {
          width: 12px; height: 12px; background: var(--red);
          border-radius: 50%; position: absolute; top: -6px; left: -4px;
          animation: sid-blink-antenna 1.5s ease-in-out infinite;
          box-shadow: 0 0 8px var(--red);
        }
        @keyframes sid-blink-antenna { 0%,100% { opacity: 1; } 50% { opacity: 0.2; } }

        .sid-mohawk {
          position: absolute; top: -18px; left: 50%; transform: translateX(-50%);
          display: flex; gap: 3px; align-items: flex-end;
        }
        .sid-spike {
          width: 8px; background: var(--red);
          border-radius: 4px 4px 0 0;
          animation: sid-spike-pulse 2s ease-in-out infinite alternate;
        }
        .sid-spike:nth-child(1), .sid-spike:nth-child(5) { height: 16px; }
        .sid-spike:nth-child(2), .sid-spike:nth-child(4) { height: 24px; }
        .sid-spike:nth-child(3) { height: 30px; }
        @keyframes sid-spike-pulse { from { opacity: 0.7; } to { opacity: 1; filter: drop-shadow(0 0 4px var(--red)); } }

        .sid-robot-head {
          width: 120px; height: 100px;
          background: linear-gradient(135deg, #2a2a2a, #1a1a1a);
          border: 3px solid var(--mid);
          border-radius: 8px;
          position: relative; display: flex;
          flex-direction: column; align-items: center; justify-content: center;
          gap: 8px;
        }

        .sid-robot-eyes { display: flex; gap: 16px; }
        .sid-eye {
          width: 28px; height: 28px;
          background: #000; border: 2px solid var(--grey);
          border-radius: 4px; display: flex; align-items: center; justify-content: center;
          overflow: hidden;
        }
        .sid-pupil {
          width: 12px; height: 16px; background: var(--red);
          border-radius: 2px;
          animation: sid-eye-move 4s ease-in-out infinite;
        }
        @keyframes sid-eye-move { 0%,40%,100% { transform: translateX(0); } 20% { transform: translateX(-4px); } 60% { transform: translateX(4px); } }

        .sid-robot-mouth {
          width: 70px; height: 16px;
          background: #000; border: 2px solid var(--grey);
          border-radius: 2px; overflow: hidden;
          display: flex; align-items: center; justify-content: center;
        }
        .sid-mouth-teeth { display: flex; gap: 2px; }
        .sid-tooth { width: 7px; height: 10px; background: var(--white); border-radius: 0 0 2px 2px; }

        .sid-safety-pin {
          position: absolute; top: 8px; right: 8px;
          width: 3px; height: 16px; background: var(--grey);
          border-radius: 2px;
        }
        .sid-safety-pin::before {
          content: ''; position: absolute; top: -4px; left: -3px;
          width: 8px; height: 8px; border: 2px solid var(--grey);
          border-radius: 50%;
        }

        .sid-robot-body {
          width: 140px; height: 120px;
          background: linear-gradient(135deg, #222, #111);
          border: 3px solid var(--mid);
          border-radius: 6px; margin-top: 4px;
          position: relative; display: flex;
          flex-direction: column; align-items: center; justify-content: center; gap: 8px;
        }

        .sid-chest-panel {
          display: flex; gap: 8px; align-items: center;
        }
        .sid-chest-light {
          width: 12px; height: 12px; border-radius: 50%;
          border: 2px solid var(--mid);
        }
        .sid-light-1 { background: var(--red); animation: sid-light-blink 1.2s ease-in-out infinite; box-shadow: 0 0 6px var(--red); }
        .sid-light-2 { background: var(--yellow); animation: sid-light-blink 1.2s ease-in-out infinite 0.4s; box-shadow: 0 0 6px var(--yellow); }
        .sid-light-3 { background: #4caf50; animation: sid-light-blink 1.2s ease-in-out infinite 0.8s; box-shadow: 0 0 6px #4caf50; }
        @keyframes sid-light-blink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

        .sid-chest-badge {
          font-family: 'Share Tech Mono', monospace; font-size: 0.7rem;
          color: var(--red); letter-spacing: 0.2em;
          border: 1px solid var(--red); padding: 0.2rem 0.5rem;
        }

        .sid-studs {
          display: flex; flex-wrap: wrap; gap: 5px; justify-content: center;
          width: 80px;
        }
        .sid-stud {
          width: 8px; height: 8px; background: var(--grey);
          transform: rotate(45deg);
        }

        .sid-robot-arms {
          display: flex; justify-content: space-between;
          width: 180px; margin-top: -80px; position: relative; z-index: -1;
        }
        .sid-arm {
          width: 24px; height: 70px;
          background: linear-gradient(135deg, #222, #111);
          border: 2px solid var(--mid); border-radius: 4px;
        }
        .sid-arm-left { border-radius: 4px 4px 4px 12px; }
        .sid-arm-right { border-radius: 4px 4px 12px 4px; }
        .sid-hand { font-size: 1.2rem; text-align: center; margin-top: 48px; }

        .sid-robot-legs {
          display: flex; gap: 12px; margin-top: 4px;
        }
        .sid-leg {
          width: 36px; height: 50px;
          background: linear-gradient(135deg, #222, #111);
          border: 2px solid var(--mid); border-radius: 4px;
        }
        .sid-boot {
          width: 44px; height: 18px;
          background: #111; border: 2px solid var(--grey);
          border-radius: 0 4px 4px 0; margin-top: 32px; margin-left: -4px;
        }

        /* === SID INTRO === */
        .sid-intro-tag { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); letter-spacing: 0.2em; margin-bottom: 0.75rem; }
        .sid-intro-name {
          font-family: 'Permanent Marker', cursive;
          font-size: clamp(3.5rem, 8vw, 6rem);
          color: var(--white); line-height: 1;
          text-shadow: 4px 4px 0 var(--red);
        }
        .sid-intro-name span { color: var(--red); }
        .sid-intro-full { font-family: 'Share Tech Mono', monospace; font-size: 0.8rem; color: var(--yellow); letter-spacing: 0.2em; text-transform: uppercase; margin: 0.5rem 0 1.25rem; }
        .sid-intro-bio { font-size: 1rem; color: #ccc; line-height: 1.8; font-weight: 300; margin-bottom: 1.5rem; max-width: 520px; }

        .sid-launch-btn {
          background: var(--red); color: var(--white); border: none;
          font-family: 'Share Tech Mono', monospace; font-size: 0.85rem;
          letter-spacing: 0.15em; padding: 0.9rem 2rem;
          cursor: pointer; transition: all 0.15s;
          display: inline-block;
        }
        .sid-launch-btn:hover { background: var(--red-hot); transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--yellow); }
        .sid-launch-btn-big { font-size: 1rem; padding: 1.1rem 3rem; }

        /* === SID KNOWLEDGE === */
        .sid-knowledge-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.85rem; margin-bottom: 2rem; }
        .sid-knowledge-card {
          background: var(--dark); border: 1px solid var(--mid);
          border-top: 3px solid var(--red);
          padding: 1.2rem; transition: transform 0.15s;
        }
        .sid-knowledge-card:hover { transform: translateY(-3px); }
        .sid-knowledge-icon { font-size: 1.8rem; margin-bottom: 0.5rem; }
        .sid-knowledge-title { font-family: 'Special Elite', cursive; font-size: 1.05rem; margin-bottom: 0.4rem; }
        .sid-knowledge-desc { font-size: 0.82rem; color: #aaa; line-height: 1.6; font-weight: 300; }

        /* === SID QUESTIONS === */
        .sid-questions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.6rem; margin-bottom: 2rem; }
        .sid-question-chip {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 0.75rem 1rem; cursor: pointer;
          font-size: 0.85rem; color: #ccc; line-height: 1.5;
          transition: all 0.15s; display: flex; gap: 0.5rem; align-items: flex-start;
        }
        .sid-question-chip:hover { border-color: var(--red); color: var(--white); background: #1f1f1f; }
        .sid-q-arrow { color: var(--red); flex-shrink: 0; font-family: 'Share Tech Mono', monospace; }

        /* === SID ORIGIN === */
        .sid-origin { display: grid; grid-template-columns: 1fr 280px; gap: 2rem; margin-bottom: 2rem; }
        @media (max-width: 700px) { .sid-origin { grid-template-columns: 1fr; } }
        .sid-origin-text p { font-size: 0.95rem; color: #ccc; line-height: 1.8; font-weight: 300; margin-bottom: 1rem; }
        .sid-origin-text strong { color: var(--white); font-weight: 600; }
        .sid-origin-facts { background: var(--dark); border: 1px solid var(--mid); border-top: 3px solid var(--grey); padding: 1.2rem; align-self: start; }
        .sid-fact-label { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: var(--grey); letter-spacing: 0.15em; margin-bottom: 0.75rem; display: block; }
        .sid-fact-row { display: flex; justify-content: space-between; gap: 1rem; padding: 0.4rem 0; border-bottom: 1px solid var(--mid); font-size: 0.8rem; }
        .sid-fact-label-item { font-family: 'Share Tech Mono', monospace; font-size: 0.68rem; color: var(--grey); white-space: nowrap; }
        .sid-fact-val { color: #ccc; text-align: right; font-size: 0.8rem; }

        /* === SID CTA === */
        .sid-cta-block { text-align: center; padding: 3rem; border: 2px dashed var(--mid); margin-top: 2rem; }
        .sid-cta-text { font-family: 'Special Elite', cursive; font-size: clamp(1.5rem, 4vw, 2.5rem); margin-bottom: 1.5rem; }

        /* === MEET SID NAV CARD === */
        .chat-fab {
          position: fixed; bottom: 2rem; right: 2rem; z-index: 400;
          background: var(--red); color: var(--white);
          border: none; cursor: pointer;
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.85rem 1.2rem;
          font-family: 'Share Tech Mono', monospace;
          font-size: 1.2rem;
          box-shadow: 0 4px 20px rgba(204,0,0,0.5);
          transition: all 0.2s;
        }
        .chat-fab:hover { background: var(--red-hot); transform: translateY(-2px); box-shadow: 0 6px 25px rgba(204,0,0,0.6); }
        .chat-fab-open { padding: 0.85rem 1.1rem; }
        .chat-fab-label { font-size: 0.7rem; letter-spacing: 0.12em; }

        .chat-window {
          position: fixed; bottom: 6rem; right: 2rem; z-index: 400;
          width: 360px; max-width: calc(100vw - 2rem);
          background: var(--off-black);
          border: 1px solid var(--mid);
          border-top: 3px solid var(--red);
          box-shadow: 0 8px 40px rgba(0,0,0,0.6);
          display: flex; flex-direction: column;
          max-height: 520px;
        }

        .chat-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.85rem 1rem;
          border-bottom: 1px solid var(--mid);
          background: var(--dark);
        }
        .chat-header-info { display: flex; align-items: center; gap: 0.75rem; }
        .chat-avatar {
          width: 2.2rem; height: 2.2rem;
          background: var(--red); color: var(--white);
          font-family: 'Permanent Marker', cursive;
          font-size: 1rem; display: flex; align-items: center; justify-content: center;
        }
        .chat-name { font-family: 'Special Elite', cursive; font-size: 1.1rem; }
        .chat-status { font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: #6dca6d; letter-spacing: 0.08em; }
        .chat-close { background: none; border: none; color: var(--grey); font-size: 1rem; cursor: pointer; padding: 0.25rem; transition: color 0.15s; }
        .chat-close:hover { color: var(--white); }

        .chat-messages {
          flex: 1; overflow-y: auto; padding: 1rem;
          display: flex; flex-direction: column; gap: 0.85rem;
          scrollbar-width: thin; scrollbar-color: var(--mid) transparent;
        }

        .chat-msg { display: flex; gap: 0.5rem; align-items: flex-start; }
        .chat-msg-user { flex-direction: row-reverse; }
        .chat-msg-avatar {
          width: 1.8rem; height: 1.8rem; flex-shrink: 0;
          background: var(--red); color: var(--white);
          font-family: 'Permanent Marker', cursive; font-size: 0.85rem;
          display: flex; align-items: center; justify-content: center;
        }
        .chat-msg-bubble {
          max-width: 80%; padding: 0.65rem 0.9rem;
          font-size: 0.87rem; line-height: 1.65; font-weight: 300;
        }
        .chat-msg-bot .chat-msg-bubble { background: var(--dark); border: 1px solid var(--mid); color: #ccc; }
        .chat-msg-user .chat-msg-bubble { background: var(--red); color: var(--white); }

        .chat-typing { display: flex; gap: 0.3rem; align-items: center; padding: 0.75rem 1rem; }
        .chat-typing span {
          width: 6px; height: 6px; background: var(--grey);
          border-radius: 50%; animation: typing-bounce 1s ease-in-out infinite;
        }
        .chat-typing span:nth-child(2) { animation-delay: 0.2s; }
        .chat-typing span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typing-bounce { 0%, 100% { transform: translateY(0); opacity: 0.4; } 50% { transform: translateY(-4px); opacity: 1; } }

        .chat-suggestions {
          padding: 0.5rem 1rem 0;
          display: flex; flex-wrap: wrap; gap: 0.4rem;
          border-top: 1px solid var(--mid);
        }
        .chat-suggestion {
          background: none; border: 1px solid var(--mid);
          color: var(--grey); padding: 0.3rem 0.6rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.62rem;
          letter-spacing: 0.05em; cursor: pointer;
          transition: all 0.15s;
        }
        .chat-suggestion:hover { border-color: var(--red); color: var(--white); }

        .chat-input-row {
          display: flex; border-top: 1px solid var(--mid);
          padding: 0.65rem;  gap: 0.5rem;
        }
        .chat-input {
          flex: 1; background: var(--dark); border: 1px solid var(--mid);
          color: var(--white); padding: 0.55rem 0.85rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.8rem;
          outline: none; transition: border-color 0.15s;
        }
        .chat-input:focus { border-color: var(--red); }
        .chat-input::placeholder { color: var(--grey); }
        .chat-send {
          background: var(--red); border: none; color: var(--white);
          padding: 0.55rem 0.9rem; font-size: 0.9rem;
          cursor: pointer; transition: background 0.15s;
        }
        .chat-send:hover:not(:disabled) { background: var(--red-hot); }
        .chat-send:disabled { opacity: 0.5; cursor: not-allowed; }

        /* === MEDIA CARDS === */
        .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.1rem; margin-bottom: 2rem; }
        .media-card {
          background: var(--dark); border: 1px solid var(--mid);
          border-top: 3px solid var(--red);
          padding: 1.3rem; cursor: pointer;
          transition: transform 0.15s, border-color 0.15s;
          position: relative; overflow: hidden;
        }
        .media-card:hover { transform: translateY(-4px); }
        .media-card:hover::after { content: '→ READ FEATURE'; position: absolute; bottom: 1rem; right: 1rem; font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: var(--red); letter-spacing: 0.1em; }
        .media-card-emoji { font-size: 2rem; margin-bottom: 0.5rem; display: block; }
        .media-card-year { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: var(--yellow); letter-spacing: 0.12em; margin-bottom: 0.2rem; }
        .media-card-genre { font-family: 'Share Tech Mono', monospace; font-size: 0.62rem; color: var(--grey); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.4rem; }
        .media-card-title { font-family: 'Special Elite', cursive; font-size: 1.2rem; line-height: 1.25; margin-bottom: 0.3rem; }
        .media-card-author { font-family: 'Share Tech Mono', monospace; font-size: 0.68rem; color: var(--grey); margin-bottom: 0.6rem; }
        .media-card-desc { font-size: 0.85rem; color: #bbb; line-height: 1.65; font-weight: 300; }

        /* === PHOTOGRAPHERS === */
        .photographer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.2rem; margin-bottom: 2rem; }
        .photographer-card {
          background: var(--dark); border: 1px solid var(--mid);
          border-top: 3px solid var(--white);
          padding: 1.5rem;
          transition: transform 0.15s, border-top-color 0.15s;
        }
        .photographer-card:hover { transform: translateY(-4px); border-top-color: var(--red); }
        .photographer-emoji { font-size: 2rem; margin-bottom: 0.75rem; display: block; }
        .photographer-name { font-family: 'Special Elite', cursive; font-size: 1.3rem; margin-bottom: 0.25rem; }
        .photographer-era { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: var(--yellow); letter-spacing: 0.12em; margin-bottom: 0.2rem; }
        .photographer-known { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: var(--grey); letter-spacing: 0.08em; margin-bottom: 0.75rem; text-transform: uppercase; }
        .photographer-bio { font-size: 0.88rem; color: #ccc; line-height: 1.7; font-weight: 300; margin-bottom: 1rem; }
        .photographer-link {
          display: inline-block;
          font-family: 'Share Tech Mono', monospace; font-size: 0.7rem;
          letter-spacing: 0.1em; color: var(--red);
          text-decoration: none; border-bottom: 1px solid var(--red);
          padding-bottom: 0.1rem; transition: color 0.15s, border-color 0.15s;
        }
        .photographer-link:hover { color: var(--white); border-color: var(--white); }

        .photo-gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .photo-gallery-card {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 1.3rem; text-decoration: none; color: var(--white);
          display: block; transition: transform 0.15s, border-color 0.15s;
          position: relative; overflow: hidden;
        }
        .photo-gallery-card::after { content: '→ VISIT GALLERY'; position: absolute; bottom: 1rem; right: 1rem; font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: var(--red); letter-spacing: 0.1em; opacity: 0; transition: opacity 0.15s; }
        .photo-gallery-card:hover { transform: translateY(-3px); border-color: var(--grey); }
        .photo-gallery-card:hover::after { opacity: 1; }
        .photo-gallery-emoji { font-size: 2rem; margin-bottom: 0.5rem; display: block; }
        .photo-gallery-name { font-family: 'Special Elite', cursive; font-size: 1.1rem; margin-bottom: 0.4rem; }
        .photo-gallery-desc { font-size: 0.83rem; color: #aaa; line-height: 1.6; font-weight: 300; }

        /* === WOMEN IN PUNK === */
        .wip-hero { background: linear-gradient(135deg, #1a0010 0%, #0a0a0a 100%); border: 1px solid rgba(255,107,157,0.2); border-left: 4px solid #ff6b9d; padding: 2.5rem; margin-bottom: 3rem; position: relative; overflow: hidden; }
        .wip-hero::before { content: '♀'; position: absolute; right: 2rem; top: 50%; transform: translateY(-50%); font-size: 8rem; color: rgba(255,107,157,0.06); line-height: 1; pointer-events: none; }
        .wip-hero-label { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.25em; color: #ff6b9d; margin-bottom: 0.75rem; }
        .wip-hero-title { font-family: 'Special Elite', cursive; font-size: clamp(2rem, 5vw, 3.5rem); color: var(--white); margin-bottom: 1rem; line-height: 1.1; }
        .wip-hero-title span { color: #ff6b9d; }
        .wip-hero-text { font-size: 1rem; color: #ccc; line-height: 1.8; font-weight: 300; max-width: 680px; }
        .wip-timeline { position: relative; padding-left: 2rem; margin-bottom: 2rem; }
        .wip-timeline::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: linear-gradient(to bottom, #ff6b9d, #b5005b); }
        .wip-timeline-item { position: relative; margin-bottom: 2rem; padding-left: 1.5rem; }
        .wip-timeline-item::before { content: ''; position: absolute; left: -2.4rem; top: 0.4rem; width: 12px; height: 12px; background: #ff6b9d; border-radius: 50%; }
        .wip-timeline-year { font-family: 'Share Tech Mono', monospace; color: #ff6b9d; font-size: 0.8rem; letter-spacing: 0.1em; }
        .wip-timeline-event { font-family: 'Special Elite', cursive; font-size: 1.2rem; margin: 0.2rem 0; }
        .wip-timeline-detail { color: #aaa; font-size: 0.92rem; line-height: 1.65; font-weight: 300; }
        .wip-band-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.1rem; margin-bottom: 2rem; }
        .wip-band-card { background: var(--dark); border: 1px solid rgba(255,107,157,0.15); border-top: 3px solid #ff6b9d; padding: 1.4rem; cursor: pointer; transition: transform 0.15s; position: relative; overflow: hidden; }
        .wip-band-card:hover { transform: translateY(-4px); border-color: rgba(255,107,157,0.5); }
        .wip-band-card:hover::after { content: '→ READ FEATURE'; position: absolute; bottom: 1rem; right: 1rem; font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: #ff6b9d; letter-spacing: 0.1em; }
        .wip-band-emoji { font-size: 2rem; margin-bottom: 0.5rem; display: block; }
        .wip-band-name { font-family: 'Special Elite', cursive; font-size: 1.3rem; color: var(--white); margin-bottom: 0.2rem; }
        .wip-band-meta { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: #ff6b9d; letter-spacing: 0.1em; margin-bottom: 0.6rem; }
        .wip-band-desc { font-size: 0.87rem; color: #bbb; line-height: 1.65; font-weight: 300; }
        .wip-legend-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .wip-legend-card { background: linear-gradient(135deg, rgba(181,0,91,0.08), transparent); border: 1px solid rgba(255,107,157,0.15); padding: 1.3rem; transition: transform 0.15s; }
        .wip-legend-card:hover { transform: translateY(-3px); }
        .wip-legend-emoji { font-size: 1.8rem; margin-bottom: 0.5rem; display: block; }
        .wip-legend-name { font-family: 'Special Elite', cursive; font-size: 1.15rem; color: var(--white); margin-bottom: 0.15rem; }
        .wip-legend-role { font-family: 'Share Tech Mono', monospace; font-size: 0.62rem; color: #ff6b9d; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 0.3rem; }
        .wip-legend-years { font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: var(--grey); margin-bottom: 0.6rem; }
        .wip-legend-desc { font-size: 0.83rem; color: #aaa; line-height: 1.6; font-weight: 300; }
        .wip-article-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.1rem; margin-bottom: 2rem; }
        .wip-article-card { background: var(--dark); border: 1px solid rgba(255,107,157,0.12); padding: 1.4rem; cursor: pointer; transition: transform 0.15s, border-color 0.15s; }
        .wip-article-card:hover { transform: translateY(-4px); border-color: rgba(255,107,157,0.4); }
        .wip-article-emoji { font-size: 2.2rem; margin-bottom: 0.6rem; display: block; }
        .wip-article-category { font-family: 'Share Tech Mono', monospace; font-size: 0.62rem; letter-spacing: 0.15em; color: #ff6b9d; text-transform: uppercase; margin-bottom: 0.35rem; }
        .wip-article-title { font-family: 'Special Elite', cursive; font-size: 1.2rem; margin-bottom: 0.5rem; line-height: 1.3; }
        .wip-article-excerpt { font-size: 0.86rem; color: #bbb; line-height: 1.65; font-weight: 300; margin-bottom: 0.75rem; }
        .wip-article-read { font-family: 'Share Tech Mono', monospace; font-size: 0.68rem; color: var(--grey); }
        .wip-manifesto { background: linear-gradient(135deg, #1a0010, #0d000a); border: 2px solid #ff6b9d; padding: 2rem; margin: 2rem 0; position: relative; }
        .wip-manifesto::before { content: '♀'; position: absolute; top: -0.9rem; left: 1.5rem; background: var(--black); padding: 0 0.5rem; font-size: 1.4rem; color: #ff6b9d; }
        .wip-manifesto-text { font-family: 'Special Elite', cursive; font-size: clamp(1rem, 2.5vw, 1.4rem); line-height: 1.65; color: var(--white); }
        .wip-manifesto-attr { font-family: 'Share Tech Mono', monospace; font-size: 0.72rem; color: rgba(255,107,157,0.6); margin-top: 1rem; letter-spacing: 0.1em; }

        /* === SHOW RESULTS === */
        .show-card { background: var(--dark); border: 1px solid var(--mid); border-left: 4px solid var(--yellow); padding: 1.3rem; }
        .show-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.6rem; flex-wrap: wrap; }
        .show-band { font-family: 'Special Elite', cursive; font-size: 1.2rem; margin-bottom: 0.2rem; }
        .show-venue { font-family: 'Share Tech Mono', monospace; font-size: 0.72rem; color: var(--grey); letter-spacing: 0.05em; }
        .show-tip { font-family: 'Share Tech Mono', monospace; font-size: 0.72rem; color: var(--yellow); margin-top: 0.5rem; }

        .new-music-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .new-music-card {
          background: var(--dark); border: 1px solid var(--mid);
          border-top: 3px solid var(--yellow);
          padding: 1.3rem; cursor: pointer;
          transition: transform 0.15s, border-color 0.15s;
          position: relative; overflow: hidden;
        }
        .new-music-card:hover { transform: translateY(-4px); border-top-color: var(--red); }
        .new-music-card:hover::after { content: '→ READ FEATURE'; position: absolute; bottom: 1rem; right: 1rem; font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; color: var(--red); letter-spacing: 0.1em; }
        .new-music-emoji { font-size: 2rem; margin-bottom: 0.5rem; display: block; }
        .new-music-genre { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.15em; color: var(--yellow); text-transform: uppercase; margin-bottom: 0.4rem; }
        .new-music-title { font-family: 'Special Elite', cursive; font-size: 1.3rem; margin-bottom: 0.5rem; }
        .new-music-desc { font-size: 0.87rem; color: #bbb; line-height: 1.65; font-weight: 300; }

        /* === DIY SECTION === */
        .diy-section-header {
          display: flex; align-items: center; gap: 1rem;
          margin-bottom: 2rem;
        }
        .diy-badge {
          background: var(--yellow); color: var(--black);
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.65rem; letter-spacing: 0.15em;
          padding: 0.3rem 0.7rem; font-weight: bold;
        }

        .diy-filter-bar {
          display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 2rem;
        }
        .diy-filter-btn {
          background: var(--dark); border: 1px solid var(--mid);
          color: var(--grey); padding: 0.45rem 1rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.7rem;
          letter-spacing: 0.08em; text-transform: uppercase;
          cursor: pointer; transition: all 0.15s;
        }
        .diy-filter-btn:hover, .diy-filter-btn.active {
          background: var(--red); border-color: var(--red); color: var(--white);
        }

        .diy-projects-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.2rem; margin-bottom: 3rem;
        }

        .diy-card {
          background: var(--dark);
          border: 1px solid var(--mid);
          border-top: 3px solid var(--yellow);
          overflow: hidden;
          transition: transform 0.15s, border-color 0.15s;
        }
        .diy-card:hover { transform: translateY(-4px); }

        .diy-card-header {
          padding: 1.3rem 1.3rem 0.8rem;
          cursor: pointer; display: flex; justify-content: space-between; align-items: flex-start;
        }
        .diy-card-emoji { font-size: 2.2rem; line-height: 1; }
        .diy-card-meta { text-align: right; }
        .diy-difficulty {
          font-family: 'Share Tech Mono', monospace; font-size: 0.6rem;
          letter-spacing: 0.12em; padding: 0.2rem 0.5rem;
          display: inline-block; margin-bottom: 0.3rem;
        }
        .diy-difficulty.BEGINNER { background: rgba(80,200,80,0.15); color: #6dca6d; border: 1px solid #6dca6d; }
        .diy-difficulty.INTERMEDIATE { background: rgba(245,196,0,0.15); color: var(--yellow); border: 1px solid var(--yellow); }
        .diy-difficulty.ADVANCED { background: rgba(204,0,0,0.15); color: var(--red); border: 1px solid var(--red); }
        .diy-card-title {
          font-family: 'Special Elite', cursive;
          font-size: 1.3rem; line-height: 1.2;
          padding: 0.2rem 1.3rem 0.3rem;
        }
        .diy-card-stats {
          display: flex; gap: 1.5rem; padding: 0.5rem 1.3rem 0.8rem;
        }
        .diy-stat { font-family: 'Share Tech Mono', monospace; font-size: 0.68rem; color: var(--grey); }
        .diy-stat span { color: var(--white); display: block; font-size: 0.78rem; }

        .diy-card-body {
          border-top: 1px solid var(--mid);
          padding: 1rem 1.3rem 1.3rem;
          display: none;
        }
        .diy-card-body.open { display: block; }

        .diy-tools-list {
          margin-bottom: 1rem;
        }
        .diy-tools-label {
          font-family: 'Share Tech Mono', monospace; font-size: 0.65rem;
          letter-spacing: 0.15em; color: var(--yellow); text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
        .diy-tool-chip {
          display: inline-block; background: rgba(245,196,0,0.08);
          border: 1px solid rgba(245,196,0,0.25);
          padding: 0.2rem 0.6rem; margin: 0.2rem 0.2rem 0.2rem 0;
          font-size: 0.75rem; color: #ccc;
          font-family: 'Share Tech Mono', monospace;
        }

        .diy-steps-label {
          font-family: 'Share Tech Mono', monospace; font-size: 0.65rem;
          letter-spacing: 0.15em; color: var(--red); text-transform: uppercase;
          margin: 1rem 0 0.6rem;
        }
        .diy-step {
          display: flex; gap: 0.75rem; margin-bottom: 0.75rem;
          align-items: flex-start;
        }
        .diy-step-num {
          flex-shrink: 0; width: 1.4rem; height: 1.4rem;
          background: var(--red); color: var(--white);
          font-family: 'Share Tech Mono', monospace; font-size: 0.65rem;
          display: flex; align-items: center; justify-content: center;
          margin-top: 0.1rem;
        }
        .diy-step-text { font-size: 0.87rem; color: #ccc; line-height: 1.65; font-weight: 300; }

        .diy-tip {
          background: rgba(245,196,0,0.07); border-left: 3px solid var(--yellow);
          padding: 0.75rem 1rem; margin-top: 1rem;
          font-size: 0.83rem; color: #ccc; line-height: 1.65; font-weight: 300;
        }
        .diy-tip::before { content: '💡 PRO TIP: '; font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.1em; color: var(--yellow); }

        .diy-toggle-btn {
          width: 100%; background: none; border: none; border-top: 1px solid var(--mid);
          color: var(--grey); padding: 0.7rem;
          font-family: 'Share Tech Mono', monospace; font-size: 0.7rem;
          letter-spacing: 0.1em; cursor: pointer; text-align: center;
          transition: color 0.15s, background 0.15s;
        }
        .diy-toggle-btn:hover { color: var(--white); background: rgba(255,255,255,0.03); }

        .diy-tools-essentials {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 0.75rem; margin-top: 1rem;
        }
        .diy-tool-card {
          background: var(--dark); border: 1px solid var(--mid);
          padding: 1rem; display: flex; gap: 0.75rem; align-items: flex-start;
        }
        .diy-tool-emoji { font-size: 1.6rem; flex-shrink: 0; margin-top: 0.1rem; }
        .diy-tool-name { font-family: 'Special Elite', cursive; font-size: 1rem; margin-bottom: 0.3rem; }
        .diy-tool-use { font-size: 0.82rem; color: #aaa; line-height: 1.55; font-weight: 300; }

        .gallery-placeholder {
          width: 100%; height: 100%;
          background: var(--dark);
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 0.75rem;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.7rem; color: var(--grey);
          letter-spacing: 0.1em;
        }
        .gallery-spinner {
          width: 28px; height: 28px;
          border: 2px solid var(--mid);
          border-top-color: var(--red);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* === ARTICLE READER === */
        .article-reader-overlay {
          position: fixed; inset: 0; z-index: 500;
          background: rgba(0,0,0,0.92);
          display: flex; align-items: flex-start; justify-content: center;
          padding: 2rem 1rem; overflow-y: auto;
        }
        .article-reader {
          background: var(--off-black);
          border: 1px solid var(--mid);
          border-top: 4px solid var(--red);
          max-width: 720px; width: 100%;
          padding: 2rem; position: relative;
          margin: auto;
        }
        .article-reader-close {
          background: none; border: 1px solid var(--mid);
          color: var(--grey); padding: 0.4rem 1rem;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.7rem; letter-spacing: 0.1em;
          cursor: pointer; margin-bottom: 2rem;
          display: block; transition: all 0.15s;
        }
        .article-reader-close:hover { border-color: var(--red); color: var(--white); }
        .article-reader-loading { text-align: center; padding: 4rem 0; }
        .article-reader-loading p { font-family: 'Share Tech Mono', monospace; color: var(--grey); font-size: 0.85rem; margin-top: 1rem; letter-spacing: 0.1em; }
        .article-reader-error { color: var(--red); font-family: 'Share Tech Mono', monospace; font-size: 0.85rem; padding: 2rem; text-align: center; }
        .ar-category { font-family: 'Share Tech Mono', monospace; font-size: 0.65rem; letter-spacing: 0.2em; color: var(--yellow); text-transform: uppercase; margin-bottom: 0.75rem; }
        .ar-headline { font-family: 'Special Elite', cursive; font-size: clamp(1.8rem, 4vw, 2.8rem); line-height: 1.15; margin-bottom: 1rem; }
        .ar-standfirst { font-size: 1.1rem; color: #ddd; line-height: 1.7; font-style: italic; border-left: 3px solid var(--red); padding-left: 1rem; margin-bottom: 1rem; }
        .ar-meta { display: flex; gap: 1.5rem; font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); letter-spacing: 0.08em; margin-bottom: 1.5rem; }
        .ar-divider { height: 2px; background: linear-gradient(90deg, var(--red), transparent); margin-bottom: 1.5rem; }
        .ar-para { font-size: 1rem; line-height: 1.85; color: #ccc; font-weight: 300; margin-bottom: 1.2rem; }
        .ar-pullquote { border-left: 4px solid var(--red); padding: 1rem 1.5rem; margin: 1.5rem 0; font-family: 'Special Elite', cursive; font-size: 1.25rem; color: var(--white); line-height: 1.5; background: rgba(204,0,0,0.07); }
        .ar-tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--mid); }
        .ar-tag { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); background: var(--dark); border: 1px solid var(--mid); padding: 0.3rem 0.7rem; letter-spacing: 0.05em; }

        .kofi-wrap { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--mid); }
        .kofi-label { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); letter-spacing: 0.15em; margin-bottom: 1rem; }
        .kofi-btn {
          display: inline-block;
          background: #ff5e5b; color: #fff;
          font-family: 'Share Tech Mono', monospace;
          font-size: 0.85rem; letter-spacing: 0.1em;
          padding: 0.8rem 2rem; text-decoration: none;
          border: none; cursor: pointer;
          transition: all 0.15s;
        }
        .kofi-btn:hover { background: #ff3a37; transform: translate(-2px, -2px); box-shadow: 4px 4px 0 var(--yellow); }
        .ar-kofi { margin-top: 2.5rem; padding: 1.5rem; background: rgba(255,94,91,0.07); border: 1px solid rgba(255,94,91,0.25); text-align: center; }
        .ar-kofi-text { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; color: var(--grey); letter-spacing: 0.08em; margin-bottom: 1rem; }

        /* === FOOTER === */
        .punk-footer {
          background: var(--off-black);
          border-top: 3px solid var(--red);
          padding: 2rem 1.5rem;
          text-align: center;
        }
        .footer-logo { font-family: 'Permanent Marker', cursive; font-size: 1.8rem; color: var(--red); margin-bottom: 0.5rem; }
        .footer-text { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--grey); letter-spacing: 0.15em; line-height: 1.8; }
        .footer-icons { font-size: 1.5rem; margin: 1rem 0; display: flex; gap: 1rem; justify-content: center; }

        /* === DIVIDER === */
        .punk-divider { display: flex; align-items: center; gap: 1rem; margin: 2.5rem 0; }
        .punk-divider::before, .punk-divider::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--mid)); }
        .punk-divider::after { background: linear-gradient(90deg, var(--mid), transparent); }
        .punk-divider span { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; color: var(--red); letter-spacing: 0.2em; white-space: nowrap; }

        /* === MANIFESTO BOX === */
        .manifesto {
          background: var(--red);
          padding: 2rem; margin: 2rem 0;
          position: relative;
        }
        .manifesto::before { content: '"'; position: absolute; top: -0.5rem; left: 1rem; font-size: 6rem; color: rgba(0,0,0,0.15); font-family: 'Permanent Marker', cursive; line-height: 1; }
        .manifesto-text { font-family: 'Special Elite', cursive; font-size: clamp(1.1rem, 3vw, 1.6rem); line-height: 1.6; color: var(--white); position: relative; }
        .manifesto-attr { font-family: 'Share Tech Mono', monospace; font-size: 0.75rem; color: rgba(240,236,226,0.7); margin-top: 1rem; letter-spacing: 0.1em; }
      `}</style>

      {/* HEADER */}
      <header className="punk-header">
        <div className={`site-logo ${glitching ? "glitch" : ""}`} onClick={() => scrollToSection("HOME")}>
          INSTA <em style={{color:"#ff2020", WebkitTextStroke:"0px", textShadow:"0 0 20px rgba(255,32,32,0.6)"}}>PUNK</em> MAG
          <span className="sub">// INSTA PUNK MAG //</span>
        </div>
        <nav className={`punk-nav ${menuOpen ? "open" : ""}`}>
          {SECTIONS.filter(s => PRIMARY_SECTIONS.includes(s)).map(s => {
            const label = NAV_LABELS[s] ?? s;
            return (
              <button
                key={s}
                className={`nav-btn ${activeSection === s ? "active" : ""}`}
                onClick={() => scrollToSection(s)}
                aria-label={s}
              >
                {label}
              </button>
            );
          })}

          <div className={`more-dropdown ${moreOpen ? "open" : ""}`}>
            <button
              type="button"
              className={`nav-btn more-trigger ${moreOpen ? "active" : ""}`}
              onClick={() => setMoreOpen(open => !open)}
              aria-expanded={moreOpen}
              aria-label="Open more navigation sections"
            >
              More
            </button>
            <div className="more-list">
              {SECTIONS.filter(s => MORE_SECTIONS.includes(s)).map(s => (
                <button
                  key={s}
                  className={`nav-btn ${activeSection === s ? "active" : ""}`}
                  onClick={() => scrollToSection(s)}
                  aria-label={s}
                >
                  {NAV_LABELS[s] ?? s}
                </button>
              ))}
            </div>
          </div>
        </nav>
        <button className="hamburger" onClick={() => setMenuOpen(o => !o)}>☰</button>
      </header>

      {/* HOME */}
      {activeSection === "HOME" && (
        <>
          <section className="hero">
            <div className="diagonal-tape" />
            <div className="hero-anarchy">Ⓐ</div>
            <h1 className="hero-title">One Sound.<br /><em>No Rules.</em><br />All Culture.</h1>
            <p className="hero-sub">// THE COMPLETE PUNK CULTURE HUB //</p>
            <div className="hero-ctas">
              <button type="button" className="cta-btn cta-primary" onClick={() => scrollToSection("ARTICLES")}>READ LATEST ARTICLES</button>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("MEET SID")}>MEET SID →</button>
            </div>
            <div className="hero-quiz-links">
              <a href="#home-quiz" className="cta-btn cta-secondary" style={{textDecoration:"none", display:"inline-block"}}>Home Quiz</a>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("HISTORY", "history-quiz")}>History Quiz</button>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("MUSIC", "music-quiz")}>Music Quiz</button>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("MEDIA", "media-quiz")}>Media Quiz</button>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("WOMEN IN PUNK", "women-punk-quiz")}>Women in Punk Quiz</button>
              <button type="button" className="cta-btn cta-secondary" onClick={() => scrollToSection("CHRISTIAN PUNK", "christian-punk-quiz")}>Christian Punk Quiz</button>
            </div>
          </section>

          <div className="section-wrap">

            {/* Featured spotlight */}
            <div className="home-featured">
              <div className="home-featured-label">// START HERE //</div>
              <div className="home-featured-grid">
                <div className="home-feat-main" onClick={() => scrollToSection("WOMEN IN PUNK")} style={{cursor:"pointer"}}>
                  <div className="home-feat-tag">Featured Section</div>
                  <div className="home-feat-title">Women in Punk</div>
                  <p className="home-feat-desc">From Patti Smith's 1975 howl to Amy Taylor's stage-destroying present — the complete story of women who built, defined, and are still tearing apart the punk scene. Riot Grrrl history, legends, new bands, articles, and a show finder.</p>
                  <div className="home-feat-cta">EXPLORE NOW →</div>
                </div>
                <div className="home-feat-side">
                  {[
                    { nav: "MUSIC", label: "🎸 New Music Features", sub: "AI-generated features on the bands ripping it right now" },
                    { nav: "DIY", label: "🦺 DIY Workshop", sub: "Build a battle jacket, stud a leather jacket, screen print a tee" },
                    { nav: "STORES", label: "📍 Find Punk Stores", sub: "Punk shops and thrift stores near you — just enter your zip" },
                    { nav: "MEET SID", label: "🤖 Ask SID", sub: "Our AI punk expert answers anything about the culture" },
                  ].map((f, i) => (
                    <div key={i} className="home-feat-card" onClick={() => {
                      if (f.nav === "DIY") { scrollToSection("FASHION"); }
                      else { scrollToSection(f.nav); }
                    }}>
                      <div className="home-feat-card-label">{f.label}</div>
                      <div className="home-feat-card-sub">{f.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="punk-divider"><span>// THIS MONTH'S ARTICLES //</span></div>
            <div className="home-articles-preview">
              {rotatedArticles.slice(0, 3).map((a, i) => (
                <div key={i} className="home-article-chip" onClick={() => { scrollToSection("ARTICLES"); setSelectedArticle(a); }}>
                  <span className="home-chip-emoji">{a.emoji}</span>
                  <div>
                    <div className="home-chip-category">{a.category}</div>
                    <div className="home-chip-title">{a.title}</div>
                  </div>
                  <span className="home-chip-arrow">→</span>
                </div>
              ))}
              <button className="home-see-all" onClick={() => scrollToSection("ARTICLES")}>SEE ALL ARTICLES →</button>
            </div>

            <div id="home-quiz">
              <PunkTypeQuiz />
            </div>

            <div className="manifesto">
              <p className="manifesto-text">Punk is not just music. It's a way of thinking. A way of refusing. A way of making something out of nothing and saying it louder than anyone who told you to be quiet.</p>
              <p className="manifesto-attr">— INSTA PUNK MAG MANIFESTO</p>
            </div>

            <div className="punk-divider"><span>// EXPLORE EVERYTHING //</span></div>
            <div className="band-grid">
              {[
                { nav: "HISTORY", label: "History", icon: "📜", desc: "From CBGB to global stages — punk's explosive timeline from 1974 to now." },
                { nav: "MUSIC", label: "Music", icon: "🎸", desc: "Essential bands, new music features, show finder, and essential albums." },
                { nav: "FASHION", label: "Fashion & DIY", icon: "🥾", desc: "Dr. Martens, leather jackets, battle vests — and how to make them yourself." },
                { nav: "WOMEN IN PUNK", label: "Women in Punk", icon: "♀", desc: "Riot Grrrl history, legends, new bands, and female-fronted show finder." },
                { nav: "CHRISTIAN PUNK", label: "Christian Punk", icon: "✝️", desc: "Faith meets fury. The bands who found God in the pit." },
                { nav: "ARTICLES", label: "Articles", icon: "📋", desc: "AI-generated deep dives updated monthly. Click any card to read." },
                { nav: "STORES", label: "Store Finder", icon: "📍", desc: "Find punk shops and thrift stores anywhere. Just enter your zip." },
                { nav: "GALLERY", label: "Gallery", icon: "📷", desc: "Videos, legendary photographers, and online punk photo archives." },
                { nav: "MEDIA", label: "Books & Films", icon: "🎬", desc: "Essential punk books, films, shorts, and documentaries." },
                { nav: "MEET SID", label: "Meet SID", icon: "🤖", desc: "Our AI punk expert. Ask anything. He knows everything Sid Vicious didn't." },
              ].map(item => (
                <div key={item.nav} className="band-card" onClick={() => scrollToSection(item.nav)} style={{cursor:"pointer"}}>
                  <div style={{fontSize:"2rem", marginBottom:"0.5rem"}}>{item.icon}</div>
                  <div className="band-name">{item.label}</div>
                  <p className="band-desc" style={{marginTop:"0.5rem"}}>{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="home-kofi-strip">
              <p className="home-kofi-text">Insta Punk Mag is 100% independent — no ads, no corporate backing, just punk.</p>
              <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">☕ SUPPORT US ON KO-FI</a>
            </div>

          </div>
        </>
      )}

      {/* HISTORY */}
      {activeSection === "HISTORY" && (
        <div className="section-wrap">
          <h2 className="section-title">Punk History</h2>
          <p className="section-sub">// FROM THE GUTTERS OF NEW YORK AND LONDON TO THE WORLD //</p>
          <div className="section-cta">
            <a href="#history-quiz" className="quiz-jump-button">Jump to history quiz</a>
          </div>

          <div className="manifesto">
            <p className="manifesto-text">Punk arrived like a brick through a window. Nobody asked for it. Nobody was ready. And that was exactly the point.</p>
          </div>

          <div className="punk-divider"><span>// TIMELINE //</span></div>
          <div className="timeline">
            {TIMELINE.map((t, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-year">{t.year}</div>
                <div className="timeline-event">{t.event}</div>
                <div className="timeline-detail">{t.detail}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// ORIGINS & ROOTS //</span></div>
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem"}}>
            {[
              { title: "CBGB, New York", body: "The filthy Bowery bar where Television, Patti Smith, and the Ramones invented what punk would become. 1974–1976. No stage lights. No pretension. Just electricity." },
              { title: "Malcolm McLaren & Vivienne Westwood", body: "The architects of UK punk's look. Their King's Road shop SEX sold bondage trousers and anarchy shirts. They created the Sex Pistols almost as a performance art stunt." },
              { title: "The Situationists", body: "Punk borrowed from French Situationist philosophy — the idea that consumer society is a spectacle to be disrupted. This is why punk collagist ransom-note aesthetics matter." },
              { title: "Reggae & Ska", body: "The Clash, specifically, fused punk with reggae and Jamaican sounds. This was not appropriation — it was genuine cross-cultural solidarity in multi-racial '70s Britain." },
            ].map((c, i) => (
              <div key={i} className="band-card">
                <div className="band-name" style={{marginBottom:"0.5rem"}}>{c.title}</div>
                <div className="band-desc">{c.body}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// QUIZ: WHAT PUNK HISTORIAN ARE YOU? //</span></div>
          <div id="history-quiz">
            <PunkTypeQuiz
              title="// WHAT PUNK HISTORIAN ARE YOU? //"
              intro="Answer four quick questions to discover which chapter of punk history matches your vibe."
              questions={HISTORY_QUIZ_QUESTIONS}
              results={HISTORY_QUIZ_RESULTS}
              storageKey="historyPagePunkQuizPollCounts"
              initialCounts={HISTORY_INITIAL_POLL_COUNTS}
              panelLabel="History page favorite"
              pollHeading="Community history poll snapshot"
              panelCopy="See which era of punk history readers are most drawn to before you make your choice."
            />
          </div>
        </div>
      )}

      {/* MUSIC */}
      {activeSection === "MUSIC" && (
        <div className="section-wrap">
          {selectedTrack && (
            <MusicReader track={selectedTrack} onClose={() => setSelectedTrack(null)} />
          )}
          <h2 className="section-title">The Music</h2>
          <p className="section-sub">// BANDS THAT STARTED FIRES AND NEVER LOOKED BACK //</p>
          <div className="section-cta">
            <a href="#music-quiz" className="quiz-jump-button">Jump to music quiz</a>
          </div>

          <div className="punk-divider"><span>// NEW & NOW — CLICK TO READ FULL FEATURE //</span></div>
          <div className="new-music-grid">
            {rotatedMusicCards.map((track, i) => (
              <div key={i} className="new-music-card" onClick={() => setSelectedTrack(track)}>
                <span className="new-music-emoji">{track.emoji}</span>
                <div className="new-music-genre">{track.genre}</div>
                <div className="new-music-title">{track.title}</div>
                <div className="new-music-desc">{track.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// FIND SHOWS NEAR YOU //</span></div>
          <ShowFinder />

          <div className="punk-divider"><span>// ESSENTIAL BANDS //</span></div>
          <div className="band-grid">
            {PUNK_BANDS.map((b, i) => (
              <div key={i} className="band-card">
                <div className="band-name">{b.name}</div>
                <div className="band-era">{b.era} · {b.origin}</div>
                <div className="band-genre">{b.genre}</div>
                <div className="band-desc">{b.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// QUIZ: WHAT MUSIC PUNK ARE YOU? //</span></div>
          <div id="music-quiz">
            <PunkTypeQuiz
              title="// WHAT MUSIC PUNK ARE YOU? //"
              intro="Pick the punk music mood that fits your sound and discover which scene you're vibing with."
              questions={MUSIC_QUIZ_QUESTIONS}
              results={MUSIC_QUIZ_RESULTS}
              storageKey="musicPagePunkQuizPollCounts"
              initialCounts={MUSIC_INITIAL_POLL_COUNTS}
              panelLabel="Music page favorite"
              pollHeading="Community music poll snapshot"
              panelCopy="This poll shows which punk sound the community is digging on the music page right now."
            />
          </div>

          <div className="punk-divider"><span>// ESSENTIAL ALBUMS //</span></div>

          <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:"1rem"}}>
            {[
              { band: "Ramones", album: "Ramones (1976)", note: "29 minutes. 14 songs. Year zero." },
              { band: "Sex Pistols", album: "Never Mind the Bollocks (1977)", note: "Only album. Still deafening." },
              { band: "The Clash", album: "London Calling (1979)", note: "The greatest rock album, full stop." },
              { band: "Dead Kennedys", album: "Fresh Fruit for Rotting Vegetables (1980)", note: "Political fury, surgical wit." },
              { band: "Minor Threat", album: "Complete Discography (1989)", note: "Birthed straight edge. Ian MacKaye for president." },
              { band: "Bad Brains", album: "Bad Brains (1982)", note: "Fastest, tightest, most spiritual hardcore ever recorded." },
              { band: "Bikini Kill", album: "Pussy Whipped (1993)", note: "Riot Grrrl's canonical text. Required listening." },
              { band: "Refused", album: "The Shape of Punk to Come (1998)", note: "Exploded the genre and then the band. Flawless." },
            ].map((a, i) => (
              <div key={i} className="fashion-item" style={{flexDirection:"column", gap:"0.4rem"}}>
                <div className="fashion-name">{a.album}</div>
                <div className="fashion-category" style={{marginBottom:"0"}}>{a.band}</div>
                <div className="fashion-desc">{a.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FASHION */}
      {activeSection === "FASHION" && (
        <div className="section-wrap">
          <h2 className="section-title">Punk Fashion</h2>
          <p className="section-sub">// CLOTHES AS PROTEST · STYLE AS RESISTANCE //</p>

          <div className="manifesto">
            <p className="manifesto-text">The leather jacket is a wearable manifesto. The ripped jeans are a rejection of propriety. The safety pin is a repair that refuses to hide its damage.</p>
          </div>

          {FASHION_ITEMS.map((cat, i) => (
            <div key={i} className="fashion-section">
              <div className="punk-divider"><span>// {cat.category.toUpperCase()} //</span></div>
              <div className="fashion-grid">
                {cat.items.map((item, j) => (
                  <div key={j} className="fashion-item">
                    <div className="fashion-icon">{item.icon}</div>
                    <div>
                      <div className="fashion-name">{item.name}</div>
                      <div className="fashion-desc">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="punk-divider"><span>// BUILDING YOUR LOOK ON A BUDGET //</span></div>
          <div className="band-grid">
            {[
              { title: "Thrift First", desc: "90% of an authentic punk wardrobe can come from Goodwill, Salvation Army, or estate sales. Look for oversized flannels, vintage tees, leather jackets, and worn denim." },
              { title: "Customize Everything", desc: "Bleach it. Cut it. Paint it. Stencil it. A $3 band tee from a thrift store plus some bleach and an X-Acto knife is worth more than anything from Hot Topic." },
              { title: "Invest in Boots", desc: "Dr. Martens are expensive new, but they last decades. Buy secondhand. A beat-up pair of 1460s is more punk than pristine ones anyway." },
              { title: "The Art of the Patch", desc: "Band patches can be ironed or sewn onto jackets and bags. Mix punk, anarcho-punk, and personal art. The jacket tells your story, not a brand's." },
            ].map((t, i) => (
              <div key={i} className="band-card">
                <div className="band-name" style={{marginBottom:"0.5rem"}}>{t.title}</div>
                <div className="band-desc">{t.desc}</div>
              </div>
            ))}
          </div>

          {/* DIY WORKSHOP */}
          <div style={{marginTop:"3rem"}}>
            <div className="diy-section-header">
              <h3 className="section-title" style={{fontSize:"clamp(1.6rem, 4vw, 2.5rem)", marginBottom:0}}>DIY Workshop</h3>
              <span className="diy-badge">BUILD IT YOURSELF</span>
            </div>
            <p className="section-sub" style={{marginBottom:"1.5rem"}}>// STEP-BY-STEP GUIDES TO MAKE YOUR OWN PUNK CLOTHING & GEAR //</p>

            <div className="manifesto" style={{marginBottom:"2rem"}}>
              <p className="manifesto-text">Punk was never supposed to be purchased. It was supposed to be made. Every stud you set, every patch you sew, every tee you bleach is a rejection of the idea that identity can be bought off a rack.</p>
            </div>

            <DIYWorkshop />

            <div className="punk-divider"><span>// WHERE TO GET SUPPLIES //</span></div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:"0.75rem", marginBottom:"1rem"}}>
              {[
                { name: "AliExpress", tag: "Online", note: "Cheapest bulk studs, spikes, and hardware. Order weeks in advance for shipping." },
                { name: "Amazon", tag: "Online", note: "Fast shipping on Speedball inks, Tulip fabric paint, bulk safety pins, and tools." },
                { name: "Jo-Ann Fabrics", tag: "Craft Store", note: "Patches, leather strips, fabric paint, needles, and thread. Sales are frequent." },
                { name: "Michaels", tag: "Craft Store", note: "Screen printing supplies, paint, stencils, and mod podge. Good beginner section." },
                { name: "Etsy", tag: "Independent", note: "Custom-cut patches, hand-dyed fabric, and unique hardware from indie makers." },
                { name: "Hardware Store", tag: "Local", note: "Cheaper than craft stores for Chicago screws, D-rings, rivets, and leather awls." },
              ].map((s, i) => (
                <div key={i} className="store-card" style={{borderLeftColor:"var(--yellow)"}}>
                  <div className="store-header">
                    <span className="store-name">{s.name}</span>
                    <span className="store-type-badge">{s.tag}</span>
                  </div>
                  <p className="store-reason">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STORES */}
      {activeSection === "STORES" && (
        <div className="section-wrap">
          <h2 className="section-title">Find Stores</h2>
          <p className="section-sub">// PUNK SHOPS · THRIFT STORES · VINTAGE SPOTS NEAR YOU //</p>
          <StoreFinder />
          <div className="punk-divider"><span>// WELL-KNOWN CHAINS & ONLINE SPOTS //</span></div>
          <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:"0.75rem"}}>
            {[
              { name: "Hot Topic", type: "Chain", note: "Mainstream but accessible. Good for band merch, basics, and accessories." },
              { name: "Spencer's", type: "Chain", note: "Accessories, novelty, and edgy items at mall prices." },
              { name: "Depop", type: "Online", note: "Peer-to-peer vintage and punk fashion. App-based. Wide selection." },
              { name: "Etsy", type: "Online", note: "Custom patches, handmade studded gear, and independent punk makers." },
              { name: "eBay Vintage", type: "Online", note: "Best for rare band tees, vintage Levi's, and original-era leather jackets." },
              { name: "Grailed", type: "Online", note: "Curated secondhand fashion with strong punk and alt selection." },
              { name: "Goodwill / Salvation Army", type: "Thrift", note: "The original punk store. Budget, local, unpredictable. Go weekly." },
              { name: "Local Record Shops", type: "Independent", note: "Often sell patches, pins, and zines alongside vinyl. Ask the staff." },
            ].map((s, i) => (
              <div key={i} className="store-card" style={{borderLeftColor: s.type === "Thrift" ? "#f5c400" : s.type === "Online" ? "#888" : "#cc0000"}}>
                <div className="store-header">
                  <span className="store-name">{s.name}</span>
                  <span className="store-type-badge">{s.type}</span>
                </div>
                <p className="store-reason">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ARTICLES */}
      {activeSection === "ARTICLES" && (
        <div className="section-wrap">
          {selectedArticle && (
            <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} />
          )}
          <h2 className="section-title">Articles & Stories</h2>
          <p className="section-sub">// CULTURE · HISTORY · DIY · POLITICS · COMMUNITY //</p>

          <div className="article-grid">
            {rotatedArticles.map((a, i) => (
              <div key={i} className="article-card" onClick={() => setSelectedArticle(a)} style={{cursor:"pointer"}}>
                <span className="article-emoji">{a.emoji}</span>
                <div className="article-category">{a.category}</div>
                <h3 className="article-title">{a.title}</h3>
                <p className="article-excerpt">{a.excerpt}</p>
                <span className="article-read-time">⏱ {a.readTime} &nbsp;·&nbsp; <span style={{color:"var(--red)"}}>READ NOW →</span></span>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// ZINE CULTURE //</span></div>
          <div className="manifesto">
            <p className="manifesto-text">A photocopier, a staple, and something to say. That's all a zine requires. Punk's underground press distributed truth when mainstream media wouldn't touch it. Photocopy. Distribute. Repeat.</p>
          </div>

          <div className="band-grid">
            {[
              { title: "Sniffin' Glue (UK, 1976)", desc: "The original punk zine. Typed on a typewriter, photocopied, sold at shows. Ran for 12 issues. The blueprint." },
              { title: "Maximumrocknroll (US, 1982)", desc: "San Francisco's punk institution. Covered global DIY music for 38 years. Free to download online." },
              { title: "Riot Grrrl Press (1990s)", desc: "Kathleen Hanna and the Bikini Kill collective wrote feminist manifestos and circulated them at shows and via mail." },
              { title: "Make Your Own", desc: "Fold 8 pages from one sheet of paper. Write. Draw. Photocopy. Leave at shows, coffee shops, record stores. This is still how it's done." },
            ].map((z, i) => (
              <div key={i} className="band-card">
                <div className="band-name" style={{marginBottom:"0.5rem"}}>{z.title}</div>
                <div className="band-desc">{z.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WOMEN IN PUNK */}
      {activeSection === "WOMEN IN PUNK" && (
        <div className="section-wrap">
          {selectedWomenTrack && (
            <WomenMusicReader track={selectedWomenTrack} onClose={() => setSelectedWomenTrack(null)} />
          )}
          {selectedWomenArticle && (
            <ArticleReader article={selectedWomenArticle} onClose={() => setSelectedWomenArticle(null)} />
          )}

          {/* Hero */}
          <div className="wip-hero">
            <div className="wip-hero-label">// INSTA PUNK MAG PRESENTS //</div>
            <h2 className="wip-hero-title">Women <span>in Punk</span></h2>
            <p className="wip-hero-text">From Patti Smith's 1975 howl to Amy Taylor's stage-destroying present, women have always been at the centre of punk — not on its margins. This is their story, their music, their movement. It didn't start with Riot Grrrl and it won't end with whatever comes next.</p>
          </div>

          <div className="section-cta">
            <a href="#women-punk-quiz" className="quiz-jump-button">Jump to women in punk quiz</a>
          </div>

          {/* Riot Grrrl History */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// RIOT GRRRL: THE MOVEMENT //</span></div>
          <div className="wip-manifesto">
            <p className="wip-manifesto-text">"We are angry at a society that tells us Girl = Dumb, Girl = Bad, Girl = Weak. We are creating our own reality." — Bikini Kill, Riot Grrrl Manifesto, 1991</p>
            <p className="wip-manifesto-attr">— BIKINI KILL ZINE, 1991</p>
          </div>

          <div className="wip-timeline">
            {RIOT_GRRRL_TIMELINE.map((t, i) => (
              <div key={i} className="wip-timeline-item">
                <div className="wip-timeline-year">{t.year}</div>
                <div className="wip-timeline-event">{t.event}</div>
                <div className="wip-timeline-detail">{t.detail}</div>
              </div>
            ))}
          </div>

          {/* Riot Grrrl Bands */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// RIOT GRRRL BANDS — CLICK TO READ FEATURE //</span></div>
          <div className="wip-band-grid">
            {RIOT_GRRRL_BANDS.map((band, i) => (
              <div key={i} className="wip-band-card"
                onClick={() => setSelectedWomenTrack({ title: band.name, genre: "Riot Grrrl / Feminist Punk", desc: band.desc, emoji: band.emoji })}>
                <span className="wip-band-emoji">{band.emoji}</span>
                <div className="wip-band-name">{band.name}</div>
                <div className="wip-band-meta">{band.origin} · {band.years}</div>
                <div className="wip-band-desc">{band.desc}</div>
              </div>
            ))}
          </div>

          {/* Legends */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// LEGENDS — WOMEN WHO BUILT PUNK //</span></div>
          <div className="wip-legend-grid">
            {WOMEN_LEGENDS.map((legend, i) => (
              <div key={i} className="wip-legend-card">
                <span className="wip-legend-emoji">{legend.emoji}</span>
                <div className="wip-legend-name">{legend.name}</div>
                <div className="wip-legend-role">{legend.role}</div>
                <div className="wip-legend-years">{legend.years}</div>
                <div className="wip-legend-desc">{legend.desc}</div>
              </div>
            ))}
          </div>

          {/* New Bands */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// NEW WAVE — WOMEN RIPPING IT NOW //</span></div>
          <div className="wip-band-grid">
            {NEW_WOMEN_PUNK_CARDS.map((band, i) => (
              <div key={i} className="wip-band-card"
                onClick={() => setSelectedWomenTrack({ title: band.title, genre: band.genre, desc: band.desc, emoji: band.emoji })}>
                <span className="wip-band-emoji">{band.emoji}</span>
                <div className="wip-band-name">{band.title}</div>
                <div className="wip-band-meta">{band.genre}</div>
                <div className="wip-band-desc">{band.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// QUIZ: WHICH WOMEN IN PUNK ARE YOU? //</span></div>
          <div id="women-punk-quiz">
            <PunkTypeQuiz
              title="// WHICH WOMEN IN PUNK ARE YOU? //"
              intro="Answer the questions to discover your punk identity through the lens of women who changed the scene."
              questions={WOMEN_QUIZ_QUESTIONS}
              results={WOMEN_QUIZ_RESULTS}
              storageKey="womenPagePunkQuizPollCounts"
              initialCounts={WOMEN_INITIAL_POLL_COUNTS}
              panelLabel="Women in Punk favorite"
              pollHeading="Community women-in-punk poll"
              panelCopy="See what kind of women-led punk the community is choosing before you answer."
            />
          </div>

          {/* Articles */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// ARTICLES — CLICK TO READ //</span></div>
          <div className="wip-article-grid">
            {rotatedWomenArticles.map((a, i) => (
              <div key={i} className="wip-article-card"
                onClick={() => setSelectedWomenArticle({ ...a, readTime: a.readTime })}>
                <span className="wip-article-emoji">{a.emoji}</span>
                <div className="wip-article-category">{a.category}</div>
                <div className="wip-article-title">{a.title}</div>
                <div className="wip-article-excerpt">{a.excerpt}</div>
                <span className="wip-article-read">⏱ {a.readTime} &nbsp;·&nbsp; <span style={{color:"#ff6b9d"}}>READ NOW →</span></span>
              </div>
            ))}
          </div>

          {/* Show Finder */}
          <div className="punk-divider"><span style={{color:"#ff6b9d"}}>// FIND FEMALE-FRONTED SHOWS NEAR YOU //</span></div>
          <WomenShowFinder />

          <div className="wip-manifesto" style={{marginTop:"2rem"}}>
            <p className="wip-manifesto-text">Punk was never just for boys. It was always for the outsiders, the angry, the ones told to be quiet. Women didn't join punk — they built it.</p>
            <p className="wip-manifesto-attr">— INSTA PUNK MAG</p>
          </div>

        </div>
      )}

      {/* CHRISTIAN PUNK */}
      {activeSection === "CHRISTIAN PUNK" && (
        <div className="section-wrap">
          {selectedChristianTrack && (
            <ChristianMusicReader track={selectedChristianTrack} onClose={() => setSelectedChristianTrack(null)} />
          )}
          <h2 className="section-title" style={{color: "var(--christian-gold)"}}>Christian Punk</h2>
          <p className="section-sub" style={{color:"#a87fd0"}}>// FAITH · FURY · COMMUNITY · GRACE IN THE PIT //</p>
          <div className="section-cta">
            <a href="#christian-punk-quiz" className="quiz-jump-button">Jump to Christian punk quiz</a>
          </div>

          <div className="punk-divider"><span style={{color:"var(--christian-gold)"}}>// NEW & NOW — CLICK TO READ FULL FEATURE //</span></div>
          <div className="new-music-grid">
            {NEW_CHRISTIAN_MUSIC_CARDS.map((track, i) => (
              <div key={i} className="new-music-card"
                style={{borderTopColor:"var(--christian-gold)"}}
                onClick={() => setSelectedChristianTrack(track)}>
                <span className="new-music-emoji">{track.emoji}</span>
                <div className="new-music-genre" style={{color:"var(--christian-gold)"}}>{track.genre}</div>
                <div className="new-music-title">{track.title}</div>
                <div className="new-music-desc">{track.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span style={{color:"var(--christian-gold)"}}>// FIND CHRISTIAN PUNK SHOWS NEAR YOU //</span></div>
          <ChristianShowFinder />

          <div className="punk-divider"><span style={{color:"var(--christian-gold)"}}>// QUIZ: WHAT CHRISTIAN PUNK ARE YOU? //</span></div>
          <div id="christian-punk-quiz">
            <PunkTypeQuiz
              title="// WHAT CHRISTIAN PUNK ARE YOU? //"
              intro="Choose the answers that match your faith and punk energy, then see how the community votes."
              questions={CHRISTIAN_QUIZ_QUESTIONS}
              results={CHRISTIAN_QUIZ_RESULTS}
              storageKey="christianPagePunkQuizPollCounts"
              initialCounts={CHRISTIAN_INITIAL_POLL_COUNTS}
              panelLabel="Christian page favorite"
              pollHeading="Community Christian punk snapshot"
              panelCopy="Live results show which Christian punk vibe readers are connecting with today."
            />
          </div>

          <div className="christian-section" style={{marginTop:"2rem"}}>
            <p className="christian-intro">
              Christian punk is not a contradiction. Punk's core values — radical authenticity, community over commerce, rage at injustice, and care for the marginalized — map naturally onto a prophetic faith tradition.
              From the hardcore stages of the late '80s to massive festival crowds in the 2000s, Christian punks have screamed their faith as loudly as their politics.
              The pit can be sacred. The distortion can be a prayer. These bands proved it.
            </p>

            <div className="punk-divider"><span style={{color:"var(--christian-gold)"}}>// KEY BANDS //</span></div>

            <div className="christian-grid">
              {CHRISTIAN_PUNK_BANDS.map((b, i) => (
                <div key={i} className="christian-card">
                  <div className="christian-band-name">{b.name}</div>
                  <div className="christian-genre">{b.genre}</div>
                  <div className="christian-note">{b.note}</div>
                </div>
              ))}
            </div>

            <div className="punk-divider"><span style={{color:"var(--christian-gold)"}}>// CORE VALUES //</span></div>

            <div className="christian-values">
              {["Radical Authenticity", "Care for the Outcast", "DIY Community", "Anti-Materialism", "Social Justice", "Raw Honesty in Worship", "Non-Conformity", "Grace Over Judgment"].map((v, i) => (
                <div key={i} className="value-chip">{v}</div>
              ))}
            </div>
          </div>

          <div className="punk-divider"><span>// LABELS & COMMUNITY //</span></div>
          <div className="band-grid">
            {[
              { title: "Tooth & Nail Records", desc: "Seattle-based Christian alternative label founded 1993. Home to Underoath, MxPx, Anberlin, Norma Jean, and dozens more. The Epitaph of Christian punk." },
              { title: "Solid State Records", desc: "Tooth & Nail's heavier imprint. The Chariot, Demon Hunter, Haste the Day. Uncompromisingly brutal, explicitly Christian." },
              { title: "Cornerstone Festival", desc: "Annual festival in Illinois (1984–2012) that was the heartbeat of the Christian alternative scene. Punk, metal, folk, and theology under one sky." },
              { title: "The Warped Tour Factor", desc: "Christian punk bands regularly played Warped Tour alongside secular acts, proving the music could stand on its own merits in any company." },
            ].map((t, i) => (
              <div key={i} className="band-card" style={{borderTopColor:"var(--christian-gold)"}}>
                <div className="band-name" style={{color:"var(--christian-gold)", marginBottom:"0.5rem"}}>{t.title}</div>
                <div className="band-desc">{t.desc}</div>
              </div>
            ))}
          </div>

          <div className="manifesto" style={{background:"var(--christian-purple)"}}>
            <p className="manifesto-text">"We are not the ones the world has sanitized. We are the ones who show up to the show with our Bibles dog-eared, our jeans torn, and our voices raw. The gospel was never meant to be polite."</p>
            <p className="manifesto-attr">— THE SPIRIT OF CHRISTIAN PUNK</p>
          </div>
        </div>
      )}

      {/* GALLERY */}
      {activeSection === "GALLERY" && (
        <div className="section-wrap">
          <h2 className="section-title">Gallery</h2>
          <p className="section-sub">// ICONIC VIDEOS · PHOTOGRAPHERS · PUNK PHOTO ARCHIVES //</p>

          <div className="punk-divider"><span>// ESSENTIAL PUNK VIDEOS //</span></div>
          <div className="video-grid">
            {[
              { title: "The Clash — 'London Calling' (Official HD Video)", url: "https://www.youtube.com/watch?v=a3XqMtam1I0" },
              { title: "Ramones — 'Blitzkrieg Bop' (Official Music Video)", url: "https://www.youtube.com/watch?v=268C3N2dDYk" },
              { title: "Dead Kennedys — 'Holiday in Cambodia' (Official Video)", url: "https://www.youtube.com/watch?v=Qr6NOsluHYg" },
              { title: "Bad Brains — 'Pay to Cum' Live at CBGB's 1979", url: "https://www.youtube.com/watch?v=OP_gUFvN3Mc" },
              { title: "Bad Brains — 'Banned in D.C.' (Official)", url: "https://www.youtube.com/watch?v=221K0gSHBJc" },
              { title: "Black Flag — 'Rise Above' (Official Video)", url: "https://www.youtube.com/watch?v=9TLHM-TCNWQ" },
            ].map((v, i) => (
              <a key={i} href={v.url} target="_blank" rel="noopener noreferrer" style={{textDecoration:"none"}}>
                <div className="video-embed">
                  <div className="video-play">▶</div>
                  <div className="video-title">{v.title}</div>
                </div>
              </a>
            ))}
          </div>

          <div className="punk-divider"><span>// WOMEN IN PUNK — ESSENTIAL VIDEOS //</span></div>
          <div className="video-grid">
            {[
              { title: "Bikini Kill — 'Rebel Girl' Live", url: "https://www.youtube.com/results?search_query=Bikini+Kill+Rebel+Girl+live" },
              { title: "Sleater-Kinney — 'Dig Me Out' Live", url: "https://www.youtube.com/results?search_query=Sleater-Kinney+Dig+Me+Out+live" },
              { title: "Patti Smith — 'Gloria' Live 1976", url: "https://www.youtube.com/results?search_query=Patti+Smith+Gloria+live+1976" },
              { title: "X-Ray Spex — 'Oh Bondage Up Yours!'", url: "https://www.youtube.com/results?search_query=X-Ray+Spex+Oh+Bondage+Up+Yours" },
              { title: "Amyl and the Sniffers — Live", url: "https://www.youtube.com/results?search_query=Amyl+and+the+Sniffers+live" },
              { title: "The Linda Lindas — 'Racist, Sexist Boy'", url: "https://www.youtube.com/results?search_query=Linda+Lindas+Racist+Sexist+Boy" },
            ].map((v, i) => (
              <a key={i} href={v.url} target="_blank" rel="noopener noreferrer" style={{textDecoration:"none"}}>
                <div className="video-embed" style={{borderColor:"rgba(255,107,157,0.3)"}}>
                  <div className="video-play" style={{color:"#ff6b9d"}}>▶</div>
                  <div className="video-title">{v.title}</div>
                </div>
              </a>
            ))}
          </div>

          <div className="punk-divider"><span>// DOCUMENTARIES & LIVE SHOWS //</span></div>
          <div className="video-grid">
            {[
              { title: "The Decline of Western Civilization (1981) — Full Doc", url: "https://www.youtube.com/results?search_query=Decline+of+Western+Civilization+1981+full" },
              { title: "American Hardcore Documentary — Trailer", url: "https://www.youtube.com/results?search_query=American+Hardcore+documentary" },
              { title: "Punk Britannia — BBC Documentary", url: "https://www.youtube.com/results?search_query=Punk+Britannia+BBC+documentary" },
              { title: "The Punk Singer — Kathleen Hanna Documentary", url: "https://www.youtube.com/results?search_query=The+Punk+Singer+documentary+Kathleen+Hanna" },
              { title: "End of the Century — The Ramones Story", url: "https://www.youtube.com/results?search_query=End+of+the+Century+Ramones+documentary" },
              { title: "Afropunk Documentary (2003)", url: "https://www.youtube.com/results?search_query=Afropunk+documentary+2003+James+Spooner" },
            ].map((v, i) => (
              <a key={i} href={v.url} target="_blank" rel="noopener noreferrer" style={{textDecoration:"none"}}>
                <div className="video-embed" style={{borderColor:"rgba(245,196,0,0.3)"}}>
                  <div className="video-play" style={{color:"var(--yellow)"}}>▶</div>
                  <div className="video-title">{v.title}</div>
                </div>
              </a>
            ))}
          </div>

          <div className="punk-divider"><span>// LEGENDARY PUNK PHOTOGRAPHERS //</span></div>
          <p style={{fontFamily:"'Share Tech Mono', monospace", fontSize:"0.75rem", color:"var(--grey)", marginBottom:"2rem", lineHeight:"1.7"}}>
            Punk was always documented from the inside. These photographers weren't observers — they were part of the scene, camera in hand, capturing history as it happened.
          </p>
          <div className="photographer-grid">
            {PUNK_PHOTOGRAPHERS.map((p, i) => (
              <div key={i} className="photographer-card">
                <span className="photographer-emoji">{p.emoji}</span>
                <div className="photographer-name">{p.name}</div>
                <div className="photographer-era">{p.era}</div>
                <div className="photographer-known">Known for: {p.known}</div>
                <p className="photographer-bio">{p.bio}</p>
                <a href={p.gallery} target="_blank" rel="noopener noreferrer" className="photographer-link">
                  → VIEW PHOTOGRAPHY
                </a>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// ONLINE PUNK PHOTO GALLERIES //</span></div>
          <div className="photo-gallery-grid">
            {PUNK_PHOTO_GALLERIES.map((g, i) => (
              <a key={i} href={g.url} target="_blank" rel="noopener noreferrer" className="photo-gallery-card">
                <span className="photo-gallery-emoji">{g.emoji}</span>
                <div className="photo-gallery-name">{g.name}</div>
                <p className="photo-gallery-desc">{g.desc}</p>
              </a>
            ))}
          </div>

          <div className="punk-divider"><span>// DOCUMENT YOUR SCENE //</span></div>
          <div className="manifesto">
            <p className="manifesto-text">Punk has always been documented by the people inside it. If you have photos, zines, or footage from local shows — share them. The archive belongs to the community.</p>
          </div>
        </div>
      )}

      {/* MEDIA */}
      {activeSection === "MEDIA" && (
        <div className="section-wrap">
          {selectedMedia && (
            <MediaReader item={selectedMedia} onClose={() => setSelectedMedia(null)} />
          )}
          <h2 className="section-title">Books & Films</h2>
          <p className="section-sub">// PUNK CULTURE IN PRINT AND ON SCREEN — CLICK ANY CARD TO READ A FULL FEATURE //</p>
          <div className="section-cta">
            <a href="#media-quiz" className="quiz-jump-button">Jump to media quiz</a>
          </div>

          <div className="punk-divider"><span>// ESSENTIAL BOOKS //</span></div>
          <div className="media-grid">
            {rotatedBooks.map((item, i) => (
              <div key={i} className="media-card" style={{borderTopColor:"var(--white)"}}
                onClick={() => setSelectedMedia({...item, mediaType:"book"})}>
                <span className="media-card-emoji">{item.emoji}</span>
                <div className="media-card-year">{item.year}</div>
                <div className="media-card-genre">{item.genre}</div>
                <div className="media-card-title">{item.title}</div>
                <div className="media-card-author">{item.author}</div>
                <div className="media-card-desc">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// ESSENTIAL FILMS //</span></div>
          <div className="media-grid">
            {rotatedFilms.map((item, i) => (
              <div key={i} className="media-card" style={{borderTopColor:"var(--red)"}}
                onClick={() => setSelectedMedia({...item, mediaType:"film"})}>
                <span className="media-card-emoji">{item.emoji}</span>
                <div className="media-card-year">{item.year}</div>
                <div className="media-card-genre">{item.genre}</div>
                <div className="media-card-title">{item.title}</div>
                <div className="media-card-author">Dir. {item.director}</div>
                <div className="media-card-desc">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// QUIZ: WHAT PUNK MEDIA ARE YOU? //</span></div>
          <div id="media-quiz">
            <PunkTypeQuiz
              title="// WHAT PUNK MEDIA ARE YOU? //"
              intro="Choose your favorite punk media mood and discover whether books, films, documentaries, or zines fit your style."
              questions={MEDIA_QUIZ_QUESTIONS}
              results={MEDIA_QUIZ_RESULTS}
              storageKey="mediaPagePunkQuizPollCounts"
              initialCounts={MEDIA_INITIAL_POLL_COUNTS}
              panelLabel="Media page favorite"
              pollHeading="Community media poll snapshot"
              panelCopy="Live results from the media page show which format the community prefers right now."
            />
          </div>

          <div className="punk-divider"><span>// SHORT FILMS //</span></div>
          <div className="media-grid">
            {rotatedShortFilms.map((item, i) => (
              <div key={i} className="media-card" style={{borderTopColor:"var(--grey)"}}
                onClick={() => setSelectedMedia({...item, mediaType:"short film"})}>
                <span className="media-card-emoji">{item.emoji}</span>
                <div className="media-card-year">{item.year}</div>
                <div className="media-card-genre">{item.genre}</div>
                <div className="media-card-title">{item.title}</div>
                <div className="media-card-author">{item.director}</div>
                <div className="media-card-desc">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="punk-divider"><span>// DOCUMENTARIES //</span></div>
          <div className="media-grid">
            {rotatedDocumentaries.map((item, i) => (
              <div key={i} className="media-card" style={{borderTopColor:"var(--yellow)"}}
                onClick={() => setSelectedMedia({...item, mediaType:"documentary"})}>
                <span className="media-card-emoji">{item.emoji}</span>
                <div className="media-card-year">{item.year}</div>
                <div className="media-card-genre">{item.genre}</div>
                <div className="media-card-title">{item.title}</div>
                <div className="media-card-author">Dir. {item.director}</div>
                <div className="media-card-desc">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="manifesto">
            <p className="manifesto-text">Punk was never just music. It was a way of seeing the world — and these books and films prove it. Read them. Watch them. Pass them on.</p>
          </div>
        </div>
      )}

      {/* MEET SID */}
      {activeSection === "MEET SID" && (
        <div className="section-wrap">
          <div className="sid-page">

            <div className="sid-hero">
              <div className="sid-robot">
                <div className="sid-robot-antenna">
                  <div className="sid-antenna-ball" />
                </div>
                <div className="sid-robot-head">
                  <div className="sid-mohawk">
                    {[...Array(5)].map((_, i) => <div key={i} className="sid-spike" style={{animationDelay:`${i*0.15}s`}} />)}
                  </div>
                  <div className="sid-robot-eyes">
                    <div className="sid-eye sid-eye-left"><div className="sid-pupil" /></div>
                    <div className="sid-eye sid-eye-right"><div className="sid-pupil" /></div>
                  </div>
                  <div className="sid-robot-mouth">
                    <div className="sid-mouth-teeth">
                      {[...Array(6)].map((_, i) => <div key={i} className="sid-tooth" />)}
                    </div>
                  </div>
                  <div className="sid-safety-pin" />
                </div>
                <div className="sid-robot-body">
                  <div className="sid-chest-panel">
                    <div className="sid-chest-light sid-light-1" />
                    <div className="sid-chest-light sid-light-2" />
                    <div className="sid-chest-light sid-light-3" />
                  </div>
                  <div className="sid-chest-badge">S.I.D</div>
                  <div className="sid-studs">
                    {[...Array(8)].map((_, i) => <div key={i} className="sid-stud" />)}
                  </div>
                </div>
                <div className="sid-robot-arms">
                  <div className="sid-arm sid-arm-left">
                    <div className="sid-hand">🤘</div>
                  </div>
                  <div className="sid-arm sid-arm-right">
                    <div className="sid-hand">🤘</div>
                  </div>
                </div>
                <div className="sid-robot-legs">
                  <div className="sid-leg sid-leg-left">
                    <div className="sid-boot" />
                  </div>
                  <div className="sid-leg sid-leg-right">
                    <div className="sid-boot" />
                  </div>
                </div>
              </div>

              <div className="sid-intro">
                <div className="sid-intro-tag">// MEET YOUR PUNK CULTURE EXPERT //</div>
                <h1 className="sid-intro-name">S<span>.</span>I<span>.</span>D<span>.</span></h1>
                <p className="sid-intro-full">Scene Intelligence Database</p>
                <p className="sid-intro-bio">
                  Oi. I'm SID — a punk-obsessed AI built to answer every question you've ever had about the scene.
                  Named after the one and only Sid Vicious, I've got everything he didn't — knowledge, context,
                  and the ability to actually play bass. I live on Insta Punk Mag to make sure no punk question
                  goes unanswered. Ask me anything. I don't bite. Much. 🤘
                </p>
                <button className="sid-launch-btn" onClick={() => document.querySelector('.chat-fab')?.click()}>
                  ⚡ LAUNCH CHAT WITH SID
                </button>
              </div>
            </div>

            <div className="punk-divider"><span>// WHAT SID KNOWS //</span></div>
            <div className="sid-knowledge-grid">
              {[
                { icon: "🎸", title: "Every Punk Subgenre", desc: "Proto-punk to post-hardcore, Oi! to anarcho, ska punk to crust — if it's got distortion and attitude, SID knows it." },
                { icon: "📜", title: "Punk History", desc: "CBGB to the Roxy, the Ramones to Refused. SID can trace the full timeline of punk from 1974 to right now." },
                { icon: "✝️", title: "Christian Punk", desc: "Underoath, MxPx, The Chariot, Norma Jean — SID knows the faith and the fury of Christian punk inside out." },
                { icon: "👢", title: "Fashion & DIY", desc: "Dr. Martens, battle jackets, mohawks, safety pins. SID knows how to look dangerous on any budget." },
                { icon: "📋", title: "Zines & Culture", desc: "From Sniffin' Glue to Riot Grrrl press — the underground print culture that punk built." },
                { icon: "🌍", title: "Global Punk Scenes", desc: "Indonesia, Brazil, Nigeria, Japan — punk is everywhere and SID knows the local scenes worldwide." },
                { icon: "🎥", title: "Films & Books", desc: "Every essential punk documentary, film, and book. SID can build your entire punk education watchlist." },
                { icon: "✊", title: "Punk Politics", desc: "Straight edge, anarchism, feminism, anti-racism — the politics that punk was built on." },
              ].map((item, i) => (
                <div key={i} className="sid-knowledge-card">
                  <div className="sid-knowledge-icon">{item.icon}</div>
                  <div className="sid-knowledge-title">{item.title}</div>
                  <div className="sid-knowledge-desc">{item.desc}</div>
                </div>
              ))}
            </div>

            <div className="punk-divider"><span>// THINGS TO ASK SID //</span></div>
            <div className="sid-questions-grid">
              {[
                "What's the difference between hardcore punk and metalcore?",
                "Which Sex Pistols album should I start with?",
                "How do I build a battle jacket from scratch?",
                "What is straight edge and where did it come from?",
                "Best Christian punk bands for someone new to the scene?",
                "What happened at the CBGB venue?",
                "Which punk documentaries should I watch first?",
                "What makes Oi! punk different from street punk?",
                "Who were the most important women in punk history?",
                "What is anarcho-punk and what do they believe?",
                "Best punk scenes outside the US and UK?",
                "How did punk influence fashion in the 1970s?",
              ].map((q, i) => (
                <div key={i} className="sid-question-chip" onClick={() => {
                  document.querySelector('.chat-fab')?.click();
                  setTimeout(() => {
                    const input = document.querySelector('.chat-input');
                    if (input) {
                      input.value = q;
                      input.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                  }, 300);
                }}>
                  <span className="sid-q-arrow">→</span> {q}
                </div>
              ))}
            </div>

            <div className="punk-divider"><span>// THE SID VICIOUS CONNECTION //</span></div>
            <div className="sid-origin">
              <div className="sid-origin-text">
                <p>SID is named after <strong>Sid Vicious</strong> — born John Simon Ritchie, bassist for the Sex Pistols, and one of punk's most iconic and tragic figures. Sid couldn't really play bass. He didn't care. And somehow that made him more punk than anyone around him.</p>
                <p>There's an irony in naming an all-knowing AI after the guy who famously knew nothing about music theory. SID the chatbot is the anti-Sid — all the attitude, all the knowledge, none of the chaos. Sid Vicious would probably hate it. Which makes it perfect.</p>
                <p>SID stands for <strong>Scene Intelligence Database</strong> — but the Vicious reference is the one that counts. 🤘</p>
              </div>
              <div className="sid-origin-facts">
                <div className="sid-fact-label">// SID VICIOUS //</div>
                {[
                  { label: "Born", val: "May 10, 1957 — London" },
                  { label: "Died", val: "February 2, 1979 — New York" },
                  { label: "Band", val: "Sex Pistols (1977–1978)" },
                  { label: "Real Name", val: "John Simon Ritchie" },
                  { label: "Known For", val: "Never Mind the Bollocks, chaos, the look" },
                  { label: "Legacy", val: "The visual face of UK punk forever" },
                ].map((f, i) => (
                  <div key={i} className="sid-fact-row">
                    <span className="sid-fact-label-item">{f.label}</span>
                    <span className="sid-fact-val">{f.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sid-cta-block">
              <div className="sid-cta-text">Ready to talk punk?</div>
              <button className="sid-launch-btn sid-launch-btn-big" onClick={() => document.querySelector('.chat-fab')?.click()}>
                ⚡ START CHATTING WITH SID
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="punk-footer">
        <div className="footer-logo">INSTA <span style={{color:"#ff2020", textShadow:"0 0 16px rgba(255,32,32,0.5)"}}>PUNK</span> MAG</div>
        <div className="footer-icons">
          {["🎸", "✊", "Ⓐ", "📋", "✝️"].map((e, i) => <span key={i}>{e}</span>)}
        </div>
        <div className="footer-text">
          THE COMPLETE PUNK CULTURE HUB<br />
          FASHION · MUSIC · HISTORY · FAITH · COMMUNITY<br /><br />
          <span style={{color:"#555"}}>Built with noise, static, and something to say. // Not for sale. Never for sale.</span>
        </div>
        <div className="kofi-wrap">
          <p className="kofi-label">// LIKE WHAT WE'RE DOING? KEEP THE NOISE ALIVE //</p>
          <a href="https://ko-fi.com/instapunkmag" target="_blank" rel="noopener noreferrer" className="kofi-btn">
            ☕ BUY US A COFFEE ON KO-FI
          </a>
        </div>
      </footer>
      <PunkChatBot />
    </div>
  );
}
