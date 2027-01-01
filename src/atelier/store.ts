export const CHAPTER_COUNT = 9;

export type MarkerId =
  | "stone-1"
  | "stone-2"
  | "stone-3"
  | "stone-4"
  | "method-1"
  | "method-2"
  | "method-3"
  | "method-4"
  | "yacht-1"
  | "yacht-2"
  | "yacht-3"
  | "yacht-4"
  | "pillar-1"
  | "pillar-2"
  | "pillar-3"
  | "studio-1"
  | "studio-2"
  | "studio-3"
  | "studio-4";

export type MarkerSpec = {
  id: MarkerId;
  scene: number;
  pos: [number, number, number];
  /** Plage de store.c durant laquelle le point est actif et affiché */
  minC: number;
  maxC: number;
  /** Décalage (px) de l'étiquette par rapport au point 3D projeté */
  dx: number;
  dy: number;
};

export const SCENE_MARKERS: MarkerSpec[] = [
  // Page 02 - Atrium : points directement sur la pierre suspendue [4.5, 5.2, -8]
  { id: "stone-1", scene: 0, pos: [3.85, 5.95, -7.25], minC: 0.96, maxC: 1.74, dx: -250, dy: -75 },
  { id: "stone-2", scene: 0, pos: [5.15, 5.85, -7.4], minC: 1.15, maxC: 1.74, dx: 95, dy: -75 },
  { id: "stone-3", scene: 0, pos: [3.8, 4.55, -7.25], minC: 1.32, maxC: 1.74, dx: -250, dy: 45 },
  { id: "stone-4", scene: 0, pos: [5.2, 4.45, -7.45], minC: 1.48, maxC: 1.74, dx: 95, dy: 45 },

  // Page 04 - Island / AXEM IMPACT-360 : une seule étape affichée à la fois au fil du scroll
  { id: "method-1", scene: 0, pos: [-1.4, 8.2, -42.4], minC: 3.24, maxC: 3.41, dx: 120, dy: -40 },
  { id: "method-2", scene: 0, pos: [0.5, 9.25, -42.5], minC: 3.41, maxC: 3.55, dx: 120, dy: -55 },
  { id: "method-3", scene: 0, pos: [1.25, 10.1, -42.1], minC: 3.55, maxC: 3.69, dx: 120, dy: -70 },
  { id: "method-4", scene: 0, pos: [0.0, 10.65, -43.0], minC: 3.69, maxC: 3.86, dx: 120, dy: -85 },

  // Page 05 - Yacht CAP 12 MOIS [0, -0.7, -30]
  { id: "yacht-1", scene: 1, pos: [-2.6, 8.2, -30.0], minC: 4.18, maxC: 4.94, dx: -120, dy: -95 },
  { id: "yacht-2", scene: 1, pos: [4.5, 3.0, -27.8], minC: 4.35, maxC: 4.94, dx: 95, dy: -75 },
  { id: "yacht-3", scene: 1, pos: [12.5, 1.0, -28.0], minC: 4.5, maxC: 4.94, dx: 90, dy: 45 },
  { id: "yacht-4", scene: 1, pos: [-17.5, -0.1, -29.5], minC: 4.66, maxC: 4.94, dx: -220, dy: 55 },

  // Page 06 - Consolid3 : point d'ancrage au sommet de chacun des 3 piliers [0.45, 0.45, -6]
  { id: "pillar-1", scene: 2, pos: [-0.51, 1.85, -5.85], minC: 5.36, maxC: 5.86, dx: -110, dy: -88 },
  { id: "pillar-2", scene: 2, pos: [0.45, 2.2, -5.85], minC: 5.36, maxC: 5.86, dx: 0, dy: -96 },
  { id: "pillar-3", scene: 2, pos: [1.41, 2.55, -5.85], minC: 5.36, maxC: 5.86, dx: 110, dy: -88 },

  // Page 08 - Studio : 4 points verticaux directement sur la structure LED [1.5, 0..5.4, -5]
  { id: "studio-1", scene: 4, pos: [1.5, 4.75, -5.0], minC: 7.08, maxC: 7.82, dx: -215, dy: -50 },
  { id: "studio-2", scene: 4, pos: [1.5, 3.55, -5.0], minC: 7.16, maxC: 7.82, dx: -215, dy: -15 },
  { id: "studio-3", scene: 4, pos: [1.5, 2.35, -5.0], minC: 7.24, maxC: 7.82, dx: -215, dy: 20 },
  { id: "studio-4", scene: 4, pos: [1.5, 1.15, -5.0], minC: 7.32, maxC: 7.82, dx: -215, dy: 55 },
];

export type ProjectedMarker = { x: number; y: number; visible: boolean };

const initialMarkers = Object.fromEntries(
  SCENE_MARKERS.map((m) => [m.id, { x: -999, y: -999, visible: false }]),
) as Record<MarkerId, ProjectedMarker>;

/** Shared, non-reactive state read every frame by the scene and the overlay. */
export const store = {
  target: 0, // scroll position in chapters (0..9)
  c: 0, // smoothed position the camera follows
  snap: false,
  ribbons: true,
  yaw: 0,
  pitch: 0,
  yawT: 0,
  pitchT: 0,
  mx: 0,
  my: 0,
  activePillar: 0 as 0 | 1 | 2,
  markerScreen: initialMarkers,
};

/** Chapters 0-3 share one building; the others are rooms of their own. */
export function sceneOf(c: number) {
  return c < 4 ? 0 : Math.min(5, Math.floor(c) - 3);
}

export function readScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  store.target = max > 0 ? (window.scrollY / max) * CHAPTER_COUNT : 0;
}

export function scrollToChapter(c: number, smooth = false) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (!smooth) store.snap = true;
  window.scrollTo({ top: (c / CHAPTER_COUNT) * max, behavior: smooth ? "smooth" : "instant" });
}
