# Happy Birthday, Kolu ✨

A mobile-first, Midnight Starlight & Rose Gold interactive birthday experience built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP, and custom HTML5 Canvas & Web Audio engines.

## Quick Personalization Guide

### 1. Add Your Real Photos
Drop your photos into `public/photos/` (e.g., `photo-1.jpg` through `photo-6.jpg`, or add more) and edit the `photos` array in `src/data/birthdayConfig.ts` to update titles, dates, locations, and captions.

### 2. Customize Names, Dates & Passcode
Open `src/data/birthdayConfig.ts`:
- `passcode.code`: Set your 4-digit secret date (default: `"2512"`). She can also long-press the heart icon to unlock!
- `togetherSinceISO`: Set your anniversary or special date for the live ticking counter.
- `loveLetter`: Edit any lines in the wax-sealed note or your signature.

### 3. Add Your Own Song (Optional)
Drop any `.mp3` file at `public/audio/our-song.mp3`. Without it, the app automatically plays gentle synthesized music-box chimes and celebratory chords.

## Local Development & Deployment
```bash
npm install
npm run dev
npm run build
```
Deploy the `dist/` folder (or connect this repo directly) to **Vercel** or **Netlify** for an instant mobile-ready link to send to Kolu.
