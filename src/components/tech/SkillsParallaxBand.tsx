"use client";

import { useRef, useState, type ComponentType } from "react";
import {
  SiCplusplus,
  SiDocker,
  SiFastapi,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiLinux,
  SiNextdotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
} from "@icons-pack/react-simple-icons";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { SkillGroup } from "@/data/projects";

type IconComponent = ComponentType<{
  className?: string;
  size?: number | string;
  color?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

interface SkillMeta {
  Icon: IconComponent;
  brandColor: string;
}

const SKILL_META: Record<string, SkillMeta> = {
  Python: { Icon: SiPython, brandColor: "#3776AB" },
  TypeScript: { Icon: SiTypescript, brandColor: "#3178C6" },
  JavaScript: { Icon: SiJavascript, brandColor: "#D4B400" },
  "C++": { Icon: SiCplusplus, brandColor: "#00599C" },
  SQL: { Icon: SiPostgresql, brandColor: "#4169E1" },
  "HTML & CSS": { Icon: SiHtml5, brandColor: "#E34F26" },
  "Next.js": { Icon: SiNextdotjs, brandColor: "#9B72CF" },
  React: { Icon: SiReact, brandColor: "#0EA5E9" },
  "Tailwind CSS": { Icon: SiTailwindcss, brandColor: "#06B6D4" },
  FastAPI: { Icon: SiFastapi, brandColor: "#009688" },
  PostgreSQL: { Icon: SiPostgresql, brandColor: "#4169E1" },
  Supabase: { Icon: SiSupabase, brandColor: "#3ECF8E" },
  Docker: { Icon: SiDocker, brandColor: "#2496ED" },
  "Git & GitHub": { Icon: SiGit, brandColor: "#F05032" },
  Linux: { Icon: SiLinux, brandColor: "#E95420" },
};

interface ParallaxRowProps {
  items: string[];
  label: string;
  direction: "left" | "right";
  leftOffset: string;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}

function ParallaxRow({
  items,
  label,
  direction,
  leftOffset,
  progress,
  reducedMotion,
}: ParallaxRowProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const dir = direction === "left" ? -1 : 1;
  const x = useTransform(progress, [0, 1], [150 * dir, -150 * dir]);

  // Repeat items enough times so the track stays filled across wide viewports
  const track = [...items, ...items, ...items];

  return (
    <motion.div
      style={{
        x: reducedMotion ? 0 : x,
        left: reducedMotion ? 0 : leftOffset,
      }}
      className="relative flex w-max flex-nowrap items-center gap-4 will-change-transform sm:gap-5"
      onMouseLeave={() => setHoveredKey(null)}
    >
      {track.map((skill, idx) => {
        const key = `${label}-${skill}-${idx}`;
        const meta = SKILL_META[skill];
        const Icon = meta?.Icon;
        const brandColor = meta?.brandColor ?? "#9B72CF";
        const isHovered = hoveredKey === key;

        return (
          <span
            key={key}
            onMouseEnter={() => setHoveredKey(key)}
            style={
              isHovered
                ? {
                    color: brandColor,
                    borderColor: `${brandColor}99`,
                    backgroundColor: `${brandColor}1a`,
                  }
                : undefined
            }
            className={`inline-flex shrink-0 cursor-default items-center gap-2.5 border px-4 py-2 font-display text-[clamp(1.05rem,2vw,1.65rem)] font-bold uppercase leading-none tracking-[-0.03em] transition-colors duration-200 sm:px-5 sm:py-2.5 ${
              isHovered
                ? ""
                : "border-cream/20 bg-cream/[0.06] text-cream"
            }`}
          >
            {Icon && (
              <Icon
                size={20}
                color="currentColor"
                aria-hidden="true"
                className="shrink-0"
              />
            )}
            <span>{skill}</span>
          </span>
        );
      })}
    </motion.div>
  );
}

interface SkillsParallaxBandProps {
  groups: SkillGroup[];
}

const LEFT_OFFSETS = ["-12%", "-24%", "-16%", "-20%"] as const;

export function SkillsParallaxBand({ groups }: SkillsParallaxBandProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  return (
    <div
      ref={containerRef}
      className="overflow-x-clip py-2"
      aria-label="Core technical skills"
    >
      <div className="flex flex-col gap-4 sm:gap-5">
        {groups.map((group, idx) => (
          <div key={group.label} className="flex flex-col gap-2">
            <div className="page-shell">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-cream/65">
                {group.label}
              </span>
            </div>

            <ParallaxRow
              items={group.items}
              label={group.label}
              direction={idx % 2 === 0 ? "left" : "right"}
              leftOffset={LEFT_OFFSETS[idx % LEFT_OFFSETS.length]}
              progress={scrollYProgress}
              reducedMotion={reducedMotion}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
