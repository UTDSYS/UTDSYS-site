/**
 * The loss surface behind the home page, and the optimizer that runs on it.
 * Illustrative: a bowl with one deep valley, a few shallower ones scattered
 * round it, and a small ripple. Coordinates are in [-1, 1]².
 */
const well = (x: number, y: number, cx: number, cy: number, d: number, w: number) =>
  d * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / w);

export const L = (x: number, y: number) =>
  0.35 * (x * x + y * y) -
  well(x, y, 0.35, -0.2, 0.95, 0.1) -
  well(x, y, -0.55, 0.15, 0.4, 0.06) -
  well(x, y, -0.2, -0.7, 0.25, 0.025) -
  well(x, y, -0.3, 0.7, 0.25, 0.03) -
  well(x, y, 0.7, 0.45, 0.15, 0.02) +
  0.045 * Math.sin(5.5 * x) * Math.cos(5 * y);

const E = 1e-3;
export const grad = (x: number, y: number): [number, number] => [
  (L(x + E, y) - L(x - E, y)) / (2 * E),
  (L(x, y + E) - L(x, y - E)) / (2 * E),
];

// SGD with momentum: θ ← θ + v, v ← βv − η∇L(θ)
export const ETA = 0.0021;
export const BETA = 0.93;

// Rim angle (degrees) of the scripted run, which reaches the deepest valley.
export const HERO_START_DEG = 60;

/** A noise-free momentum descent from a point on the rim, until it settles. */
export function descend(deg: number, radius = 0.88): [number, number][] {
  let x = Math.cos((deg * Math.PI) / 180) * radius;
  let y = Math.sin((deg * Math.PI) / 180) * radius;
  let vx = 0;
  let vy = 0;
  const pts: [number, number][] = [[x, y]];
  for (let n = 0; n < 4000; n++) {
    const g = grad(x, y);
    vx = BETA * vx - ETA * g[0];
    vy = BETA * vy - ETA * g[1];
    x += vx;
    y += vy;
    pts.push([x, y]);
    if (n > 50 && Math.hypot(vx, vy) < 2e-4) break;
  }
  return pts;
}
