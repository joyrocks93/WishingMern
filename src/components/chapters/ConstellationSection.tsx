import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import { birthdayConfig } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { useCelebration } from '../canvas/CelebrationCanvas';

export function ConstellationSection() {
  const { launchConfetti } = useCelebration();
  const { stars, edges, finalSecretTitle, finalSecretMessage } = birthdayConfig.constellations;
  const [discovered, setDiscovered] = useState<string[]>([stars[0].id]);
  const [activeId, setActiveId] = useState<string>(stars[0].id);
  const [celebrated, setCelebrated] = useState(false);

  const starMap = useMemo(() => {
    return new Map(stars.map((s) => [s.id, s]));
  }, [stars]);

  const activeStar = starMap.get(activeId) ?? stars[0];
  const allLit = discovered.length === stars.length;

  const handleTapStar = (id: string, idx: number) => {
    soundEngine.playChime(idx);
    setActiveId(id);
    if (!discovered.includes(id)) {
      const next = [...discovered, id];
      setDiscovered(next);
      if (next.length === stars.length && !celebrated) {
        setCelebrated(true);
        soundEngine.playUnlockChord();
        launchConfetti();
      }
    }
  };

  return (
    <section id="constellation" className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Chapter IV • Written In The Stars
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Connect Our Sky
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            Tap every glowing star ({discovered.length}/{stars.length} lit) to reveal what lives in my heart.
          </p>
        </motion.div>

        {/* Interactive SVG Sagittarius Constellation */}
        <div className="glass-card relative mt-8 overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="mb-1 flex items-center justify-between text-[10px] font-medium tracking-[0.2em] text-[#F3D5C0]/65 uppercase">
            <span>♐ Sagittarius</span>
            <span>Written In The Stars</span>
          </div>

          <div className="relative mx-auto aspect-[5/4] w-full max-w-[380px]">
            <svg viewBox="0 0 100 94" className="h-full w-full overflow-visible">
              <defs>
                <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F6D365" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#E8B4B8" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#E8B4B8" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Subtle celestial zodiac orbit ring */}
              <circle
                cx="50"
                cy="47"
                r="41"
                fill="none"
                stroke="rgba(232,180,184,0.1)"
                strokeWidth="0.35"
                strokeDasharray="1.4 2"
              />

              {/* Connecting Constellation Lines */}
              {edges.map(([fromId, toId]) => {
                const a = starMap.get(fromId);
                const b = starMap.get(toId);
                if (!a || !b) return null;
                const lit = discovered.includes(fromId) && discovered.includes(toId);

                return (
                  <g key={`${fromId}-${toId}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="0.45"
                      strokeDasharray="1.5 1.5"
                    />
                    {lit && (
                      <motion.line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="#F6D365"
                        strokeWidth="0.8"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0.2 }}
                        animate={{ pathLength: 1, opacity: 0.9 }}
                        transition={{ duration: 0.75, ease: 'easeOut' }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Star Nodes */}
              {stars.map((star, idx) => {
                const isLit = discovered.includes(star.id);
                const isActive = activeId === star.id;

                return (
                  <g
                    key={star.id}
                    onClick={() => handleTapStar(star.id, idx)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Reveal star ${star.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapStar(star.id, idx);
                      }
                    }}
                  >
                    {/* Invisible generous tap target */}
                    <circle cx={star.x} cy={star.y} r="9" fill="transparent" />

                    {/* Outer pulse halo */}
                    <motion.circle
                      cx={star.x}
                      cy={star.y}
                      r={isActive ? 7.5 : 5.5}
                      fill="url(#starHalo)"
                      animate={
                        isLit
                          ? { scale: [1, 1.22, 1], opacity: [0.65, 1, 0.65] }
                          : { scale: [1, 1.35, 1], opacity: [0.25, 0.55, 0.25] }
                      }
                      transition={{ duration: 2.2 + idx * 0.2, repeat: Infinity }}
                    />

                    {/* Star Core */}
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={isActive ? 2.6 : isLit ? 2.1 : 1.7}
                      fill={isLit ? '#F6D365' : '#FAF5F0'}
                      stroke={isActive ? '#FAF5F0' : 'none'}
                      strokeWidth="0.6"
                    />

                    {/* Tiny Label */}
                    <text
                      x={star.x}
                      y={star.y + 6.4}
                      textAnchor="middle"
                      fill={isActive ? '#FAF5F0' : 'rgba(243, 213, 192, 0.72)'}
                      fontSize="3.2"
                      fontWeight={isActive ? '600' : '400'}
                    >
                      {star.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Revealed Star Message Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStar.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="mt-2 rounded-2xl border border-[#E8B4B8]/25 bg-[#090714]/65 p-4 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#F6D365] uppercase">
                  <Star className="h-3.5 w-3.5 fill-[#F6D365]" />
                  {activeStar.tag} • {activeStar.label}
                </span>
                <span className="text-[11px] text-[#E8B4B8]/70">
                  {discovered.length}/{stars.length}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#FAF5F0]/90">
                {activeStar.secretMessage}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Bonus Completion Banner */}
          <AnimatePresence>
            {allLit && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
                className="overflow-hidden rounded-2xl border border-[#F6D365]/40 bg-gradient-to-r from-[#E8B4B8]/15 to-[#F6D365]/15 p-4 text-left"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F6D365]">
                  <Sparkles className="h-4 w-4" />
                  {finalSecretTitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF5F0]/90">
                  {finalSecretMessage}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
