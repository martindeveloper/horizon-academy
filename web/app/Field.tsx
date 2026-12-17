import { Orbit, Eye, EyeOff, Minus, Plus, Scan } from "lucide-react";
import { type MotionStyle, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { type ReactNode, useContext, useRef, useEffect, useState } from "react";

import { type Q } from "../content/deck";
import { ui } from "../i18n";
import Cinema, { ReturnToTask } from "./Cinema";
import { useCourse } from "./CourseContext";
import {
  neighbors,
  skyLabels,
  letterPoints,
  project,
  type Star,
  type Group,
  type Geometry,
} from "./skyGeometry";
import { starlight } from "./starlight";
let atlas: Promise<[{ features: Star[] }, { features: Group[] }]> | undefined;
export default function Field({
  q,
  answer,
  choose,
  reveal,
  guide = false,
  turn = 0,
  onDetail,
}: {
  q: Q;
  answer: string;
  choose: (value: string) => void;
  reveal: boolean;
  guide?: boolean;
  turn?: number;
  onDetail?: () => void;
}) {
  const quiet = useReducedMotion();
  const { anchors, chart, atlas: entries } = useCourse();
  const [detail, setDetail] = useState(false);
  const expanded = reveal && !detail;
  const code = q.map ?? q.region ?? q.sky!.code;
  const [labels, setLabels] = useState<ReturnType<typeof skyLabels>>([]);
  const [field, set] = useState<Geometry>();
  const [markersHidden, setMarkersHidden] = useState(false);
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
        const group = (id: string) => lines.features.find((g) => g.id === id)!;
        const groups = (q.region ? chart(q) : [code]).map(group);
        const nearby = expanded ? neighbors(anchors, q) : [];
        const geometry = project(
          anchors,
          stars.features,
          groups,
          q.region ? (((q.seed ?? 0) % 5) - 2) * 0.18 : turn,
          q.sky,
          expanded ? nearby.map(group) : undefined,
        );

        if (expanded) {
          const names = new Map(
            [code, ...nearby].map((id) => [
              id,
              entries.find((entry) => entry.question.map === id)?.name ??
                ui.sky.nearbyNames[id] ??
                id,
            ]),
          );
          const obstacles = q.region
            ? geometry.groups.slice(0, groups.length).map((g) => g.center)
            : geometry.candidates;
          setLabels(skyLabels(geometry, names, obstacles));
        } else setLabels([]);
        return set(geometry);
      })
      .catch(() => {
        atlas = undefined;
        if (alive) fail(true);
      });
    return () => {
      alive = false;
    };
  }, [q, anchors, chart, entries, code, expanded, turn]);
  const kind = q.sky?.kind;
  const route = kind === "between" || kind === "navigate";
  const locate = kind === "locate";
  const markers = field
    ? locate
      ? letterPoints(field, q)
      : !q.region
        ? []
        : field.groups.slice(0, chart(q).length).map((g) => g.center)
    : [];
  const toggleLabel = markersHidden ? ui.sky.showMarkers : ui.sky.hideMarkers;
  const contextTitle = expanded ? ui.sky.detail : ui.sky.context;
  const markerToggle = (
    <>
      {reveal && (
        <button
          type="button"
          aria-label={contextTitle}
          title={contextTitle}
          aria-pressed={expanded}
          onClick={onDetail ?? (() => setDetail((v) => !v))}
        >
          <Orbit size={18} aria-hidden="true" />
        </button>
      )}
      {markers.length > 0 && (
        <button
          type="button"
          className="marker-toggle"
          title={toggleLabel}
          aria-label={toggleLabel}
          onClick={() => setMarkersHidden((hidden) => !hidden)}
        >
          {markersHidden ? (
            <EyeOff size={17} aria-hidden="true" />
          ) : (
            <Eye size={17} aria-hidden="true" />
          )}
        </button>
      )}
    </>
  );
  const content = (
    <>
      {failed ? (
        <p>{ui.sky.error}</p>
      ) : (
        <>
          {field && <StarLayer field={field} />}
          <svg
            viewBox="0 0 500 500"
            aria-label={kind || markersHidden ? ui.sky.chart : ui.exam.chart}
          >
            {field?.groups.map((g) => {
              if (!guide && !reveal) return null;
              const target = reveal && g.id === code;
              return g.paths.map((line, j) => (
                <motion.polyline
                  key={g.id + "-" + j + "-" + reveal}
                  points={line.join(" ")}
                  fill="none"
                  stroke={
                    target
                      ? "#ffcd70c9"
                      : expanded && labels.some((l) => l.id === g.id)
                        ? "#b9dfffaf"
                        : "#abcce661"
                  }
                  strokeWidth={target ? 1.3 : 0.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={quiet ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: target ? 0.88 : 0.58,
                    delay: quiet ? 0 : (reveal && !target ? 0.48 : 0) + Math.min(j * 0.1, 0.35),
                    ease: "easeInOut",
                  }}
                />
              ));
            })}
            {field && kind && (route || (reveal && !locate)) && (
              <g stroke="#ffda91" fill="none" strokeWidth="1.5">
                {(route || (kind === "connect" && field.pins.length > 1)) && (
                  <polyline points={field.pins.join(" ")} strokeDasharray="5 6" opacity=".8" />
                )}
                {field.pins.map(([x, y], i) => (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r={kind === "connect" ? 6 : 9}
                      opacity={kind === "connect" ? 0.65 : 1}
                    />
                    {q.sky?.highlight?.includes(i) && (
                      <circle cx={x} cy={y} r={12} stroke="#acf3db" strokeWidth={3} />
                    )}
                    {route && (
                      <text x={x + 13} y={y + 19} className="pin-label">
                        {"AB"[i]}
                      </text>
                    )}
                  </g>
                ))}
                {route && (
                  <g className="pin-label">
                    <text x={34} y={24}>
                      {ui.sky.north}
                    </text>
                    <text x={9} y={49}>
                      {ui.sky.east}
                    </text>
                    <path d="M38 31v14H25" stroke="#ffda91" strokeWidth="2" fill="none" />
                  </g>
                )}
              </g>
            )}
            {expanded &&
              labels.map(({ id, name, x, y }) => (
                <motion.text
                  key={id}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="neighbor-label"
                  fill={id === code ? "#ffda91" : "#c9e6ff"}
                  initial={quiet ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.28 }}
                >
                  {name}
                </motion.text>
              ))}
          </svg>
        </>
      )}
      <motion.div
        inert={markersHidden}
        initial={false}
        animate={{ opacity: markersHidden ? 0 : 1 }}
        transition={{ duration: quiet ? 0 : 0.22, ease: "easeInOut" }}
      >
        {markers.map(([x, y], i) => {
          const value = locate ? "ABCD"[i] : String(i + 1);
          if (expanded && locate && q.answers[0] !== value) return null;
          return (
            <Marker
              key={i}
              type="button"
              disabled={reveal}
              aria-pressed={answer.trim().toUpperCase() === value}
              className={
                "marker" +
                (locate ? " star-pick" : "") +
                (reveal && q.answers[0] === value ? " target" : "")
              }
              onClick={() => choose(value)}
              style={{ left: x / 5 + "%", top: y / 5 + "%" }}
            >
              {locate ? <span>{value}</span> : value}
            </Marker>
          );
        })}
      </motion.div>
    </>
  );
  return (
    <div className={kind ? "field-viewport skill-field" : "field-viewport"}>
      <div className="chart">{content}</div>
      <div className="field-actions">
        {markerToggle}
        <Cinema title={q.title}>
          <WideField markerToggle={markerToggle}>{content}</WideField>
        </Cinema>
      </div>
    </div>
  );
}

