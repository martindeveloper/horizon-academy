import type { CourseData } from "../content/data.ts";
import type { SkyTask, Q } from "../content/deck.ts";
import { starOrder } from "./order.ts";

// ICRS, stupně. Střed obrázku ani průměr vrcholů nemusí ležet v souhvězdí.

export function projection([alpha, delta]: number[], angle: number) {
  const r = Math.PI / 180,
    ra = alpha * r,
    dec = delta * r;
  // Pohled zevnitř sféry: sever nahoře, rostoucí rektascenze vlevo.
  return function plane([a, b]: number[]): Point {
    const d = b * r,
      t = a * r - ra;
    const k =
      2 /
      Math.max(0.001, 1 + Math.sin(d) * Math.sin(dec) + Math.cos(d) * Math.cos(dec) * Math.cos(t));
    const x = -k * Math.cos(d) * Math.sin(t),
      y = k * (Math.sin(dec) * Math.cos(d) * Math.cos(t) - Math.cos(dec) * Math.sin(d));
    return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
  };
}
export type Star = {
  id: number;
  geometry: { coordinates: number[] };
  properties: { mag: number; bv: string };
};
export type Group = { id: string; geometry: { coordinates: number[][][] } };
type Point = [number, number];
export type Geometry = {
  stars: Point[];
  pins: Point[];
  candidates: Point[];
  magnitudes: number[];
  colors: number[];
  groups: { center: Point; paths: Point[][] }[];
};
export function project(
  anchors: CourseData["anchors"],
  stars: Star[],
  groups: Group[],
  angle: number,
  task?: SkyTask,
): Geometry {
  const r = Math.PI / 180;
  const points = groups.flatMap((g) => g.geometry.coordinates.flat());
  const pins =
    task?.areas ??
    (task?.pins ?? []).map((id) => stars.find((s) => s.id === id)!.geometry.coordinates);
  points.push(...pins);
  const mean = (fn: (p: number[]) => number) =>
    points.reduce((s, p) => s + fn(p), 0) / points.length;
  const ra = Math.atan2(
    mean(([x]) => Math.sin(x * r)),
    mean(([x]) => Math.cos(x * r)),
  );
  const dec = mean((p) => p[1]) * r;
  // Kružnice procházející středem stereografické projekce se zobrazí jako
  // přímka. U tras proto promítáme ze souřadnic A, sever v A míří nahoru.
  const route = task?.kind === "navigate" || task?.kind === "between";
  const plane = projection(route ? pins[0] : [ra / r, dec / r], angle);
  const bounds = [0, 1].map((i) => {
    const values = points.map((p) => plane(p)[i]);
    return [Math.min(...values), Math.max(...values)];
  });
  const scale =
    (task ? 364 : 420) /
    Math.max(task?.kind === "locate" ? 0.32 : 0, ...bounds.map(([a, b]) => b - a));
  function xy(p: number[]): Point {
    const [x, y] = plane(p);
    return [
      250 + (x - (bounds[0][0] + bounds[0][1]) / 2) * scale,
      250 + (y - (bounds[1][0] + bounds[1][1]) / 2) * scale,
    ];
  }
  const vertices = new Set(points.map(String));
  const field = stars
    .filter((s) => s.properties.mag <= 6 || vertices.has(String(s.geometry.coordinates)))
    .map((s) => ({
      point: xy(s.geometry.coordinates),
      mag: s.properties.mag,
      bv: parseFloat(s.properties.bv),
    }))
    .filter((s) => s.point.every((v) => v > -550 && v < 1050));
  const candidates: Point[] = [];
  if (task?.areas) candidates.push(...pins.map(xy));
  else if (task?.kind === "locate") {
    candidates.push(xy(pins[0]));
    for (const { point } of field.toSorted((a, b) => a.mag - b.mag)) {
      const [x, y] = point;
      if (x < 52 || x > 448 || y < 52 || y > 448 || (x > 380 && y < 120)) continue;
      if (candidates.every(([a, b]) => Math.hypot(x - a, y - b) > 86)) candidates.push(point);
      if (candidates.length === 4) break;
    }
  }
  return {
    pins: pins.map(xy),
    candidates,
    stars: field.map((s) => s.point),
    magnitudes: field.map((s) => s.mag),
    colors: field.map((s) => s.bv),
    groups: groups.map((g) => {
      const paths = g.geometry.coordinates.map((seg) => seg.map(xy));
      return { paths, center: xy(anchors[g.id].marker) };
    }),
  };
}

export function letterPoints(field: Geometry, q: Q) {
  return starOrder(q.seed ?? 0, q.number).map((i) => field.candidates[i]);
}
