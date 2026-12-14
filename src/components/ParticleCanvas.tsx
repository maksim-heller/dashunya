import { useEffect, useRef } from 'react';
import type { ParticleEnvironment } from '../novel/story';

interface ParticleCanvasProps {
  environment: ParticleEnvironment;
  confettiTrigger: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface ConfettiPiece {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
}

interface HeartParticle {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  size: number;
  alpha: number;
}

const CONFETTI_COLORS = ['#f4b860', '#ffe2ab', '#fdf4e8', '#e8964a', '#ffd17a'];
const AMBIENT_POOL_SIZE = 64;
const CONFETTI_POOL_SIZE = 72;
const HEART_POOL_SIZE = 14;

export function ParticleCanvas({ environment, confettiTrigger }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const envRef = useRef<ParticleEnvironment>(environment);
  const spawnBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    envRef.current = environment;
  }, [environment]);

  useEffect(() => {
    if (confettiTrigger > 0) {
      spawnBurstRef.current?.();
    }
  }, [confettiTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const ambient: AmbientParticle[] = Array.from({ length: AMBIENT_POOL_SIZE }, (_, i) => ({
      x: ((i * 73) % 100) * 0.01 * width,
      y: ((i * 41) % 100) * 0.01 * height,
      vx: ((i % 7) - 3) * 6,
      vy: 18 + (i % 5) * 8,
      size: 1.5 + (i % 4) * 0.9,
      alpha: 0.25 + (i % 6) * 0.1,
      phase: i * 0.7,
    }));

    const confetti: ConfettiPiece[] = Array.from({ length: CONFETTI_POOL_SIZE }, (_, i) => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 5 + (i % 5),
      rotation: 0,
      vRot: 0,
      life: 0,
      maxLife: 2.5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    }));

    const hearts: HeartParticle[] = Array.from({ length: HEART_POOL_SIZE }, (_, i) => ({
      x: ((i * 57 + 13) % 96 + 2) * 0.01 * width,
      y: height + (i % 6) * 85,
      vy: -(24 + (i % 5) * 7),
      swayAmp: 12 + (i % 4) * 6,
      swayFreq: 0.9 + (i % 3) * 0.35,
      phase: i * 0.9,
      size: 13 + (i % 4) * 3,
      alpha: 0.4 + (i % 4) * 0.12,
    }));

    spawnBurstRef.current = () => {
      if (prefersReducedMotion) return;
      const originX = width * 0.5;
      const originY = height * 0.42;
      for (let i = 0; i < CONFETTI_POOL_SIZE; i++) {
        const piece = confetti[i];
        const angle = (Math.PI * 2 * i) / CONFETTI_POOL_SIZE + (Math.random() - 0.5) * 0.35;
        const speed = 130 + Math.random() * 290;
        piece.active = true;
        piece.x = originX + (Math.random() - 0.5) * 60;
        piece.y = originY + (Math.random() - 0.5) * 30;
        piece.vx = Math.cos(angle) * speed;
        piece.vy = Math.sin(angle) * speed - 120;
        piece.rotation = Math.random() * Math.PI * 2;
        piece.vRot = (Math.random() - 0.5) * 8;
        piece.life = 0;
        piece.maxLife = 2.0 + Math.random() * 0.9;
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!document.hidden) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, width, height);

        if (!prefersReducedMotion) {
          const env = envRef.current;
          const activeCount =
            env === 'sparks' ? 24 : env === 'snow-heavy' ? 64 : env === 'snow' || env === 'finale' ? 42 : 30;

          // 1. Ambient sparks or snow
          for (let i = 0; i < activeCount; i++) {
            const p = ambient[i];
            p.phase += dt * 1.3;

            if (env === 'sparks') {
              p.x += Math.sin(p.phase) * 7 * dt;
              p.y -= (8 + (i % 4) * 3) * dt;
              if (p.y < -12) {
                p.y = height + 12;
                p.x = Math.random() * width;
              }
              const pulse = 0.5 + 0.5 * Math.sin(p.phase * 1.7);
              ctx.fillStyle = `rgba(255, 226, 171, ${(p.alpha * pulse * 0.85).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * 0.95, 0, Math.PI * 2);
              ctx.fill();
            } else {
              const speedScale = env === 'snow-heavy' ? 1.55 : 1;
              p.x += (p.vx + Math.sin(p.phase) * 16) * dt;
              p.y += p.vy * speedScale * dt;
              if (p.y > height + 12) {
                p.y = -12;
                p.x = Math.random() * width;
              }
              if (p.x < -12) p.x = width + 12;
              if (p.x > width + 12) p.x = -12;

              ctx.fillStyle = `rgba(253, 244, 232, ${(p.alpha * 0.72).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 2. Finale rising golden hearts
          if (env === 'finale') {
            for (let i = 0; i < HEART_POOL_SIZE; i++) {
              const h = hearts[i];
              h.phase += dt * h.swayFreq;
              h.y += h.vy * dt;
              const x = h.x + Math.sin(h.phase) * h.swayAmp;
              if (h.y < -30) {
                h.y = height + 30;
                h.x = Math.random() * width;
              }
              const edgeFade = Math.min(1, Math.max(0, (h.y + 20) / (height * 0.25)));
              const r = h.size * 0.45;
              ctx.setTransform(dpr, 0, 0, dpr, x * dpr, h.y * dpr);
              ctx.globalAlpha = h.alpha * edgeFade * 0.28;
              ctx.fillStyle = '#ffe2ab';
              ctx.beginPath();
              ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
              ctx.fill();

              ctx.globalAlpha = h.alpha * edgeFade;
              ctx.fillStyle = '#f4b860';
              ctx.beginPath();
              ctx.moveTo(0, r * 0.75);
              ctx.bezierCurveTo(-r * 1.25, -r * 0.05, -r * 1.1, -r * 1.15, 0, -r * 0.35);
              ctx.bezierCurveTo(r * 1.1, -r * 1.15, r * 1.25, -r * 0.05, 0, r * 0.75);
              ctx.fill();
            }
          }

          // 3. Confetti burst
          for (let i = 0; i < CONFETTI_POOL_SIZE; i++) {
            const c = confetti[i];
            if (!c.active) continue;
            c.life += dt;
            if (c.life >= c.maxLife) {
              c.active = false;
              continue;
            }
            c.vy += 260 * dt;
            c.vx *= 0.992;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            c.rotation += c.vRot * dt;

            const opacity = Math.max(0, 1 - c.life / c.maxLife);
            ctx.setTransform(dpr, 0, 0, dpr, c.x * dpr, c.y * dpr);
            ctx.rotate(c.rotation);
            ctx.globalAlpha = opacity;
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
          }

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = 1;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="particle-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
