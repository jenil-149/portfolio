import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { projects, skillGroups } from "@/data/projects";
import { TextMaskReveal } from "@/components/ui/text-mask-reveal";
import { TechProjectsShowcase } from "@/components/tech/TechProjectsShowcase";
import { SkillsParallaxBand } from "@/components/tech/SkillsParallaxBand";

export const metadata: Metadata = {
  title: "Tech",
};

export default function TechPage() {
  return (
    <main className="pb-[var(--section-py)]">
      {/* Compact Header */}
      <section className="page-shell border-b border-muted-grey pb-8 pt-8 sm:pb-10 sm:pt-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <TextMaskReveal
              as="h1"
              className="font-display text-[clamp(2.4rem,5vw,4rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-ink"
            >
              Building
              <br />
              the unknown.
            </TextMaskReveal>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-[1.6] text-muted-text md:text-right">
            <p>
              Different stacks.
              <br />
              Different problems.
              <br />
              One craft.
            </p>
            <p>
              Building ideas
              <br />
              through my code.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Relevant Skills (Inverse-themed scroll-linked horizontal parallax pills) */}
      <section
        aria-labelledby="skills-heading"
        className="border-b border-cream/15 bg-ink py-12 text-cream transition-colors duration-300 sm:py-14"
      >
        <div className="page-shell mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="metadata mb-2 uppercase text-cream/65">
              01 · SKILLS
            </p>
            <TextMaskReveal
              as="h2"
              id="skills-heading"
              delay={0.06}
              className="font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-cream"
            >
              Skills &amp; Tools
            </TextMaskReveal>
          </div>

          <a
            href="https://github.com/jenil-149"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-cream transition-opacity hover:opacity-65"
          >
            <SiGithub
              className="size-3.5"
              color="currentColor"
              aria-hidden="true"
            />
            @jenil-149
            <ArrowUpRight
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        <SkillsParallaxBand groups={skillGroups} />
      </section>

      {/* 2. Expandable Project Cards */}
      <section aria-labelledby="projects-heading" className="page-shell py-14 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-muted-grey pb-5">
          <div>
            <p className="metadata mb-2 uppercase text-muted-text">
              02 · SELECTED WORK
            </p>
            <TextMaskReveal
              as="h2"
              id="projects-heading"
              delay={0.06}
              className="font-display text-[clamp(1.85rem,3.5vw,3rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-ink"
            >
              Projects
            </TextMaskReveal>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-text">
            {projects.length} PROJECTS · SCROLL TO EXPLORE
          </p>
        </div>

        <TechProjectsShowcase projects={projects} />
      </section>
    </main>
  );
}
