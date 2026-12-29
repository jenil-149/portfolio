"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { BirdingCanvasItem } from "@/data/birding";
import { Badge } from "@/components/ui/badge";
import { PhotoLightbox } from "./PhotoLightbox";

interface BirdingCanvas2DProps {
  items: BirdingCanvasItem[];
}

const COLUMN_COUNT = 5;

// Distinct vertical depth layers across the 5 Pinterest columns:
// slower & slightly muted = further back; faster & crisp = closer foreground.
const COLUMN_DEPTH = [
  { speed: 1.05, startOffsetPct: 0, layerClass: "z-20 opacity-100" },
  { speed: 0.72, startOffsetPct: 18, layerClass: "z-10 opacity-[0.86]" },
  { speed: 1.24, startOffsetPct: 8, layerClass: "z-30 opacity-100" },
  { speed: 0.78, startOffsetPct: 26, layerClass: "z-10 opacity-[0.88]" },
  { speed: 1.12, startOffsetPct: 14, layerClass: "z-20 opacity-100" },
] as const;

function wrapPct(value: number) {
  return ((value % 50) + 50) % 50;
}

interface MasonryColumnProps {
  items: { item: BirdingCanvasItem; globalIndex: number }[];
  colIndex: number;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
  onOpen: (idx: number) => void;
}

function MasonryColumn({
  items,
  colIndex,
  progress,
  reducedMotion,
  onOpen,
}: MasonryColumnProps) {
  const depth = COLUMN_DEPTH[colIndex % COLUMN_DEPTH.length];
  // Double items so translating smoothly within [-50%, 0%] loops seamlessly top ↔ bottom
  const doubled = [...items, ...items];

  const y = useTransform(progress, (p) => {
    const travelPct = reducedMotion ? p * 35 : p * 95 * depth.speed;
    const wrapped = wrapPct(depth.startOffsetPct + travelPct);
    return `-${wrapped}%`;
  });

  return (
    <div className={`relative h-full overflow-hidden ${depth.layerClass}`}>
      <motion.div
        style={{ y }}
        className="flex flex-col will-change-transform"
      >
        {doubled.map(({ item, globalIndex }, idx) => (
          <figure
            key={`${item.id}-${idx}`}
            className="group mb-4 shrink-0 lg:mb-5"
          >
            <button
              type="button"
              onClick={() => onOpen(globalIndex)}
              aria-label={`Open ${item.title} (${item.frame})`}
              className="block w-full cursor-pointer overflow-hidden bg-cream-soft text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading={item.priority && idx < items.length ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="block h-auto w-full transition-[filter] duration-300 ease-out group-hover:brightness-[0.92]"
              />
            </button>
          </figure>
        ))}
      </motion.div>
    </div>
  );
}

export function BirdingCanvas2D({ items }: BirdingCanvas2DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Distribute all bird photos evenly into 5 Pinterest masonry columns
  const columns = useMemo(() => {
    const cols: { item: BirdingCanvasItem; globalIndex: number }[][] =
      Array.from({ length: COLUMN_COUNT }, () => []);
    items.forEach((item, idx) => {
      cols[idx % COLUMN_COUNT].push({ item, globalIndex: idx });
    });
    return cols;
  }, [items]);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  // Smooth, restrained spring interpolation — no jitter or snapping
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 26,
    mass: 0.6,
  });

  const activeProgress = reducedMotion ? scrollYProgress : smoothProgress;
  const progressScaleX = useTransform(activeProgress, [0, 1], [0, 1]);

  const activePhoto = activeIndex !== null ? items[activeIndex] : null;

  const openLightbox = (idx: number) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(idx);
  };

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus());
  }, []);

  const stepPhoto = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => {
        if (prev === null) return prev;
        return (prev + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  return (
    <section
      aria-label="Bird photography infinite Pinterest gallery"
      className="relative scroll-mt-[var(--header-height,4rem)] border-y border-muted-grey bg-cream"
    >
      {/* Desktop / tablet: pinned 5-column infinite Pinterest layout with depth layers */}
      <div
        ref={outerRef}
        className="relative hidden md:block md:h-[420vh]"
      >
        <div className="sticky top-[var(--header-height,4rem)] h-[calc(100vh-var(--header-height,4rem))] w-full overflow-hidden bg-cream px-[var(--pad-x)]">
          {/* Soft top edge fade so header stays crisp over moving columns */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-40 h-36 bg-gradient-to-b from-cream via-cream/75 to-transparent"
            aria-hidden="true"
          />

          {/* Quiet pinned exhibition header + subtle scroll progress bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-start justify-between gap-6 px-[var(--pad-x)] pt-7">
            <div className="flex flex-col items-start">
              <div className="mb-2 flex items-center gap-2.5">
                <Badge variant="green">BIRDING</Badge>
              </div>
              <h2 className="section-title text-ink">Birding</h2>
            </div>

            <div className="flex flex-col items-end gap-2 pt-1">

              <div className="h-[2px] w-36 overflow-hidden bg-muted-grey/50">
                <motion.div
                  style={{ scaleX: progressScaleX, transformOrigin: "left center" }}
                  className="h-full w-full bg-accent-green"
                />
              </div>
            </div>
          </div>

          {/* 5-column structured Pinterest masonry with infinite vertical loop per column */}
          <div className="mx-auto grid h-full max-w-[1600px] grid-cols-3 gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {columns.map((colItems, colIdx) => (
              <div
                key={colIdx}
                className={
                  colIdx === 4
                    ? "hidden h-full lg:block"
                    : colIdx === 3
                      ? "hidden h-full md:block"
                      : "h-full"
                }
              >
                <MasonryColumn
                  items={colItems}
                  colIndex={colIdx}
                  progress={activeProgress}
                  reducedMotion={reducedMotion}
                  onOpen={openLightbox}
                />
              </div>
            ))}
          </div>

          {/* Soft bottom edge fade for a smooth visual seam into the next section */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-20 bg-gradient-to-t from-cream via-cream/55 to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Mobile: clean 2-column Pinterest masonry with normal thumb scrolling */}
      <div className="px-[var(--pad-x)] py-14 md:hidden">
        <div className="mb-10">
          <div className="mb-2.5 flex items-center gap-2.5">
            <Badge variant="green">BIRDING</Badge>
          </div>
          <h2 className="section-title text-ink">Birding</h2>
          <p className="metadata mt-2 uppercase text-muted-text">
            {String(items.length).padStart(2, "0")} PLATES · FIELD ARCHIVE
          </p>
        </div>

        <div className="columns-2 gap-3 space-y-3">
          {items.map((item, idx) => (
            <figure key={item.id} className="break-inside-avoid">
              <button
                type="button"
                onClick={() => openLightbox(idx)}
                aria-label={`Open ${item.title} (${item.frame})`}
                className="block w-full cursor-pointer overflow-hidden bg-cream-soft text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading={idx < 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="block h-auto w-full"
                />
              </button>
            </figure>
          ))}
        </div>
      </div>

      <PhotoLightbox
        photo={activePhoto}
        index={activeIndex}
        total={items.length}
        categoryLabel="BIRDING"
        onClose={closeLightbox}
        onStep={stepPhoto}
      />
    </section>
  );
}
