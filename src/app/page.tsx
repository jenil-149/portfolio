import { BitmapPortrait } from "@/components/home/BitmapPortrait";
import { HeroParallaxLines } from "@/components/home/HeroParallaxLines";
import { EditorialIntroSection } from "@/components/home/EditorialIntroSection";
import { EditorialPhotographyShowcase } from "@/components/home/EditorialPhotographyShowcase";
import { TechnologySection } from "@/components/home/TechnologySection";

export default function HomePage() {
  return (
    <main>
      {/* 1. PRO ART FILMS × AUTOPILOT Editorial Hero (~100svh) */}
      <section className="page-shell relative grid min-h-[calc(100svh-4rem)] w-full grid-cols-1 grid-rows-[auto_1fr_auto] overflow-hidden pt-6 sm:pt-8">
        {/* Large central portrait layered cleanly behind the typography */}
        <div className="pointer-events-auto z-10 col-start-1 row-start-2 mx-auto flex h-[56svh] min-h-[360px] w-full max-w-[360px] items-end justify-center self-end sm:h-[68svh] sm:max-w-[440px] md:row-span-3 md:row-start-1 md:h-[84svh] md:max-w-[540px] lg:h-[90svh] lg:max-w-[600px]">
          <BitmapPortrait
            src="/images/portrait-gemini.webp"
            alt="Stylised portrait of Jenil Mistry in a maroon hoodie"
          />
        </div>

        {/* Upper-left oversized primary headline (per-line bottom reveal + parallax speeds) */}
        <div className="pointer-events-none z-20 col-start-1 row-start-1 self-start pt-2 md:pt-4 lg:pt-6">
          <HeroParallaxLines
            as="h1"
            lines={[
              { text: "Framing", speed: -0.1, duration: 0.85, delay: 0.05 },
              {
                text: "Reality",
                accentDot: "#F28C28",
                speed: -0.22,
                duration: 1.05,
                delay: 0.16,
              },
            ]}
            style={{
              textShadow:
                "0 0 24px color-mix(in srgb, var(--theme-bg) 68%, transparent), 0 0 8px color-mix(in srgb, var(--theme-bg) 38%, transparent)",
            }}
            className="font-display text-[clamp(3rem,8.4vw,8.4rem)] font-bold uppercase leading-[0.8] tracking-[-0.048em] text-ink"
          />
        </div>

        {/* Bottom-right oversized secondary statement */}
        <div className="z-20 col-start-1 row-start-3 flex justify-end pb-8 pt-2 sm:pb-10 md:pb-10 lg:pb-12">
          <HeroParallaxLines
            as="p"
            lines={[
              { text: "Reimagining", speed: -0.07, duration: 0.92, delay: 0.24 },
              {
                text: "Possibility",
                accentDot: "#9B72CF",
                speed: -0.17,
                duration: 1.12,
                delay: 0.36,
              },
            ]}
            style={{
              textShadow:
                "0 0 24px color-mix(in srgb, var(--theme-bg) 68%, transparent), 0 0 8px color-mix(in srgb, var(--theme-bg) 38%, transparent)",
            }}
            className="pointer-events-none self-end text-right font-display text-[clamp(2.55rem,7.2vw,7.1rem)] font-bold uppercase leading-[0.8] tracking-[-0.046em] text-ink"
          />
        </div>
      </section>

      {/* Editorial Introduction Section (Scroll-linked stages A–D) */}
      <EditorialIntroSection />

      {/* 03 / Technology Section */}
      <TechnologySection />

      {/* 04 / Editorial Photography Showcase (inverted theme) */}
      <EditorialPhotographyShowcase />
    </main>
  );
}
