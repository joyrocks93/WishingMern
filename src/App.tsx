import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CelebrationProvider } from './components/canvas/CelebrationCanvas';
import { StarfieldCanvas } from './components/canvas/StarfieldCanvas';
import { FloatingMusicPlayer } from './components/FloatingMusicPlayer';
import { BirthdayCakeSection } from './components/chapters/BirthdayCakeSection';
import { ConstellationSection } from './components/chapters/ConstellationSection';
import { FinaleLanternSection } from './components/chapters/FinaleLanternSection';
import { HeroSection } from './components/chapters/HeroSection';
import { LockScreen } from './components/chapters/LockScreen';
import { LoveJarAndCouponsSection } from './components/chapters/LoveJarAndCouponsSection';
import { LoveLetterSection } from './components/chapters/LoveLetterSection';
import { MemoryTimelineSection } from './components/chapters/MemoryTimelineSection';
import { PolaroidDeckSection } from './components/chapters/PolaroidDeckSection';

const NAV_CHAPTERS = [
  { id: 'hero', label: 'Start' },
  { id: 'cake', label: 'Cake' },
  { id: 'polaroids', label: 'Deck' },
  { id: 'timeline', label: 'Story' },
  { id: 'constellation', label: 'Stars' },
  { id: 'letter', label: 'Letter' },
  { id: 'gifts', label: 'Gifts' },
  { id: 'finale', label: 'Lantern' },
];

export function App() {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <CelebrationProvider>
        <div className="relative min-h-dvh overflow-x-hidden">
          <StarfieldCanvas />

          <AnimatePresence mode="wait">
            {!unlocked ? (
              <LockScreen key="lock" onUnlock={() => setUnlocked(true)} />
            ) : (
              <motion.main
                key="story"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9 }}
                className="relative z-10"
              >
                <FloatingMusicPlayer />

                <HeroSection />
                <BirthdayCakeSection />
                <PolaroidDeckSection />
                <MemoryTimelineSection />
                <ConstellationSection />
                <LoveLetterSection />
                <LoveJarAndCouponsSection />
                <FinaleLanternSection />

                {/* Bottom Quick Chapter Pill (Mobile Friendly) */}
                <nav
                  aria-label="Story chapters"
                  className="glass-pill fixed bottom-3 left-1/2 z-40 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full px-2.5 py-1.5 no-scrollbar"
                >
                  {NAV_CHAPTERS.map((ch) => (
                    <a
                      key={ch.id}
                      href={`#${ch.id}`}
                      className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#F3D5C0]/80 transition hover:bg-[#E8B4B8]/20 hover:text-[#FAF5F0]"
                    >
                      {ch.label}
                    </a>
                  ))}
                </nav>
              </motion.main>
            )}
          </AnimatePresence>
        </div>
      </CelebrationProvider>
    </MotionConfig>
  );
}

export default App;
