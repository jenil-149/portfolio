"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { CarouselStripRow } from "@/data/carousels";
import { Badge } from "@/components/ui/badge";

interface CarouselStripProps {
  row: CarouselStripRow;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}

function CarouselStrip({ row, progress, reducedMotion }: CarouselStripProps) {
  const dir = row.direction === "left" ? -1 : 1;
  const x = useTransform(progress, [0, 1], [110 * dir, -110 * dir]);

  // Double the strip so CSS translateX(-50%) loops seamlessly
  const track = [...row.items, ...row.items];

  return (
    <div className="carousel-strip-wrap relative flex min-h-0 flex-1 overflow-hidden">
      <motion.div
        style={{ x: reducedMotion ? 0 : x }}
        className="relative -ml-[140px] flex min-h-0 flex-1 items-stretch will-change-transform"
      >
        <div
          style={{
            animationDuration: `${row.durationSec}s`,
          }}
          className={`flex h-full w-max flex-nowrap items-stretch gap-3 px-1.5 ${
            row.direction === "left"
              ? "carousel-marquee-left"
              : "carousel-marquee-right"
          }`}
        >
          {track.map((item, idx) => (
            <div
              key={`${row.id}-${item.id}-${idx}`}
              className="relative h-full shrink-0 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={idx < row.items.length ? item.alt : ""}
                aria-hidden={idx >= row.items.length}
                width={item.width}
                height={item.height}
                decoding="async"
                draggable={false}
                className="block h-full w-auto max-w-none select-none object-cover"
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

interface CarouselFilmstripBandsProps {
  rows: CarouselStripRow[];
}

export function CarouselFilmstripBands({ rows }: CarouselFilmstripBandsProps) {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  return (
    <section
      ref={containerRef}
      aria-label="Concerts panoramic carousel strips"
      className="flex h-[120vh] min-h-[696px] w-full scroll-mt-[var(--header-height,4rem)] flex-col gap-3 overflow-x-clip border-b border-cream/15 bg-ink py-6 text-cream sm:py-8"
    >
      <div className="page-shell shrink-0 pb-2">
        <div className="mb-2 flex items-center gap-2.5">
          <Badge variant="orange">CONCERTS</Badge>
        </div>
        <h2 className="section-title text-cream">Concerts</h2>
        <p className="mt-2 text-sm text-cream/70 sm:text-base">
          Captured and crafted with team PMMC.
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-between gap-3">
        {rows.map((row) => (
          <CarouselStrip
            key={row.id}
            row={row}
            progress={scrollYProgress}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
