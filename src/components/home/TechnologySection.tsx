"use client";

import { useEffect, useState, type ComponentType } from "react";
import { ArrowUpRight, BarChart3, BrainCircuit, Cpu, Network } from "lucide-react";
import {
  SiC,
  SiCplusplus,
  SiCss,
  SiDocker,
  SiFastapi,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiLinux,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
} from "@icons-pack/react-simple-icons";
import { motion, useReducedMotion } from "motion/react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { RollingText } from "@/components/ui/rolling-text";
import { TextMaskReveal } from "@/components/ui/text-mask-reveal";

type IconComponent = ComponentType<{
  className?: string;
  size?: number | string;
  color?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

interface SkillItem {
  id: string;
  name: string;
  brandColor: string;
  Icon: IconComponent;
  offsetClass: string;
  floatDuration: number;
  floatDelay: number;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsState {
  loaded: boolean;
  configured: boolean;
  username: string | null;
  profileUrl: string | null;
  total: number;
  days: ContributionDay[];
  error?: string;
}

const SKILLS: SkillItem[] = [
  {
    id: "c",
    name: "C",
    brandColor: "#5C6BC0",
    Icon: SiC,
    offsetClass: "md:translate-y-1.5",
    floatDuration: 5.4,
    floatDelay: 0.1,
  },
  {
    id: "cpp",
    name: "C++",
    brandColor: "#00599C",
    Icon: SiCplusplus,
    offsetClass: "md:-translate-y-2",
    floatDuration: 6.2,
    floatDelay: 0.6,
  },
  {
    id: "python",
    name: "Python",
    brandColor: "#3776AB",
    Icon: SiPython,
    offsetClass: "md:translate-y-2.5",
    floatDuration: 5.8,
    floatDelay: 0.3,
  },
  {
    id: "html",
    name: "HTML",
    brandColor: "#E34F26",
    Icon: SiHtml5,
    offsetClass: "md:-translate-y-1.5",
    floatDuration: 6.5,
    floatDelay: 0.9,
  },
  {
    id: "css",
    name: "CSS",
    brandColor: "#1572B6",
    Icon: SiCss,
    offsetClass: "md:translate-y-2",
    floatDuration: 5.1,
    floatDelay: 0.2,
  },
  {
    id: "javascript",
    name: "JavaScript",
    brandColor: "#D4B400",
    Icon: SiJavascript,
    offsetClass: "md:-translate-y-2.5",
    floatDuration: 6.0,
    floatDelay: 0.7,
  },
  {
    id: "react",
    name: "React",
    brandColor: "#00B4D8",
    Icon: SiReact,
    offsetClass: "md:translate-y-1.5",
    floatDuration: 5.6,
    floatDelay: 0.4,
  },
  {
    id: "nextjs",
    name: "Next.js",
    brandColor: "#9B72CF",
    Icon: SiNextdotjs,
    offsetClass: "md:-translate-y-2",
    floatDuration: 6.4,
    floatDelay: 1.0,
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    brandColor: "#4169E1",
    Icon: SiPostgresql,
    offsetClass: "md:translate-y-2.5",
    floatDuration: 6.6,
    floatDelay: 0.2,
  },
  {
    id: "fastapi",
    name: "FastAPI",
    brandColor: "#009688",
    Icon: SiFastapi,
    offsetClass: "md:-translate-y-1.5",
    floatDuration: 5.3,
    floatDelay: 0.5,
  },
  {
    id: "docker",
    name: "Docker",
    brandColor: "#2496ED",
    Icon: SiDocker,
    offsetClass: "md:translate-y-2",
    floatDuration: 5.8,
    floatDelay: 0.3,
  },
  {
    id: "git",
    name: "Git",
    brandColor: "#F05032",
    Icon: SiGit,
    offsetClass: "md:-translate-y-2.5",
    floatDuration: 5.5,
    floatDelay: 0.1,
  },
  {
    id: "github",
    name: "GitHub",
    brandColor: "#6E40C9",
    Icon: SiGithub,
    offsetClass: "md:translate-y-1.5",
    floatDuration: 6.3,
    floatDelay: 0.7,
  },
  {
    id: "linux",
    name: "Linux",
    brandColor: "#E95420",
    Icon: SiLinux,
    offsetClass: "md:-translate-y-2",
    floatDuration: 6.5,
    floatDelay: 0.9,
  },
  {
    id: "ai",
    name: "AI",
    brandColor: "#F28C28",
    Icon: Cpu,
    offsetClass: "md:translate-y-2.5",
    floatDuration: 5.7,
    floatDelay: 0.8,
  },
  {
    id: "ml",
    name: "ML",
    brandColor: "#83A96B",
    Icon: BrainCircuit,
    offsetClass: "md:-translate-y-1.5",
    floatDuration: 6.1,
    floatDelay: 0.4,
  },
  {
    id: "data-science",
    name: "Data Science",
    brandColor: "#E8C547",
    Icon: BarChart3,
    offsetClass: "md:-translate-y-2",
    floatDuration: 6.3,
    floatDelay: 0.5,
  },
  {
    id: "networks",
    name: "Computer Networks",
    brandColor: "#9B72CF",
    Icon: Network,
    offsetClass: "md:translate-y-2",
    floatDuration: 5.9,
    floatDelay: 0.6,
  },
];

// Portfolio green ramp for real GitHub contribution intensity levels (0..4)
const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "color-mix(in srgb, var(--theme-border) 42%, transparent)",
  1: "#83A96B55",
  2: "#83A96B99",
  3: "#83A96BCC",
  4: "#83A96B",
};

const PLACEHOLDER_WEEKS = 28;
const PLACEHOLDER_DAYS = 7;

export function TechnologySection() {
  const reducedMotion = useReducedMotion();
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [contrib, setContrib] = useState<ContributionsState>({
    loaded: false,
    configured: false,
    username: null,
    profileUrl: null,
    total: 0,
    days: [],
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/github-contributions")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setContrib({
          loaded: true,
          configured: Boolean(data.configured),
          username: data.username ?? null,
          profileUrl: data.profileUrl ?? null,
          total: Number(data.total) || 0,
          days: Array.isArray(data.days) ? data.days : [],
          error: data.error,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setContrib((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Group real contribution days into columns of 7 (weeks), showing recent 36 weeks
  const weeks: ContributionDay[][] = [];
  if (contrib.days.length > 0) {
    const recentDays = contrib.days.slice(-252); // 36 weeks x 7 days
    for (let i = 0; i < recentDays.length; i += 7) {
      weeks.push(recentDays.slice(i, i + 7));
    }
  }

  return (
    <section
      aria-labelledby="technology-section-heading"
      className="relative border-t border-muted-grey bg-cream py-10 text-ink transition-colors duration-300 sm:py-14 lg:py-16"
    >
      {/* 1. Compact Editorial Heading */}
      <div className="page-shell">
        <div className="mb-6 flex items-center justify-between border-b border-muted-grey pb-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-text">
            03 / TECHNOLOGY
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 bg-[#9B72CF]" />
            <span className="h-2.5 w-2.5 bg-[#F28C28]" />
            <span className="h-2.5 w-2.5 bg-[#83A96B]" />
          </div>
        </div>

        <TextMaskReveal
          as="h2"
          id="technology-section-heading"
          className="font-display text-[clamp(2rem,5.2vw,4.6rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-ink"
        >
          EXPLORE<span className="text-[#F28C28]">.</span>{" "}
          <br className="sm:hidden" />
          EXPERIMENT<span className="text-[#83A96B]">.</span>{" "}
          <br className="sm:hidden" />
          ENGINEER<span className="text-[#9B72CF]">.</span>
        </TextMaskReveal>
      </div>

      {/* 2. Balanced Two-Column GitHub Activity Layout (60% heatmap / 40% editorial) */}
      <div className="page-shell mt-8 sm:mt-10">
        <div className="grid grid-cols-1 gap-8 border border-muted-grey bg-cream-soft p-6 sm:p-8 lg:grid-cols-[3fr_2fr] lg:items-stretch lg:gap-10">
          {/* Left Column (60%): Contribution Heatmap */}
          <div className="flex min-w-0 flex-col justify-between">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-muted-grey pb-4">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
                <SiGithub
                  className="size-3.5"
                  color="currentColor"
                  aria-hidden="true"
                />
                GitHub Activity
              </span>
              {contrib.configured && contrib.days.length > 0 ? (
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-text">
                  {contrib.total.toLocaleString()} contributions · last 12
                  months
                </span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted-text">
                  {contrib.loaded
                    ? contrib.error ||
                    "Set GITHUB_USERNAME in .env.local for live data"
                    : "Loading activity…"}
                </span>
              )}
            </div>

            <div className="overflow-x-auto pb-1">
              {weeks.length > 0 ? (
                <div
                  className="inline-flex gap-[3px]"
                  role="img"
                  aria-label={`${contrib.total} GitHub contributions over the last year`}
                >
                  {weeks.map((week, wi) => (
                    <div key={wi} className="flex flex-col gap-[3px]">
                      {week.map((day) => (
                        <span
                          key={day.date}
                          title={`${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`}
                          className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
                          style={{ backgroundColor: LEVEL_COLORS[day.level] }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="inline-flex gap-[3px]" aria-hidden="true">
                  {Array.from({ length: PLACEHOLDER_WEEKS }).map((_, wi) => (
                    <div key={wi} className="flex flex-col gap-[3px]">
                      {Array.from({ length: PLACEHOLDER_DAYS }).map((__, di) => (
                        <span
                          key={di}
                          className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
                          style={{ backgroundColor: LEVEL_COLORS[0] }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-end gap-1.5 border-t border-muted-grey pt-3 font-mono text-[9px] uppercase tracking-[0.06em] text-muted-text">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className="h-2.5 w-2.5"
                  style={{ backgroundColor: LEVEL_COLORS[lvl] }}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>
          </div>

          {/* Right Column (40%): Editorial Summary & Real Profile Stats */}
          <div className="flex flex-col justify-between border-t border-muted-grey pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <div>
              <a
                href={contrib.profileUrl ?? "https://github.com/jenil-149"}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-text transition-colors hover:text-ink"
              >
                <SiGithub
                  className="size-3.5"
                  color="currentColor"
                  aria-hidden="true"
                />
                <span>
                  {contrib.username ? `@${contrib.username}` : "@jenil-149"}
                </span>
              </a>

              <TextMaskReveal
                as="h3"
                delay={0.08}
                className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.35rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-ink"
              >
                BUILDING IN PUBLIC<span className="text-[#83A96B]">.</span>
              </TextMaskReveal>

              <p className="mt-3 max-w-[40ch] text-sm leading-[1.6] text-muted-text">
                Building practical systems, revising fundamentals, and shipping
                thoughtful software.
              </p>
            </div>

            <div className="mt-6 border-t border-muted-grey pt-4">
              <a
                href={contrib.profileUrl ?? "https://github.com/jenil-149"}
                target="_blank"
                rel="noopener noreferrer"
                style={
                  {
                    "--link-accent": "var(--color-green)",
                  } as React.CSSProperties
                }
                className="creative-link group inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink"
              >
                <RollingText>EXPLORE MY GITHUB</RollingText>
                <ArrowUpRight
                  className="size-3.5 text-[var(--color-green)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Floating Technology Icons (monochrome default -> brand color + tint on hover) */}
      <div className="page-shell mt-8 sm:mt-10">
        <div className="border-t border-muted-grey pt-6 sm:pt-8">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-text">
            STACK &amp; TOOLS
          </p>

          <div
            className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-5 sm:gap-x-4 md:justify-between"
            onMouseLeave={() => setActiveSkillId(null)}
          >
            {SKILLS.map((skill) => {
              const isActive = activeSkillId === skill.id;
              const Icon = skill.Icon;

              return (
                <motion.div
                  key={skill.id}
                  animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
                  transition={
                    reducedMotion
                      ? undefined
                      : {
                        duration: skill.floatDuration,
                        delay: skill.floatDelay,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                  }
                  className={`relative ${skill.offsetClass}`}
                >
                  <button
                    type="button"
                    aria-label={skill.name}
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveSkillId(skill.id)}
                    onFocus={() => setActiveSkillId(skill.id)}
                    onBlur={() => setActiveSkillId(null)}
                    onClick={() =>
                      setActiveSkillId((prev) =>
                        prev === skill.id ? null : skill.id,
                      )
                    }
                    className={`group relative flex h-12 w-12 items-center justify-center border transition-all duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-13 sm:w-13 ${isActive
                      ? "scale-110"
                      : "border-muted-grey bg-cream-soft text-ink/75 hover:scale-110"
                      }`}
                    style={
                      isActive
                        ? {
                          color: skill.brandColor,
                          backgroundColor: `${skill.brandColor}1a`,
                          borderColor: `${skill.brandColor}88`,
                        }
                        : undefined
                    }
                  >
                    <Icon
                      size={22}
                      color="currentColor"
                      aria-hidden="true"
                      className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-105"
                    />

                    {/* Smooth fade-in tooltip */}
                    <span
                      role="tooltip"
                      className={`pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-ink bg-obsidian px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-paper transition-opacity duration-200 ${isActive
                        ? "opacity-100"
                        : "opacity-0 group-hover:opacity-100"
                        }`}
                    >
                      {skill.name}
                    </span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 4. Compact Footer with Explore More Tech CTA */}
        <div className="mt-10 border-t border-muted-grey pt-5 sm:mt-12 sm:pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <TransitionLink
              href="/tech"
              transitionLabel="Tech"
              transitionAccent="var(--color-purple)"
              style={
                { "--link-accent": "var(--color-purple)" } as React.CSSProperties
              }
              className="creative-link group inline-flex items-center gap-3 text-ink focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-4"
            >
              <span className="font-display text-[clamp(1.35rem,3vw,2.6rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em]">
                <RollingText>EXPLORE MORE</RollingText>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-[clamp(1.4rem,2.6vw,2.3rem)] shrink-0 text-[var(--color-purple)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-1 group-hover:-translate-y-1 group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1"
                strokeWidth={2}
              />
            </TransitionLink>
          </div>
          <div className="mt-4 h-[2px] w-14 bg-[#9B72CF]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
