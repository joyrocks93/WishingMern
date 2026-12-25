import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { birthdayConfig } from '../data/birthdayConfig';
import { soundEngine } from '../utils/soundEngine';

export function FloatingMusicPlayer() {
  const [state, setState] = useState(soundEngine.getState());

  useEffect(() => {
    return soundEngine.subscribe(setState);
  }, []);

  const active = state.isPlaying && !state.muted;

  return (
    <motion.button
      type="button"
      onClick={() => soundEngine.toggleMute()}
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      whileTap={{ scale: 0.94 }}
      aria-label={active ? 'Mute music and sound effects' : 'Play music and sound effects'}
      className="glass-pill fixed top-4 right-4 z-40 flex items-center gap-2.5 rounded-full py-2 pr-3.5 pl-2.5 text-xs text-[#FAF5F0] shadow-lg transition hover:border-[#E8B4B8]/50"
    >
      <span
        className={`relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#E8B4B8] to-[#F6D365] text-[#090714] ${
          active ? 'animate-[spin_6s_linear_infinite]' : ''
        }`}
      >
        <Music className="h-3.5 w-3.5" />
      </span>

      <div className="hidden text-left sm:block">
        <p className="max-w-[130px] truncate font-medium leading-tight text-[#FAF5F0]">
          {birthdayConfig.audio.trackTitle}
        </p>
        <p className="text-[10px] text-[#E8B4B8]/80">
          {active ? (state.hasCustomTrack ? 'Now Playing' : 'Starlight Chimes') : 'Sound Muted'}
        </p>
      </div>

      {/* Equalizer bars */}
      <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
        {[0, 1, 2].map((bar) => (
          <motion.span
            key={bar}
            className="w-0.5 rounded-full bg-[#F6D365]"
            animate={
              active
                ? { height: ['4px', '14px', '6px', '12px', '4px'] }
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
    </motion.button>
  );
}
