"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  title?: string;
  frame?: string;
}

interface PhotoLightboxProps {
  photo: LightboxPhoto | null;
  index: number | null;
  total: number;
  categoryLabel: string;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export function PhotoLightbox({
  photo,
  index,
  total,
  categoryLabel,
  onClose,
  onStep,
}: PhotoLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = photo !== null && index !== null;

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose, onStep]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title ?? photo.alt}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-obsidian/95 p-5 text-paper sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="metadata text-paper/85">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")} · {categoryLabel}
          {photo.frame ? ` · ${photo.frame}` : ""}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="flex h-11 cursor-pointer items-center gap-2 border border-paper/40 px-4 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-obsidian"
        >
          <span className="metadata uppercase">Close</span>
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="relative my-6 flex flex-1 items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="max-h-[72vh] w-auto max-w-[88vw] object-contain"
        />

        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous photograph"
          className="absolute left-0 flex h-12 w-12 cursor-pointer items-center justify-center border border-paper/30 bg-obsidian/70 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-obsidian"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next photograph"
          className="absolute right-0 flex h-12 w-12 cursor-pointer items-center justify-center border border-paper/30 bg-obsidian/70 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-obsidian"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      {photo.title ? (
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-paper/20 pt-4">
          <span className="font-display text-lg font-medium text-paper">
            {photo.title}
          </span>
          <span className="metadata text-[#bdbdb5]">
            {photo.width} × {photo.height}px
            {photo.frame ? ` · ${photo.frame}` : ""}
          </span>
        </div>
      ) : (
        <div className="h-4" aria-hidden="true" />
      )}
    </div>,
    document.body,
  );
}
