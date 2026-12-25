# Happy Birthday, Kolu ✨

A mobile-first, Midnight Starlight & Rose Gold interactive birthday experience built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP, and custom HTML5 Canvas & Web Audio engines.

## Quick Personalization Guide

### 1. Add Your Real Photos
Drop your photos into `public/photos/` (e.g., `photo-1.jpg` through `photo-6.jpg`, or add more) and edit the `photos` array in `src/data/birthdayConfig.ts` to update titles, dates, locations, and captions.

### 2. Customize Names, Dates & Passcode
Open `src/data/birthdayConfig.ts`:
- `passcode.code`: Set your 4-digit secret date (default: `"2612"`). She can also long-press the heart icon to unlock!
- `togetherSinceISO`: Set your anniversary or special date for the live ticking counter.
- `loveLetter`: Edit any lines in the wax-sealed note or your signature.

### 3. Add Multiple Songs Across Her Journey (Optional)
Drop your `.mp3` files into `public/audio/` (`song-1.mp3`, `song-2.mp3`, `song-3.mp3`, `song-4.mp3`), or customize the playlist, titles, and chapter mappings in `src/data/birthdayConfig.ts` under `soundtrack.tracks`.
- With **Story Sync: On**, scrolling to new chapters smoothly crossfades to that chapter's song.
- She can also open the top-right **Journey Soundtrack** drawer anytime to skip songs or pick any track manually.
- Without MP3 files, each track automatically plays its own distinct synthesized starlight music-box melody.

## Local Development & Deployment
```bash
npm install
npm run dev
npm run build
```
Deploy the `dist/` folder (or connect this repo directly) to **Vercel** or **Netlify** for an instant mobile-ready link to send to Kolu.
