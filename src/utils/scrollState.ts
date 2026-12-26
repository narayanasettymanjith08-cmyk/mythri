/**
 * Mutable ref-like store read directly inside Three.js useFrame() loops.
 * Driven by GSAP ScrollTrigger callbacks so scrolling NEVER triggers React re-renders per frame.
 */
export interface StoryScrollState {
  /** Normalized progress for the entire page (0..1) */
  global: number;
  /** Scene 1 Hero exit progress (0..1) */
  hero: number;
  /** Scene 2 Bottle Formation progress (0..1): preform -> morph -> cap attach -> showcase turn */
  formation: number;
  /** Scene 3 Production Rows progress (0..1): duplicate -> glide through rows */
  production: number;
  /** Scene 4 Product Collection progress (0..1): 500ml -> 1l -> 20l */
  products: number;
  /** Scene 5 About Mythri progress (0..1) */
  about: number;
  /** Scene 6 Contact band visibility progress (0..1) */
  contact: number;
  /** Normalized mouse parallax (-1..1) */
  pointerX: number;
  pointerY: number;
  /** Active product index in catalogue (0 = 500ml, 1 = 1l, 2 = 20l) */
  activeProduct: number;
}

export const scrollState: StoryScrollState = {
  global: 0,
  hero: 0,
  formation: 0,
  production: 0,
  products: 0,
  about: 0,
  contact: 0,
  pointerX: 0,
  pointerY: 0,
  activeProduct: 0,
};

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function remap(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = clamp01((value - inMin) / (inMax - inMin || 1e-6));
  return outMin + (outMax - outMin) * t;
}
