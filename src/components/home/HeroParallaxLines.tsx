"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export interface ParallaxLineItem {
  text: string;
  accentDot?: string;
  speed?: number;
  /** Entrance duration in seconds */
  duration: number;
  /** Entrance stagger delay in seconds */
  delay: number;
}

interface HeroParallaxLinesProps {
  lines: ParallaxLineItem[];
  as?: "h1" | "p";
  className?: string;
  style?: React.CSSProperties;
}

export function HeroParallaxLines({
  lines,
  as = "h1",
  className = "",
  style,
}: HeroParallaxLinesProps) {
  const rootRef = useRef<HTMLHeadingElement | HTMLParagraphElement | null>(
    null,
  );
  const enterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    // One-shot staggered line-from-bottom masked entrance (no scroll parallax)
    const ctx = gsap.context(() => {
      enterRefs.current.forEach((el, i) => {
        if (!el) return;
        const cfg = lines[i];
        gsap.fromTo(
          el,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: cfg.duration,
            delay: cfg.delay,
            ease: "power3.out",
          },
        );
      });
    }, root);

    return () => {
      ctx.revert();
    };
  }, [lines]);

  const Tag = as;

  return (
    <Tag
      ref={(node) => {
        rootRef.current = node;
      }}
      className={`flex flex-col ${className}`}
      style={style}
    >
      {lines.map((line, i) => (
        <span
          key={line.text}
          className="-mx-10 -my-8 block overflow-hidden px-10 py-8"
        >
          <span
            ref={(node) => {
              enterRefs.current[i] = node;
            }}
            className="block will-change-transform"
          >
            {line.text}
            {line.accentDot && (
              <span style={{ color: line.accentDot }}>.</span>
            )}
          </span>
        </span>
      ))}
    </Tag>
  );
}
