"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { navigationItems } from "@/data/navigation";

interface PageTransitionContextValue {
  navigate: (href: string, options?: { label?: string; accent?: string }) => void;
  isTransitioning: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null,
);

export function usePageTransition() {
  const ctx = useContext(PageTransitionContext);
  if (!ctx) {
    throw new Error(
      "usePageTransition must be used inside <PageTransitionProvider>",
    );
  }
  return ctx;
}

function getRouteMeta(href: string) {
  const clean = href.split("?")[0].split("#")[0] || "/";
  return (
    navigationItems.find((item) => item.href === clean) ?? navigationItems[0]
  );
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const overlayRef = useRef<HTMLDivElement>(null);
  const edgeBarRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const pendingPathRef = useRef<string | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [overlayMeta, setOverlayMeta] = useState({
    label: "HOME",
    index: "01",
    accent: "#E8C547",
  });

  const runEnterAnimation = useCallback(() => {
    const overlay = overlayRef.current;
    const edgeBar = edgeBarRef.current;
    const label = labelRef.current;
    const root = document.querySelector<HTMLElement>("[data-page-root]");
    const headings = document.querySelectorAll<HTMLElement>(
      '[data-reveal="heading"]',
    );
    const media = document.querySelectorAll<HTMLElement>(
      '[data-reveal="media"]',
    );

    if (prefersReducedMotion()) {
      if (overlay) gsap.set(overlay, { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0%)" });
      if (root) gsap.set(root, { clearProps: "transform,opacity" });
      gsap.set([headings, media], { clearProps: "all" });
      busyRef.current = false;
      setIsTransitioning(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (overlay) {
          gsap.set(overlay, {
            autoAlpha: 0,
            clipPath: "inset(100% 0% 0% 0%)",
          });
        }
        if (root) gsap.set(root, { clearProps: "transform,opacity" });
        busyRef.current = false;
        setIsTransitioning(false);
      },
    });

    if (root) {
      gsap.set(root, { y: 24, opacity: 0.92, scale: 0.992 });
      tl.to(
        root,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          ease: "expo.out",
        },
        0.08,
      );
    }

    if (label) {
      tl.to(label, { opacity: 0, y: -14, duration: 0.24, ease: "power2.in" }, 0);
    }

    if (overlay) {
      tl.to(
        overlay,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.62,
          ease: "expo.inOut",
        },
        0.04,
      );
    }

    if (edgeBar) {
      tl.to(
        edgeBar,
        { scaleX: 0, transformOrigin: "right center", duration: 0.45, ease: "power3.inOut" },
        0.1,
      );
    }

    if (headings.length > 0) {
      gsap.set(headings, { y: 34, opacity: 0 });
      tl.to(
        headings,
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.06,
          ease: "expo.out",
          clearProps: "transform,opacity",
        },
        0.24,
      );
    }

    if (media.length > 0) {
      gsap.set(media, { clipPath: "inset(12% 0% 0% 0%)", opacity: 0.9 });
      tl.to(
        media,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 0.72,
          stagger: 0.07,
          ease: "expo.out",
          clearProps: "clipPath,opacity",
        },
        0.26,
      );

      media.forEach((box) => {
        const img = box.querySelector("img");
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.07 },
            {
              scale: 1,
              duration: 0.85,
              ease: "expo.out",
              delay: 0.26,
              clearProps: "transform",
            },
          );
        }
      });
    }
  }, []);

  // Trigger incoming reveal on initial mount and whenever pathname commits after navigate()
  useEffect(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    if (pendingPathRef.current !== null) {
      pendingPathRef.current = null;
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      const raf = requestAnimationFrame(() => runEnterAnimation());
      return () => cancelAnimationFrame(raf);
    }

    // Subtle initial load choreography for headings & media
    if (prefersReducedMotion()) return;
    const headings = document.querySelectorAll<HTMLElement>(
      '[data-reveal="heading"]',
    );
    const media = document.querySelectorAll<HTMLElement>(
      '[data-reveal="media"]',
    );
    const ctx = gsap.context(() => {
      if (headings.length > 0) {
        gsap.from(headings, {
          y: 30,
          opacity: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: "expo.out",
          clearProps: "transform,opacity",
        });
      }
      if (media.length > 0) {
        gsap.from(media, {
          clipPath: "inset(14% 0% 0% 0%)",
          duration: 0.82,
          stagger: 0.08,
          ease: "expo.out",
          clearProps: "clipPath",
        });
      }
    });
    return () => ctx.revert();
  }, [pathname, runEnterAnimation]);

  const navigate = useCallback(
    (href: string, options?: { label?: string; accent?: string }) => {
      const target = href.split("?")[0].split("#")[0] || "/";
      if (target === pathname) return;
      if (busyRef.current) return;

      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }

      const meta = getRouteMeta(href);
      setOverlayMeta({
        label: (options?.label ?? meta.label).toUpperCase(),
        index: meta.index,
        accent: options?.accent ?? meta.accentHex,
      });

      busyRef.current = true;
      setIsTransitioning(true);
      pendingPathRef.current = target;

      const overlay = overlayRef.current;
      const edgeBar = edgeBarRef.current;
      const label = labelRef.current;
      const root = document.querySelector<HTMLElement>("[data-page-root]");

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
          // Safety net in case route is already cached or navigation stalls
          fallbackTimerRef.current = window.setTimeout(() => {
            if (busyRef.current) runEnterAnimation();
          }, 900);
        },
      });

      if (root) {
        tl.to(
          root,
          {
            y: -26,
            scale: 0.985,
            opacity: 0.55,
            duration: 0.44,
            ease: "power3.inOut",
          },
          0,
        );
      }

      if (overlay) {
        gsap.set(overlay, {
          autoAlpha: 1,
          clipPath: "inset(100% 0% 0% 0%)",
        });
        tl.to(
          overlay,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.46,
            ease: "expo.inOut",
          },
          0,
        );
      }

      if (edgeBar) {
        gsap.set(edgeBar, { scaleX: 0, transformOrigin: "left center" });
        tl.to(
          edgeBar,
          { scaleX: 1, duration: 0.4, ease: "power3.out" },
          0.1,
        );
      }

      if (label) {
        gsap.set(label, { opacity: 0, y: 18 });
        tl.to(
          label,
          { opacity: 1, y: 0, duration: 0.28, ease: "power3.out" },
          0.18,
        );
      }
    },
    [pathname, router, runEnterAnimation],
  );

  return (
    <PageTransitionContext.Provider value={{ navigate, isTransitioning }}>
      {children}

      {/* Full-screen GSAP route transition curtain */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] flex flex-col justify-between bg-[var(--theme-curtain-bg)] text-[var(--theme-curtain-ink)] opacity-0 invisible"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <div
          ref={edgeBarRef}
          className="h-1.5 w-full"
          style={{ backgroundColor: overlayMeta.accent }}
        />

        <div
          ref={labelRef}
          className="page-shell flex flex-col gap-3"
        >
          <span
            className="metadata uppercase"
            style={{ color: overlayMeta.accent }}
          >
            {overlayMeta.index} · TRANSITIONING TO
          </span>
          <span className="hero-title text-paper">{overlayMeta.label}</span>
        </div>

        <div className="page-shell flex items-center justify-between py-6">
          <span className="metadata text-[#bdbdb5]">JENIL MISTRY</span>
          <span className="metadata text-[#bdbdb5]">SHUTTER · WIPE</span>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
}
