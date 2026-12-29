"use client";

import { useCallback, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import type { NaturePhotoItem } from "@/data/nature";

interface NatureMouseGalleryProps {
  items: NaturePhotoItem[];
}

// Calmer, slower mouse-trail pacing
const STEP_THRESHOLD = 185;
const MAX_VISIBLE = 6;
const IDLE_BEFORE_REMOVE_MS = 1100;
const REMOVE_INTERVAL_MS = 460;
const CURSOR_LERP = 0.14;

export function NatureMouseGallery({ items }: NatureMouseGalleryProps) {
  const containerRef = useRef<HTMLElement>(null);
  const bgGridRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);

  const stateRef = useRef({
    currentIndex: 0,
    visibleQueue: [] as number[],
    steps: 0,
    zIndex: 1,
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    hasPointer: false,
    lastMoveAt: 0,
    lastRemoveAt: 0,
    rafId: null as number | null,
    hideTimers: new Set<number>(),
  });

  // 10 featured frames arranged into a structured 5-column Pinterest masonry layout
  const featured = items.filter((item) => item.featured).slice(0, 10);
  const masonryCols: { offsetClass: string; driftClass: string; items: NaturePhotoItem[] }[] = [
    { offsetClass: "pt-28 sm:pt-36", driftClass: "nature-float-a", items: featured.slice(0, 2) },
    { offsetClass: "pt-8 sm:pt-14 hidden sm:flex", driftClass: "nature-float-b", items: featured.slice(2, 4) },
    { offsetClass: "pt-20 sm:pt-24", driftClass: "nature-float-c", items: featured.slice(4, 6) },
    { offsetClass: "pt-4 sm:pt-10 hidden md:flex", driftClass: "nature-float-a", items: featured.slice(6, 8) },
    { offsetClass: "pt-16 sm:pt-28 hidden lg:flex", driftClass: "nature-float-b", items: featured.slice(8, 10) },
  ];

  const hideTrailFrame = useCallback((idx: number) => {
    const el = trailRefs.current[idx];
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translate(-50%, -44%) scale(0.9)";
    const timer = window.setTimeout(() => {
      stateRef.current.hideTimers.delete(timer);
      if (stateRef.current.visibleQueue.includes(idx)) return;
      el.style.display = "none";
    }, 520);
    stateRef.current.hideTimers.add(timer);
  }, []);

  const removeOldest = useCallback(() => {
    const s = stateRef.current;
    if (s.visibleQueue.length === 0) return;
    const oldest = s.visibleQueue.shift();
    if (oldest !== undefined) hideTrailFrame(oldest);
  }, [hideTrailFrame]);

  const stopLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.rafId !== null) {
      cancelAnimationFrame(s.rafId);
      s.rafId = null;
    }
  }, []);

  const revealNextAt = useCallback(
    (localX: number, localY: number) => {
      if (items.length === 0) return;

      const s = stateRef.current;
      const idx = s.currentIndex;
      const el = trailRefs.current[idx];
      if (!el) return;

      const existingPos = s.visibleQueue.indexOf(idx);
      if (existingPos !== -1) s.visibleQueue.splice(existingPos, 1);

      s.zIndex += 1;

      el.style.left = `${localX}px`;
      el.style.top = `${localY}px`;
      el.style.zIndex = String(s.zIndex);
      el.style.display = "block";
      el.style.opacity = "0";
      el.style.transform = "translate(-50%, -44%) scale(0.9)";

      // Commit initial state before transitioning to visible for a silky reveal
      requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = "translate(-50%, -50%) scale(1)";
      });

      s.visibleQueue.push(idx);
      if (s.visibleQueue.length > MAX_VISIBLE) {
        removeOldest();
      }

      if (counterRef.current) {
        counterRef.current.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(
          items.length,
        ).padStart(2, "0")}`;
      }

      s.currentIndex = (idx + 1) % items.length;
      s.lastMoveAt = performance.now();
    },
    [items.length, removeOldest],
  );

  const startLoop = useCallback(() => {
    const s = stateRef.current;
    if (s.rafId !== null) return;

    const tick = (now: number) => {
      let keepRunning = false;

      // Smoothly interpolate pointer coordinates for slow, fluid trail placement
      if (s.hasPointer) {
        const prevSmoothX = s.smoothX;
        const prevSmoothY = s.smoothY;
        s.smoothX += (s.targetX - s.smoothX) * CURSOR_LERP;
        s.smoothY += (s.targetY - s.smoothY) * CURSOR_LERP;

        const stepDelta =
          Math.abs(s.smoothX - prevSmoothX) + Math.abs(s.smoothY - prevSmoothY);
        s.steps += stepDelta;

        if (s.steps >= STEP_THRESHOLD) {
          s.steps = 0;
          revealNextAt(s.smoothX, s.smoothY);
        }

        if (Math.abs(s.targetX - s.smoothX) > 0.5 || Math.abs(s.targetY - s.smoothY) > 0.5) {
          keepRunning = true;
        }
      }

      // Gently peel away the oldest visible frame when the pointer slows/pauses
      if (s.visibleQueue.length > 0) {
        keepRunning = true;
        if (
          now - s.lastMoveAt > IDLE_BEFORE_REMOVE_MS &&
          now - s.lastRemoveAt > REMOVE_INTERVAL_MS
        ) {
          removeOldest();
          s.lastRemoveAt = now;
        }
      }

      if (keepRunning) {
        s.rafId = requestAnimationFrame(tick);
      } else {
        s.rafId = null;
      }
    };

    s.rafId = requestAnimationFrame(tick);
  }, [removeOldest, revealNextAt]);

  const updatePointerTarget = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const s = stateRef.current;
    if (!s.hasPointer) {
      s.smoothX = x;
      s.smoothY = y;
      s.hasPointer = true;
    }
    s.targetX = x;
    s.targetY = y;
    s.lastMoveAt = performance.now();
  }, []);

  const handlePointerEnter = useCallback(() => {
    if (bgGridRef.current) bgGridRef.current.style.opacity = "0.22";
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (bgGridRef.current) bgGridRef.current.style.opacity = "0.22";
      updatePointerTarget(e.clientX, e.clientY);
      startLoop();
    },
    [startLoop, updatePointerTarget],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const container = containerRef.current;
      if (!container) return;
      if (bgGridRef.current) bgGridRef.current.style.opacity = "0.22";
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const s = stateRef.current;
      s.targetX = x;
      s.targetY = y;
      s.smoothX = x;
      s.smoothY = y;
      s.hasPointer = true;
      s.steps = 0;

      revealNextAt(x, y);
      startLoop();
    },
    [revealNextAt, startLoop],
  );

  const handlePointerLeave = useCallback(() => {
    if (bgGridRef.current) bgGridRef.current.style.opacity = "0.8";
    const s = stateRef.current;
    s.hasPointer = false;
    s.steps = 0;
    s.lastMoveAt = performance.now() - IDLE_BEFORE_REMOVE_MS + 300;
    startLoop();
  }, [startLoop]);

  useEffect(() => {
    const timers = stateRef.current.hideTimers;
    return () => {
      stopLoop();
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, [stopLoop]);

  return (
    <section
      ref={containerRef}
      aria-label="Interactive nature mouse image gallery"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      className="relative h-[calc(100vh-4rem)] min-h-[540px] w-full scroll-mt-[var(--header-height,4rem)] overflow-hidden border-b border-muted-grey bg-cream text-ink select-none touch-pan-y"
    >
      {/* Structured Pinterest-style floating masonry preview inside the 100vh stage */}
      <div
        ref={bgGridRef}
        style={{ opacity: 0.8 }}
        className="pointer-events-none absolute inset-0 z-10 px-[var(--pad-x)] py-6 transition-opacity duration-500 ease-[var(--ease-out-expo)]"
        aria-hidden="true"
      >
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
          {masonryCols.map((col, colIdx) => (
            <div
              key={colIdx}
              className={`flex flex-col gap-4 lg:gap-5 ${col.offsetClass} ${col.driftClass}`}
            >
              {col.items.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden border border-muted-grey/70 bg-ink/5 shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    decoding="async"
                    className="block h-auto w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Subtle edge gradient so top-left heading stays crisp over the masonry grid */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-48 bg-gradient-to-b from-cream/95 via-cream/65 to-transparent"
        aria-hidden="true"
      />

      {/* Heading pinned to top-left corner + live frame counter top-right */}
      <div className="pointer-events-none relative z-50 flex items-start justify-between gap-4 px-[var(--pad-x)] pt-7 sm:pt-9">
        <div className="flex flex-col items-start">
          <div className="mb-2.5 flex items-center gap-2.5">
            <Badge variant="green">NATURE</Badge>
          </div>
          <h2 className="section-title text-ink">Nature</h2>
        </div>

        <span
          ref={counterRef}
          className="metadata rounded-[2px] border border-muted-grey bg-cream/90 px-2.5 py-1 text-ink backdrop-blur-sm"
        >
          00 / {String(items.length).padStart(2, "0")}
        </span>
      </div>

      {/* Mouse-trail image pool (all 29 nature frames) */}
      <div className="pointer-events-none absolute inset-0 z-20 isolate">
        {items.map((item, idx) => {
          const isLandscape = item.width > item.height;
          const sizeClass = isLandscape
            ? "w-[clamp(240px,25vw,380px)]"
            : "w-[clamp(180px,19vw,285px)]";

          return (
            <div
              key={item.id}
              ref={(el) => {
                trailRefs.current[idx] = el;
              }}
              style={{
                display: "none",
                opacity: 0,
                transform: "translate(-50%, -44%) scale(0.9)",
              }}
              className={`absolute overflow-hidden border-2 border-accent-green bg-obsidian shadow-2xl transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] will-change-[opacity,transform] ${sizeClass}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                decoding="async"
                draggable={false}
                className="block h-auto w-full object-cover"
              />
            </div>
          );
        })}
      </div>

      {/* Bottom corner metadata */}
      <div className="pointer-events-none absolute bottom-5 left-[var(--pad-x)] right-[var(--pad-x)] z-50 flex items-center justify-end gap-4">
        <span className="metadata rounded-[2px] border border-muted-grey/70 bg-cream/85 px-2.5 py-1 uppercase text-muted-text backdrop-blur-sm">
          HOVER TO REVEAL · PAUSE TO FADE
        </span>
      </div>
    </section>
  );
}
