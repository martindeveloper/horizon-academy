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
  groups: { id: string; center: Point; paths: Point[][] }[];
};
export function project(
  anchors: CourseData["anchors"],
  stars: Star[],
  groups: Group[],
  angle: number,
  task?: SkyTask,
  context?: Group[],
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
  // Nejprve vybereme možnosti v původním výřezu. Rozšíření mapy je nesmí změnit.
  const combined = [
    ...groups,
    ...(context ?? []).filter((g) => !groups.some((item) => item.id === g.id)),
  ];
  const vertices = new Set(points.map(String));
  for (const g of context ?? [])
    for (const p of g.geometry.coordinates.flat()) vertices.add(String(p));
  const field = stars
    .filter((s) => s.properties.mag <= 6 || vertices.has(String(s.geometry.coordinates)))
    .map((s) => ({
      point: xy(s.geometry.coordinates),
      mag: s.properties.mag,
      bv: parseFloat(s.properties.bv),
    }));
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
  let fit = (p: Point) => p;
  if (context) {
    const all = [
      ...combined.flatMap((g) => g.geometry.coordinates.flat()).map(xy),
      ...pins.map(xy),
      ...candidates,
      ...groups.map((g) => xy(anchors[g.id].marker)),
    ];
    const mid = [0, 1].map((axis) => {
      const values = all.map((p) => p[axis]);
      const low = Math.min(...values),
        high = Math.max(...values);
      return { center: (low + high) / 2, size: high - low };
    });
    const ratio = Math.min(1, 386 / mid[0].size, 350 / mid[1].size);
    fit = ([x, y]): Point => [250 + (x - mid[0].center) * ratio, 276 + (y - mid[1].center) * ratio];
  }
  if (context) for (const star of field) star.point = fit(star.point);
  const visible = field.filter((s) => s.point.every((v) => v > -550 && v < 1050));
  return {
    pins: pins.map(xy).map(fit),
    candidates: candidates.map(fit),
    stars: visible.map((s) => s.point),
    magnitudes: visible.map((s) => s.mag),
    colors: visible.map((s) => s.bv),
    groups: combined.map((g) => {
      const paths = g.geometry.coordinates.map((seg) => seg.map((p) => fit(xy(p))));
      const center = anchors[g.id] ? fit(xy(anchors[g.id].marker)) : paths[0][0];
      return { id: g.id, paths, center };
    }),
  };
}

export function letterPoints(field: Geometry, q: Q) {
  return starOrder(q.seed ?? 0, q.number).map((i) => field.candidates[i]);
}

export function neighbors(anchors: CourseData["anchors"], q: Q) {
  const code = q.map ?? q.region ?? q.sky?.code;
  if (!code) return [];
  if (q.sky?.ends) return q.sky.ends;
  if (q.sky?.origin) return [q.sky.origin];
  return anchors[code]?.neighbors ?? [];
}

// Umístění popisků ve stejných jednotkách jako mapa, i po jejím otočení.
export function skyLabels(field: Geometry, names: Map<string, string>, markers: Point[]) {
  const occupied = [...markers, ...field.pins].map(([x, y]) => ({ x, y, w: 20, h: 20 }));
  const lines = field.groups.flatMap((g) =>
    g.paths.flatMap((path) =>
      path.flatMap(([x, y], i) => {
        if (!i) return [[x, y]];
        const [a, b] = path[i - 1];
        const n = Math.ceil(Math.hypot(x - a, y - b) / 8);
        return Array.from({ length: n }, (_, j) => [x + ((a - x) * j) / n, y + ((b - y) * j) / n]);
      }),
    ),
  );
  return Array.from(names, ([id, name]) => {
    const group = field.groups.find((g) => g.id === id)!;
    const points = group.paths.flat();
    const [cx, cy] = [0, 1].map(
      (axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length,
    );
    const w = name.length * 4.4 + 6;
    let best = Infinity,
      x = cx,
      y = cy;
    for (let j = 76; j <= 480; j += 12)
      for (let i = w + 4; i <= 496 - w; i += 12) {
        const distance = Math.hypot(i - cx, j - cy);
        if (distance >= best) continue;
        if (j < 110 && i + w > 280) continue;
        if (occupied.some((r) => Math.abs(r.x - i) < r.w + w && Math.abs(r.y - j) < r.h + 12))
          continue;
        const score =
          distance +
          lines.filter(([a, b]) => Math.abs(a - i) < w && Math.abs(b - j) < 11).length * 30;
        if (score < best) {
          best = score;
          x = i;
          y = j;
        }
      }
    occupied.push({ x, y, w, h: 12 });
    return { id, name, x, y };
  });
}
