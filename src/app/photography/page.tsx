import type { Metadata } from "next";
import { streetPhotos } from "@/data/street";
import { naturePhotos } from "@/data/nature";
import { carouselStripRows } from "@/data/carousels";
import { birdingCanvasItems } from "@/data/birding";
import { TextMaskReveal } from "@/components/ui/text-mask-reveal";
import { BirdingCanvas2D } from "@/components/photography/BirdingCanvas2D";
import { StreetSection } from "@/components/photography/StreetSection";
import { NatureMouseGallery } from "@/components/photography/NatureMouseGallery";
import { CarouselFilmstripBands } from "@/components/photography/CarouselFilmstripBands";

export const metadata: Metadata = {
  title: "Photography",
};

export default function PhotographyPage() {
  return (
    <main>
      {/* Compact Header (matching Tech page) */}
      <section className="page-shell border-b border-muted-grey pb-8 pt-8 sm:pb-10 sm:pt-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <TextMaskReveal
              as="h1"
              className="font-display text-[clamp(2.4rem,5vw,4rem)] font-bold uppercase leading-[0.9] tracking-[-0.045em] text-ink"
            >
              Framing
              <br />
              the unseen.
            </TextMaskReveal>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-[1.6] text-muted-text md:text-right">
            <p>
              Different worlds.
              <br />
              Different moments.
              <br />
              One perspective.
            </p>
            <p>
              Exploring the world
              <br />
              through my lens.
            </p>
          </div>
        </div>
      </section>

      <BirdingCanvas2D items={birdingCanvasItems} />

      <StreetSection items={streetPhotos} />

      <NatureMouseGallery items={naturePhotos} />

      <CarouselFilmstripBands rows={carouselStripRows} />
    </main>
  );
}
