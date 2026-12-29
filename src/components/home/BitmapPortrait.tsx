"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTheme } from "@/components/layout/ThemeProvider";

interface ClusterParticle {
  bx: number;
  by: number;
  nx: number;
  ny: number;
  size: number;
  color: "orange" | "purple" | "ink";
  phase: number;
  speed: number;
  driftAmp: number;
  revealDelay: number;
  ox: number;
  oy: number;
}

interface RevealTile {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  g: number;
  b: number;
  threshold: number;
  accent: "none" | "orange" | "purple";
}

const ORANGE = "#F28C28";
const PURPLE = "#9B72CF";

function hash2d(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// Sparse floating pixel clusters strictly OUTSIDE the portrait silhouette
function buildSilhouetteParticles(img: HTMLImageElement): ClusterParticle[] {
  const cols = 88;
  const rows = 130;
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);

  const solid = new Uint8Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    solid[i] = data[i * 4 + 3] > 60 ? 1 : 0;
  }

  const particles: ClusterParticle[] = [];

  for (let y = 1; y < rows - 2; y++) {
    const nyNorm = y / rows;
    if (nyNorm > 0.96) continue;

    for (let x = 1; x < cols - 1; x++) {
      if (solid[y * cols + x] === 1) continue;

      let minDist = 999;
      let nearX = x;
      let nearY = y;

      for (let dy = -7; dy <= 7; dy++) {
        const sy = y + dy;
        if (sy < 0 || sy >= rows) continue;
        for (let dx = -7; dx <= 7; dx++) {
          const sx = x + dx;
          if (sx < 0 || sx >= cols) continue;
          if (solid[sy * cols + sx] === 1) {
            const d = Math.hypot(dx, dy);
            if (d < minDist) {
              minDist = d;
              nearX = sx;
              nearY = sy;
            }
          }
        }
      }

      if (minDist < 1.8 || minDist > 7.2) continue;

      const h1 = hash2d(x, y);
      const clusterNoise =
        Math.sin(x * 0.34 + 1.2) * Math.cos(y * 0.28 - 0.6) * 0.5 + 0.5;
      const keepProb =
        minDist < 3.6
          ? 0.08 + clusterNoise * 0.14
          : 0.025 + clusterNoise * 0.065;
      if (h1 > keepProb) continue;

      const dLen = Math.hypot(x - nearX, y - nearY) || 1;
      const nx = (x - nearX) / dLen;
      const ny = (y - nearY) / dLen;

      const h2 = hash2d(x + 19.3, y + 41.7);
      let color: "orange" | "purple" | "ink";
      if (nyNorm < 0.38) {
        color = h2 > 0.52 ? "orange" : h2 > 0.2 ? "purple" : "ink";
      } else {
        color = h2 > 0.42 ? "purple" : h2 > 0.14 ? "orange" : "ink";
      }

      const size =
        minDist < 3.2
          ? 3 + Math.round(h2 * 3)
          : 2 + Math.round(h2 * 2);

      particles.push({
        bx: (x + 0.5) / cols,
        by: (y + 0.5) / rows,
        nx,
        ny,
        size,
        color,
        phase: h1 * Math.PI * 2,
        speed: 0.55 + h2 * 0.85,
        driftAmp: 2.5 + minDist * 0.9,
        revealDelay: clamp01(nyNorm * 0.45 + h1 * 0.35),
        ox: 0,
        oy: 0,
      });
    }
  }

  return particles;
}

// Builds pixel-reveal tiles matching the portrait's exact alpha silhouette & colors
function buildRevealTiles(img: HTMLImageElement): {
  cols: number;
  rows: number;
  tiles: RevealTile[];
} {
  const cols = 38;
  const rows = 56;
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { cols, rows, tiles: [] };

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(img, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);

  const tiles: RevealTile[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      if (data[i + 3] < 45) continue;

      const h = hash2d(x * 1.7, y * 1.9);
      // Bottom-to-top organic scatter wave so pixels materialize crisply
      const wave = (1 - y / rows) * 0.52 + h * 0.48;
      const accent: "none" | "orange" | "purple" =
        h > 0.9 ? "orange" : h > 0.8 ? "purple" : "none";

      tiles.push({
        x,
        y,
        w: 1,
        h: 1,
        r: data[i],
        g: data[i + 1],
        b: data[i + 2],
        threshold: wave,
        accent,
      });
    }
  }

  return { cols, rows, tiles };
}

