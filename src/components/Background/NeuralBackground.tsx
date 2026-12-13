'use client';

import { useEffect, useRef } from 'react';

/**
 * A light, clickable network drawn behind the site. Nodes drift slowly and
 * link to nearby nodes; the pointer brightens what's close, and a click
 * (or tap) sends a pulse out along the links. Kept deliberately faint so it
 * never competes with the content. Pauses when the tab is hidden and draws
 * a still frame for visitors who prefer reduced motion.
 */

type Node = { x: number; y: number; vx: number; vy: number };
type Pulse = { x: number; y: number; r: number };

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

/** Turns "#rrggbb" into "r, g, b" for rgba(). */
function rgb(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '249, 115, 22';
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const light = window.matchMedia('(prefers-color-scheme: light)');
    let accent = rgb(cssColor('--accent', '#f97316'));
    let base = rgb(cssColor('--muted', '#8d97a7'));
    let strength = light.matches ? 0.55 : 1;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    const pulses: Pulse[] = [];
    const pointer = { x: -9999, y: -9999 };
    let frame = 0;
    let running = true;

    const linkDistance = () => (width < 640 ? 110 : 150);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Density scales with area, capped so phones stay light.
      const count = Math.max(18, Math.min(70, Math.round((width * height) / 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const max = linkDistance();

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d > max) continue;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          const near = Math.max(0, 1 - Math.hypot(mx - pointer.x, my - pointer.y) / 220);
          let lit = near;
          for (const p of pulses) {
            const ring = Math.abs(Math.hypot(mx - p.x, my - p.y) - p.r);
            if (ring < 40) lit = Math.max(lit, 1 - ring / 40);
          }
          const alpha = (1 - d / max) * (0.12 + lit * 0.45) * strength;
          ctx.strokeStyle = `rgba(${lit > 0.05 ? accent : base}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        const near = Math.max(0, 1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / 180);
        ctx.fillStyle = `rgba(${near > 0.05 ? accent : base}, ${(0.35 + near * 0.6) * strength})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6 + near * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = () => {
      if (!running) return;
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].r += 6;
        if (pulses[i].r > Math.max(width, height)) pulses.splice(i, 1);
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      running = !reduced.matches && !document.hidden;
      if (running) frame = requestAnimationFrame(step);
      else draw();
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!running) draw();
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onClick = (e: PointerEvent) => {
      // Ignore clicks on links, buttons and form fields.
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, textarea, select, [role="dialog"]')) return;
      if (reduced.matches) return;
      pulses.push({ x: e.clientX, y: e.clientY, r: 0 });
      if (pulses.length > 4) pulses.shift();
    };
    const onTheme = () => {
      accent = rgb(cssColor('--accent', '#f97316'));
      base = rgb(cssColor('--muted', '#8d97a7'));
      strength = light.matches ? 0.55 : 1;
      if (!running) draw();
    };

    resize();
    start();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onClick, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', start);
    reduced.addEventListener('change', start);
    light.addEventListener('change', onTheme);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onClick);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', start);
      reduced.removeEventListener('change', start);
      light.removeEventListener('change', onTheme);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    />
  );
}
