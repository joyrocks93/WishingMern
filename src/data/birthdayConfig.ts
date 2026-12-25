export type PhotoEra =
  | 'Through The Years'
  | 'Jan–Feb 2026'
  | 'May–Sep 2026'
  | 'Oct–Dec 2026';

export interface PhotoMemory {
  id: string;
  src: string;
  title: string;
  date: string;
  era: PhotoEra;
  location: string;
  caption: string;
}

export interface ConstellationStar {
  id: string;
  /** X coordinate inside a 0..100 SVG viewBox */
  x: number;
  /** Y coordinate inside a 0..100 SVG viewBox */
  y: number;
  label: string;
  tag: string;
  secretMessage: string;
}

export interface ScratchCoupon {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  code: string;
}

export type FallbackMood =
  | 'sunshine'
  | 'thousandYears'
  | 'serenade'
  | 'twinkle'
  | 'waltz'
  | 'lantern';

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  /** Path to audio JSON/file inside public/audio/ (optional if using fallbackMood) */
  src?: string;
  /** Shown in the playlist drawer so she sees which part of the story it belongs to */
  chapterLabel: string;
  /** Section IDs ('hero', 'cake', 'polaroids', 'timeline', 'constellation', 'letter', 'gifts', 'finale') */
  chapters: string[];
  /** Optional built-in synthesized melody used only if specified and MP3 isn't added */
  fallbackMood?: FallbackMood;
}

export interface BirthdayConfig {
  recipientName: string;
  senderName: string;
  birthdayDateLabel: string;
  /** ISO string used for the live "Every Second With You" counter */
  togetherSinceISO: string;
  passcode: {
    /** 4-digit secret code (e.g., her birthday DDMM or anniversary) */
    code: string;
    hint: string;
    riddlePrompt: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    poeticLines: string[];
  };
  photos: PhotoMemory[];
  constellations: {
    stars: ConstellationStar[];
    /** Pairs of star IDs connected by golden constellation lines */
    edges: [string, string][];
    finalSecretTitle: string;
    finalSecretMessage: string;
  };
  loveLetter: {
    envelopeTo: string;
    greeting: string;
    paragraphs: string[];
    closing: string;
    signature: string;
    postscript: string;
  };
  loveJarReasons: string[];
  coupons: ScratchCoupon[];
  soundtrack: {
    /** When true, scrolling into a new chapter smoothly transitions to that chapter's song */
    autoSwitchByChapter: boolean;
    tracks: AudioTrack[];
  };
  reactionRecorder: {
    /** Shows the consented "Capture Birthday Reaction" camera option */
    enabled: boolean;
    /** Paste your deployed Google Apps Script Web App URL here (see GOOGLE_DRIVE_SETUP.md) */
    driveUploadUrl: string;
    /** Auto-splits long recordings into safe uploadable segments (seconds) */
    maxSegmentSeconds: number;
  };
}

