'use client';

import { useEffect, useRef } from 'react';

/**
 * A clickable neural network drawn behind the site.
 *
 * - Nodes drift and link to their neighbours.
 * - The pointer acts like one more neuron: it draws links to the nodes near
 *   it and gently pulls them in.
 * - A click (or tap) on empty space adds a neuron where you clicked and fires
 *   a signal: bright packets travel along the links and hop from neuron to
 *   neuron for a few steps, while a soft ring spreads out.
 * - Every few seconds a random neuron fires by itself, so the page feels
 *   alive even before anyone touches it.
 *
 * Pauses when the tab is hidden and draws a still frame for visitors who
 * prefer reduced motion.
 */

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0..1, how recently a signal reached this node. */
  glow: number;
  /** Colour family: 0 accent (orange), 1 signal (blue). */
  hue: 0 | 1;
  r: number;
};
type Packet = { from: Node; to: Node; t: number; hops: number };
type Ring = { x: number; y: number; r: number };

const MAX_NODES = 110;
const MAX_PACKETS = 90;

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

/** Turns "#rrggbb" into "r, g, b" for rgba(). */
function rgb(hex: string, fallback: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return fallback;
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

    let colors = { accent: '', signal: '', base: '' };
    let strength = 1;
    const readTheme = () => {
      colors = {
        accent: rgb(cssColor('--accent', '#f97316'), '249, 115, 22'),
        signal: rgb(cssColor('--signal', '#38bdf8'), '56, 189, 248'),
        base: rgb(cssColor('--muted', '#a7b1c6'), '167, 177, 198'),
      };
      strength = light.matches ? 0.6 : 1;
    };
    readTheme();

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    const rings: Ring[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let frame = 0;
    let running = true;
    let lastAutoFire = 0;
    let lastFrame = 0;

    const linkDistance = () => (width < 640 ? 120 : 165);

    const makeNode = (x: number, y: number, speed = 0.3): Node => ({
      x,
      y,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      glow: 0,
      hue: Math.random() < 0.3 ? 1 : 0,
      r: 1.4 + Math.random() * 1.4,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // Phones change the height as the address bar slides away; keep the
      // existing network then instead of rebuilding it mid-scroll.
      const sameWidth = width === window.innerWidth && nodes.length > 0;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (sameWidth) {
        if (!running) draw();
        return;
      }
      // Density scales with area, capped so phones stay light.
      const count = Math.max(
        34,
        Math.min(90, Math.round((width * height) / 15000))
      );
      nodes = Array.from({ length: count }, () =>
        makeNode(Math.random() * width, Math.random() * height)
      );
      packets = [];
    };

    const neighbours = (n: Node) => {
      const max = linkDistance();
      return nodes.filter(
        (m) => m !== n && Math.hypot(m.x - n.x, m.y - n.y) < max
      );
    };

    /** Lights a node and sends packets on to a few of its neighbours. */
    const fire = (n: Node, hops: number, except?: Node) => {
      n.glow = 1;
      if (hops <= 0) return;
      const next = neighbours(n)
        .filter((m) => m !== except)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      for (const m of next) {
        if (packets.length >= MAX_PACKETS) break;
        packets.push({ from: n, to: m, t: 0, hops: hops - 1 });
      }
    };

    const nearestNode = (x: number, y: number) => {
      let best: Node | null = null;
      let bestD = Infinity;
      for (const n of nodes) {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      }
      return best;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const max = linkDistance();
      const { accent, signal, base } = colors;

      // Links between nodes.
      const max2 = max * max;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          if (dx > max || dx < -max) continue;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > max2) continue;
          const d = Math.sqrt(d2);
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          const near = pointer.active
            ? Math.max(0, 1 - Math.hypot(mx - pointer.x, my - pointer.y) / 240)
            : 0;
          let lit = Math.max(near, (a.glow + b.glow) / 2);
          for (const p of rings) {
            const ring = Math.abs(Math.hypot(mx - p.x, my - p.y) - p.r);
            if (ring < 50) lit = Math.max(lit, (1 - ring / 50) * 0.8);
          }
          const alpha = (1 - d / max) * (0.2 + lit * 0.55) * strength;
          const color =
            lit > 0.08 ? (a.hue || b.hue ? signal : accent) : base;
          ctx.strokeStyle = `rgba(${color}, ${alpha})`;
          ctx.lineWidth = lit > 0.3 ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // The pointer as a neuron: links to the nodes around it.
      if (pointer.active) {
        const reach = max * 1.25;
        for (const n of nodes) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d > reach) continue;
          const alpha = (1 - d / reach) * 0.55 * strength;
          ctx.strokeStyle = `rgba(${n.hue ? signal : accent}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }
      }

      // Spreading rings from clicks.
      for (const p of rings) {
        const fade = Math.max(0, 1 - p.r / 420);
        ctx.strokeStyle = `rgba(${accent}, ${0.25 * fade * strength})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Nodes.
      for (const n of nodes) {
        const near = pointer.active
          ? Math.max(0, 1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / 200)
          : 0;
        const lit = Math.max(near, n.glow);
        const color = lit > 0.05 ? (n.hue ? signal : accent) : base;
        if (n.glow > 0.05) {
          ctx.fillStyle = `rgba(${color}, ${0.18 * n.glow * strength})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 8 * n.glow, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${color}, ${(0.45 + lit * 0.5) * strength})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + lit * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Signals travelling along links.
      for (const p of packets) {
        const x = p.from.x + (p.to.x - p.from.x) * p.t;
        const y = p.from.y + (p.to.y - p.from.y) * p.t;
        const color = p.to.hue ? signal : accent;
        ctx.fillStyle = `rgba(${color}, ${0.25 * strength})`;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${color}, ${0.95 * strength})`;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (now: number) => {
      if (!running) return;
      // Scale motion by elapsed time so 120 Hz screens don't run twice as
      // fast; capped so a long pause doesn't make everything jump.
      const dt = lastFrame ? Math.min((now - lastFrame) / 16.7, 3) : 1;
      lastFrame = now;
      for (const n of nodes) {
        // The pointer gently pulls nearby nodes towards it.
        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < 200 && d > 30) {
            n.vx += (dx / d) * 0.006 * dt;
            n.vy += (dy / d) * 0.006 * dt;
          }
        }
        // Keep speeds calm.
        if (Math.hypot(n.vx, n.vy) > 0.6) {
          n.vx *= 0.96;
          n.vy *= 0.96;
        }
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
        n.glow = Math.max(0, n.glow - 0.012 * dt);
      }

      const arrived: Packet[] = [];
      packets = packets.filter((p) => {
        p.t += 0.035 * dt;
        if (p.t >= 1) {
          arrived.push(p);
          return false;
        }
        return true;
      });
      for (const p of arrived) fire(p.to, p.hops, p.from);

      for (let i = rings.length - 1; i >= 0; i--) {
        rings[i].r += 5 * dt;
        if (rings[i].r > 420) rings.splice(i, 1);
      }

      // A random neuron fires on its own every few seconds.
      if (now - lastAutoFire > 2600 && nodes.length) {
        lastAutoFire = now;
        fire(nodes[Math.floor(Math.random() * nodes.length)], 3);
      }

      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      running = !reduced.matches && !document.hidden;
      if (running) frame = requestAnimationFrame(step);
      else draw();
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      // Touch has no hover, so only mice and pens draw the pointer links.
      pointer.active = e.pointerType === 'mouse' || e.pointerType === 'pen';
      if (!running) draw();
    };
    const onLeave = () => {
      pointer.active = false;
      if (!running) draw();
    };
    // A "click" (not pointerdown) so a touch that starts a scroll doesn't
    // fire. Clicks on controls, on content, or that end a text selection
    // are left alone; only empty background starts a signal.
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'a, button, input, textarea, select, label, [role="dialog"], article, li, p, h1, h2, h3, dl, img, [data-no-neuron]'
        )
      ) {
        return;
      }
      if (window.getSelection()?.toString()) return;
      if (reduced.matches) return;
      const { clientX: x, clientY: y } = e;
      rings.push({ x, y, r: 0 });
      if (rings.length > 4) rings.shift();
      // Add a neuron where the visitor clicked, wired into its neighbours,
      // and fire a signal from it.
      const born = makeNode(x, y, 0.4);
      born.hue = 0;
      nodes.push(born);
      if (nodes.length > MAX_NODES) nodes.splice(0, nodes.length - MAX_NODES);
      const source = neighbours(born).length ? born : nearestNode(x, y);
      if (source) fire(source, 4);
    };
    const onTheme = () => {
      readTheme();
      if (!running) draw();
    };

    resize();
    start();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', start);
    reduced.addEventListener('change', start);
    light.addEventListener('change', onTheme);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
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
