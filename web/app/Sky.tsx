import { Minus, Plus, RotateCw } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { ui } from "../i18n/index.ts";
import { Horizon } from "./Atlas";
type Line = { id: string; geometry: { coordinates: number[][][] } };
type Star = {
  properties: { mag: number; bv: string };
  geometry: { coordinates: number[] };
};
let catalog: Promise<[{ features: Line[] }, { features: Star[] }]> | undefined;
export default function Sky({
  code,
  turn = 0,
  showLines = true,
}: {
  code: string;
  turn?: number;
  showLines?: boolean;
}) {
  const quiet = useReducedMotion();
  const camera = useMotionValue(1);
  const [lines, setLines] = useState<number[][][]>([]);
  const ref = useRef<HTMLCanvasElement>(null);
  const [angle, rotate] = useState(turn),
    [zoom, scale] = useState(1),
    [error, fail] = useState(false);
  useEffect(() => {
    if (quiet) camera.jump(zoom);
    else animate(camera, zoom, { duration: 0.34, ease: [0.22, 1, 0.36, 1] });
    return () => camera.stop();
  }, [camera, zoom, quiet]);
  useEffect(() => {
    const canvas = ref.current!;
    let alive = true;
    let observer: ResizeObserver;
    let unsubscribe: (() => void) | undefined;
    catalog ??= Promise.all([
      fetch("/constellations.lines.json").then((r) => r.json()),
      fetch("/stars.6.json").then((r) => r.json()),
    ]);
    catalog
      .then(([constellations, stars]) => {
        if (!alive) return;
        const group = constellations.features.find((l) => l.id === code)!;
        const points = group.geometry.coordinates.flat();
        const rad = Math.PI / 180;
        const mean = (fn: (p: number[]) => number) =>
          points.reduce((s, p) => s + fn(p), 0) / points.length;
        const ra = Math.atan2(
          mean(([x]) => Math.sin(x * rad)),
          mean(([x]) => Math.cos(x * rad)),
        );
        const de = mean((p) => p[1]) * rad;
        // Stereografická projekce při pohledu zevnitř nebeské sféry
        function project([x, y]: number[]) {
          const r = x * rad - ra,
            d = y * rad;
          const k =
            2 /
            Math.max(
              0.001,
              1 + Math.sin(d) * Math.sin(de) + Math.cos(d) * Math.cos(de) * Math.cos(r),
            );
          const a = -k * Math.cos(d) * Math.sin(r),
            b = k * (Math.sin(de) * Math.cos(d) * Math.cos(r) - Math.cos(de) * Math.sin(d));
          return [
            a * Math.cos(angle) - b * Math.sin(angle),
            a * Math.sin(angle) + b * Math.cos(angle),
          ];
        }
        // Projektujeme jen při změně výřezu nebo natočení. Při zoomu se mění jen měřítko.
        const pts = points.map(project);
        const bounds = [0, 1].map((i) => {
          const values = pts.map((p) => p[i]);
          return [Math.min(...values), Math.max(...values)];
        });
        const centered = (p: number[]) =>
          project(p).map((v, i) => v - (bounds[i][0] + bounds[i][1]) / 2);
        const field = stars.features.map((s) => ({
          point: centered(s.geometry.coordinates),
          properties: s.properties,
        }));
        const grid = new Path2D();
        function path(ps: number[][]) {
          ps.forEach((p, i) => {
            const [x, y] = centered(p);
            if (i === 0) grid.moveTo(x, y);
            else grid.lineTo(x, y);
          });
        }
        for (let i = -180; i < 180; i += 10)
          path(Array.from({ length: 181 }, (_, j) => [i, j - 90]));
        for (let i = -80; i <= 80; i += 10)
          path(Array.from({ length: 361 }, (_, j) => [j - 180, i]));
        const c = canvas.getContext("2d")!;
        let width = 0,
          h = 0,
          cx = 0,
          cy = 0,
          base = 1;
        function resize() {
          const w = canvas.parentElement!.clientWidth;
          h = canvas.clientHeight;
          width = canvas.clientWidth;
          if (!w || !h) return;
          canvas.width = width * 2;
          canvas.height = h * 2;
          cx = w / 2;
          cy = h * 0.475;
          base = Math.min(
            ...bounds.map(([a, b], i) => (i ? h * 0.59 : w * 0.73) / Math.max(0.04, b - a)),
          );
          setLines(
            group.geometry.coordinates.map((segment) =>
              segment.map((p) => {
                const [x, y] = centered(p);
                return [cx + x * base, cy + y * base];
              }),
            ),
          );
          draw(camera.get());
        }
        function draw(level: number) {
          const sc = base * level;
          c.setTransform(2, 0, 0, 2, 0, 0);
          c.clearRect(0, 0, width, h);
          c.save();
          c.translate(cx, cy);
          c.scale(sc, sc);
          c.lineWidth = 0.6 / sc;
          c.strokeStyle = "#adc3cc32";
          c.stroke(grid);
          c.restore();
          function dot(x: number, y: number, r: number, color: string) {
            c.beginPath();
            c.arc(x, y, r, 0, Math.PI * 2);
            c.fillStyle = color;
            c.fill();
          }
          for (const s of field) {
            const x = cx + s.point[0] * sc,
              y = cy + s.point[1] * sc;
            if (x < 0 || y < 0 || x > width || y > h) continue;
            const m = s.properties.mag,
              r = Math.max(0.46, 2.4 - m * 0.38);
            const color = +s.properties.bv > 1.1 ? "#ffdab1" : "#ecf5ff";
            c.globalAlpha = Math.min(1, 1.35 - m * 0.16);
            if (m < 3) {
              c.shadowBlur = 14;
              c.shadowColor = color;
            }
            dot(x, y, r, color);
            c.shadowBlur = 0;
          }
          c.globalAlpha = 1;
        }
        observer = new ResizeObserver(resize);
        observer.observe(canvas);
        observer.observe(canvas.parentElement!);
        unsubscribe = camera.on("change", draw);
        return resize();
      })
      .catch(() => {
        catalog = undefined;
        fail(true);
      });
    return () => {
      alive = false;
      observer?.disconnect();
      unsubscribe?.();
    };
  }, [code, angle, camera]);
  return (
    <div className="sky">
      <Horizon />

      <canvas ref={ref} aria-label={showLines ? ui.sky.highlighted : ui.sky.plain} />
      {showLines && lines.length > 0 && (
        <motion.svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{
            scale: camera,
            originX: 0.5,
            originY: 0.475,
            filter: "drop-shadow(0 0 4px #ffcc7433)",
          }}
        >
          {lines.map((seg, i) => (
            <motion.polyline
              key={i}
              points={seg.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="#e2c07a"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1.4}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={quiet ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: 0.62,
                ease: "easeInOut",
                delay: Math.min(i * 0.07, 0.3),
              }}
            />
          ))}
          {lines.flat().map(([x, y], i) => (
            <motion.circle
              key={"point" + i}
              cx={x}
              cy={y}
              fill="white"
              stroke="#ffd88a52"
              strokeWidth={3}
              initial={quiet ? false : { r: 0 }}
              animate={{ r: 3.3 }}
              transition={{ duration: 0.28, delay: Math.min(i * 0.026, 0.4) }}
            />
          ))}
        </motion.svg>
      )}
      <span className="maplabel">{ui.sky.title}</span>
      {error && <p className="absolute top-1/2 left-5">{ui.sky.error}</p>}
      <div className="tools">
        {[Minus, Plus, RotateCw].map((Icon, i) => (
          <button
            key={i}
            type="button"
            disabled={(i === 0 && zoom <= 0.35) || (i === 1 && zoom >= 2)}
            title={ui.sky.controls[i]}
            onClick={() =>
              i === 2
                ? rotate((a) => a + 0.55)
                : scale((z) =>
                    Math.min(2, Math.max(0.35, Math.round((z + (i ? 0.2 : -0.2)) * 100) / 100)),
                  )
            }
          >
            <Icon />
          </button>
        ))}
      </div>
      <div
        className="direction"
        style={{ transform: "rotate(" + angle + "rad)" }}
        aria-hidden="true"
      >
        <span>{ui.sky.north}</span>
        <svg width="26" height="34" viewBox="0 0 26 34">
          <path d="M13 1L19 28L13 22L7 28Z" fill="#e2c07a" />
          <path d="M13 5V31" stroke="#e2c07a" />
        </svg>
      </div>
    </div>
  );
}
