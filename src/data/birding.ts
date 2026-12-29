export type CanvasParallaxLayer = 0 | 1 | 2;

export interface BirdingCanvasItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  frame: string;
  /** Native pixel dimensions (post-EXIF WebP) */
  width: number;
  height: number;
  /** Virtual 2D canvas coordinates (px on a 4060 x 1260 sheet) */
  x: number;
  y: number;
  /** Display width on the desktop virtual canvas (height derives from natural ratio) */
  displayWidth: number;
  /** Depth group for subtle vertical parallax only (0 = far, 1 = mid, 2 = near) */
  layer: CanvasParallaxLayer;
  /** Prioritize loading for initially visible opening frames */
  priority?: boolean;
}

export const BIRDING_CANVAS_WIDTH = 4060;
export const BIRDING_CANVAS_HEIGHT = 1260;

export const birdingCanvasItems: BirdingCanvasItem[] = [
  // Opening cluster (top-left kept clear for section title)
  { id: "birding-01", src: "/images/birding/birding-01.webp", alt: "Bird photography study 01", title: "Field Study 01", frame: "BD 01", width: 1400, height: 933, x: 60, y: 205, displayWidth: 440, layer: 2, priority: true },
  { id: "birding-02", src: "/images/birding/birding-02.webp", alt: "Bird photography study 02", title: "Field Study 02", frame: "BD 02", width: 1120, height: 1400, x: 525, y: 60, displayWidth: 255, layer: 0, priority: true },
  { id: "birding-03", src: "/images/birding/birding-03.webp", alt: "Bird photography study 03", title: "Field Study 03", frame: "BD 03", width: 1120, height: 1400, x: 525, y: 415, displayWidth: 295, layer: 1, priority: true },
  { id: "birding-04", src: "/images/birding/birding-04.webp", alt: "Bird photography study 04", title: "Field Study 04", frame: "BD 04", width: 1120, height: 1400, x: 110, y: 535, displayWidth: 265, layer: 0, priority: true },
  { id: "birding-05", src: "/images/birding/birding-05.webp", alt: "Bird photography study 05", title: "Field Study 05", frame: "BD 05", width: 1050, height: 1400, x: 405, y: 815, displayWidth: 240, layer: 2 },

  // Cluster 2
  { id: "birding-09", src: "/images/birding/birding-09.webp", alt: "Bird photography study 09", title: "Field Study 09", frame: "BD 09", width: 1400, height: 875, x: 815, y: 110, displayWidth: 420, layer: 1, priority: true },
  { id: "birding-06", src: "/images/birding/birding-06.webp", alt: "Bird photography study 06", title: "Field Study 06", frame: "BD 06", width: 1120, height: 1400, x: 850, y: 405, displayWidth: 215, layer: 0 },
  { id: "birding-07", src: "/images/birding/birding-07.webp", alt: "Bird photography study 07", title: "Field Study 07", frame: "BD 07", width: 1050, height: 1400, x: 1095, y: 415, displayWidth: 330, layer: 2 },
  { id: "birding-08", src: "/images/birding/birding-08.webp", alt: "Bird photography study 08", title: "Field Study 08", frame: "BD 08", width: 1120, height: 1400, x: 680, y: 825, displayWidth: 255, layer: 0 },

  // Cluster 3
  { id: "birding-11", src: "/images/birding/birding-11.webp", alt: "Bird photography study 11", title: "Field Study 11", frame: "BD 11", width: 1400, height: 875, x: 1270, y: 65, displayWidth: 375, layer: 0 },
  { id: "birding-10", src: "/images/birding/birding-10.webp", alt: "Bird photography study 10", title: "Field Study 10", frame: "BD 10", width: 1120, height: 1400, x: 1455, y: 345, displayWidth: 255, layer: 1 },
  { id: "birding-12", src: "/images/birding/birding-12.webp", alt: "Bird photography study 12", title: "Field Study 12", frame: "BD 12", width: 1120, height: 1400, x: 1165, y: 895, displayWidth: 245, layer: 1 },
  { id: "birding-13", src: "/images/birding/birding-13.webp", alt: "Bird photography study 13", title: "Field Study 13", frame: "BD 13", width: 1400, height: 875, x: 1455, y: 765, displayWidth: 400, layer: 2 },

  // Cluster 4
  { id: "birding-14", src: "/images/birding/birding-14.webp", alt: "Bird photography study 14", title: "Field Study 14", frame: "BD 14", width: 1050, height: 1400, x: 1735, y: 60, displayWidth: 260, layer: 2 },
  { id: "birding-20", src: "/images/birding/birding-20.webp", alt: "Bird photography study 20", title: "Field Study 20", frame: "BD 20", width: 1400, height: 1050, x: 1745, y: 455, displayWidth: 385, layer: 1 },
  { id: "birding-15", src: "/images/birding/birding-15.webp", alt: "Bird photography study 15", title: "Field Study 15", frame: "BD 15", width: 1120, height: 1400, x: 2015, y: 55, displayWidth: 225, layer: 0 },
  { id: "birding-16", src: "/images/birding/birding-16.webp", alt: "Bird photography study 16", title: "Field Study 16", frame: "BD 16", width: 1050, height: 1400, x: 1890, y: 785, displayWidth: 255, layer: 0 },

  // Cluster 5
  { id: "birding-21", src: "/images/birding/birding-21.webp", alt: "Bird photography study 21", title: "Field Study 21", frame: "BD 21", width: 1400, height: 787, x: 2265, y: 95, displayWidth: 440, layer: 1 },
  { id: "birding-17", src: "/images/birding/birding-17.webp", alt: "Bird photography study 17", title: "Field Study 17", frame: "BD 17", width: 1050, height: 1400, x: 2170, y: 395, displayWidth: 240, layer: 0 },
  { id: "birding-18", src: "/images/birding/birding-18.webp", alt: "Bird photography study 18", title: "Field Study 18", frame: "BD 18", width: 1120, height: 1400, x: 2440, y: 365, displayWidth: 285, layer: 2 },
  { id: "birding-19", src: "/images/birding/birding-19.webp", alt: "Bird photography study 19", title: "Field Study 19", frame: "BD 19", width: 1120, height: 1400, x: 2190, y: 765, displayWidth: 240, layer: 1 },

  // Cluster 6
  { id: "birding-22", src: "/images/birding/birding-22.webp", alt: "Bird photography study 22", title: "Field Study 22", frame: "BD 22", width: 1400, height: 962, x: 2735, y: 60, displayWidth: 380, layer: 2 },
  { id: "birding-23", src: "/images/birding/birding-23.webp", alt: "Bird photography study 23", title: "Field Study 23", frame: "BD 23", width: 1050, height: 1400, x: 2760, y: 365, displayWidth: 255, layer: 0 },
  { id: "birding-24", src: "/images/birding/birding-24.webp", alt: "Bird photography study 24", title: "Field Study 24", frame: "BD 24", width: 1400, height: 1120, x: 2470, y: 765, displayWidth: 335, layer: 1 },
  { id: "birding-25", src: "/images/birding/birding-25.webp", alt: "Bird photography study 25", title: "Field Study 25", frame: "BD 25", width: 1120, height: 1400, x: 2840, y: 745, displayWidth: 250, layer: 2 },

  // Finale cluster
  { id: "birding-26", src: "/images/birding/birding-26.webp", alt: "Bird photography study 26", title: "Field Study 26", frame: "BD 26", width: 1400, height: 933, x: 3145, y: 80, displayWidth: 410, layer: 1 },
  { id: "birding-27", src: "/images/birding/birding-27.webp", alt: "Bird photography study 27", title: "Field Study 27", frame: "BD 27", width: 1120, height: 1400, x: 3050, y: 395, displayWidth: 265, layer: 0 },
  { id: "birding-28", src: "/images/birding/birding-28.webp", alt: "Bird photography study 28", title: "Field Study 28", frame: "BD 28", width: 933, height: 1400, x: 3350, y: 395, displayWidth: 210, layer: 2 },
  { id: "birding-29", src: "/images/birding/birding-29.webp", alt: "Bird photography study 29", title: "Field Study 29", frame: "BD 29", width: 1400, height: 1120, x: 3130, y: 775, displayWidth: 335, layer: 1 },
  { id: "birding-30", src: "/images/birding/birding-30.webp", alt: "Bird photography study 30", title: "Field Study 30", frame: "BD 30", width: 787, height: 1400, x: 3585, y: 60, displayWidth: 220, layer: 0 },
  { id: "birding-32", src: "/images/birding/birding-32.webp", alt: "Bird photography study 32", title: "Field Study 32", frame: "BD 32", width: 1400, height: 1120, x: 3595, y: 495, displayWidth: 390, layer: 2 },
  { id: "birding-31", src: "/images/birding/birding-31.webp", alt: "Bird photography study 31", title: "Field Study 31", frame: "BD 31", width: 1120, height: 1400, x: 3510, y: 845, displayWidth: 250, layer: 1 },
];
