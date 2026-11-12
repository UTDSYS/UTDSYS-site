"use client";

import { useEffect, useRef } from "react";
import { L } from "@/lib/landscape/loss";

// contour levels across the surface's range; every fourth line is heavier
const LEVELS = Array.from({ length: 30 }, (_, i) => -0.84 + i * 0.06);
const LO = -0.86;
const HI = 0.9;

/**
 * The home page's loss surface seen from above, as fine contour lines: a
 * quiet pattern for page headers. Traced with marching squares on each
 * resize; decorative, so it sits behind the content and hides from readers.
 */
export default function ContourField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const ctx = cv.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // the surface's [-1.25, 1.25] across the width, square cells, centred
      const s = W / 2.5;
      const toX = (px: number) => (px - W / 2) / s;
      const toY = (py: number) => (py - H / 2) / s;
      const STEP = 6;
      const nx = Math.ceil(W / STEP) + 1;
      const ny = Math.ceil(H / STEP) + 1;
      const v = new Float32Array(nx * ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = L(toX(i * STEP), toY(j * STEP));

      LEVELS.forEach((lv, k) => {
        const depth = (HI - lv) / (HI - LO); // deeper levels are brighter
        ctx.strokeStyle = `rgba(169, 187, 255, ${0.06 + 0.22 * depth})`;
        ctx.lineWidth = k % 4 === 0 ? 1.4 : 0.8;
        ctx.beginPath();
        for (let j = 0; j < ny - 1; j++) {
          for (let i = 0; i < nx - 1; i++) {
            const a = v[j * nx + i];
            const b = v[j * nx + i + 1];
            const c = v[(j + 1) * nx + i + 1];
            const d = v[(j + 1) * nx + i];
            const x = i * STEP;
            const y = j * STEP;
            // where the level crosses each edge of the cell
            const pts: [number, number][] = [];
            if ((a < lv) !== (b < lv)) pts.push([x + ((lv - a) / (b - a)) * STEP, y]);
            if ((b < lv) !== (c < lv)) pts.push([x + STEP, y + ((lv - b) / (c - b)) * STEP]);
            if ((d < lv) !== (c < lv)) pts.push([x + ((lv - d) / (c - d)) * STEP, y + STEP]);
            if ((a < lv) !== (d < lv)) pts.push([x, y + ((lv - a) / (d - a)) * STEP]);
            for (let p = 0; p + 1 < pts.length; p += 2) {
              ctx.moveTo(pts[p][0], pts[p][1]);
              ctx.lineTo(pts[p + 1][0], pts[p + 1][1]);
            }
          }
        }
        ctx.stroke();
      });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    draw();
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
