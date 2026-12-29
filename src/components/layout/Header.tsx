"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Camera, Home, Monitor, Moon, Sun, Users } from "lucide-react";
import { navigationItems } from "@/data/navigation";
import { TransitionLink } from "./TransitionLink";
import { useTheme } from "./ThemeProvider";

function formatTimecode(date: Date, frame: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}:${pad(frame % 24)}`;
}

// Isolated so the 8fps timecode tick doesn't re-render the entire Header & nav drawer.
function LiveTimecode() {
  const [timecode, setTimecode] = useState("00:00:00:00");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const tick = () => {
      setTimecode(formatTimecode(new Date(), frame));
      frame = (frame + 1) % 24;
    };
    const raf = requestAnimationFrame(tick);
    const id = window.setInterval(tick, reduced ? 1000 : 125);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  return <span className="metadata text-muted-text">{timecode}</span>;
}

const PAGE_ICONS = {
  "/": Home,
  "/photography": Camera,
  "/tech": Monitor,
  "#contact": Users,
} as const;

const STAIR_COUNT = 5;

const WAVE_FLAT = "M 0 0 Q 50 0 100 0 L 100 0 L 0 0 Z";
const WAVE_BULGE_DOWN = "M 0 0 Q 50 100 100 0 L 100 0 L 0 0 Z";

function computeOrigin(
  button: HTMLElement | null,
  container: HTMLElement | null,
) {
  if (!button || !container) return "calc(100% - 48px) 0px";
  const btn = button.getBoundingClientRect();
  const box = container.getBoundingClientRect();
  const x = btn.left + btn.width / 2 - box.left;
  return `${Math.round(x)}px 0px`;
}

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Publish live header height (collapsed or expanded) so sticky sections
  // and scroll-padding stay cleanly below the navbar on every page.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const syncHeight = () => {
      const h = Math.ceil(header.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--header-height", `${h}px`);
    };

    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);
  const drawerRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const originRef = useRef("calc(100% - 48px) 0px");

  const buildAndPlay = useCallback((open: boolean) => {
    const drawer = drawerRef.current;
    const reveal = revealRef.current;
    const wavePath = wavePathRef.current;
    if (!drawer || !reveal) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const rows = reveal.querySelectorAll<HTMLElement>("[data-nav-row]");
    const stairs = reveal.querySelectorAll<HTMLElement>("[data-nav-stair]");

    tlRef.current?.kill();

    if (reduced) {
      if (wavePath) gsap.set(wavePath, { attr: { d: WAVE_FLAT } });
      gsap.set(stairs, { scaleY: open ? 1 : 0 });
      if (open) {
        gsap.set(drawer, { height: "auto", overflow: "visible" });
        gsap.set(reveal, {
          clipPath: "none",
          scale: 1,
          opacity: 1,
          pointerEvents: "auto",
        });
        gsap.set(rows, { clearProps: "transform,opacity" });
      } else {
        gsap.set(drawer, { height: 0, overflow: "hidden" });
        gsap.set(reveal, { pointerEvents: "none", opacity: 0 });
      }
      return;
    }

    const origin = computeOrigin(triggerRef.current, drawer);
    originRef.current = origin;
    const targetHeight = reveal.scrollHeight;
    const maxRadius = Math.hypot(drawer.clientWidth || 1200, targetHeight) + 60;

    if (open) {
      gsap.set(drawer, { overflow: "visible" });
      gsap.set(reveal, {
        pointerEvents: "auto",
        opacity: 1,
        transformOrigin: origin,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(drawer, { height: "auto" });
        },
      });

      tl.fromTo(
        drawer,
        { height: 0 },
        { height: targetHeight, duration: 0.56, ease: "expo.inOut" },
        0,
      )
        .fromTo(
          reveal,
          { clipPath: `circle(0px at ${origin})`, scale: 0.97 },
          {
            clipPath: `circle(${Math.ceil(maxRadius)}px at ${origin})`,
            scale: 1,
            duration: 0.6,
            ease: "expo.inOut",
          },
          0,
        )
        // Staggered sliding-stairs columns dropping down right-to-left from menu icon
        .fromTo(
          stairs,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.44,
            stagger: { each: 0.045, from: "end" },
            ease: "expo.inOut",
          },
          0.02,
        )
        .fromTo(
          rows,
          { y: -20, skewY: -1.2, opacity: 0 },
          {
            y: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.05,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.16,
        );

      // Liquid SVG bezier curve morph billowing down then settling flat
      if (wavePath) {
        tl.fromTo(
          wavePath,
          { attr: { d: WAVE_FLAT } },
          { attr: { d: WAVE_BULGE_DOWN }, duration: 0.34, ease: "power2.out" },
          0.02,
        ).to(
          wavePath,
          {
            attr: { d: WAVE_FLAT },
            duration: 0.48,
            ease: "elastic.out(1, 0.72)",
          },
          0.34,
        );
      }

      tlRef.current = tl;
    } else {
      setHoveredIdx(null);
      const currentHeight = drawer.offsetHeight || targetHeight;
      const startRadius =
        Math.hypot(drawer.clientWidth || 1200, currentHeight) + 60;

      gsap.set(drawer, { height: currentHeight, overflow: "visible" });
      gsap.set(reveal, {
        pointerEvents: "none",
        transformOrigin: originRef.current,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(reveal, { opacity: 0 });
          gsap.set(drawer, { overflow: "hidden" });
        },
      });

      tl.to(
        rows,
        {
          y: -16,
          skewY: 1,
          opacity: 0,
          duration: 0.22,
          stagger: { each: 0.03, from: "end" },
          ease: "power2.in",
        },
        0,
      )
        // Reverse sliding-stairs columns retracting upward
        .to(
          stairs,
          {
            scaleY: 0,
            duration: 0.34,
            stagger: { each: 0.035, from: "start" },
            ease: "power3.inOut",
          },
          0.06,
        )
        .fromTo(
          reveal,
          {
            clipPath: `circle(${Math.ceil(startRadius)}px at ${originRef.current})`,
            scale: 1,
          },
          {
            clipPath: `circle(0px at ${originRef.current})`,
            scale: 0.97,
            duration: 0.46,
            ease: "power3.inOut",
          },
          0.08,
        )
        .to(
          drawer,
          { height: 0, duration: 0.48, ease: "expo.inOut" },
          0.08,
        );

      // Reverse morph wave sweeping cleanly on close
      if (wavePath) {
        tl.fromTo(
          wavePath,
          { attr: { d: WAVE_FLAT } },
          { attr: { d: WAVE_BULGE_DOWN }, duration: 0.2, ease: "power2.in" },
          0,
        ).to(
          wavePath,
          { attr: { d: WAVE_FLAT }, duration: 0.3, ease: "power3.out" },
          0.2,
        );
      }

      tlRef.current = tl;
    }
  }, []);

  const toggleMenu = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      requestAnimationFrame(() => buildAndPlay(next));
      return next;
    });
  }, [buildAndPlay]);

  const closeMenu = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) return false;
      requestAnimationFrame(() => buildAndPlay(false));
      return false;
    });
  }, [buildAndPlay]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeMenu]);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  const scrollToFooter = useCallback(() => {
    closeMenu();
    window.setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    }, 80);
  }, [closeMenu]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-muted-grey/80 bg-[var(--theme-header-bg)] backdrop-blur-md transition-colors duration-[var(--motion-base)]"
    >
      {/* Slim top bar */}
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <TransitionLink
          href="/"
          onNavigate={closeMenu}
          className="flex items-center gap-2.5 text-ink"
          transitionLabel="Home"
          transitionAccent="#E8C547"
        >
          <span
            className="h-2.5 w-2.5 rounded-full bg-accent-orange"
            aria-hidden="true"
          />
          <span className="font-display text-sm font-semibold tracking-[-0.02em] sm:text-base">
            Jenil Mistry
          </span>
        </TransitionLink>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <span
            aria-hidden="true"
            className="hidden items-center gap-2 sm:flex"
          >
            <span className="rec-dot h-2 w-2 rounded-full bg-rec" />
            <LiveTimecode />
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-muted-grey bg-cream text-ink transition-colors duration-[var(--motion-fast)] hover:border-ink hover:bg-cream-soft"
          >
            {theme === "light" ? (
              <Moon className="size-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Sun className="size-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <button
            ref={triggerRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls="staircase-nav-panel"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            className="group flex h-10 cursor-pointer items-center gap-3 border border-ink bg-cream px-3.5 text-ink transition-colors duration-[var(--motion-fast)] hover:bg-ink hover:text-cream"
          >
            <span
              className="relative flex h-3 w-5 flex-col justify-between"
              aria-hidden="true"
            >
              <span
                className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-in-out-expo)] ${
                  isOpen ? "translate-y-[5.25px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-in-out-expo)] ${
                  isOpen ? "-translate-y-[5.25px] -rotate-45" : ""
                }`}
              />
            </span>
            <span className="nav-label relative w-11 overflow-hidden text-left uppercase">
              <span
                className={`block transition-all duration-300 ease-[var(--ease-in-out-expo)] ${
                  isOpen ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
                }`}
              >
                Menu
              </span>
              <span
                className={`absolute inset-0 block transition-all duration-300 ease-[var(--ease-in-out-expo)] ${
                  isOpen ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                }`}
              >
                Close
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Full-width expandable accordion navigation with liquid SVG morph edge */}
      <div
        id="staircase-nav-panel"
        ref={drawerRef}
        aria-hidden={!isOpen}
        style={{ height: 0, overflow: "hidden" }}
        className="relative w-full"
      >
        <div
          ref={revealRef}
          style={{
            opacity: 0,
            pointerEvents: "none",
            clipPath: "circle(0px at calc(100% - 48px) 0px)",
          }}
          className="border-t border-muted-grey bg-cream transition-colors duration-[var(--motion-base)]"
        >
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredIdx(null)}
            className="relative flex h-[238px] w-full flex-col sm:h-[266px]"
          >
            {/* Staggered vertical stairs curtain panels behind the rows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 flex"
            >
              {Array.from({ length: STAIR_COUNT }).map((_, i) => (
                <div
                  key={i}
                  data-nav-stair
                  style={{ transformOrigin: "top center", transform: "scaleY(0)" }}
                  className="h-full flex-1 border-r border-muted-grey/35 bg-cream-soft last:border-r-0"
                />
              ))}
            </div>
            {navigationItems.map((item, idx) => {
              const isContactLink = item.href === "#contact";
              const isActive = !isContactLink && pathname === item.href;
              const isHovered = hoveredIdx === idx;
              const someHovered = hoveredIdx !== null;
              const flexGrow = isHovered ? 1.8 : someHovered ? 0.73 : 1;
              const Icon =
                PAGE_ICONS[item.href as keyof typeof PAGE_ICONS] ?? Home;

              const rowContent = (
                <>
                  {/* Hover-only accent background wash */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: item.accentHex }}
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ease-[var(--ease-out-expo)] ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Left/center larger scrolling descriptive words — visible on hover only */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none relative z-10 mr-auto flex h-full min-w-0 flex-1 items-center overflow-hidden transition-opacity duration-300 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="nav-desc-marquee flex shrink-0 items-center whitespace-nowrap text-accent-ink">
                      {[...item.keywords, ...item.keywords].map(
                        (word, wordIdx) => (
                          <span
                            key={`${item.href}-${wordIdx}`}
                            className="flex items-center gap-6 pr-6 font-display text-lg font-medium uppercase tracking-[-0.02em] sm:text-xl lg:text-2xl"
                          >
                            <span>{word}</span>
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-accent-ink/60"
                              aria-hidden="true"
                            />
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Right-aligned index, icon & main word — locked right for visual focus */}
                  <div
                    style={{
                      backgroundColor: isHovered ? item.accentHex : undefined,
                    }}
                    className={`relative z-20 flex h-full shrink-0 items-center gap-3 pl-6 pr-[var(--pad-x)] transition-colors duration-300 sm:gap-5 sm:pl-12 ${
                      isHovered ? "text-accent-ink" : "text-ink"
                    }`}
                  >
                    {isHovered && (
                      <span
                        aria-hidden="true"
                        style={{
                          background: `linear-gradient(to right, transparent, ${item.accentHex})`,
                        }}
                        className="pointer-events-none absolute -left-14 inset-y-0 w-14"
                      />
                    )}

                    {isActive && (
                      <span
                        className={`metadata inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] uppercase ${
                          isHovered
                            ? "bg-obsidian text-paper"
                            : "border border-muted-grey text-ink"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: item.accentHex }}
                        />
                        Active
                      </span>
                    )}

                    <span
                      className={`font-mono text-base font-medium tabular-nums leading-none tracking-[-0.02em] transition-transform duration-300 ease-[var(--ease-out-expo)] sm:text-lg lg:text-xl ${
                        isHovered
                          ? "-translate-x-2 text-accent-ink/80"
                          : "text-muted-text"
                      }`}
                    >
                      {item.index}
                    </span>

                    <span
                      style={{ transformOrigin: "right center" }}
                      className={`inline-flex shrink-0 items-center gap-3 transition-transform duration-300 ease-[var(--ease-out-expo)] sm:gap-4 ${
                        isHovered ? "scale-[1.1]" : "scale-100"
                      }`}
                    >
                      <Icon
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className={`size-4 shrink-0 sm:size-5 ${
                          isHovered ? "text-accent-ink" : "text-ink/80"
                        }`}
                      />

                      <span className="font-display text-xl font-semibold leading-none tracking-[-0.04em] sm:text-2xl lg:text-3xl">
                        {item.label}
                      </span>
                    </span>
                  </div>
                </>
              );

              return (
                <div
                  key={item.href}
                  data-nav-row
                  onMouseEnter={() => setHoveredIdx(idx)}
                  style={{ flexGrow }}
                  className="relative flex min-h-[44px] w-full overflow-hidden border-b border-muted-grey last:border-b-0 transition-[flex-grow] duration-500 ease-[var(--ease-out-expo)]"
                >
                  {isContactLink ? (
                    <button
                      type="button"
                      tabIndex={isOpen ? 0 : -1}
                      onClick={scrollToFooter}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      className="group relative flex h-full w-full cursor-pointer items-center justify-end overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
                    >
                      {rowContent}
                    </button>
                  ) : (
                    <TransitionLink
                      href={item.href}
                      tabIndex={isOpen ? 0 : -1}
                      transitionLabel={item.label}
                      transitionAccent={item.accentHex}
                      onNavigate={closeMenu}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      aria-current={isActive ? "page" : undefined}
                      className="group relative flex h-full w-full items-center justify-end overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
                    >
                      {rowContent}
                    </TransitionLink>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Elastic SVG bezier morph wave beneath the opening/closing navbar */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-full h-14 w-full text-cream sm:h-20"
        >
          <path ref={wavePathRef} d={WAVE_FLAT} fill="currentColor" />
        </svg>
      </div>
    </header>
  );
}