export const birthdayConfig: BirthdayConfig = {
  recipientName: 'Kolu',
  senderName: 'Yours, Always',
  birthdayDateLabel: 'December 26',
  // Update this to your real anniversary or first-met date (YYYY-MM-DDTHH:mm:ss)
  togetherSinceISO: '2024-06-15T18:30:00',

  passcode: {
    code: '2612',
    hint: 'Hint: Your special day (2612) — or press & hold my heart below',
    riddlePrompt: 'A little universe made just for you, Kolu.',
  },

  hero: {
    eyebrow: 'Written in Midnight & Rose Gold',
    headline: 'Happy Birthday, Kolu',
    subtitle:
      'For the girl who turned my ordinary days into my favourite memories.',
    poeticLines: [
      'You deserve to feel loved every single day.',
      'Even our little fights have a home in my heart.',
      'Here is to every laugh, dream, and birthday still ahead of us.',
    ],
  },

  // All 32 timeline photos lined up chronologically from 5 years ago through Dec 2026
  photos: [
    {
      id: 'mem-01',
      src: '/photos/01_5-years-ago.jpg',
      title: 'Five Years Ago',
      date: '5 Years Ago • 2021',
      era: 'Through The Years',
      location: 'Where our story started',
      caption: 'Looking back five years later, I still smile knowing how far we have come since here.',
    },
    {
      id: 'mem-02',
      src: '/photos/02_4-years-ago.jpg',
      title: 'Four Years Ago',
      date: '4 Years Ago • 2022',
      era: 'Through The Years',
      location: 'Early memories',
      caption: 'One of those quiet throwbacks that reminds me how effortlessly you became part of my life.',
    },
    {
      id: 'mem-03',
      src: '/photos/03_4-years-ago-2.jpg',
      title: 'Another 2022 Frame',
      date: '4 Years Ago • 2022',
      era: 'Through The Years',
      location: 'Keeping every memory',
      caption: 'Four years later and this moment still feels just as warm as the day it was taken.',
    },
    {
      id: 'mem-04',
      src: '/photos/04_1-5-years-ago.jpg',
      title: 'Growing Closer',
      date: '1.5 Years Ago • 2025',
      era: 'Through The Years',
      location: 'Halfway to today',
      caption: 'Somewhere between our silly talks and endless laughs, every ordinary day started shining.',
    },
    {
      id: 'mem-05',
      src: '/photos/05_1-5-years-ago-2.jpg',
      title: 'Pure Comfort',
      date: '1.5 Years Ago • 2025',
      era: 'Through The Years',
      location: 'Always my favourite view',
      caption: 'Proof that even the simplest moments turn unforgettable when you are in them.',
    },
    {
      id: 'mem-06',
      src: '/photos/06_last-year.jpg',
      title: 'Last Year’s Keepsake',
      date: 'Last Year • 2025',
      era: 'Through The Years',
      location: 'One year ago',
      caption: 'Before this whole year of new memories began—still one of my favourite frames of us.',
    },
    {
      id: 'mem-07',
      src: '/photos/07_2026-01-04.jpg',
      title: 'Opening 2026 Together',
      date: 'Jan 4, 2026',
      era: 'Jan–Feb 2026',
      location: 'First week of the year',
      caption: 'Starting the new year right—your smile already setting the tone for all of 2026.',
    },
    {
      id: 'mem-08',
      src: '/photos/08_2026-01-04-2.jpg',
      title: 'January Glow',
      date: 'Jan 4, 2026',
      era: 'Jan–Feb 2026',
      location: 'Winter sunshine',
      caption: 'One frame from January 4th was never enough—some days deserve to be saved twice.',
    },
    {
      id: 'mem-09',
      src: '/photos/09_2026-01-04-3.jpg',
      title: 'Three Times Over',
      date: 'Jan 4, 2026',
      era: 'Jan–Feb 2026',
      location: 'January memories',
      caption: 'Little moments, big laughs, and starting the year with my favourite person.',
    },
    {
      id: 'mem-10',
      src: '/photos/10_2026-01-23.jpg',
      title: 'Winter Day Out',
      date: 'Jan 23, 2026',
      era: 'Jan–Feb 2026',
      location: 'January 23rd',
      caption: 'One of those days I wish I could bottle up and revisit anytime life gets loud.',
    },
    {
      id: 'mem-11',
      src: '/photos/11_2026-01-23-2.jpg',
      title: 'Candid & Golden',
      date: 'Jan 23, 2026',
      era: 'Jan–Feb 2026',
      location: 'Right beside you',
      caption: 'Everything just looks softer and happier when you are smiling like this.',
    },
    {
      id: 'mem-12',
      src: '/photos/12_2026-01-23-3.jpg',
      title: 'Still From Jan 23',
      date: 'Jan 23, 2026',
      era: 'Jan–Feb 2026',
      location: 'Same unforgettable day',
      caption: 'Random laughter and endless conversations—nothing in the world beats this.',
    },
    {
      id: 'mem-13',
      src: '/photos/13_2026-01-25.jpg',
      title: 'Two Days Later',
      date: 'Jan 25, 2026',
      era: 'Jan–Feb 2026',
      location: 'January 25th',
      caption: 'Back again two days later making more memories I would never trade for anything.',
    },
    {
      id: 'mem-14',
      src: '/photos/14_2026-01-25-2.jpg',
      title: 'Side By Side',
      date: 'Jan 25, 2026',
      era: 'Jan–Feb 2026',
      location: 'Always choosing us',
      caption: 'Just us being us—the easiest and happiest feeling I know.',
    },
    {
      id: 'mem-15',
      src: '/photos/15_2026-02-07.jpg',
      title: 'February Spark',
      date: 'Feb 7, 2026',
      era: 'Jan–Feb 2026',
      location: 'Early February',
      caption: 'Another ordinary day you turned into a memory I still come back to.',
    },
    {
      id: 'mem-16',
      src: '/photos/16_2026-02-22.jpg',
      title: 'Feb 22nd Moments',
      date: 'Feb 22, 2026',
      era: 'Jan–Feb 2026',
      location: 'Late February',
      caption: 'Every time I look at this photo, I remember exactly why I adore you so much.',
    },
    {
      id: 'mem-17',
      src: '/photos/17_2026-02-22-2.png',
      title: 'Saved Forever',
      date: 'Feb 22, 2026',
      era: 'Jan–Feb 2026',
      location: 'February 22nd',
      caption: 'Another keepsake from the same day—because your warmth makes every frame shine.',
    },
    {
      id: 'mem-18',
      src: '/photos/18_2026-02.png',
      title: 'February Chapter',
      date: 'February 2026',
      era: 'Jan–Feb 2026',
      location: 'Winter 2026',
      caption: 'Closing out February grateful for every minute, joke, and smile we shared.',
    },
    {
      id: 'mem-19',
      src: '/photos/19_2026-05-30.jpg',
      title: 'May Sunshine',
      date: 'May 30, 2026',
      era: 'May–Sep 2026',
      location: 'End of May',
      caption: 'Late May warmth and another reminder that my favourite place is wherever you are.',
    },
    {
      id: 'mem-20',
      src: '/photos/20_few-months-ago.png',
      title: 'A Few Months Ago',
      date: 'Mid 2026',
      era: 'May–Sep 2026',
      location: 'Summer memories',
      caption: 'Not too long ago, yet already one of the sweetest chapters of this whole year.',
    },
    {
      id: 'mem-21',
      src: '/photos/21_2026-09-05.jpg',
      title: 'September Fifth',
      date: 'Sep 5, 2026',
      era: 'May–Sep 2026',
      location: 'Early September',
      caption: 'Stepping into autumn with the same laughter that makes every season feel bright.',
    },
    {
      id: 'mem-23',
      src: '/photos/23_2026-10-15.jpg',
      title: 'October Begins',
      date: 'Oct 15, 2026',
      era: 'Oct–Dec 2026',
      location: 'Mid-October',
      caption: 'The start of an unforgettable October streak—one memory leading right into the next.',
    },
    {
      id: 'mem-24',
      src: '/photos/24_2026-10-16.jpg',
      title: 'October Sixteenth',
      date: 'Oct 16, 2026',
      era: 'Oct–Dec 2026',
      location: 'Day two in a row',
      caption: 'Never running out of silly things to laugh about—even when we’ve talked all day.',
    },
    {
      id: 'mem-25',
      src: '/photos/25_2026-10-18.jpg',
      title: 'Oct 18th Memories',
      date: 'Oct 18, 2026',
      era: 'Oct–Dec 2026',
      location: 'October 18th',
      caption: 'Every little moment with you adds another quiet piece of happiness to my heart.',
    },
    {
      id: 'mem-26',
      src: '/photos/26_2026-10-18-2.jpg',
      title: 'Evening Glow',
      date: 'Oct 18, 2026',
      era: 'Oct–Dec 2026',
      location: 'Same night, more smiles',
      caption: 'Even on days that aren’t perfect, having you right there makes everything worth it.',
    },
    {
      id: 'mem-27',
      src: '/photos/27_2026-10-19.jpg',
      title: 'October Nineteenth',
      date: 'Oct 19, 2026',
      era: 'Oct–Dec 2026',
      location: 'October 19th',
      caption: 'Another day, another reminder of how lucky I am to keep learning and growing with you.',
    },
    {
      id: 'mem-28',
      src: '/photos/28_2026-10-20.jpg',
      title: 'October Twentieth',
      date: 'Oct 20, 2026',
      era: 'Oct–Dec 2026',
      location: 'October 20th',
      caption: 'Rounding off our favourite October week with the brightest smile in my gallery.',
    },
    {
      id: 'mem-29',
      src: '/photos/29_2026-10-20-2.jpg',
      title: 'One More From Oct 20',
      date: 'Oct 20, 2026',
      era: 'Oct–Dec 2026',
      location: 'Holding onto the moment',
      caption: 'A little snapshot I knew I had to include—pure, effortless Kolu energy.',
    },
    {
      id: 'mem-30',
      src: '/photos/30_2026-11-01.jpg',
      title: 'Hello, November',
      date: 'Nov 1, 2026',
      era: 'Oct–Dec 2026',
      location: 'First of November',
      caption: 'Welcoming November together—grateful for how natural choosing each other feels.',
    },
    {
      id: 'mem-31',
      src: '/photos/31_2026-11-14.jpg',
      title: 'November Fourteenth',
      date: 'Nov 14, 2026',
      era: 'Oct–Dec 2026',
      location: 'Mid-November',
      caption: 'Some photos just carry peace in them, and this one from November 14th is pure gold.',
    },
    {
      id: 'mem-32',
      src: '/photos/32_2026-11-14-2.jpg',
      title: 'Still Glowing',
      date: 'Nov 14, 2026',
      era: 'Oct–Dec 2026',
      location: 'November 14th',
      caption: 'Never lose that spark that makes you, YOU—this frame says it all.',
    },
    {
      id: 'mem-33',
      src: '/photos/33_2026-12-25.jpg',
      title: 'Right Before Twenty-Six',
      date: 'Dec 25, 2026 • Birthday Eve',
      era: 'Oct–Dec 2026',
      location: 'Today & forever ahead',
      caption: 'From five years ago all the way to tonight—Happy 26th Birthday, my Kolu. Here’s to every chapter still ahead of us.',
    },
  ],

  constellations: {
    stars: [
      {
        id: 's1',
        x: 15,
        y: 52,
        label: 'Silly Talks',
        tag: 'Star I • Silly Talks',
        secretMessage:
          'From our random 2 AM conversations to laughing at things nobody else would understand—my favourite sound is still you giggling.',
      },
      {
        id: 's2',
        x: 39,
        y: 23,
        label: 'Believe In You',
        tag: 'Star II • Believe In You',
        secretMessage:
          'You have so much quiet strength and potential inside you. Whenever life feels heavy, breathe—you don’t have to solve everything at once.',
      },
      {
        id: 's3',
        x: 31,
        y: 44,
        label: 'Imperfect Days',
        tag: 'Star III • Imperfect Days',
        secretMessage:
          'Even through our disagreements and little fights, I never once stopped being grateful that it’s you I get to figure things out with.',
      },
      {
        id: 's4',
        x: 32,
        y: 71,
        label: 'Choosing You',
        tag: 'Star IV • Choosing You',
        secretMessage:
          'I’m not perfect, and sometimes I overthink or fumble my words—but never doubt how deeply I choose you, today and on every ordinary tomorrow.',
      },
      {
        id: 's5',
        x: 55,
        y: 42,
        label: 'Everyday Magic',
        tag: 'Star V • Everyday Presence',
        secretMessage:
          'You’re not just someone I love—you’ve woven yourself into the rhythm of my ordinary days, and that’s where the real magic lives.',
      },
      {
        id: 's6',
        x: 56,
        y: 71,
        label: 'On Your Wrist',
        tag: 'Star VI • On Your Wrist',
        secretMessage:
          'Every time you glance down at your new smartwatch, I hope it reminds you that someone out here is endlessly proud of you.',
      },
      {
        id: 's7',
        x: 74,
        y: 33,
        label: 'Future Miles',
        tag: 'Star VII • Future Miles',
        secretMessage:
          'Countless more birthdays, spontaneous trips, peaceful mornings, and places we’ve only pinned on maps so far—I want them all with you.',
      },
      {
        id: 's8',
        x: 82,
        y: 55,
        label: 'Always You',
        tag: 'Heart Star • Always You',
        secretMessage:
          'Keep smiling, keep shining, and never lose that little spark that makes you YOU, Kolu.',
      },
    ],
    edges: [
      // Sagittarius Arrow & Bow
      ['s1', 's3'],
      ['s1', 's4'],
      ['s2', 's3'],
      ['s3', 's4'],
      // Sagittarius Lid & Body
      ['s2', 's5'],
      ['s3', 's5'],
      ['s4', 's6'],
      ['s5', 's6'],
      // Sagittarius Handle
      ['s5', 's7'],
      ['s7', 's8'],
      ['s8', 's6'],
    ],
    finalSecretTitle: 'Written In Your Stars ✨',
    finalSecretMessage:
      'Every single star of your Sagittarius sky leads back to the same truth: my favourite place in any universe is right beside you, Kolu.',
  },

  loveLetter: {
    envelopeTo: 'To my Kolu ❤️',
    greeting: 'My dearest Kolu,',
    paragraphs: [
      'Happy Birthday, my favourite person. If I could wrap up every piece of peace, warmth, and quiet joy in the world and hand it to you today, it still wouldn’t come close to what you deserve—not just on your birthday, but on every single ordinary day of the year.',
      'I don’t always know how to put big feelings into neat sentences, so let me say it simply: having you in my life is something I hold onto gently and gratefully. You’re not just someone I love—you’ve become part of my everyday rhythm. From our silly conversations and random bursts of laughter to our little fights, stubborn debates, and late-night talks, every piece of us has its own permanent corner in my heart.',
      'Please never forget how capable and bright you are. You have so many dreams waiting for you, and I want to be right there in the front row cheering as you grow into everything you’ve ever hoped for. Whenever life feels noisy or overwhelming, take a slow breath—you don’t have to figure out tomorrow all at once. Keep your confidence close, and never hesitate to walk away from anything that steals your peace.',
      'By the way, I hope you’ve been smiling at your little birthday surprise—I knew that smartwatch would look lovely on you, though honestly, seeing it on your wrist makes it look even more stunning. Every time you check the time, consider it a tiny hug from me.',
      'I know I’m not flawless. Sometimes I overthink, sometimes I annoy you, and sometimes I stumble when trying to show what I feel. But one thing I never want you to question is how deeply I value you—and how ready I am to keep learning you, growing with you, and choosing you even on the simplest days.',
      'Here’s to peaceful mornings, fearless adventures, traveling to every place we’ve talked about, laughing over the stupidest things, and celebrating so many more birthdays side by side.',
    ],
    closing: 'Keep smiling, keep shining, and never lose what makes you YOU.',
    signature: 'I love you so much, Kolu ❤️',
    postscript: 'P.S. Look up at the lanterns next—I saved one more wish for you.',
  },

  loveJarReasons: [
    'How your laugh can instantly reset the mood of my entire day.',
    'The way our silly conversations turn five minutes into two hours.',
    'How even after our little fights, we still find our way back to us.',
    'The quiet strength you carry even when you doubt yourself.',
    'How effortless it feels to choose you on completely ordinary days.',
    'The way your eyes light up when you talk about your dreams.',
    'Because seeing that smartwatch on your wrist honestly made my week.',
    'How you make even doing nothing at all feel like a real date.',
    'Your warmth, your heart, and every little quirk that makes you YOU.',
    'The endless discussions where we solve nothing and laugh at everything.',
    'Because imagining our future trips makes me genuinely excited for tomorrow.',
    'How safe it feels to be imperfect and completely myself around you.',
    'The way you deserve peaceful mornings and zero stolen peace.',
    'Because out of everyone in the world, you’re still my favourite person.',
    'How one smile from you makes every overthought worry go quiet.',
    'Because celebrating your birthday feels like celebrating my favourite miracle.',
  ],

  coupons: [
    {
      id: 'c1',
      title: 'Dream Trip Pass',
      subtitle: 'One destination on our list—you pick the place, I’ll handle the plan.',
      emoji: '✈️',
      code: 'KOLU-ADVENTURE',
    },
    {
      id: 'c2',
      title: 'No-Overthinking Comfort Night',
      subtitle: 'Zero stress, endless hugs, long listen-session & your favourite comfort food.',
      emoji: '🌙',
      code: 'PEACE-FOR-KOLU',
    },
    {
      id: 'c3',
      title: 'Stupid-Laughs Movie Date',
      subtitle: 'Unlimited snacks, terrible jokes & full remote control privileges.',
      emoji: '🍿',
      code: 'COZY-CINEMA',
    },
    {
      id: 'c4',
      title: 'One Birthday Wish, No Questions',
      subtitle: 'Redeemable anytime for whatever makes you smile today.',
      emoji: '✨',
      code: 'MY-FAVOURITE',
    },
  ],

  soundtrack: {
    autoSwitchByChapter: true,
    tracks: [
      {
        id: 'track-1',
        title: 'You Are My Sunshine',
        artist: 'Opening & Cake',
        chapterLabel: 'Hero & Cake',
        chapters: ['hero', 'cake'],
        fallbackMood: 'sunshine',
      },
      {
        id: 'track-2',
        title: 'A Thousand Years',
        artist: 'Christina Perri',
        src: '/audio/one_thousand_years.json',
        chapterLabel: 'Polaroids & Timeline',
        chapters: ['polaroids', 'timeline'],
        fallbackMood: 'thousandYears',
      },
      {
        id: 'track-3',
        title: 'Celine Dion',
        artist: 'Celine Dion',
        src: '/audio/celine_dion.json',
        chapterLabel: 'Stars & Love Letter',
        chapters: ['constellation', 'letter'],
      },
      {
        id: 'track-4',
        title: 'Perfect',
        artist: 'Ed Sheeran',
        src: '/audio/ed_sheeran_perfect.json',
        chapterLabel: 'Star Jar & Finale',
        chapters: ['gifts', 'finale'],
      },
    ],
  },

  reactionRecorder: {
    enabled: true,
    // Paste your Google Apps Script Web App URL here after following GOOGLE_DRIVE_SETUP.md
    driveUploadUrl: 'https://script.google.com/macros/s/AKfycbwvTIP5WHozVyfBq1ZzcwTCdyPhU-2g_0AJ8pceKUEBWkf-eUXlCSuGG1rqSD4O95os/exec',
    maxSegmentSeconds: 25,
  },
};
