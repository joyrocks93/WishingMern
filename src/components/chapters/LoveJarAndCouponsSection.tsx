import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, Sparkles } from 'lucide-react';
import { birthdayConfig, type ScratchCoupon } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { useCelebration } from '../canvas/CelebrationCanvas';

function ScratchOffCoupon({ coupon }: { coupon: ScratchCoupon }) {
  const { launchConfetti } = useCelebration();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const drawingRef = useRef(false);
  const movesCountRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = 132;
    canvas.width = w;
    canvas.height = h;

    // Rose-gold foil texture
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D9A7A0');
    grad.addColorStop(0.35, '#F3D5C0');
    grad.addColorStop(0.65, '#E8B4B8');
    grad.addColorStop(1, '#D49A89');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer stripes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let x = -h; x < w + h; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - 28, h);
      ctx.lineTo(x - 40, h);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#3B2331';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ SCRATCH HERE TO REVEAL ✨', w / 2, h / 2 + 5);
  }, [revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    movesCountRef.current += 1;
    if (movesCountRef.current > 24 && !revealed) {
      setRevealed(true);
      soundEngine.playChime(5);
      launchConfetti();
    }
  };

  return (
    <div className="glass-card relative overflow-hidden rounded-2xl p-4 text-left">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-2xl">{coupon.emoji}</span>
          <h4 className="mt-1 font-serif text-xl font-semibold text-[#FAF5F0]">
            {coupon.title}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#F3D5C0]/80">
            {coupon.subtitle}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#F6D365]/35 bg-[#F6D365]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#F6D365]">
          {coupon.code}
        </span>
      </div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            drawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (drawingRef.current) scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          onPointerLeave={() => {
            drawingRef.current = false;
          }}
          style={{ touchAction: 'none' }}
          className="absolute inset-0 h-full w-full cursor-pointer rounded-2xl"
        />
      )}

      {!revealed && (
        <button
          type="button"
          onClick={() => {
            setRevealed(true);
            soundEngine.playChime(4);
          }}
          className="relative z-10 mt-2 text-[10px] font-semibold text-[#3B2331]/75 underline"
        >
          Tap to reveal
        </button>
      )}
    </div>
  );
}

export function LoveJarAndCouponsSection() {
  const reasons = birthdayConfig.loveJarReasons;
  const [reasonIdx, setReasonIdx] = useState(0);
  const [shaking, setShaking] = useState(false);

  const pullReason = () => {
    setShaking(true);
    soundEngine.playChime(reasonIdx + 2);
    window.setTimeout(() => setShaking(false), 450);
    setReasonIdx((prev) => (prev + 1) % reasons.length);
  };

  return (
    <section id="gifts" className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl space-y-16">
        {/* Part 1: Reasons I Love You Jar */}
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
              Chapter VI • Little Reminders
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
              The Star Jar For Kolu
            </h2>
            <p className="mt-2 text-sm text-[#F3D5C0]/75">
              Whenever you forget how loved you are, tap the jar to pull a note.
            </p>
          </motion.div>

          <div className="glass-card mx-auto mt-8 max-w-md rounded-3xl px-6 py-7">
            <motion.button
              type="button"
              onClick={pullReason}
              animate={
                shaking
                  ? { rotate: [-6, 6, -5, 5, 0], scale: [1, 1.05, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Tap jar to pull a reason I love you"
              className="mx-auto flex h-32 w-28 flex-col items-center justify-center rounded-b-3xl rounded-t-xl border-2 border-[#E8B4B8]/40 bg-gradient-to-b from-white/10 to-[#E8B4B8]/10 shadow-inner"
            >
              {/* Cork Lid */}
              <div className="-mt-6 mb-3 h-4 w-20 rounded-md bg-gradient-to-r from-[#C89B7B] via-[#E3B898] to-[#C89B7B] shadow" />
              {/* Glowing Heart & Stars inside */}
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#F6D365]" />
                <Heart className="h-7 w-7 fill-[#E8B4B8] text-[#E8B4B8]" />
                <Sparkles className="h-4 w-4 text-[#F6D365]" />
              </div>
              <span className="mt-2 text-[10px] font-medium tracking-wider text-[#F3D5C0]/80 uppercase">
                Tap Jar
              </span>
            </motion.button>

            <AnimatePresence mode="wait">
              <motion.div
                key={reasonIdx}
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="mt-6 rounded-2xl border border-[#F6D365]/30 bg-[#090714]/70 p-4"
              >
                <span className="text-[10px] font-semibold tracking-widest text-[#F6D365] uppercase">
                  Note {reasonIdx + 1} of {reasons.length}
                </span>
                <p className="mt-1.5 font-serif text-xl leading-snug text-[#FAF5F0]">
                  “{reasons[reasonIdx]}”
                </p>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={pullReason}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] px-5 py-2 text-xs font-semibold text-[#090714] shadow-md transition active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pull Another Reason
            </button>
          </div>
        </div>

        {/* Part 2: Scratch-Off Coupons */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            <Gift className="h-3.5 w-3.5 text-[#F6D365]" />
            Scratch To Claim
          </div>
          <h3 className="mt-2 font-serif text-3xl font-semibold text-[#FAF5F0] sm:text-4xl">
            Birthday Gift Vouchers
          </h3>
          <p className="mt-1.5 text-sm text-[#F3D5C0]/75">
            Rub the rose-gold foil with your finger to unlock each voucher.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {birthdayConfig.coupons.map((coupon) => (
              <ScratchOffCoupon key={coupon.id} coupon={coupon} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
