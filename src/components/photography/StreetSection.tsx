"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import type { StreetPhotoItem } from "@/data/street";
import { Badge } from "@/components/ui/badge";
import { PhotoLightbox } from "./PhotoLightbox";

interface StreetSectionProps {
  items: StreetPhotoItem[];
}

export function StreetSection({ items }: StreetSectionProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const reducedMotion = useReducedMotion();
  const [maxScrollX, setMaxScrollX] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const row1 = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx % 2 === 0);
  const row2 = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx % 2 === 1);

  // Measure the wider row so both tracks start flush and finish cleanly
  useEffect(() => {
    const vp = viewportRef.current;
    const r1 = row1Ref.current;
    const r2 = row2Ref.current;
    if (!vp || !r1 || !r2) return;

    const update = () => {
      const widest = Math.max(r1.scrollWidth, r2.scrollWidth);
      setMaxScrollX(Math.max(0, widest - vp.clientWidth));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(vp);
    ro.observe(r1);
    ro.observe(r2);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 28,
    mass: 0.55,
  });

  const activeProgress = reducedMotion ? scrollYProgress : smoothProgress;
  const x = useTransform(activeProgress, [0, 1], [0, -maxScrollX]);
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
        if (prev === null || items.length === 0) return prev;
        return (prev + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  return (
    <section
      aria-label="Street photography horizontal scroll gallery"
      className="relative scroll-mt-[var(--header-height,4rem)] border-y border-cream/15 bg-ink text-cream"
    >
      {/* Desktop / tablet: pinned vertical-to-horizontal scroll track */}
      <div
        ref={outerRef}
        className="relative hidden md:block md:h-[340vh]"
      >
        <div
          ref={viewportRef}
          className="sticky top-[var(--header-height,4rem)] flex h-[calc(100vh-var(--header-height,4rem))] w-full flex-col justify-center overflow-hidden bg-ink"
        >
          {/* Minimal header + hairline scroll progress indicator */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-6 px-[var(--pad-x)] pt-6">
            <div className="flex flex-col items-start">
              <div className="mb-1.5 flex items-center gap-2.5">
                <Badge variant="purple">STREET</Badge>
              </div>
              <h2 className="section-title text-cream">Street</h2>
            </div>

            <div className="pt-2">
              <div className="h-[2px] w-36 overflow-hidden bg-cream/25">
                <motion.div
                  style={{ scaleX: progressScaleX, transformOrigin: "left center" }}
                  className="h-full w-full bg-accent-purple"
                />
              </div>
            </div>
          </div>

          {/* Two horizontal photograph rows (no tags or text on images) */}
          <div className="flex flex-col gap-4 pt-28 lg:gap-5">
            <motion.div
              ref={row1Ref}
              style={{ x }}
              className="flex w-max flex-nowrap items-center gap-4 px-[var(--pad-x)] will-change-transform lg:gap-5"
            >
              {row1.map(({ item, idx }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={item.alt}
                  className="group relative h-[35vh] max-h-[300px] shrink-0 cursor-pointer overflow-hidden bg-cream/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cream"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading={idx < 8 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className="block h-full w-auto max-w-none select-none transition-[filter] duration-300 ease-out group-hover:brightness-[0.92]"
                  />
                </button>
              ))}
            </motion.div>

            <motion.div
              ref={row2Ref}
              style={{ x }}
              className="flex w-max flex-nowrap items-center gap-4 px-[var(--pad-x)] will-change-transform lg:gap-5"
            >
              {row2.map(({ item, idx }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={item.alt}
                  className="group relative h-[35vh] max-h-[300px] shrink-0 cursor-pointer overflow-hidden bg-cream/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cream"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading={idx < 8 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    className="block h-full w-auto max-w-none select-none transition-[filter] duration-300 ease-out group-hover:brightness-[0.92]"
                  />
                </button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile: effortless 2-row native horizontal scroll */}
      <div className="py-12 md:hidden">
        <div className="px-[var(--pad-x)] pb-6">
          <div className="mb-2 flex items-center gap-2.5">
            <Badge variant="purple">STREET</Badge>
          </div>
          <h2 className="section-title text-cream">Street</h2>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex w-max flex-col gap-3 px-[var(--pad-x)]">
            {[row1, row2].map((row, rowIdx) => (
              <div key={rowIdx} className="flex flex-nowrap gap-3">
                {row.map(({ item, idx }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={item.alt}
                    className="h-[28vh] max-h-[240px] shrink-0 overflow-hidden bg-cream/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cream"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading={idx < 6 ? "eager" : "lazy"}
                      decoding="async"
                      className="block h-full w-auto max-w-none"
                    />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <PhotoLightbox
        photo={activePhoto}
        index={activeIndex}
        total={items.length}
        categoryLabel="STREET"
        onClose={closeLightbox}
        onStep={stepPhoto}
      />
    </section>
  );
}
