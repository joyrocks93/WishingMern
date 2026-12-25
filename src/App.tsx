import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CelebrationProvider } from './components/canvas/CelebrationCanvas';
import { StarfieldCanvas } from './components/canvas/StarfieldCanvas';
import { FloatingMusicPlayer } from './components/FloatingMusicPlayer';
import { PreloadGate } from './components/PreloadGate';
import { ReactionRecorder } from './components/ReactionRecorder';
import { BirthdayCakeSection } from './components/chapters/BirthdayCakeSection';
import { ConstellationSection } from './components/chapters/ConstellationSection';
import { FinaleLanternSection } from './components/chapters/FinaleLanternSection';
import { HeroSection } from './components/chapters/HeroSection';
import { LockScreen } from './components/chapters/LockScreen';
import { LoveJarAndCouponsSection } from './components/chapters/LoveJarAndCouponsSection';
import { LoveLetterSection } from './components/chapters/LoveLetterSection';
import { MemoryTimelineSection } from './components/chapters/MemoryTimelineSection';
import { PolaroidDeckSection } from './components/chapters/PolaroidDeckSection';
import { soundEngine } from './utils/soundEngine';
import { reactionManager } from './utils/reactionStore';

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

function StoryExperience() {
  // Mounted ONLY after LockScreen exits so all section DOM nodes exist immediately
  useEffect(() => {
    let rafId = 0;

    const detectActiveChapter = () => {
      rafId = 0;
      const triggerY = window.innerHeight * 0.45;
      let activeId: string | null = null;
      let closestId: string | null = null;
      let closestDist = Infinity;

      for (const ch of NAV_CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          activeId = ch.id;
          break;
        }
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - triggerY);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = ch.id;
        }
      }

      const chosen = activeId ?? closestId;
      if (chosen) {
        soundEngine.setChapter(chosen);
      }
    };

    const onScrollOrResize = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(detectActiveChapter);
    };

    detectActiveChapter();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  return (
    <motion.main
      key="story"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="relative z-10"
    >
      <FloatingMusicPlayer />
      <ReactionRecorder />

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
  );
}

export function App() {
  const [assetsReady, setAssetsReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    reactionManager.init();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <CelebrationProvider>
        <div className="relative min-h-dvh overflow-x-clip">
          <StarfieldCanvas />

          <AnimatePresence mode="wait">
            {!assetsReady ? (
              <PreloadGate key="preload" onReady={() => setAssetsReady(true)} />
            ) : !unlocked ? (
              <LockScreen key="lock" onUnlock={() => setUnlocked(true)} />
            ) : (
              <StoryExperience key="story" />
            )}
          </AnimatePresence>
        </div>
      </CelebrationProvider>
    </MotionConfig>
  );
}

export default App;
