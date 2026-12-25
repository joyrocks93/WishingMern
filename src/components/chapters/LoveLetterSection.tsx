import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

export function LoveLetterSection() {
  const [opened, setOpened] = useState(false);
  const { envelopeTo, greeting, paragraphs, closing, signature, postscript } =
    birthdayConfig.loveLetter;

  const handleBreakSeal = () => {
    if (opened) return;
    soundEngine.playWaxCrack();
    setOpened(true);
  };

  return (
    <section id="letter" className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Chapter V • Sealed For You
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            A Note From My Heart
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            {opened
              ? 'Read slowly—every word is yours.'
              : 'Tap the rose-gold wax seal to open your letter.'}
          </p>
        </motion.div>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div
                key="envelope"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                exit={{ opacity: 0, scale: 0.9, rotateX: 25 }}
                transition={{ duration: 0.55 }}
                className="relative mx-auto max-w-md"
              >
                <div className="relative overflow-hidden rounded-3xl border border-[#E8B4B8]/35 bg-gradient-to-br from-[#28183A] via-[#1A102B] to-[#120B20] px-6 py-16 shadow-[0_26px_65px_rgba(0,0,0,0.6)]">
                  {/* Envelope Diagonal Flap Lines */}
                  <svg
                    viewBox="0 0 400 220"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                  >
                    <path d="M0 0 L200 125 L400 0" fill="none" stroke="#E8B4B8" strokeWidth="1.5" />
                    <path d="M0 220 L150 105" fill="none" stroke="#E8B4B8" strokeWidth="1" />
                    <path d="M400 220 L250 105" fill="none" stroke="#E8B4B8" strokeWidth="1" />
                  </svg>

                  <p className="relative z-10 font-hand text-3xl text-[#F3D5C0]">
                    {envelopeTo}
                  </p>

                  {/* Interactive Wax Seal */}
                  <div className="relative z-10 mt-8 flex justify-center">
                    <motion.button
                      type="button"
                      onClick={handleBreakSeal}
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.92 }}
                      animate={{
                        boxShadow: [
                          '0 0 0 0 rgba(232, 180, 184, 0.45)',
                          '0 0 0 18px rgba(232, 180, 184, 0)',
                        ],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      aria-label="Break wax seal and open letter"
                      className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#F3D5C0]/60 bg-gradient-to-br from-[#D9828D] via-[#B45364] to-[#7A2D3D] shadow-[0_10px_28px_rgba(0,0,0,0.5)]"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#F3D5C0]/40">
                        <Heart className="h-6 w-6 fill-[#FAF5F0] text-[#FAF5F0]" />
                      </div>
                    </motion.button>
                  </div>

                  <p className="relative z-10 mt-5 text-xs tracking-widest text-[#E8B4B8]/80 uppercase">
                    Tap Seal To Break
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="letter"
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="parchment-sheet relative mx-auto max-w-xl rounded-3xl px-6 py-8 text-left sm:px-10 sm:py-11"
              >
                {/* Decorative Header */}
                <div className="mb-6 flex items-center justify-between border-b border-[#B78072]/25 pb-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#8F535D] uppercase">
                    <MailOpen className="h-4 w-4" />
                    For {birthdayConfig.recipientName}
                  </div>
                  <span className="font-hand text-xl text-[#8F535D]">
                    {birthdayConfig.birthdayDateLabel}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-semibold italic text-[#38212A] sm:text-3xl">
                  {greeting}
                </h3>

                <div className="mt-4 space-y-4 text-[14.5px] leading-[1.78] text-[#35242B] sm:text-[15.5px]">
                  {paragraphs.map((para, idx) => (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 * idx + 0.2, duration: 0.55 }}
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.05, duration: 0.6 }}
                  className="mt-7 border-t border-[#B78072]/25 pt-5"
                >
                  <p className="font-serif text-lg font-semibold italic text-[#5C313B]">
                    {closing}
                  </p>
                  <p className="mt-2 font-hand text-3xl font-bold text-[#8F3A4B]">
                    {signature}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-[#6E4A54]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B46E5A]" />
                    {postscript}
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
