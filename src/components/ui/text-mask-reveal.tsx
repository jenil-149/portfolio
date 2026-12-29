"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const MASK_EASE: [number, number, number, number] = [0.33, 1, 0.68, 1];

interface TextMaskRevealProps {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "span" | "div";
  id?: string;
  className?: string;
  delay?: number;
  duration?: number;
}

export function TextMaskReveal({
  children,
  as = "h2",
  id,
  className = "",
  delay = 0,
  duration = 0.75,
}: TextMaskRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, amount: "some" });
  const Tag = as;

  return (
    <Tag id={id} className={className}>
      <span ref={ref} className="block overflow-hidden pb-[0.06em]">
        <motion.span
          initial={reducedMotion ? false : { y: "100%" }}
          animate={reducedMotion ? undefined : { y: isInView ? "0%" : "100%" }}
          transition={{ duration, delay, ease: MASK_EASE }}
          className="block will-change-transform"
        >
          {children}
        </motion.span>
      </span>
    </Tag>
  );
}
