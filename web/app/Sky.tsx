import { Orbit, Minus, Plus, RotateCw } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import type { Q } from "../content/deck";
import { ui } from "../i18n/index.ts";
import Cinema from "./Cinema";
import { useCourse } from "./CourseContext";
import Field from "./Field";
import { projection } from "./skyGeometry";
import { starlight } from "./starlight";
type Line = { id: string; geometry: { coordinates: number[][][] } };
type Star = {
  properties: { mag: number; bv: string };
  geometry: { coordinates: number[] };
};
let catalog: Promise<[{ features: Line[] }, { features: Star[] }]> | undefined;
export default function Sky({
  code,
  turn = 0,
  title = ui.sky.title,
  showLines = true,
  answered,
}: {
  code: string;
  turn?: number;
  title?: string;
  showLines?: boolean;
  answered?: Q;
}) {
  const [angle, rotate] = useState(turn);
  const [zoom, scale] = useState(1);
  const [detail, setDetail] = useState(false);
  if (answered && !detail)
    return (
      <Field
        q={answered}
        reveal
        answer=""
        choose={() => {}}
        turn={angle}
        onDetail={() => setDetail(true)}
      />
    );
  const controls = (
    <>
      {answered && (
        <button
          type="button"
          title={ui.sky.context}
          aria-label={ui.sky.context}
          onClick={() => setDetail(false)}
        >
          <Orbit />
        </button>
      )}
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
    </>
  );
  const view = { code, angle, zoom, showLines };
  return (
    <SkyScene
      {...view}
      controls={
        <>
          {controls}
          <Cinema title={title}>
            <SkyScene {...view} controls={controls} />
          </Cinema>
        </>
      }
    />
  );
}

function SkyScene({
  code,
  angle,
  zoom,
  showLines,
  controls,
}: {
  code: string;
  angle: number;
  zoom: number;
  showLines: boolean;
  controls: ReactNode;
}) {
  const quiet = useReducedMotion();
  const { anchors } = useCourse();
  const camera = useMotionValue(1);
  const [lines, setLines] = useState<number[][][]>([]);
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, fail] = useState(false);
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
        const centered = projection(anchors[code].focus, angle);
        const pts = points.map(centered);
        const bounds = [0, 1].map((i) => {
          const extent = Math.max(...pts.map((point) => Math.abs(point[i])));
          return [-extent, extent];
        });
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
          c.strokeStyle = "#adc3cc16";
          c.stroke(grid);
          c.restore();
          for (const s of field) {
            const x = cx + s.point[0] * sc,
              y = cy + s.point[1] * sc;
            if (x < 0 || y < 0 || x > width || y > h) continue;
            starlight(c, x, y, s.properties.mag, parseFloat(s.properties.bv));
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
  }, [anchors, code, angle, camera]);
  return (
    <div className="sky">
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
              stroke="#e8ca90ad"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1}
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
        </motion.svg>
      )}
      <span className="maplabel">{ui.sky.title}</span>
      {error && <p className="absolute top-1/2 left-5">{ui.sky.error}</p>}
      <div className="tools">{controls}</div>
      <div
        className="direction"
        style={{ transform: "rotate(" + angle + "rad)" }}
        aria-hidden="true"
      >
        <span>{ui.sky.north}</span>
        <svg width="26" height="34" viewBox="0 0 26 34">
          <path d="M13 1L19 28L13 22L7 28Z" fill="#e2c07a" />
          <path d="M13 5V31" stroke="#e8ca90ad" />
        </svg>
      </div>
    </div>
  );
}
