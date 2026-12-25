import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { MapPin, Maximize2, X } from 'lucide-react';
import { birthdayConfig, type PhotoMemory } from '../../data/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

export function MemoryTimelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<PhotoMemory | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 80%'],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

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
            Chapter III • Our Story In Frames
          </span>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-[#FAF5F0] sm:text-5xl">
            Every Memory Has a Home
          </h2>
          <p className="mt-2 text-sm text-[#F3D5C0]/75">
            Tap any photo to open it up close.
          </p>
        </motion.div>

        {/* Timeline Spine + Cards */}
        <div className="relative mt-12 pl-7 sm:pl-0">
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
            {birthdayConfig.photos.map((photo, index) => {
              const isLeft = index % 2 === 0;
              return (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
                      setSelected(photo);
                    }}
                    className="glass-card group w-full overflow-hidden rounded-3xl text-left transition hover:border-[#E8B4B8]/45 sm:w-[46%]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <motion.img
                        layoutId={`timeline-img-${photo.id}`}
                        src={photo.src}
                        alt={photo.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714]/85 via-transparent to-transparent" />
                      <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-[#FAF5F0] backdrop-blur-md">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                      <span className="absolute bottom-3 left-3.5 font-hand text-lg text-[#F6D365]">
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

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-md overflow-hidden rounded-3xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close photo"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-[#FAF5F0] backdrop-blur-md transition hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-[3/4] max-h-[60dvh] w-full overflow-hidden">
                <motion.img
                  layoutId={`timeline-img-${selected.id}`}
                  src={selected.src}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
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
