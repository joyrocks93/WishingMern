import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface Lantern {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  scale: number;
  wish?: string;
  alpha: number;
}

interface CelebrationContextValue {
  launchFireworks: (bursts?: number) => void;
  launchConfetti: () => void;
  releaseLantern: (wish?: string) => void;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

const COLORS = ['#E8B4B8', '#F6D365', '#F3D5C0', '#FAF5F0', '#C084FC'];

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<FireworkParticle[]>([]);
  const lanternsRef = useRef<Lantern[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let tick = 0;

    const loop = () => {
      tick += 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Update firework particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // gentle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update rising sky lanterns
      const lanterns = lanternsRef.current;
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.y -= l.vy;
        const x = l.x + Math.sin(tick * l.swayFreq + l.phase) * l.swayAmp;

        if (l.y < h * 0.15) {
          l.alpha -= 0.012;
        }
        if (l.y < -80 || l.alpha <= 0) {
          lanterns.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(x, l.y);
        ctx.scale(l.scale, l.scale);
        ctx.globalAlpha = Math.max(0, l.alpha);

        // Warm outer halo
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
        halo.addColorStop(0, 'rgba(246, 211, 101, 0.55)');
        halo.addColorStop(0.5, 'rgba(232, 180, 184, 0.2)');
        halo.addColorStop(1, 'rgba(232, 180, 184, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fill();

        // Lantern paper body
        const bodyGrad = ctx.createLinearGradient(0, -22, 0, 18);
        bodyGrad.addColorStop(0, '#F3A683');
        bodyGrad.addColorStop(0.55, '#F6D365');
        bodyGrad.addColorStop(1, '#FFF4E6');

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(-12, -20);
        ctx.quadraticCurveTo(0, -26, 12, -20);
        ctx.lineTo(9, 16);
        ctx.quadraticCurveTo(0, 20, -9, 16);
        ctx.closePath();
        ctx.fill();

        // Inner flame core
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 12, 3.5, 0, Math.PI * 2);
        ctx.fill();

        if (l.wish) {
          ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillStyle = 'rgba(250, 245, 240, 0.88)';
          ctx.textAlign = 'center';
          ctx.fillText(l.wish.slice(0, 28), 0, -30);
        }

        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const spawnBurst = useCallback((cx: number, cy: number) => {
    const count = 48;
    const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = 1.8 + Math.random() * 4.5;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        color: i % 3 === 0 ? '#FAF5F0' : baseColor,
        size: 1.5 + Math.random() * 2.2,
      });
    }
  }, []);

  const launchFireworks = useCallback(
    (bursts = 5) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < bursts; i++) {
        window.setTimeout(() => {
          spawnBurst(w * (0.18 + Math.random() * 0.64), h * (0.18 + Math.random() * 0.42));
        }, i * 260);
      }
    },
    [spawnBurst]
  );

  const launchConfetti = useCallback(() => {
    void confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.65 },
      colors: COLORS,
    });
  }, []);

  const releaseLantern = useCallback((wish?: string) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    lanternsRef.current.push({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * 0.85,
      vy: 0.9 + Math.random() * 0.55,
      swayAmp: 12 + Math.random() * 14,
      swayFreq: 0.018 + Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
      scale: 0.85 + Math.random() * 0.35,
      wish,
      alpha: 0.95,
    });
  }, []);

  return (
    <CelebrationContext.Provider value={{ launchFireworks, launchConfetti, releaseLantern }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
      />
    </CelebrationContext.Provider>
  );
}

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  if (!ctx) {
    throw new Error('useCelebration must be used within CelebrationProvider');
  }
  return ctx;
}
