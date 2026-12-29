export interface CarouselStripItem {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface CarouselStripRow {
  id: string;
  direction: "left" | "right";
  durationSec: number;
  items: CarouselStripItem[];
}

const byId = {
  c01: {
    id: "carousel-01",
    src: "/images/carousels/carousel-01.webp",
    alt: "Stitched panoramic carousel post 01",
    width: 5376,
    height: 560,
  },
  c02: {
    id: "carousel-02",
    src: "/images/carousels/carousel-02.webp",
    alt: "Stitched panoramic carousel post 02",
    width: 8960,
    height: 560,
  },
  c03: {
    id: "carousel-03",
    src: "/images/carousels/carousel-03.webp",
    alt: "Stitched panoramic carousel post 03",
    width: 8064,
    height: 560,
  },
  c04: {
    id: "carousel-04",
    src: "/images/carousels/carousel-04.webp",
    alt: "Stitched panoramic carousel post 04",
    width: 5376,
    height: 560,
  },
  c05: {
    id: "carousel-05",
    src: "/images/carousels/carousel-05.webp",
    alt: "Stitched panoramic carousel post 05",
    width: 7616,
    height: 560,
  },
  c06: {
    id: "carousel-06",
    src: "/images/carousels/carousel-06.webp",
    alt: "Stitched panoramic carousel post 06",
    width: 7616,
    height: 560,
  },
  c07: {
    id: "carousel-07",
    src: "/images/carousels/carousel-07.webp",
    alt: "Stitched panoramic carousel post 07",
    width: 5824,
    height: 560,
  },
} satisfies Record<string, CarouselStripItem>;

// Balanced across 3 rows by total aspect ratio width (29.6 / 29.6 / 28.0)
export const carouselStripRows: CarouselStripRow[] = [
  {
    id: "strip-1",
    direction: "left",
    durationSec: 68,
    items: [byId.c01, byId.c04, byId.c07],
  },
  {
    id: "strip-2",
    direction: "right",
    durationSec: 74,
    items: [byId.c02, byId.c05],
  },
  {
    id: "strip-3",
    direction: "left",
    durationSec: 64,
    items: [byId.c03, byId.c06],
  },
];
