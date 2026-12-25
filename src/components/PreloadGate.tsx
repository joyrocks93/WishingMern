import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Sparkles, Wifi } from 'lucide-react';
import { birthdayConfig } from '../data/birthdayConfig';
import { preloadAllAssets, type PreloadProgress } from '../utils/assetPreloader';

interface PreloadGateProps {
  onReady: () => void;
}

function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PreloadGate({ onReady }: PreloadGateProps) {
  const [progress, setProgress] = useState<PreloadProgress>({
    percent: 0,
    completedCount: 0,
    totalCount:
      birthdayConfig.photos.length +
      birthdayConfig.soundtrack.tracks.filter((t) => Boolean(t.src)).length,
    loadedBytes: 0,
    totalBytes: 0,
    failedUrls: [],
    done: false,
  });
  const [finished, setFinished] = useState(false);

  const runDownload = useCallback(
    async (retryUrls?: string[]) => {
      const result = await preloadAllAssets(setProgress, retryUrls);
      if (result.failedUrls.length === 0) {
        setFinished(true);
        window.setTimeout(onReady, 550);
      }
    },
    [onReady]
  );

  useEffect(() => {
    void runDownload();
  }, [runDownload]);

  const hasFailures = progress.done && progress.failedUrls.length > 0;

  return (
    <motion.div
      key="preload-gate"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex min-h-dvh flex-col items-center justify-center px-6 py-10 text-center"
    >
      {/* Ambient Starlight Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8B4B8]/12 blur-3xl animate-pulse-glow"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8B4B8]/30 bg-white/[0.04] px-4 py-1.5 text-[11px] font-medium tracking-[0.22em] text-[#F3D5C0] uppercase backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#F6D365]" />
          Preparing Your Surprise
        </div>

        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#FAF5F0] sm:text-5xl">
          Loading {birthdayConfig.recipientName}’s Sky
        </h1>
        <p className="mx-auto mt-2.5 max-w-sm text-xs leading-relaxed text-[#F3D5C0]/75 sm:text-sm">
          Downloading all photos & songs onto your phone first so your experience never pauses—even without signal.
        </p>

        {/* Long Horizontal Glowing Strand + Percentage */}
        <div className="mt-9 w-full">
          <div className="mb-2.5 flex items-end justify-between px-0.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#E8B4B8]">
              <Wifi className="h-3.5 w-3.5 text-[#F6D365]" />
              {finished
                ? 'Ready to unlock ✨'
                : hasFailures
                  ? 'Connection paused on a few items'
                  : `Syncing memories (${progress.completedCount}/${progress.totalCount})`}
            </span>

            <span className="font-serif text-3xl font-semibold text-[#FAF5F0] tabular-nums">
              {progress.percent}%
            </span>
          </div>

          {/* Long Horizontal Strand Track */}
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percent}
            className="relative h-2.5 w-full overflow-hidden rounded-full border border-[#E8B4B8]/25 bg-white/[0.06] shadow-inner"
          >
            <motion.div
              className="relative h-full rounded-full bg-gradient-to-r from-[#E8B4B8] via-[#F3D5C0] to-[#F6D365] shadow-[0_0_18px_rgba(246,211,101,0.7)]"
              initial={{ width: '0%' }}
              animate={{ width: `${progress.percent}%` }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {/* Leading Glowing Star Spark */}
              <span className="absolute top-1/2 right-0 h-3.5 w-3.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFF9E6] shadow-[0_0_12px_#F6D365]" />
            </motion.div>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#F3D5C0]/60 tabular-nums">
            <span>{formatMB(progress.loadedBytes)} downloaded</span>
            <span>
              {progress.totalBytes > 0
                ? `~${formatMB(progress.totalBytes)} total`
                : 'Calculating…'}
            </span>
          </div>
        </div>

        {/* Retry / Fallback only if train tunnel interrupted a file after retries */}
        {hasFailures && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => void runDownload(progress.failedUrls)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] px-5 py-2.5 text-xs font-semibold text-[#090714] shadow-md transition active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Remaining ({progress.failedUrls.length})
            </button>
            <button
              type="button"
              onClick={onReady}
              className="text-[11px] text-[#E8B4B8]/75 underline underline-offset-4 hover:text-[#FAF5F0]"
            >
              Continue with loaded memories
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
