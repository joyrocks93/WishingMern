import { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Shuffle } from 'lucide-react';
import { birthdayConfig, type PhotoMemory } from '../../data/birthdayConfig';
import { getAssetSrc } from '../../utils/assetPreloader';
import { soundEngine } from '../../utils/soundEngine';

interface PolaroidCardProps {
  photo: PhotoMemory;
  isTop: boolean;
  stackIndex: number;
  onSwipeOut: (dir: number) => void;
}

function PolaroidCard({ photo, isTop, stackIndex, onSwipeOut }: PolaroidCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const opacity = useTransform(x, [-260, -140, 0, 140, 260], [0.4, 0.9, 1, 0.9, 0.4]);
  const [liked, setLiked] = useState(false);
  const [burstHearts, setBurstHearts] = useState<number[]>([]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 95 || Math.abs(info.velocity.x) > 450) {
      soundEngine.playChime(stackIndex + 2);
      onSwipeOut(info.offset.x > 0 ? 1 : -1);
    }
  };

  const triggerLike = () => {
    setLiked(true);
    soundEngine.playChime(5);
    setBurstHearts((prev) => [...prev.slice(-4), Date.now()]);
  };

  const restRotate = stackIndex === 0 ? 0 : stackIndex % 2 === 1 ? -4 : 4;

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : restRotate,
        opacity: isTop ? opacity : 1 - stackIndex * 0.14,
        zIndex: 20 - stackIndex,
        touchAction: isTop ? 'none' : 'auto',
      }}
      initial={{ scale: 0.92, y: 20, opacity: 0 }}
      animate={{
        scale: 1 - stackIndex * 0.045,
        y: stackIndex * 10,
        opacity: 1 - stackIndex * 0.14,
      }}
      exit={{ x: 280, opacity: 0, rotate: 16, transition: { duration: 0.28 } }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      onDoubleClick={isTop ? triggerLike : undefined}
      className={`absolute inset-0 select-none rounded-2xl border border-[#FAF5F0]/20 bg-[#FAF5F0] p-3 pb-5 text-[#1E1436] shadow-[0_24px_55px_rgba(0,0,0,0.6)] ${
        isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
    >
      <div className="relative h-[74%] w-full overflow-hidden rounded-xl bg-[#130D24]">
        <img
          src={getAssetSrc(photo.src)}
          alt={photo.title}
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-[#FAF5F0] backdrop-blur-md">
          {photo.date}
        </span>

        {/* Heart burst animation */}
        <AnimatePresence>
          {burstHearts.map((id) => (
            <motion.div
              key={id}
              initial={{ scale: 0.3, opacity: 1, y: 0 }}
              animate={{ scale: 1.5, opacity: 0, y: -60 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Heart className="h-14 w-14 fill-[#E8B4B8] text-[#E8B4B8] drop-shadow-lg" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <div className="text-left">
          <h3 className="font-hand text-2xl font-bold leading-none text-[#1E1436]">
            {photo.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#433349]">
            {photo.caption}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerLike();
          }}
          aria-label="Love this memory"
          className="mt-0.5 shrink-0 rounded-full p-1.5 transition hover:bg-[#E8B4B8]/20"
        >
          <Heart
            className={`h-5 w-5 transition ${
              liked ? 'scale-110 fill-[#D96B7E] text-[#D96B7E]' : 'text-[#8C6D7B]'
            }`}
          />
        </button>
      </div>
    </motion.div>
  );
}

export function PolaroidDeckSection() {
  const [cards, setCards] = useState<PhotoMemory[]>(birthdayConfig.photos);
  const [activeNum, setActiveNum] = useState(0);

  const cycleNext = () => {
    setCards((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
    setActiveNum((n) => (n + 1) % birthdayConfig.photos.length);
  };

  const cyclePrev = () => {
    setCards((prev) => {
      const last = prev[prev.length - 1];
      return [last, ...prev.slice(0, -1)];
    });
    setActiveNum((n) => (n - 1 + birthdayConfig.photos.length) % birthdayConfig.photos.length);
  };

  const shuffleCards = () => {
    soundEngine.playChime(3);
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  return (
    <section id="polaroids" className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Chapter II • Moments In My Pocket
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Swipe Our Polaroids
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            Flick left or right, or double-tap any photo to send a heart.
          </p>
        </motion.div>

        {/* 3D Card Stack */}
        <div className="relative mx-auto mt-9 h-[430px] w-full max-w-[310px] sm:h-[460px] sm:max-w-[330px]">
          <AnimatePresence initial={false}>
            {cards.slice(0, 4).map((photo, idx) => (
              <PolaroidCard
                key={photo.id}
                photo={photo}
                isTop={idx === 0}
                stackIndex={idx}
                onSwipeOut={cycleNext}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Deck Controls */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(1);
              cyclePrev();
            }}
            aria-label="Previous polaroid"
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#FAF5F0] transition hover:border-[#E8B4B8]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={shuffleCards}
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#F3D5C0] transition hover:border-[#F6D365]"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#F6D365]" />
            Shuffle ({activeNum + 1}/{cards.length})
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(4);
              cycleNext();
            }}
            aria-label="Next polaroid"
            className="glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#FAF5F0] transition hover:border-[#E8B4B8]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
