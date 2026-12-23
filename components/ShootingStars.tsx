'use client';

import { useEffect, useRef } from 'react';
import styles from './ShootingStars.module.css';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  trail: { x: number; y: number }[];
  nextSpawn: number;
}

export function ShootingStars() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const stars: Star[] = [];
    let lastSpawn = 0;
    let nextInterval = 2000 + Math.random() * 2000;

    function resize() {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function spawnStar() {
      if (!canvas) return;
      // Stars always travel left → right
      const fromTop = Math.random() > 0.25;
      // Keep spawns inside the middle 80% — 10% clear on each horizontal edge
      const margin = canvas.width * 0.1;
      const usable = canvas.width - margin * 2;
      // Enter from the left side, so it crosses the view
      const x = fromTop
        ? margin + Math.random() * usable * 0.75
        : margin + Math.random() * usable * 0.2;
      const y = fromTop ? -2 : Math.random() * canvas.height * 0.25;
      const angle = (28 + Math.random() * 22) * (Math.PI / 180);
      // Vary speed by ±20% and size by ±10% so no two stars look identical
      const speed = (4 + Math.random() * 3.5) * (0.8 + Math.random() * 0.4);
      const size = 0.9 + Math.random() * 0.2;

      stars.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        opacity: 0.9 + Math.random() * 0.1,
        trail: [],
        nextSpawn: 0,
      });
    }

    // Same colour as the default buttons (--font-col), re-read each frame so it follows the theme toggle
    function starRgb() {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--font-col').trim().replace('#', '');
      const n = parseInt(hex.length === 3 ? hex.replace(/./g, c => c + c) : hex, 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    }

    function draw(ts: number) {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const rgb = starRgb();

      if (ts - lastSpawn > nextInterval && stars.length < 3) {
        spawnStar();
        lastSpawn = ts;
        nextInterval = 1800 + Math.random() * 2400;
      }

      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 22) s.trail.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.opacity -= 0.012;

        // trail
        for (let j = 1; j < s.trail.length; j++) {
          const t = j / s.trail.length;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${rgb},${t * s.opacity * 0.85})`;
          ctx.lineWidth = t * 1.8 * s.size;
          ctx.moveTo(s.trail[j - 1].x, s.trail[j - 1].y);
          ctx.lineTo(s.trail[j].x, s.trail[j].y);
          ctx.stroke();
        }

        // head glow
        const r = 3 * s.size;
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
        g.addColorStop(0, `rgba(${rgb},${s.opacity})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        if (s.x > canvas.width + 20 || s.x < -20 || s.y > canvas.height + 20 || s.opacity <= 0) {
          stars.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(draw);
    }

    // When the tab is hidden the animation frame stops, but the spawn timer and any
    // live stars stay as they were. On return, clear them and restart the timer so
    // nothing that "should have" happened while away fires at once.
    function onVisibility() {
      if (document.hidden) return;
      stars.length = 0;
      lastSpawn = performance.now();
      nextInterval = 2000 + Math.random() * 2000;
    }
    document.addEventListener('visibilitychange', onVisibility);

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} />;
}
