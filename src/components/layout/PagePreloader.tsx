"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

const RING_SIZE = 208;
const STROKE = 2.5;
const RADIUS = (RING_SIZE - STROKE * 4) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PagePreloader() {
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let cancelled = false;
    let exited = false;
    let displayVal = 0;
    let lastRounded = -1;
    let targetVal = 14;
    let rafId: number | null = null;
    const mountedAt = performance.now();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const bumpTarget = (next: number) => {
      if (next > targetVal) targetVal = Math.min(100, next);
    };

    const exitPreloader = () => {
      if (exited || cancelled) return;
      exited = true;
      setPercent(100);

      const overlay = overlayRef.current;
      const center = centerRef.current;
      const pctEl = percentRef.current;

      if (!overlay || reduced) {
        document.body.style.overflow = prevOverflow;
        setDone(true);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = prevOverflow;
          setDone(true);
        },
      });

      if (pctEl) {
        tl.to(pctEl, { opacity: 0, y: -18, duration: 0.28, ease: "power2.in" }, 0.08);
      }
      if (center) {
        tl.to(
          center,
          { scale: 0.9, opacity: 0, duration: 0.34, ease: "power2.in" },
          0.08,
        );
      }
      tl.to(
        overlay,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.62,
          ease: "expo.inOut",
        },
        0.18,
      );
    };

    // Track real fonts & image loading progress
    let fontsDone = false;
    let windowLoaded = document.readyState === "complete";

    const imgs = Array.from(document.querySelectorAll("img"));
    const totalImgs = imgs.length;
    let loadedImgs = 0;

    const recalc = () => {
      let score = 18;
      if (fontsDone) score += 22;
      if (totalImgs > 0) {
        score += Math.round((loadedImgs / totalImgs) * 42);
      } else {
        score += 42;
      }
      if (windowLoaded) score = 100;
      bumpTarget(score);
    };

    const onImgDone = () => {
      loadedImgs += 1;
      recalc();
    };

    imgs.forEach((img) => {
      if (img.complete) {
        loadedImgs += 1;
      } else {
        img.addEventListener("load", onImgDone, { once: true });
        img.addEventListener("error", onImgDone, { once: true });
      }
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        fontsDone = true;
        recalc();
      });
    } else {
      fontsDone = true;
    }

    const onWindowLoad = () => {
      windowLoaded = true;
      recalc();
    };

    if (!windowLoaded) {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    recalc();

    // Smooth visual counter interpolation with minimum dwell & safety cap
    const maxTimer = window.setTimeout(() => {
      windowLoaded = true;
      targetVal = 100;
    }, 4500);

    const tick = (now: number) => {
      if (cancelled || exited) return;
      const elapsed = now - mountedAt;
      const diff = targetVal - displayVal;
      displayVal += diff > 0.4 ? Math.max(0.45, diff * 0.14) : diff;

      const rounded = Math.min(100, Math.round(displayVal));
      if (rounded !== lastRounded) {
        lastRounded = rounded;
        setPercent(rounded);
      }

      const minDwellOk = reduced || elapsed >= 520;
      if (rounded >= 100 && targetVal >= 100 && minDwellOk) {
        exitPreloader();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(maxTimer);
      window.removeEventListener("load", onWindowLoad);
      imgs.forEach((img) => {
        img.removeEventListener("load", onImgDone);
        img.removeEventListener("error", onImgDone);
      });
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (done) return null;

  const dashOffset = CIRCUMFERENCE * (1 - percent / 100);

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${percent}%`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-cream text-ink"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      {/* Bold top-left percentage with generous side padding */}
      <div
        ref={percentRef}
        className="absolute left-[clamp(1.5rem,5vw,4.5rem)] top-[clamp(1.5rem,4.5vh,3.5rem)] flex flex-col items-start"
      >
        <span className="font-display text-[clamp(3.25rem,8vw,6.5rem)] font-bold leading-none tracking-[-0.05em] tabular-nums text-ink">
          {String(percent).padStart(2, "0")}
          <span className="text-accent-orange">%</span>
        </span>
        <span className="metadata mt-2 uppercase text-muted-text">
          LOADING · JENIL MISTRY
        </span>
      </div>

      {/* Centered JM emblem framed inside circular loading ring */}
      <div
        ref={centerRef}
        className="relative flex h-[208px] w-[208px] items-center justify-center sm:h-[232px] sm:w-[232px]"
      >
        <svg
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="absolute inset-0 h-full w-full -rotate-90"
          aria-hidden="true"
        >
          {/* Base muted track */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--theme-border)"
            strokeWidth={STROKE}
            strokeOpacity={0.55}
          />
          {/* Progress ring synced with loading percentage */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#F28C28"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-100 ease-linear"
          />
        </svg>

        {/* Subtle outer spinning accent arc */}
        <svg
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] animate-spin motion-reduce:animate-none"
          style={{ animationDuration: "2.4s" }}
          aria-hidden="true"
        >
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--theme-ink)"
            strokeWidth={1}
            strokeOpacity={0.28}
            strokeDasharray={`${CIRCUMFERENCE * 0.16} ${CIRCUMFERENCE * 0.84}`}
            strokeLinecap="round"
          />
        </svg>

        {/* Cropped circular JM logo */}
        <div className="relative h-[142px] w-[142px] overflow-hidden rounded-full border border-muted-grey/60 bg-obsidian sm:h-[160px] sm:w-[160px]">
          <Image
            src="/images/jenil-logo.webp"
            alt="Jenil Mistry logo"
            fill
            priority
            sizes="160px"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
