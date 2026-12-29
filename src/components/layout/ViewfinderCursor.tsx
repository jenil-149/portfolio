"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

type CursorMode = "default" | "photo" | "interactive" | "text" | "image";

export function ViewfinderCursor() {
  const pathname = usePathname();
  const isPhotographyPage = pathname === "/photography";

  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [label, setLabel] = useState<string>("");

  useEffect(() => {
    const canUse =
      window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canUse) return;

    const raf = requestAnimationFrame(() => setEnabled(true));
    document.body.classList.add("has-viewfinder-cursor");

    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("has-viewfinder-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled || !cursorRef.current) return;
    const el = cursorRef.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.13, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.13, ease: "power3.out" });

    const handleMove = (e: PointerEvent) => {
      gsap.set(el, { opacity: 1 });
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      const photoEl = target?.closest<HTMLElement>("[data-photo-frame]");
      if (photoEl) {
        setMode("photo");
        setLabel(photoEl.dataset.photoLabel ?? "AF LOCK");
        return;
      }

      if (!isPhotographyPage && target?.closest("img, picture, canvas")) {
        setMode("image");
        setLabel("");
        return;
      }

      if (target?.closest("a, button, [role='button'], [data-interactive]")) {
        setMode("interactive");
        setLabel("");
        return;
      }

      if (
        !isPhotographyPage &&
        target?.closest("h1, h2, h3, h4, p, [data-mask-expand]")
      ) {
        setMode("text");
        setLabel("");
        return;
      }

      setMode("default");
      setLabel("");
    };

    const handleLeave = () => gsap.set(el, { opacity: 0 });

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, [enabled, isPhotographyPage]);

  if (!enabled) return null;

  // Camera focus-bracket viewfinder cursor ONLY on /photography
  if (isPhotographyPage) {
    const sizeClass =
      mode === "photo"
        ? "h-20 w-20"
        : mode === "interactive"
          ? "h-10 w-10"
          : "h-7 w-7";

    return (
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 opacity-0 mix-blend-difference transition-opacity duration-150"
      >
        <div
          className={`relative flex items-center justify-center transition-[width,height] duration-200 ease-[var(--ease-out-expo)] ${sizeClass}`}
        >
          <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l-2 border-t-2 border-[#e7e4d9]" />
          <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r-2 border-t-2 border-[#e7e4d9]" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[#e7e4d9]" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-[#e7e4d9]" />
          <span
            className={`h-1 w-1 rounded-full ${
              mode === "photo" ? "bg-[#f28c28]" : "bg-[#e7e4d9]"
            }`}
          />
          {mode === "photo" && label && (
            <span className="metadata absolute -bottom-6 whitespace-nowrap bg-[#e7e4d9] px-1.5 py-0.5 text-[9px] uppercase text-[#111111]">
              {label}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Olivier Larose–style Mask Cursor Effect on all pages except /photography:
  // Expands to half-medium (60px) over headings, copy, and interactive elements.
  // Disables mix-blend-difference on images so photographs stay un-inverted.
  const isOverImage = mode === "image" || mode === "photo";
  const isExpanded = mode === "text" || mode === "interactive";
  const maskSize = isOverImage
    ? "h-8 w-8"
    : isExpanded
      ? "h-[60px] w-[60px]"
      : "h-6 w-6";

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200 ${
        isOverImage ? "mix-blend-normal" : "mix-blend-difference"
      }`}
    >
      <div
        className={`rounded-full transition-[width,height,border-color,background-color] duration-[320ms] ease-[var(--ease-in-out-expo)] will-change-[width,height] ${maskSize} ${
          isOverImage
            ? "border border-[#f8f5ea]/80 bg-transparent"
            : "bg-[#e7e4d9]"
        }`}
      />
    </div>
  );
}
