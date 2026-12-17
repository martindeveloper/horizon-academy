import { useEffect, useState } from "react";

import { type Q } from "../content/deck";
import { ui } from "../i18n";
import { chart } from "./course";
type Star = { geometry: { coordinates: number[] }; properties: { mag: number } };
type Group = { id: string; geometry: { coordinates: number[][][] } };
type Point = [number, number];
type Geometry = {
  stars: Point[];
  magnitudes: number[];
  groups: { center: Point; paths: Point[][] }[];
};
let atlas: Promise<[{ features: Star[] }, { features: Group[] }]> | undefined;
function project(stars: Star[], groups: Group[], angle: number): Geometry {
  const r = Math.PI / 180;
  const points = groups.flatMap((g) => g.geometry.coordinates.flat());
  const mean = (fn: (p: number[]) => number) =>
    points.reduce((s, p) => s + fn(p), 0) / points.length;
  const ra = Math.atan2(
    mean(([x]) => Math.sin(x * r)),
    mean(([x]) => Math.cos(x * r)),
  );
  const dec = mean((p) => p[1]) * r;
  function plane([a, b]: number[]): Point {
    const d = b * r,
      t = a * r - ra;
    const k =
      2 /
      Math.max(0.001, 1 + Math.sin(d) * Math.sin(dec) + Math.cos(d) * Math.cos(dec) * Math.cos(t));
    const x = -k * Math.cos(d) * Math.sin(t),
      y = k * (Math.sin(dec) * Math.cos(d) * Math.cos(t) - Math.cos(dec) * Math.sin(d));
    return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
  }
  const bounds = [0, 1].map((i) => {
    const values = points.map((p) => plane(p)[i]);
    return [Math.min(...values), Math.max(...values)];
  });
  const scale = 420 / Math.max(...bounds.map(([a, b]) => b - a));
  function xy(p: number[]): Point {
    const [x, y] = plane(p);
    return [
      250 + (x - (bounds[0][0] + bounds[0][1]) / 2) * scale,
      250 + (y - (bounds[1][0] + bounds[1][1]) / 2) * scale,
    ];
  }
  const field = stars
    .filter((s) => s.properties.mag < 5.55)
    .map((s) => ({ point: xy(s.geometry.coordinates), mag: s.properties.mag }))
    .filter((s) => s.point.every((v) => v > 0 && v < 500));
  return {
    stars: field.map((s) => s.point),
    magnitudes: field.map((s) => s.mag),
    groups: groups.map((g) => {
      const paths = g.geometry.coordinates.map((seg) => seg.map(xy));
      const pts = paths.flat();
      const center: Point = [0, 0];
      for (const p of pts) {
        center[0] += p[0] / pts.length;
        center[1] += p[1] / pts.length;
      }
      return { paths, center };
    }),
  };
}
export default function Field({
  q,
  answer,
  choose,
  reveal,
  guide = false,
}: {
  q: Q;
  answer: string;
  choose: (value: string) => void;
  reveal: boolean;
  guide?: boolean;
}) {
  const [field, set] = useState<Geometry>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    let alive = true;
    atlas ??= Promise.all([
      fetch("/stars.6.json").then((r) => r.json()),
      fetch("/constellations.lines.json").then((r) => r.json()),
    ]);
    atlas
      .then(([stars, lines]) => {
        if (!alive) return;
        const groups = chart(q).map((code) => lines.features.find((g) => g.id === code)!);
        return set(project(stars.features, groups, (((q.seed ?? 0) % 5) - 2) * 0.18));
      })
      .catch(() => {
        atlas = undefined;
        if (alive) fail(true);
      });
    return () => {
      alive = false;
    };
  }, [q]);
  return (
    <div className="chart">
      {failed ? (
        <p>{ui.sky.error}</p>
      ) : (
        <svg viewBox="0 0 500 500" aria-label={ui.exam.chart}>
          {field?.stars.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={Math.max(0.63, 2.7 - field.magnitudes[i] * 0.39)}
              fill="#fff"
              opacity={Math.min(1, 1.35 - field.magnitudes[i] * 0.16)}
            />
          ))}
          {field?.groups.map(
            (g, i) =>
              (guide || reveal) &&
              g.paths.map((line, j) => (
                <polyline
                  key={i + "-" + j}
                  points={line.join(" ")}
                  fill="none"
                  stroke={reveal && q.answers[0] === String(i + 1) ? "#ffcd70" : "#abcce68c"}
                  strokeWidth={1.6}
                />
              )),
          )}
        </svg>
      )}
      {field?.groups.map(({ center: [x, y] }, i) => {
        const value = String(i + 1);
        return (
          <button
            key={i}
            type="button"
            disabled={reveal}
            aria-pressed={answer === value}
            className={reveal && q.answers[0] === value ? "target" : ""}
            onClick={() => choose(value)}
            style={{ left: x / 5 + "%", top: y / 5 + "%" }}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
