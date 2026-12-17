import { useState } from "react";

import { ui } from "../i18n";

export default function Models({ id }: { id: string }) {
  const [n, set] = useState(0);
  if (["phase", "locked", "sidereal", "tide"].includes(id)) {
    const a = (n * Math.PI) / 180;
    const x = 164 + 108 * Math.cos(a),
      y = 112 - 90 * Math.sin(a);
    const lit = (1 - Math.cos(a)) / 2;
    const waxing = n <= 180;
    return (
      <div className="experiment">
        <div className="study-label">{ui.lab.moon}</div>
        <svg viewBox="0 0 440 224" aria-hidden="true">
          <circle cx="460" cy="112" r="52" fill="#ffd58d" />
          {[58, 112, 166].map((v) => (
            <path key={v} d={`M392 ${v}h-60l8 -4m-8 4 8 4`} stroke="#e5b369" fill="none" />
          ))}
          <ellipse
            cx="164"
            cy="112"
            rx="108"
            ry="90"
            stroke="#ffffff52"
            fill="none"
            strokeDasharray="3 4"
          />
          <circle cx="164" cy="112" r="22" fill="#31556a" />
          <path d="M164 90a22 22 0 0 1 0 44Z" fill="#8ac4dc" />
          <g transform={`translate(${x} ${y})`}>
            <circle r="13" fill="#53515a" />
            <path d="M0 -13a13 13 0 0 1 0 26Z" fill="#f3ebda" />
            <circle cx={-8 * Math.cos(a)} cy={8 * Math.sin(a)} r="2.7" fill="#d8844a" />
          </g>
          <g transform="translate(52 46)">
            <circle r="34" fill="#31313b" />
            <path
              fill="#ffefcb"
              d={`M0 -34 A34 34 0 0 ${waxing ? 1 : 0} 0 34 A${Math.abs(Math.cos(a)) * 34} 34 0 0 ${waxing === lit > 0.5 ? 1 : 0} 0 -34`}
            />
          </g>
        </svg>
        <input
          type="range"
          min="0"
          max="360"
          step="5"
          aria-label={ui.lab.moon}
          value={n}
          onChange={(e) => set(+e.target.value)}
        />
        <div className="switches">
          {ui.lab.phases.map((f, i) => (
            <button key={f} onClick={() => set(i * 90)} aria-pressed={n % 360 === i * 90}>
              {f}
            </button>
          ))}
        </div>
        <p>{ui.lab.lit(Math.round(lit * 100), Math.round((n / 360) * 295) / 10)}</p>
        <small>{ui.lab.diagram}</small>
      </div>
    );
  }
  const calc = Object.entries(ui.lab.calcs).find(([key]) => key === id)?.[1];
  if (calc) {
    const v = n || calc.initial;
    return (
      <div className="experiment">
        <div className="study-label">{calc.title}</div>
        <b>{calc.display(v)}</b>
        <input
          type="range"
          min={calc.min}
          max={calc.max}
          step={calc.step}
          value={v}
          onChange={(event) => set(+event.target.value)}
          aria-label={calc.title}
        />
        <p>{calc.comment}</p>
      </div>
    );
  }
  return null;
}
