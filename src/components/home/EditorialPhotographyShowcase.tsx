"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Camera } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { RollingText } from "@/components/ui/rolling-text";

interface InlinePhotoProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  ratioClass: string;
  accent: string;
}

const EASE_TEXT_MASK: [number, number, number, number] = [0.33, 1, 0.68, 1];

function InlinePhoto({
  src,
  alt,
  width,
  height,
  ratioClass,
  accent,
}: InlinePhotoProps) {
  return (
    <span
      className={`group relative mx-[0.14em] inline-flex -translate-y-[0.07em] overflow-hidden align-middle ${ratioClass}`}
      style={{ boxShadow: `0 0 0 1px ${accent}55` }}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="180px"
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out-expo)] will-change-transform group-hover:scale-[1.08]"
      />
    </span>
  );
}

function BaselineLine({
  children,
  visible,
  reducedMotion,
}: {
  children: ReactNode;
  visible: boolean;
  reducedMotion: boolean | null;
}) {
  return (
    <span className="block overflow-hidden py-[0.05em]">
      <motion.span
        initial={reducedMotion ? false : { y: "110%" }}
        animate={reducedMotion ? undefined : { y: visible ? "0%" : "110%" }}
        transition={{ duration: 0.75, ease: EASE_TEXT_MASK }}
        className="block will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}

export function EditorialPhotographyShowcase() {
  const reducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isInView = useInView(headingRef, { once: true, amount: "some" });

  return (
    <section
      aria-labelledby="photography-showcase-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[var(--theme-ink)] py-10 text-[var(--theme-bg)] transition-colors duration-300 sm:py-14 lg:py-16"
    >
      {/* Subtle low-opacity Camera logo watermark */}
      <Camera
        aria-hidden="true"
        className="pointer-events-none absolute right-[var(--pad-x)] top-16 size-28 text-cream/[0.06] sm:top-20 sm:size-40 lg:size-48"
        strokeWidth={1.1}
      />

      {/* 1. Compact Header Bar */}
      <div className="page-shell relative z-10">
        <div className="flex items-center justify-between border-b border-cream/20 pb-3.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-cream/70">
            04 / PHOTOGRAPHY
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 bg-[#F28C28]" />
            <span className="h-2.5 w-2.5 bg-[#9B72CF]" />
            <span className="h-2.5 w-2.5 bg-[#83A96B]" />
          </div>
        </div>
      </div>

      {/* 2. Single-Screen Inline Editorial Typography + Proportionally Matched Photos */}
      <div className="page-shell relative z-10 flex flex-1 items-center py-8 sm:py-10">
        <h2
          ref={headingRef}
          id="photography-showcase-heading"
          className="w-full font-display text-[clamp(2.85rem,6.4vw,6.1rem)] font-bold uppercase leading-[0.85] tracking-[-0.042em] text-[var(--theme-bg)]"
        >
          {/* Line 1: Street #12 — true 16:9 landscape */}
          <BaselineLine visible={isInView} reducedMotion={reducedMotion}>
            FINDING
            <InlinePhoto
              src="/images/showcase/street-12.webp"
              alt="Street photography scene in crisp light and shadow"
              width={1800}
              height={1013}
              ratioClass="h-[0.84em] aspect-[16/9]"
              accent="#9B72CF"
            />
            FRAMES
          </BaselineLine>

          {/* Line 2: Nature #6 — true 3:4 portrait */}
          <BaselineLine visible={isInView} reducedMotion={reducedMotion}>
            FROM ORDINARY
            <InlinePhoto
              src="/images/showcase/nature-6.webp"
              alt="Nature frame bathed in soft natural light"
              width={1350}
              height={1800}
              ratioClass="h-[0.88em] aspect-[3/4]"
              accent="#83A96B"
            />
            PLACES<span className="text-[#F28C28]">.</span>
          </BaselineLine>

          {/* Line 3: Birding #3 (4:5) + Concert #3 (4:3) */}
          <BaselineLine visible={isInView} reducedMotion={reducedMotion}>
            <InlinePhoto
              src="/images/showcase/birding-3.webp"
              alt="Bird photographed in natural outdoor habitat"
              width={1440}
              height={1800}
              ratioClass="h-[0.88em] aspect-[4/5]"
              accent="#83A96B"
            />
            MOMENTS IN
            <InlinePhoto
              src="/images/showcase/concert-3.webp"
              alt="Live concert moment under stage lighting"
              width={1800}
              height={1350}
              ratioClass="h-[0.84em] aspect-[4/3]"
              accent="#F28C28"
            />
            FOCUS<span className="text-[#9B72CF]">.</span>
          </BaselineLine>

          {/* Line 4: Birding #7 — true 3:4 portrait */}
          <BaselineLine visible={isInView} reducedMotion={reducedMotion}>
            DETAIL IN
            <InlinePhoto
              src="/images/showcase/birding-7.webp"
              alt="Close wildlife bird portrait showing feather detail"
              width={1350}
              height={1800}
              ratioClass="h-[0.88em] aspect-[3/4]"
              accent="#83A96B"
            />
            EVERY SHOT<span className="text-[#83A96B]">.</span>
          </BaselineLine>
        </h2>
      </div>

      {/* 3. Compact Footer with Explore More Photography CTA */}
      <div className="page-shell relative z-10">
        <div className="border-t border-cream/25 pt-5 sm:pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <TransitionLink
              href="/photography"
              transitionLabel="Photography"
              transitionAccent="var(--color-orange)"
              style={
                { "--link-accent": "var(--color-orange)" } as React.CSSProperties
              }
              className="creative-link group inline-flex items-center gap-3 text-[var(--theme-bg)] focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-4"
            >
              <span className="font-display text-[clamp(1.35rem,3vw,2.6rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em]">
                <RollingText>EXPLORE MORE PHOTOGRAPHY</RollingText>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-[clamp(1.4rem,2.6vw,2.3rem)] shrink-0 text-[var(--color-orange)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1"
                strokeWidth={2}
              />
            </TransitionLink>

            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-cream/65">
              BIRDING · STREET · CONCERT · NATURE
            </p>
          </div>
          <div className="mt-4 h-[2px] w-14 bg-[#F28C28]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