export function BitmapPortrait({
  src = "/images/portrait-gemini.webp",
  alt = "Stylised portrait of Jenil Mistry in a maroon hoodie",
}: {
  src?: string;
  alt?: string;
}) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealCanvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const [revealDone, setRevealDone] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const revealCanvas = revealCanvasRef.current;
    if (!container || !canvas || !revealCanvas) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let disposed = false;
    let rafId: number | null = null;
    let revealRafId: number | null = null;
    let particles: ClusterParticle[] = [];
    let inView = true;
    let visible = true;
    let cachedCanvasRect = { width: 0, height: 0, left: 0, top: 0 };
    let cachedContainerRect = { width: 0, height: 0, left: 0, top: 0 };
    const pointer = { x: -999, y: -999, active: false };
    const startTime = performance.now();

    const syncRects = () => {
      const cRect = canvas.getBoundingClientRect();
      const iRect = container.getBoundingClientRect();
      cachedCanvasRect = {
        width: cRect.width,
        height: cRect.height,
        left: cRect.left,
        top: cRect.top,
      };
      cachedContainerRect = {
        width: iRect.width,
        height: iRect.height,
        left: iRect.left,
        top: iRect.top,
      };
    };

    const resize = () => {
      syncRects();
      if (cachedCanvasRect.width === 0 || cachedCanvasRect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.round(cachedCanvasRect.width * dpr);
      const h = Math.round(cachedCanvasRect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const drawParticles = (now: number) => {
      if (disposed) return;
      const cRect = cachedCanvasRect;
      const iRect = cachedContainerRect;
      if (cRect.width === 0 || cRect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cRect.width, cRect.height);

      const offX = iRect.left - cRect.left;
      const offY = iRect.top - cRect.top;

      const t = (now - startTime) * 0.001;
      const revealProgress = reduced ? 1 : easeOutExpo(clamp01(t / 1.15));
      const inkColor = themeRef.current === "dark" ? "#F8F5EA" : "#111111";

      const pulse = reduced
        ? 0
        : Math.pow(Math.max(0, Math.sin(t * 0.9 - 1.2)), 6) * 10;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const alphaReveal = reduced
          ? 1
          : clamp01((revealProgress - p.revealDelay * 0.65) / 0.25);
        if (alphaReveal <= 0.02) continue;

        const wave = reduced
          ? 0
          : Math.sin(t * p.speed + p.phase) * p.driftAmp;
        const baseX = offX + p.bx * iRect.width + p.nx * (wave + pulse);
        const baseY = offY + p.by * iRect.height + p.ny * (wave + pulse * 0.6);

        let targetOx = 0;
        let targetOy = 0;
        if (pointer.active && !reduced) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 110;
          if (dist < radius && dist > 0.5) {
            const force = (1 - dist / radius) * 20;
            targetOx = (dx / dist) * force;
            targetOy = (dy / dist) * force;
          }
        }

        p.ox += (targetOx - p.ox) * 0.14;
        p.oy += (targetOy - p.oy) * 0.14;

        const drawX = Math.round(baseX + p.ox - p.size * 0.5);
        const drawY = Math.round(baseY + p.oy - p.size * 0.5);

        ctx.globalAlpha = (p.color === "ink" ? 0.34 : 0.78) * alphaReveal;
        ctx.fillStyle =
          p.color === "orange"
            ? ORANGE
            : p.color === "purple"
              ? PURPLE
              : inkColor;
        ctx.fillRect(drawX, drawY, p.size, p.size);
      }

      ctx.globalAlpha = 1;
    };

    const runPixelAppear = (img: HTMLImageElement) => {
      if (reduced) {
        setRevealDone(true);
        return;
      }

      const { cols, rows, tiles } = buildRevealTiles(img);
      const rRect = container.getBoundingClientRect();
      if (rRect.width === 0 || rRect.height === 0 || tiles.length === 0) {
        setRevealDone(true);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      revealCanvas.width = Math.round(rRect.width * dpr);
      revealCanvas.height = Math.round(rRect.height * dpr);
      const rCtx = revealCanvas.getContext("2d");
      if (!rCtx) {
        setRevealDone(true);
        return;
      }

      const bgColor = themeRef.current === "dark" ? "#111111" : "#F8F5EA";
      const cellW = rRect.width / cols;
      const cellH = rRect.height / rows;
      const revealStart = performance.now();
      const duration = 1150;

      const step = (now: number) => {
        if (disposed) return;
        const rawT = clamp01((now - revealStart) / duration);
        const progress = easeOutExpo(rawT);

        rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rCtx.clearRect(0, 0, rRect.width, rRect.height);

        // Draw opaque pixel blocks hiding unrevealed parts of the portrait,
        // flashing crisp orange/purple/sampled squares as each tile pops in
        for (let i = 0; i < tiles.length; i++) {
          const tile = tiles[i];
          const px = tile.x * cellW;
          const py = tile.y * cellH;
          const distFromWave = tile.threshold - progress;

          if (distFromWave > 0.14) {
            // Not yet materialized — mask with background color
            rCtx.fillStyle = bgColor;
            rCtx.fillRect(px - 0.5, py - 0.5, cellW + 1, cellH + 1);
          } else if (distFromWave > 0.0) {
            // Materializing edge — crisp pixel flash in sampled colour or orange/purple
            const flash = distFromWave / 0.14;
            if (tile.accent === "orange" && flash > 0.35) {
              rCtx.fillStyle = ORANGE;
            } else if (tile.accent === "purple" && flash > 0.35) {
              rCtx.fillStyle = PURPLE;
            } else {
              rCtx.fillStyle = `rgb(${tile.r},${tile.g},${tile.b})`;
            }
            const s = 0.72 + (1 - flash) * 0.28;
            const dw = cellW * s + 0.6;
            const dh = cellH * s + 0.6;
            rCtx.fillRect(
              px + (cellW - dw) * 0.5,
              py + (cellH - dh) * 0.5,
              dw,
              dh,
            );
          }
          // distFromWave <= 0: fully transparent window revealing the razor-sharp illustration!
        }

        if (rawT < 1) {
          revealRafId = requestAnimationFrame(step);
        } else {
          rCtx.clearRect(0, 0, rRect.width, rRect.height);
          setRevealDone(true);
          revealRafId = null;
        }
      };

      revealRafId = requestAnimationFrame(step);
    };

    const loop = (now: number) => {
      if (disposed) return;
      if (inView && visible) drawParticles(now);
      if (!reduced) rafId = requestAnimationFrame(loop);
    };

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      resize();
      particles = buildSilhouetteParticles(img);
      drawParticles(performance.now());
      runPixelAppear(img);
      if (!reduced) rafId = requestAnimationFrame(loop);
    };
    img.src = src;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    const handleVisibility = () => {
      visible = document.visibilityState === "visible";
    };

    const handleResize = () => {
      resize();
      drawParticles(performance.now());
    };

    container.addEventListener("pointermove", handleMove, { passive: true });
    container.addEventListener("pointerleave", handleLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (revealRafId !== null) cancelAnimationFrame(revealRafId);
      io.disconnect();
      container.removeEventListener("pointermove", handleMove);
      container.removeEventListener("pointerleave", handleLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
    };
  }, [src]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reduced) return;
    window.dispatchEvent(new Event("resize"));
  }, [theme]);

  return (
    <div
      ref={containerRef}
      data-photo-frame
      data-photo-label="JENIL MISTRY"
      className="relative aspect-[960/1420] h-full w-full select-none"
    >
      {/* Subtle floating pixel clusters strictly around the outer silhouette */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[10%] z-0 h-[120%] w-[120%]"
      />

      {/* Clean borderless transparent portrait */}
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="(max-width: 768px) 92vw, 48vw"
        className="z-10 object-contain object-bottom"
      />

      {/* One-shot pixel appear mosaic overlay — clears cleanly once finished */}
      <canvas
        ref={revealCanvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 h-full w-full transition-opacity duration-200 ${
          revealDone ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
