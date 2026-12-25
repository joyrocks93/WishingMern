import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  depth: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const STAR_COLORS = ['#FAF5F0', '#F3D5C0', '#E8B4B8', '#F6D365'];

export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const starCount = width < 640 ? 95 : 155;
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.4,
      alpha: Math.random() * 0.65 + 0.25,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.45 + 0.15,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    }));

    const shootingStars: ShootingStar[] = [];
    const sparks: Spark[] = [];
    let scrollY = window.scrollY;
    let lastSparkTime = 0;

    const spawnSparks = (x: number, y: number, count = 2) => {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastSparkTime < 22) return;
      lastSparkTime = now;

      for (let i = 0; i < count; i++) {
        if (sparks.length > 90) sparks.shift();
        sparks.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -Math.random() * 1.1 - 0.25,
          size: Math.random() * 2.2 + 1.1,
          life: 0,
          maxLife: 32 + Math.random() * 20,
          color: Math.random() > 0.45 ? '#F6D365' : '#E8B4B8',
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      spawnSparks(e.clientX, e.clientY, 2);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        spawnSparks(e.touches[0].clientX, e.touches[0].clientY, 2);
      }
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      // Draw parallax twinkling stars
      for (const star of stars) {
        const twinkle = prefersReducedMotion
          ? 0.75
          : 0.45 + 0.55 * Math.sin(frame * star.twinkleSpeed + star.phase);
        const yOffset = (star.y - scrollY * star.depth * 0.14) % height;
        const drawY = yOffset < 0 ? yOffset + height : yOffset;

        ctx.globalAlpha = star.alpha * twinkle;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, drawY, star.radius, 0, Math.PI * 2);
        ctx.fill();

        if (star.radius > 1.45) {
          ctx.globalAlpha = star.alpha * twinkle * 0.28;
          ctx.beginPath();
          ctx.arc(star.x, drawY, star.radius * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional shooting stars
      if (!prefersReducedMotion && Math.random() < 0.0085 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.8 + width * 0.1,
          y: Math.random() * height * 0.35,
          vx: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 4),
          vy: 2.5 + Math.random() * 2.5,
          len: 65 + Math.random() * 45,
          life: 0,
          maxLife: 45,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const opacity = Math.sin((s.life / s.maxLife) * Math.PI);

        const grad = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - s.vx * 6,
          s.y - s.vy * 6
        );
        grad.addColorStop(0, `rgba(250, 245, 240, ${opacity})`);
        grad.addColorStop(0.4, `rgba(246, 211, 101, ${opacity * 0.65})`);
        grad.addColorStop(1, 'rgba(232, 180, 184, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * (s.len / 12), s.y - s.vy * (s.len / 12));
        ctx.stroke();

        if (s.life >= s.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      // Touch/pointer stardust trail
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life += 1;
        const progress = 1 - sp.life / sp.maxLife;
        ctx.globalAlpha = Math.max(0, progress * 0.9);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * progress, 0, Math.PI * 2);
        ctx.fill();

        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
