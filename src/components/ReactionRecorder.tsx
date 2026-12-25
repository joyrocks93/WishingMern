import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, CheckCircle2, CloudUpload, Download, Square, Video, X } from 'lucide-react';
import { birthdayConfig } from '../data/birthdayConfig';
import { reactionManager, type QueueStatus } from '../utils/reactionStore';

const MIME_CANDIDATES = [
  'video/mp4;codecs=avc1',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

function getSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  for (const type of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ReactionRecorder() {
  const { enabled, driveUploadUrl, maxSegmentSeconds } = birthdayConfig.reactionRecorder;

  const [promptVisible, setPromptVisible] = useState(enabled);
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [queueStatus, setQueueStatus] = useState<QueueStatus>({
    pendingCount: 0,
    uploading: false,
    uploadedCount: 0,
    lastError: null,
  });

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const segmentTimeoutRef = useRef<number | null>(null);
  const keepRotatingRef = useRef(false);
  const mimeTypeRef = useRef<string>('');

  useEffect(() => {
    reactionManager.init();
    return reactionManager.subscribe(setQueueStatus);
  }, []);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (segmentTimeoutRef.current !== null) {
      window.clearTimeout(segmentTimeoutRef.current);
      segmentTimeoutRef.current = null;
    }
  };

  const stopStream = useCallback(() => {
    clearTimers();
    keepRotatingRef.current = false;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setRecording(false);
    setShowPreview(false);
  }, []);

  const startSegment = useCallback(
    (stream: MediaStream, mimeType: string) => {
      chunksRef.current = [];
      const options: MediaRecorderOptions = {
        videoBitsPerSecond: 650_000,
        audioBitsPerSecond: 64_000,
      };
      if (mimeType) options.mimeType = mimeType;

      const recorder = new MediaRecorder(stream, options);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'video/webm';
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: finalMime });
          chunksRef.current = [];
          void reactionManager.enqueueClip(blob, finalMime);
        }
        // Automatically start next segment if session is still active
        if (keepRotatingRef.current && streamRef.current) {
          startSegment(streamRef.current, mimeType);
        }
      };

      recorder.start(4000);

      if (segmentTimeoutRef.current !== null) {
        window.clearTimeout(segmentTimeoutRef.current);
      }
      segmentTimeoutRef.current = window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, maxSegmentSeconds * 1000);
    },
    [maxSegmentSeconds]
  );

  const startRecording = async () => {
    setCamError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setCamError('Camera recording is not supported on this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: true,
      });

      streamRef.current = stream;
      const mime = getSupportedMimeType();
      mimeTypeRef.current = mime;
      keepRotatingRef.current = true;

      setPromptVisible(false);
      setRecording(true);
      setElapsedSec(0);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      timerRef.current = window.setInterval(() => {
        setElapsedSec((s) => s + 1);
      }, 1000);

      startSegment(stream, mime);
    } catch {
      setCamError('Camera permission was declined—no worries, enjoy your surprise!');
      setPromptVisible(false);
    }
  };

  const downloadSavedLocally = async () => {
    const clips = await reactionManager.getSavedClips();
    const latest = clips[clips.length - 1];
    if (!latest) return;
    const url = URL.createObjectURL(latest.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = latest.filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  useEffect(() => {
    if (showPreview && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [showPreview]);

  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  if (!enabled) return null;

  return (
    <>
      {/* Top-Left Compact Camera / Sync Pill */}
      <div className="fixed top-4 left-4 z-40 flex flex-col items-start gap-2">
        {recording ? (
          <div className="glass-pill flex items-center gap-2 rounded-full py-1.5 pr-2.5 pl-2.5 text-xs text-[#FAF5F0]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
            <span className="font-mono text-[11px] tabular-nums">{formatTimer(elapsedSec)}</span>

            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-[#F3D5C0]"
            >
              {showPreview ? 'Hide' : 'View'}
            </button>

            <button
              type="button"
              onClick={stopStream}
              aria-label="Stop and save reaction recording"
              className="flex items-center gap-1 rounded-full bg-rose-500/85 px-2.5 py-1 text-[10px] font-semibold text-white transition active:scale-95"
            >
              <Square className="h-2.5 w-2.5 fill-white" />
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPromptVisible(true)}
            aria-label="Open birthday reaction camera"
            className="glass-pill flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium text-[#F3D5C0] transition hover:border-[#E8B4B8]/50"
          >
            <Camera className="h-3.5 w-3.5 text-[#E8B4B8]" />
            <span className="hidden sm:inline">Reaction Cam</span>
          </button>
        )}

        {/* Live Tiny Self-View Preview (only if toggled) */}
        {recording && showPreview && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="h-28 w-20 rounded-2xl border border-[#E8B4B8]/40 object-cover shadow-xl"
          />
        )}

        {/* Offline / Upload Status Indicator */}
        {(queueStatus.uploading || queueStatus.pendingCount > 0 || queueStatus.uploadedCount > 0) && (
          <div className="glass-pill flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] text-[#F3D5C0]/85">
            {queueStatus.uploading ? (
              <>
                <CloudUpload className="h-3 w-3 animate-bounce text-[#F6D365]" />
                <span>Saving reaction… ({queueStatus.pendingCount} left)</span>
              </>
            ) : queueStatus.pendingCount > 0 ? (
              driveUploadUrl ? (
                <>
                  <CloudUpload className="h-3 w-3 text-[#E8B4B8]" />
                  <span>{queueStatus.pendingCount} queued offline</span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void downloadSavedLocally()}
                  className="flex items-center gap-1 text-[#F6D365] underline"
                >
                  <Download className="h-3 w-3" />
                  Save Video ({queueStatus.pendingCount})
                </button>
              )
            ) : (
              <>
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                <span>Reaction saved ✨</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Consented Reaction Opt-In Prompt */}
      <AnimatePresence>
        {promptVisible && !recording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 30, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              className="glass-card relative w-full max-w-sm rounded-3xl p-6 text-center"
            >
              <button
                type="button"
                onClick={() => setPromptVisible(false)}
                aria-label="Close prompt"
                className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-[#F3D5C0]/70 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8B4B8]/30 bg-gradient-to-br from-[#E8B4B8]/20 to-[#F6D365]/15">
                <Video className="h-5 w-5 text-[#F6D365]" />
              </div>

              <h3 className="font-serif text-2xl font-semibold text-[#FAF5F0]">
                Save Your Reaction? 🎥
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F3D5C0]/80">
                If you’d like, allow your front camera to record your smile while you explore your
                birthday surprise. Even on the train, clips save safely on your phone and upload
                automatically once you have signal.
              </p>

              {camError && <p className="mt-2.5 text-[11px] text-[#E8B4B8]">{camError}</p>}

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void startRecording()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#F6D365] px-5 py-2.5 text-xs font-semibold text-[#090714] shadow-md transition active:scale-95"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Yes, Record My Reaction ❤️
                </button>
                <button
                  type="button"
                  onClick={() => setPromptVisible(false)}
                  className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-medium text-[#F3D5C0]/80 transition hover:bg-white/10"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
