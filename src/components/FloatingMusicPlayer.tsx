import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Disc3,
  ListMusic,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine, type SoundState } from '../utils/soundEngine';

export function FloatingMusicPlayer() {
  const [state, setState] = useState<SoundState>(() => soundEngine.getState());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(setState);
  }, []);

  const active = state.isPlaying && !state.muted;
  const track = state.currentTrack;

  return (
    <div className="fixed top-4 right-4 z-40 flex flex-col items-end gap-2">
      {/* Compact Floating Pill */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-pill flex items-center gap-1.5 rounded-full py-1.5 pr-2 pl-2 text-xs text-[#FAF5F0] shadow-lg"
      >
        {/* Expand Playlist Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open journey soundtrack playlist"
          className="flex items-center gap-2 rounded-full pr-1.5 text-left transition hover:opacity-90"
        >
          <span
            className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E8B4B8] to-[#F6D365] text-[#090714] ${
              active ? 'animate-[spin_6s_linear_infinite]' : ''
            }`}
          >
            <Disc3 className="h-4 w-4" />
          </span>

          <div className="max-w-[115px] sm:max-w-[155px]">
            <p className="truncate font-medium leading-tight text-[#FAF5F0]">
              {track?.title ?? 'Starlight Chimes'}
            </p>
            <p className="truncate text-[10px] text-[#E8B4B8]/85">
              {active
                ? `${track?.chapterLabel ?? 'Journey'} • ${state.hasCustomTrack ? 'MP3' : 'Chimes'}`
                : 'Paused'}
            </p>
          </div>

          <ChevronDown
            className={`h-3.5 w-3.5 text-[#F3D5C0]/70 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Quick Prev / Next */}
        <div className="hidden items-center gap-0.5 border-l border-white/10 pl-1.5 sm:flex">
          <button
            type="button"
            onClick={() => void soundEngine.prevTrack()}
            aria-label="Previous song"
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#F3D5C0]/80 transition hover:bg-white/10 hover:text-[#FAF5F0]"
          >
            <SkipBack className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => void soundEngine.nextTrack()}
            aria-label="Next song"
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#F3D5C0]/80 transition hover:bg-white/10 hover:text-[#FAF5F0]"
          >
            <SkipForward className="h-3 w-3" />
          </button>
        </div>

        {/* Equalizer + Mute Button */}
        <button
          type="button"
          onClick={() => soundEngine.toggleMute()}
          aria-label={active ? 'Mute soundtrack' : 'Play soundtrack'}
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2 py-1.5 transition hover:border-[#E8B4B8]/40"
        >
          <div className="flex h-3 items-end gap-0.5" aria-hidden="true">
            {[0, 1, 2].map((bar) => (
              <motion.span
                key={bar}
                className="w-0.5 rounded-full bg-[#F6D365]"
                animate={
                  active
                    ? { height: ['4px', '12px', '5px', '11px', '4px'] }
                    : { height: '4px' }
                }
                transition={
                  active
                    ? {
                        duration: 1.1,
                        repeat: Infinity,
                        delay: bar * 0.18,
                        ease: 'easeInOut',
                      }
                    : { duration: 0.2 }
                }
              />
            ))}
          </div>

          {active ? (
            <Volume2 className="h-3.5 w-3.5 text-[#E8B4B8]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#FAF5F0]/55" />
          )}
        </button>
      </motion.div>

      {/* Expandable Journey Soundtrack Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="glass-card w-[290px] rounded-2xl p-3.5 text-left shadow-2xl sm:w-[320px]"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FAF5F0]">
                <ListMusic className="h-3.5 w-3.5 text-[#F6D365]" />
                Journey Soundtrack
              </div>

              <button
                type="button"
                onClick={() => soundEngine.toggleAutoSync()}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition ${
                  state.autoSync
                    ? 'border-[#F6D365]/45 bg-[#F6D365]/15 text-[#F6D365]'
                    : 'border-white/15 bg-white/5 text-[#F3D5C0]/70'
                }`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                Story Sync: {state.autoSync ? 'On' : 'Off'}
              </button>
            </div>

            {/* Track List */}
            <div className="mt-2.5 space-y-1.5">
              {state.tracks.map((item, idx) => {
                const isCurrent = idx === state.currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void soundEngine.selectTrack(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                      isCurrent
                        ? 'border border-[#E8B4B8]/40 bg-[#E8B4B8]/15 text-[#FAF5F0]'
                        : 'border border-transparent hover:bg-white/[0.05] text-[#F3D5C0]/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{item.title}</p>
                      <p className="truncate text-[10px] text-[#E8B4B8]/75">
                        {item.artist} • {item.chapterLabel}
                      </p>
                    </div>

                    <span className="shrink-0 text-[10px] font-semibold text-[#F6D365]">
                      {isCurrent && active ? 'Playing' : `0${idx + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Prev / Next Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void soundEngine.prevTrack()}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-[#FAF5F0] hover:border-[#E8B4B8]/40"
                >
                  <SkipBack className="h-3 w-3" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => void soundEngine.nextTrack()}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-[#FAF5F0] hover:border-[#E8B4B8]/40"
                >
                  Next
                  <SkipForward className="h-3 w-3" />
                </button>
              </div>
              <span className="text-[10px] text-[#F3D5C0]/55">
                {state.hasCustomTrack ? 'Custom MP3' : 'Starlight Synth'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
