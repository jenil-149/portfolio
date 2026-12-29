"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import type { ProjectItem } from "@/data/projects";
import { RollingText } from "@/components/ui/rolling-text";

const ACCENT_VAR = {
  orange: "var(--color-orange)",
  purple: "var(--color-purple)",
  green: "var(--color-green)",
  yellow: "var(--color-yellow)",
} as const;

interface ParallaxCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}

function ParallaxCard({
  project,
  index,
  total,
  progress,
  reducedMotion,
}: ParallaxCardProps) {
  const accent = ACCENT_VAR[project.accent];
  const rangeStart = index / total;
  const targetScale = 1 - (total - index) * 0.045;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);

  return (
    <div className="sticky top-16 flex min-h-[calc(100svh-5rem)] items-center justify-center py-4 sm:py-6">
      <motion.article
        style={{
          scale: reducedMotion ? 1 : scale,
          top: `calc(-2vh + ${index * 20}px)`,
          borderTopColor: accent,
          borderTopWidth: "4px",
        }}
        className="relative flex w-full origin-top flex-col justify-between border border-muted-grey bg-cream-soft p-6 shadow-[0_20px_50px_rgba(0,0,0,0.08)] sm:p-9 lg:p-11"
      >
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-muted-grey pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="font-mono text-[11px] font-medium tabular-nums"
              style={{ color: accent }}
            >
              {project.number}
            </span>
            <span className="h-px w-5 bg-muted-grey" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-text">
              {project.category}
            </span>
            {project.isFork && (
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted-text/75">
                · Fork
              </span>
            )}
          </div>

          <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.08em] text-muted-text">
            {project.year}
          </span>
        </div>

        {/* Main Content Split */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:mt-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Title + Summary + Overview */}
          <div className="lg:col-span-7">
            <h3 className="font-display text-[clamp(1.8rem,3.6vw,3.1rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em] text-ink">
              {project.title}
            </h3>

            <p className="mt-4 max-w-2xl text-base leading-[1.6] text-ink/90">
              {project.summary}
            </p>

            <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-muted-text">
              {project.details}
            </p>
          </div>

          {/* Right: Key Highlights */}
          <div className="border-t border-muted-grey pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-text">
              Key Highlights
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-[1.55] text-ink/90">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Stack & Actions */}
        <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-t border-muted-grey pt-5">
          <p className="max-w-xl font-mono text-[10px] uppercase tracking-[0.06em] text-muted-text">
            {project.technologies.join(" · ")}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="creative-btn group inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-cream"
                style={
                  {
                    "--btn-accent": accent,
                    "--btn-accent-ink": "var(--color-accent-ink)",
                  } as React.CSSProperties
                }
              >
                <SiGithub
                  className="size-3.5"
                  color="currentColor"
                  aria-hidden="true"
                />
                <RollingText>Source Code</RollingText>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="creative-btn group inline-flex items-center gap-2 border border-muted-grey bg-transparent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink"
                style={
                  {
                    "--btn-accent": accent,
                    "--btn-accent-ink": "var(--color-accent-ink)",
                  } as React.CSSProperties
                }
              >
                <RollingText>Live Demo</RollingText>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

interface TechProjectsShowcaseProps {
  projects: ProjectItem[];
}

export function TechProjectsShowcase({ projects }: TechProjectsShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={containerRef} className="relative pb-[10vh]">
      {projects.map((project, index) => (
        <ParallaxCard
          key={project.id}
          project={project}
          index={index}
          total={projects.length}
          progress={scrollYProgress}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
