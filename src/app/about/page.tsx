import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TextMaskReveal } from "@/components/ui/text-mask-reveal";
import { TransitionLink } from "@/components/layout/TransitionLink";

export const metadata: Metadata = {
  title: "About",
};

const PROFILE_PORTRAIT = {
  src: "/images/street-092827.webp",
  alt: "Vertical street alley composition",
  frame: "FRM 015",
  meta: "24mm · f/4.0 · 1/320 · ISO 400",
};

export default function AboutPage() {
  const portrait = PROFILE_PORTRAIT;

  return (
    <main className="pb-[var(--section-py)]">
      <section className="page-shell border-b border-muted-grey pb-12 pt-12 sm:pt-16">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Badge variant="green">04 · PROFILE</Badge>
          <span className="metadata uppercase text-muted-text">
            PHOTOGRAPHY · ENGINEERING · MOTION
          </span>
        </div>

        <TextMaskReveal as="h1" className="hero-title text-ink">
          About
        </TextMaskReveal>
      </section>

      <section className="page-shell grid grid-cols-1 gap-12 py-16 md:grid-cols-12 md:items-start">
        <div className="md:col-span-5">
          <div
            data-photo-frame
            data-photo-label="PROFILE · STREET"
            data-reveal="media"
            className="relative aspect-[3/4] w-full overflow-hidden border-2 border-accent-green bg-cream-soft"
          >
            <Image
              src={portrait.src}
              alt={portrait.alt}
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
          <p className="metadata mt-3 text-muted-text">
            {portrait.frame} · {portrait.meta}
          </p>
        </div>

        <div className="flex flex-col gap-10 md:col-span-7">
          <div>
            <TextMaskReveal as="h2" delay={0.06} className="section-title text-ink">
              Pixels &amp; Projects is built at the intersection of camera craft
              and software systems.
            </TextMaskReveal>
            <p className="mt-6 max-w-xl text-muted-text">
              The photography side spans high-contrast live concerts, quiet
              street frames, and patient birding studies. The engineering side
              focuses on fast React/Next.js interfaces, image pipelines, and
              purposeful motion choreography.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-muted-grey pt-8 sm:grid-cols-2">
            <div>
              <p className="metadata mb-3 uppercase text-muted-text">
                Disciplines
              </p>
              <ul className="space-y-2 text-sm text-ink">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-accent-orange" aria-hidden="true" />
                  Concert Photography
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-accent-purple" aria-hidden="true" />
                  Street &amp; Documentary
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-accent-green" aria-hidden="true" />
                  Wildlife &amp; Birding
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 bg-accent-yellow" aria-hidden="true" />
                  Full-Stack Engineering &amp; Motion
                </li>
              </ul>
            </div>

            <div>
              <p className="metadata mb-3 uppercase text-muted-text">Stack</p>
              <ul className="metadata space-y-2 text-ink">
                <li>Next.js 16 · React 19 · TypeScript</li>
                <li>Tailwind CSS v4 · shadcn/ui</li>
                <li>GSAP · Motion</li>
                <li>Sharp · WebP Pipeline · Docker</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-muted-grey pt-8">
            <Button asChild variant="orange">
              <TransitionLink
                href="/photography"
                transitionLabel="Photography"
                transitionAccent="#F28C28"
              >
                Browse Archive
                <ArrowUpRight aria-hidden="true" />
              </TransitionLink>
            </Button>
            <Button asChild variant="outline">
              <TransitionLink
                href="/tech"
                transitionLabel="Tech"
                transitionAccent="#9B72CF"
              >
                Explore Tech
              </TransitionLink>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
