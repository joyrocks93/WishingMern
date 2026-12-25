export interface PhotoMemory {
  id: string;
  src: string;
  title: string;
  date: string;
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
  audio: {
    trackTitle: string;
    artist: string;
    /** Drop any MP3 into public/audio/our-song.mp3 to play your real song! */
    src: string;
  };
}

export const birthdayConfig: BirthdayConfig = {
  recipientName: 'Kolu',
  senderName: 'Yours, Always',
  birthdayDateLabel: 'December 25',
  // Update this to your real anniversary or first-met date (YYYY-MM-DDTHH:mm:ss)
  togetherSinceISO: '2024-06-15T18:30:00',

  passcode: {
    code: '2512',
    hint: 'Hint: Your special day (2512) — or press & hold my heart below',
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

  // Drop your real photos into public/photos/ and update src, title, date, location & caption!
  photos: [
    {
      id: 'mem-1',
      src: '/photos/photo-1.jpg',
      title: 'Under Our First Starry Sky',
      date: 'The Beginning',
      location: 'Where it all clicked',
      caption:
        'Somewhere between random late-night talks and your effortless smile, you quietly became my favourite part of every day.',
    },
    {
      id: 'mem-2',
      src: '/photos/photo-2.jpg',
      title: 'Warm Coffee & That Wrist',
      date: 'Cozy Evenings',
      location: 'Our favourite corner',
      caption:
        'I already thought that smartwatch would suit you—but honestly, seeing it on your wrist makes it look ten times more stunning.',
    },
    {
      id: 'mem-3',
      src: '/photos/photo-3.jpg',
      title: 'Walking Through Every Tide',
      date: 'Golden Twilight',
      location: 'Anywhere with you',
      caption:
        'Even on days that aren’t picture-perfect, I wouldn’t trade a single memory, silly joke, or endless conversation we’ve shared.',
    },
    {
      id: 'mem-4',
      src: '/photos/photo-4.jpg',
      title: 'Our Little Midnight World',
      date: 'Pure Magic',
      location: 'Just the two of us',
      caption:
        'Laughing over the stupidest things until our cheeks hurt is still my favourite hobby in the world.',
    },
    {
      id: 'mem-5',
      src: '/photos/photo-5.jpg',
      title: 'Places We Have Yet To Go',
      date: 'Future Horizons',
      location: 'Everywhere on our list',
      caption:
        'I cannot wait to travel to every place we’ve talked about and look back one day at how far we’ve come together.',
    },
    {
      id: 'mem-6',
      src: '/photos/photo-6.jpg',
      title: 'My Favourite Person',
      date: 'Today & Always',
      location: 'Right here in my heart',
      caption:
        'Never lose that little spark that makes you, YOU. Happy Birthday, my Kolu.',
    },
  ],

  constellations: {
    stars: [
      {
        id: 's1',
        x: 50,
        y: 34,
        label: 'Silly Talks',
        tag: 'Star I',
        secretMessage:
          'From our random 2 AM conversations to laughing at things nobody else would understand—my favourite sound is still you giggling.',
      },
      {
        id: 's2',
        x: 28,
        y: 22,
        label: 'Imperfect Days',
        tag: 'Star II',
        secretMessage:
          'Even through our disagreements and little fights, I never once stopped being grateful that it’s you I get to figure things out with.',
      },
      {
        id: 's3',
        x: 15,
        y: 42,
        label: 'Believe In You',
        tag: 'Star III',
        secretMessage:
          'You have so much quiet strength and potential inside you. Whenever life feels heavy, breathe—you don’t have to solve everything at once.',
      },
      {
        id: 's4',
        x: 50,
        y: 80,
        label: 'Everyday Presence',
        tag: 'Star IV',
        secretMessage:
          'You’re not just someone I love—you’ve woven yourself into the rhythm of my ordinary days, and that’s where the real magic lives.',
      },
      {
        id: 's5',
        x: 85,
        y: 42,
        label: 'On Your Wrist',
        tag: 'Star V',
        secretMessage:
          'Every time you glance down at your new smartwatch, I hope it reminds you that someone out here is endlessly proud of you.',
      },
      {
        id: 's6',
        x: 72,
        y: 22,
        label: 'Future Miles',
        tag: 'Star VI',
        secretMessage:
          'Countless more birthdays, spontaneous trips, peaceful mornings, and places we’ve only pinned on maps so far—I want them all with you.',
      },
      {
        id: 's7',
        x: 50,
        y: 54,
        label: 'Choosing You',
        tag: 'Heart Star',
        secretMessage:
          'I’m not perfect, and sometimes I overthink or fumble my words—but never doubt how deeply I choose you, today and on every ordinary tomorrow.',
      },
    ],
    edges: [
      ['s1', 's2'],
      ['s2', 's3'],
      ['s3', 's4'],
      ['s4', 's5'],
      ['s5', 's6'],
      ['s6', 's1'],
      ['s1', 's7'],
      ['s7', 's4'],
    ],
    finalSecretTitle: 'Constellation Complete ✨',
    finalSecretMessage:
      'Every single star leads back to the same truth: my favourite place in any universe is right beside you, Kolu.',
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

  audio: {
    trackTitle: 'Starlight Serenade (For Kolu)',
    artist: 'Midnight Music Box',
    src: '/audio/our-song.mp3',
  },
};