function Marker({ onClick, ...props }: React.ComponentProps<"button">) {
  const returnToTask = useContext(ReturnToTask);
  return (
    <button
      {...props}
      onClick={(event) => {
        onClick?.(event);
        returnToTask?.();
      }}
    />
  );
}

function WideField({ children, markerToggle }: { children: ReactNode; markerToggle: ReactNode }) {
  const quiet = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const [size, setSize] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect.width));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const limit = ((zoom - 1) * size) / 2;
  useEffect(() => {
    for (const axis of [x, y]) {
      const target = Math.min(limit, Math.max(-limit, axis.get()));
      if (quiet) axis.jump(target);
      else animate(axis, target, { duration: 0.32, ease: "easeOut" });
    }
  }, [limit, x, y, quiet]);
  return (
    <>
      <motion.div
        ref={ref}
        className="chart"
        drag={zoom > 1}
        dragMomentum={false}
        dragElastic={0.05}
        dragConstraints={{
          left: -limit,
          right: limit,
          top: -limit,
          bottom: limit,
        }}
        style={{ x, y, "--map-zoom": zoom } as MotionStyle}
        animate={{ scale: zoom }}
        transition={{ duration: quiet ? 0 : 0.32, ease: "easeOut" }}
      >
        {children}
      </motion.div>
      <div className="tools">
        {markerToggle}
        {[Minus, Plus, Scan].map((Icon, i) => {
          const label = i === 2 ? ui.sky.reset : ui.sky.controls[i];
          return (
            <button
              key={i}
              type="button"
              aria-label={label}
              title={label}
              disabled={i === 1 ? zoom >= 2 : zoom <= 1}
              onClick={() => setZoom(i === 2 ? 1 : zoom + (i === 1 ? 0.25 : -0.25))}
            >
              <Icon />
            </button>
          );
        })}
      </div>
    </>
  );
}

function StarLayer({ field }: { field: Geometry }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const container = canvas.parentElement!;
    const frame = container.parentElement!;
    // Vykreslíme i okolí čtvercového výřezu v širokém a zvětšeném zobrazení.
    function paint() {
      const size = container.clientWidth;
      if (!size) return;
      const wide = !!container.closest(".map-work,.cinema");
      const w = wide ? Math.max(size, frame.clientWidth) : size;
      const h = wide ? Math.max(size, frame.clientHeight) : size;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      canvas.width = w * 2;
      canvas.height = h * 2;
      const c = canvas.getContext("2d")!;
      c.scale(2, 2);
      field.stars.forEach(([a, b], i) => {
        const x = ((a - 250) * size) / 500 + w / 2;
        const y = ((b - 250) * size) / 500 + h / 2;
        if (x >= -25 && x < w + 25 && y >= -25 && y < h + 25)
          starlight(c, x, y, field.magnitudes[i], field.colors[i]);
      });
    }
    const observer = new ResizeObserver(paint);
    observer.observe(container);
    observer.observe(frame);
    paint();
    return () => observer.disconnect();
  }, [field]);
  return <canvas aria-hidden="true" ref={ref} />;
}
