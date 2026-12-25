import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Maximize2, X } from 'lucide-react';
import { birthdayConfig, type PhotoEra, type PhotoMemory } from '../../data/birthdayConfig';
import { getAssetSrc } from '../../utils/assetPreloader';
import { soundEngine } from '../../utils/soundEngine';

const ERA_FILTERS: Array<'All' | PhotoEra> = [
  'All',
  'Through The Years',
  'Jan–Feb 2026',
  'May–Sep 2026',
  'Oct–Dec 2026',
];

export function MemoryTimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeEra, setActiveEra] = useState<'All' | PhotoEra>('All');

  const filteredPhotos = useMemo(() => {
    if (activeEra === 'All') return birthdayConfig.photos;
    return birthdayConfig.photos.filter((p) => p.era === activeEra);
  }, [activeEra]);

  const selected: PhotoMemory | null =
    selectedIndex !== null ? filteredPhotos[selectedIndex] ?? null : null;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 80%'],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const stepSelected = (dir: number) => {
    if (selectedIndex === null || filteredPhotos.length === 0) return;
    soundEngine.playChime(dir > 0 ? 4 : 1);
    setSelectedIndex((selectedIndex + dir + filteredPhotos.length) % filteredPhotos.length);
  };

  return (
    <section id="timeline" ref={sectionRef} className="relative px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="text-[11px] font-medium tracking-[0.25em] text-[#E8B4B8] uppercase">
            Chapter III • {birthdayConfig.photos.length} Frames Through Time
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Every Memory Has a Home
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            From five years ago all the way to today—tap any photo to open it up close.
          </p>
        </motion.div>

        {/* Era Quick Filter Pills */}
        <div className="mt-6 flex items-center justify-start gap-2 overflow-x-auto pb-2 no-scrollbar sm:justify-center">
          {ERA_FILTERS.map((era) => {
            const count =
              era === 'All'
                ? birthdayConfig.photos.length
                : birthdayConfig.photos.filter((p) => p.era === era).length;
            const active = activeEra === era;
            return (
              <button
                key={era}
                type="button"
                onClick={() => {
                  soundEngine.playChime(2);
                  setActiveEra(era);
                  setSelectedIndex(null);
                }}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-[#F6D365]/60 bg-gradient-to-r from-[#E8B4B8]/25 to-[#F6D365]/20 text-[#FAF5F0]'
                    : 'border-white/10 bg-white/[0.04] text-[#F3D5C0]/75 hover:border-[#E8B4B8]/35'
                }`}
              >
                {era} ({count})
              </button>
            );
          })}
        </div>

        {/* Timeline Spine + Cards */}
        <div className="relative mt-10 pl-7 sm:pl-0">
          {/* Background track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-white/10 sm:left-1/2 sm:-translate-x-1/2"
          />
          {/* Animated rose-gold spine */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: spineScale, transformOrigin: 'top' }}
            className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-gradient-to-b from-[#E8B4B8] via-[#F6D365] to-[#E8B4B8] shadow-[0_0_12px_rgba(246,211,101,0.5)] sm:left-1/2 sm:-translate-x-1/2"
          />

          <div className="space-y-10 sm:space-y-14">
            {filteredPhotos.map((photo, index) => {
              const isLeft = index % 2 === 0;
              return (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative flex flex-col sm:flex-row ${
                    isLeft ? 'sm:justify-start' : 'sm:justify-end'
                  }`}
                >
                  {/* Glowing Spine Dot */}
                  <div
                    aria-hidden="true"
                    className="absolute top-6 -left-[22px] flex h-4 w-4 items-center justify-center rounded-full border border-[#F6D365] bg-[#090714] shadow-[0_0_12px_rgba(246,211,101,0.75)] sm:left-1/2 sm:-translate-x-1/2"
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-[#E8B4B8]" />
                  </div>

                  {/* Card */}
                  <motion.button
                    type="button"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      soundEngine.playChime(index);
                      setSelectedIndex(index);
                    }}
                    className="glass-card group w-full overflow-hidden rounded-3xl text-left transition hover:border-[#E8B4B8]/45 sm:w-[46%]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#130D24]">
                      <img
                        src={getAssetSrc(photo.src)}
                        alt={photo.title}
                        decoding="async"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714]/85 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-medium text-[#FAF5F0]/85 backdrop-blur-md">
                        #{index + 1}
                      </span>
                      <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-[#FAF5F0] backdrop-blur-md">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                      <span className="absolute bottom-3 left-3.5 font-hand text-xl text-[#F6D365]">
                        {photo.date}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#E8B4B8]/80">
                        <MapPin className="h-3 w-3" />
                        <span>{photo.location}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF5F0]">
                        {photo.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#F3D5C0]/80 sm:text-sm">
                        {photo.caption}
                      </p>
                    </div>
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightbox Modal with Prev / Next */}
      <AnimatePresence>
        {selected && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              key={selected.id}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-md overflow-hidden rounded-3xl"
            >
              <div className="absolute top-3 right-3 left-3 z-10 flex items-center justify-between">
                <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-[#FAF5F0] backdrop-blur-md">
                  {selectedIndex + 1} / {filteredPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close photo"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-[#FAF5F0] backdrop-blur-md transition hover:bg-black/80"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-[3/4] max-h-[60dvh] w-full overflow-hidden bg-[#090714]">
                <img
                  src={getAssetSrc(selected.src)}
                  alt={selected.title}
                  className="h-full w-full object-contain"
                />

                <button
                  type="button"
                  onClick={() => stepSelected(-1)}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-[#FAF5F0] backdrop-blur-md transition hover:bg-black/80"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSelected(1)}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-[#FAF5F0] backdrop-blur-md transition hover:bg-black/80"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-[#E8B4B8]">
                  <span className="font-hand text-xl text-[#F6D365]">{selected.date}</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {selected.location}
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF5F0]">
                  {selected.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F3D5C0]/85">
                  {selected.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
