"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Quote } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { TransitionLink } from "@/components/layout/TransitionLink";

const PERSPECTIVE_PILLARS = [
  {
    index: "01",
    label: "Technology",
    href: "/tech",
    transitionLabel: "Tech",
    accent: "#9B72CF",
    description:
      "Building systems, exploring code, and turning ideas into functional experiences.",
    cta: "EXPLORE TECH",
    tag: "BUILD",
  },
  {
    index: "02",
    label: "Photography",
    href: "/photography",
    transitionLabel: "Photography",
    accent: "#F28C28",
    description:
      "Capturing light, moments, and perspectives through the lens.",
    cta: "EXPLORE PHOTOGRAPHY",
    tag: "OBSERVE",
  },
] as const;

export function EditorialIntroSection() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stickyMaskRef = useRef<HTMLDivElement>(null);
  const stageDMaskRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [stageDActive, setStageDActive] = useState(false);

  // Overlays the Hero (-mt-[calc(100svh-4rem)]) so progress starts at 0
  // right at the top of the page with no empty scroll gap.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // ── SVG Mask Scroll Wipes (Hero → Stage A, and Stage A → Stage D) ───────
  // Adapted from Olivier Larose's SVG mask scroll tutorial:
  // smoothed scroll progress drives maskSize / webkitMaskSize via a single rAF.
  useEffect(() => {
    if (reducedMotion) return;

    const targetMaskSize = 18; // 1800% ensures every viewport corner is covered
    const easing = 0.14;
    let eased1 = 0;
    let eased2 = 0;
    let rafId = 0;

    const applyMask = (el: HTMLDivElement | null, progress: number) => {
      if (!el) return;
      const sizePercent = targetMaskSize * Math.pow(progress, 1.5) * 100;
      el.style.webkitMaskSize = `${sizePercent}%`;
      el.style.maskSize = `${sizePercent}%`;
      // Hide completely at 0 so the underlying layer has zero sub-pixel artifact
      el.style.opacity = progress <= 0.001 ? "0" : "1";
    };

    const animate = () => {
      rafId = 0;
      const latest = scrollYProgress.get();

      // Mask #1: Hero -> 01 / ABOUT MY PERSPECTIVE (0.00 -> 0.24)
      const raw1 = Math.min(1, Math.max(0, latest / 0.24));
      const delta1 = raw1 - eased1;
      eased1 += delta1 * easing;
      if (Math.abs(delta1) < 0.0005) eased1 = raw1;

      // Mask #2: 01 / ABOUT MY PERSPECTIVE -> 02 / WHERE CURIOSITY LEADS (0.54 -> 0.78)
      const raw2 = Math.min(1, Math.max(0, (latest - 0.54) / 0.24));
      const delta2 = raw2 - eased2;
      eased2 += delta2 * easing;
      if (Math.abs(delta2) < 0.0005) eased2 = raw2;

      applyMask(stickyMaskRef.current, eased1);
      applyMask(stageDMaskRef.current, eased2);

      // Stop looping once both wipes have settled; restart on scroll change.
      if (eased1 !== raw1 || eased2 !== raw2) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(animate);
    };

    schedule();
    const unsubscribe = scrollYProgress.on("change", schedule);
    return () => {
      unsubscribe();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, scrollYProgress]);

  // Enable pointer interaction on Stage D cards only once Stage D is revealed
  // so Hero portrait hover remains unobstructed at the top of the page.
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const active = latest >= 0.72;
    setStageDActive((prev) => (prev === active ? prev : active));
  });

  // ── 2. Stage A: Editorial Introduction Reveal (0.18 -> 0.36) ────────────
  const metaY = useTransform(scrollYProgress, [0.18, 0.32], [24, 0]);
  const metaOpacity = useTransform(
    scrollYProgress,
    [0.18, 0.3, 0.62, 0.74],
    [0, 1, 1, 0],
  );

  const headlineEnterY = useTransform(scrollYProgress, [0.2, 0.34], [42, 0]);
  const headlineOpacity = useTransform(
    scrollYProgress,
    [0.2, 0.32, 0.62, 0.74],
    [0, 1, 1, 0],
  );

  const desc1Y = useTransform(scrollYProgress, [0.24, 0.37], [28, 0]);
  const desc2Y = useTransform(scrollYProgress, [0.27, 0.4], [32, 0]);
  const desc3Y = useTransform(scrollYProgress, [0.3, 0.43], [36, 0]);
  const descOpacity = useTransform(
    scrollYProgress,
    [0.24, 0.37, 0.6, 0.72],
    [0, 1, 1, 0],
  );

  // ── 3. Stage D: Layered Visual Elements Reveal (0.68 -> 0.94) ───────────
  const watermarkY = useTransform(scrollYProgress, [0.68, 0.98], [72, -16]);
  const stageDHeaderY = useTransform(scrollYProgress, [0.68, 0.82], [36, 0]);
  const stageDHeaderOpacity = useTransform(
    scrollYProgress,
    [0.68, 0.8],
    [0, 1],
  );

  const card1Y = useTransform(scrollYProgress, [0.72, 0.88], [56, 0]);
  const card2Y = useTransform(scrollYProgress, [0.76, 0.92], [76, 0]);
  const card1Opacity = useTransform(scrollYProgress, [0.72, 0.82], [0, 1]);
  const card2Opacity = useTransform(scrollYProgress, [0.76, 0.86], [0, 1]);
  const cardTransforms = [
    { y: card1Y, opacity: card1Opacity },
    { y: card2Y, opacity: card2Opacity },
  ];

  // Shared interactive stair-card markup
  const renderPillarCards = (animated: boolean) => (
    <div
      className="flex w-full flex-col gap-4 sm:gap-5 md:flex-row md:items-stretch"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {PERSPECTIVE_PILLARS.map((item, idx) => {
        const isHovered = hoveredIdx === idx;
        const hasHover = hoveredIdx !== null;

        return (
          <motion.div
            key={item.index}
            style={
              animated
                ? {
                    y: cardTransforms[idx].y,
                    opacity: cardTransforms[idx].opacity,
                  }
                : undefined
            }
            className={`relative min-w-0 transition-[flex-grow] duration-500 ease-[var(--ease-out-expo)] will-change-transform ${
              isHovered
                ? "md:flex-[3.2]"
                : hasHover
                  ? "md:flex-[0.9]"
                  : "md:flex-1"
            }`}
          >
            {/* Subtle layered stair-card backplates revealed when active */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 border border-ink/20 transition-all duration-500 ease-[var(--ease-out-expo)] ${
                isHovered
                  ? "translate-x-2.5 translate-y-2.5 opacity-100"
                  : "translate-x-0 translate-y-0 opacity-0"
              }`}
              style={{
                backgroundColor: isHovered ? `${item.accent}40` : "transparent",
              }}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 border border-ink/25 transition-all duration-500 ease-[var(--ease-out-expo)] ${
                isHovered
                  ? "translate-x-1.5 translate-y-1.5 opacity-100"
                  : "translate-x-0 translate-y-0 opacity-0"
              }`}
              style={{
                backgroundColor: isHovered ? `${item.accent}80` : "transparent",
              }}
            />

            <TransitionLink
              href={item.href}
              transitionLabel={item.transitionLabel}
              transitionAccent={item.accent}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              className={`group relative z-10 flex h-full min-h-[250px] w-full flex-col justify-between overflow-hidden border p-6 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[275px] sm:p-8 md:min-h-[310px] ${
                isHovered
                  ? "border-ink bg-ink text-cream"
                  : "border-muted-grey bg-cream-soft text-ink hover:border-ink/40"
              }`}
            >
              {/* Top row: monospace category label + accent swatch */}
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`font-mono text-[11px] uppercase tracking-[0.08em] whitespace-nowrap transition-colors duration-300 ${
                    isHovered ? "text-cream/70" : "text-muted-text"
                  }`}
                >
                  {item.index} / {item.tag}
                </span>
                <span
                  className={`h-2.5 w-2.5 shrink-0 transition-all duration-300 ${
                    isHovered ? "scale-110 ring-1 ring-cream/25" : ""
                  }`}
                  style={{ backgroundColor: item.accent }}
                  aria-hidden="true"
                />
              </div>

              {/* Middle content: bold title + readable description */}
              <div className="my-8 flex-1">
                <h4
                  className={`font-display text-[clamp(1.5rem,2.3vw,2.15rem)] font-bold leading-[1.08] tracking-[-0.03em] transition-colors duration-300 ${
                    isHovered ? "text-cream" : "text-ink"
                  }`}
                >
                  {item.label}
                </h4>

                <p
                  className={`mt-3 max-w-[38ch] text-[0.9375rem] leading-[1.6] transition-colors duration-300 ${
                    isHovered ? "text-cream/80" : "text-muted-text"
                  }`}
                >
                  {item.description}
                </p>
              </div>

              {/* Bottom footer: aligned CTA + consistent accent bar */}
              <div className="mt-auto">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 ${
                    isHovered ? "text-cream" : "text-ink/75"
                  }`}
                >
                  {item.cta}
                  <ArrowUpRight
                    className="size-3.5 shrink-0 transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>

                <div
                  className={`mt-4 h-[2px] transition-all duration-300 ease-[var(--ease-out-expo)] ${
                    isHovered ? "w-16" : "w-10"
                  }`}
                  style={{ backgroundColor: item.accent }}
                  aria-hidden="true"
                />
              </div>
            </TransitionLink>
          </motion.div>
        );
      })}
    </div>
  );

  // Static accessible layout when prefers-reduced-motion is enabled (no overlap)
  if (reducedMotion) {
    return (
      <section
        aria-labelledby="intro-headline"
        className="bg-[var(--theme-ink)] text-[var(--theme-bg)] transition-colors duration-300"
      >
        <div className="py-14 sm:py-16">
          <div className="page-shell">
            <div className="mb-8 flex items-center justify-between border-b border-cream/20 pb-4">
              <p className="metadata uppercase text-cream/75">
                01 / ABOUT MY PERSPECTIVE
              </p>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 bg-[#F28C28]" />
                <span className="h-2.5 w-2.5 bg-[#9B72CF]" />
                <span className="h-2.5 w-2.5 bg-[#83A96B]" />
                <span className="h-2.5 w-2.5 bg-[#E8C547]" />
              </div>
            </div>

            <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8 lg:gap-10">
              <h2
                id="intro-headline"
                className="font-display text-[clamp(2.3rem,5vw,4.9rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-cream md:shrink-0"
              >
                CURIOUS MIND<span className="text-[#9B72CF]">.</span>
                <br />
                CREATIVE PERSPECTIVE<span className="text-[#F28C28]">.</span>
              </h2>

              <div className="relative md:max-w-md">
                <Quote
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 -top-10 size-28 text-cream/[0.09] sm:-left-6 sm:-top-12 sm:size-36"
                  strokeWidth={1.25}
                />
                <div className="relative z-10 flex flex-col gap-4 text-[clamp(1.02rem,1.25vw,1.2rem)] leading-[1.6] text-cream/85">
                  <p>
                    I&apos;m a B.Tech student with a curiosity for new
                    technology, photography, and art.
                  </p>
                  <p>
                    I enjoy exploring new ideas, experimenting with creativity,
                    and building things that bring imagination to life.
                  </p>
                  <p className="font-display font-medium tracking-[-0.015em] text-cream">
                    Always learning. Always creating. Always exploring.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-muted-grey bg-cream py-14 text-ink transition-colors duration-300 sm:py-16">
          <div className="page-shell">
            <p className="metadata mb-8 uppercase text-muted-text">
              02 / WHERE CURIOSITY LEADS
            </p>
            {renderPillarCards(false)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="intro-headline"
      className="pointer-events-none relative z-30 -mt-[calc(100svh-4rem)] h-[240vh] bg-transparent sm:h-[260vh]"
    >
      {/* Sticky full-viewport stage stays transparent so the Hero shows
          underneath until the bottom-left circle expands to cover it */}
      <div className="sticky top-[var(--header-height,4rem)] flex h-[calc(100svh-var(--header-height,4rem))] w-full flex-col justify-between overflow-hidden bg-transparent text-cream">
        {/* Olivier Larose-style SVG mask scroll wipe (inverted theme: bg-ink) */}
        <div
          ref={stickyMaskRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[var(--theme-ink)] opacity-0 transition-colors duration-300 will-change-[mask-size,opacity]"
          style={{
            maskImage: "url('/images/perspective-mask.svg')",
            maskRepeat: "no-repeat",
            maskPosition: "center",
            maskSize: "0%",
            WebkitMaskImage: "url('/images/perspective-mask.svg')",
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            WebkitMaskSize: "0%",
          }}
        />

        {/* Editorial Content Layer (inverted theme: text-cream on bg-ink) */}
        <div className="relative z-20 flex h-full w-full flex-col justify-between">
          {/* Top Metadata Bar (Stage A) */}
          <motion.div
            style={{ y: metaY, opacity: metaOpacity }}
            className="page-shell flex items-center justify-between border-b border-cream/20 pb-4 pt-20 sm:pb-5 sm:pt-24"
          >
            <p className="metadata uppercase text-cream/75">
              01 / ABOUT MY PERSPECTIVE
            </p>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 bg-[#F28C28]" />
              <span className="h-2.5 w-2.5 bg-[#9B72CF]" />
              <span className="h-2.5 w-2.5 bg-[#83A96B]" />
              <span className="h-2.5 w-2.5 bg-[#E8C547]" />
            </div>
          </motion.div>

          {/* Split Editorial Row: Headline (left) + Description w/ Quote bg (right) */}
          <div className="page-shell flex flex-1 items-center py-6 sm:py-8">
            <div className="flex w-full flex-col gap-6 md:flex-row md:items-center md:gap-8 lg:gap-10">
              {/* Left: Headline (steady behind the second SVG mask wipe) */}
              <motion.h2
                id="intro-headline"
                style={{
                  opacity: headlineOpacity,
                  y: headlineEnterY,
                }}
                className="origin-left text-left font-display text-[clamp(2.25rem,5vw,4.9rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-cream will-change-transform md:shrink-0"
              >
                <span className="block">
                  CURIOUS MIND<span className="text-[#9B72CF]">.</span>
                </span>
                <span className="block">
                  CREATIVE PERSPECTIVE
                  <span className="text-[#F28C28]">.</span>
                </span>
              </motion.h2>

              {/* Right: Description with low-opacity Quote mark behind text */}
              <motion.div
                style={{ opacity: descOpacity }}
                className="relative md:max-w-md"
              >
                <Quote
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 -top-10 size-28 text-cream/[0.09] sm:-left-6 sm:-top-12 sm:size-36"
                  strokeWidth={1.25}
                />
                <div className="relative z-10 flex flex-col gap-4 text-[clamp(0.98rem,1.2vw,1.18rem)] leading-[1.6] text-cream/85">
                  <motion.p style={{ y: desc1Y }}>
                    I&apos;m a B.Tech student with a curiosity for new
                    technology, photography, and art.
                  </motion.p>
                  <motion.p style={{ y: desc2Y }}>
                    I enjoy exploring new ideas, experimenting with creativity,
                    and building things that bring imagination to life.
                  </motion.p>
                  <motion.p
                    style={{ y: desc3Y }}
                    className="font-display font-medium tracking-[-0.015em] text-cream"
                  >
                    Always learning. Always creating. Always exploring.
                  </motion.p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom spacer hairline to preserve editorial framing */}
          <div className="page-shell pb-6 sm:pb-10" aria-hidden="true" />
        </div>

        {/* Stage D — Second SVG mask scroll wipe back to active site theme (bg-cream / text-ink) */}
        <div
          ref={stageDMaskRef}
          style={{
            maskImage: "url('/images/perspective-mask.svg')",
            maskRepeat: "no-repeat",
            maskPosition: "center",
            maskSize: "0%",
            WebkitMaskImage: "url('/images/perspective-mask.svg')",
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            WebkitMaskSize: "0%",
          }}
          className={`absolute inset-0 z-30 flex flex-col justify-between overflow-hidden bg-cream text-ink opacity-0 transition-colors duration-300 will-change-[mask-size,opacity] ${
            stageDActive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Oversized faint background typography layer */}
          <motion.span
            aria-hidden="true"
            style={{ y: watermarkY }}
            className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[clamp(7rem,22vw,20rem)] font-bold uppercase leading-none tracking-[-0.06em] text-ink/[0.03] will-change-transform"
          >
            CREATE
          </motion.span>

          {/* Top Bar */}
          <motion.div
            style={{ y: stageDHeaderY, opacity: stageDHeaderOpacity }}
            className="page-shell relative z-10 flex items-end justify-between border-b border-muted-grey pb-5 pt-20 sm:pt-24"
          >
            <div>
              <p className="metadata mb-2 uppercase text-muted-text">
                02 / WHERE CURIOSITY LEADS
              </p>
              <h3 className="font-display text-[clamp(1.75rem,3.8vw,3.4rem)] font-semibold uppercase leading-[0.95] tracking-[-0.04em] text-ink">
                Built Across Disciplines
                <span className="text-[#9B72CF]">.</span>
              </h3>
            </div>
            <span className="metadata hidden uppercase text-muted-text sm:inline">
              HOVER TO EXPAND
            </span>
          </motion.div>

          {/* Interactive Stair-Card Pillars */}
          <div className="page-shell relative z-10 flex flex-1 items-center py-6 sm:py-10">
            {renderPillarCards(true)}
          </div>

          {/* Bottom Rule */}
          <div className="page-shell relative z-10 flex items-center justify-between border-t border-muted-grey py-4 sm:py-5">
            <span className="metadata uppercase text-muted-text">
              TECHNOLOGY · PHOTOGRAPHY
            </span>
            <span className="metadata uppercase text-ink">
              CONTINUE ↓
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
