import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, RotateCcw, Send, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { useCelebration } from '../canvas/CelebrationCanvas';

const PRESET_WISHES = [
  'Peace & pure happiness',
  'Our next dream trip',
  'Countless more birthdays together',
  'Every dream coming true',
];

export function FinaleLanternSection() {
  const { releaseLantern, launchFireworks } = useCelebration();
  const [wish, setWish] = useState('');
  const [releasedCount, setReleasedCount] = useState(0);

  const handleRelease = (text?: string) => {
    const chosen = (text ?? wish).trim() || 'Always Kolu ✨';
    soundEngine.playCelebrationFanfare();
    releaseLantern(chosen);
    releaseLantern();
    launchFireworks(3);
    setReleasedCount((c) => c + 1);
    if (!text) setWish('');
  };

  return (
    <section id="finale" className="relative px-5 pt-16 pb-28 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Grand Finale • Send It To The Sky
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Release a Sky Lantern
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            Type a birthday wish for your year ahead and watch it float into our night sky.
          </p>
        </motion.div>

        <div className="glass-card mt-8 rounded-3xl p-6">
          {/* Glowing Animated Lantern Preview */}
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto mb-5 flex h-16 w-14 items-center justify-center rounded-2xl border border-[#F6D365]/40 bg-gradient-to-b from-[#E88A73]/40 via-[#F6D365]/35 to-[#FFF4E6]/20 shadow-[0_0_32px_rgba(246,211,101,0.35)]"
          >
            <Flame className="h-6 w-6 text-[#F6D365]" />
          </motion.div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRelease();
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              placeholder="Write your wish here, Kolu..."
              maxLength={40}
              className="flex-1 rounded-full border border-white/15 bg-[#090714]/70 px-4 py-3 text-sm text-[#FAF5F0] placeholder-[#F3D5C0]/45 focus:border-[#E8B4B8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] px-5 py-3 text-xs font-semibold text-[#090714] shadow-lg transition active:scale-95"
            >
              <Send className="h-3.5 w-3.5" />
              Release Lantern
            </button>
          </form>

          {/* Quick wish chips */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {PRESET_WISHES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleRelease(preset)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#F3D5C0]/85 transition hover:border-[#F6D365]/50 hover:bg-[#F6D365]/10"
              >
                + {preset}
              </button>
            ))}
          </div>

          {releasedCount > 0 && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#F6D365]">
              <Sparkles className="h-3.5 w-3.5" />
              {releasedCount} {releasedCount === 1 ? 'wish lantern' : 'wish lanterns'} glowing in your sky
            </p>
          )}
        </div>

        <footer className="mt-12 space-y-3 text-xs text-[#F3D5C0]/60">
          <p>
            Crafted with love for <span className="text-[#E8B4B8]">{birthdayConfig.recipientName}</span> •{' '}
            {birthdayConfig.birthdayDateLabel}
          </p>
          <a
            href="#hero"
            className="inline-flex items-center gap-1.5 text-[#E8B4B8] hover:text-[#FAF5F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Back to the top
          </a>
        </footer>
      </div>
    </section>
  );
}
