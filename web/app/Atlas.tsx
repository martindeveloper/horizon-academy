import { useId } from "react";

import type { Listing } from "../content/catalog";
export function Mark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="var(--soft)" strokeWidth="1.5" />
      <path d="M16 7a8.8 8.8 0 1 0 8.9 12.4A9.8 9.8 0 0 1 16 7Z" fill="var(--accent)" />
      <path
        d="M21 7.5Q21.7 12 25.5 12.5Q21.7 13 21 17.5Q20.3 13 16.5 12.5Q20.3 12 21 7.5Z"
        fill="var(--accent)"
      />
    </svg>
  );
}
// Silueta na okraji mapy je dekorativní, nepředstavuje místní horizont.
export function Horizon() {
  return (
    <svg className="horizon" viewBox="0 0 800 86" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#786662"
        opacity=".55"
        d="M0 50L120 38 183 49 258 41 362 64 495 36 600 57 748 24 800 39V86H0Z"
      />
      <path
        fill="#383742"
        d="M0 35L114 53 200 44 340 69 408 56 518 65 632 51 756 55 800 46V86H0Z"
      />
      <g fill="#090a10">
        <path d="M0 47Q170 38 310 70T800 56V86H0Z" />
        {Array.from({ length: 156 }, (_, i) => {
          const h = 7 + (Math.sin(i * 42) + 1) * 8;
          const y = 49 + Math.min(i * 0.21, 24) + Math.sin(i * 0.15) * 3;
          return (
            <path
              key={i}
              d={`M${(i * 5.2).toFixed(2)} ${(y - h).toFixed(2)}l-3 ${(h * 0.6).toFixed(2)}h1l-3 ${(h * 0.6).toFixed(2)}h10l-3 -${(h * 0.6).toFixed(2)}h1Z`}
            />
          );
        })}
        <path d="M53 62V43H72V32H121V40H144V49H168V65Z" />
        <path d="M74 32A22 22 0 0 1 118 32Z" stroke="#afbdc2" strokeWidth=".8" />
        <path
          d="M94 10Q103 16 104 31M98 10Q109 16 110 31M72 33H120"
          stroke="#a8bdc6"
          strokeWidth="1"
          fill="none"
        />
        <path d="M125 39V26H139V39M122 26L132 21L142 26Z" />
        <path fill="#ffc177" d="M82 42h3v7h-3zm9 0h3v7h-3zm10 0h3v7h-3zm25 2h3v6h-3zm7 0h3v6h-3z" />
      </g>
    </svg>
  );
}
export function Plate({ lesson }: { lesson: number }) {
  const prefix = useId();
  const sun = lesson === 3,
    moon = lesson === 7,
    giant = lesson === 9,
    earth = lesson === 6;
  const disk = moon || lesson === 5;
  const hue = sun
    ? "#ffbf57"
    : earth
      ? "#91c7d3"
      : lesson === 8
        ? "#d57f5b"
        : giant
          ? "#edc3a2"
          : "#ede4ca";
  return (
    <svg viewBox="0 0 500 390" className="plate" aria-hidden="true">
      <defs>
        <clipPath id={prefix + "disk"}>
          <circle cx="250" cy="195" r="119" />
        </clipPath>
        <radialGradient id={prefix + "shade"} cx=".23" cy=".29" r=".8">
          <stop stopColor="#fff5da" stopOpacity=".24" />
          <stop offset=".58" stopColor="#172639" stopOpacity=".13" />
          <stop offset="1" stopColor="#0d1e30" stopOpacity=".96" />
        </radialGradient>
        <pattern
          id={prefix + "ink"}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path d="M0 0V3" stroke="#101c29" strokeWidth="1" opacity=".42" />
        </pattern>
      </defs>
      <g stroke="#bfcede" strokeWidth=".75" fill="none" opacity=".6">
        <circle cx="250" cy="195" r="156" strokeDasharray="1 5" />
        <circle cx="250" cy="195" r="142" />
        <path d="M10 195H490M250 6V384" strokeDasharray="4 5" />
        <ellipse cx="250" cy="195" rx="236" ry="56" transform="rotate(-23 250 195)" />
      </g>
      <g className="plate-disk">
        <circle cx="250" cy="195" r="119" fill={hue} />
        <g clipPath={"url(#" + prefix + "disk)"}>
          {disk
            ? Array.from({ length: 62 }, (_, i) => (
                <circle
                  key={i}
                  cx={(246 + 103 * Math.sin(i * 52.1)).toFixed(2)}
                  cy={(192 + 104 * Math.cos(i * 13.8)).toFixed(2)}
                  r={(2 + (12 * (Math.sin(i * 131) + 1) ** 2) / 3).toFixed(2)}
                  opacity=".35"
                  stroke="#fff4dd"
                  strokeWidth="2"
                  fill="#6c685b"
                />
              ))
            : Array.from({ length: 36 }, (_, i) => (
                <path
                  key={i}
                  d={`M100 ${74 + i * 7}q150 ${(Math.sin(i * 12) * 18 + 14).toFixed(2)} 300 -3`}
                  stroke={i % 3 ? "#3c2730" : "#fff3d4"}
                  strokeWidth={2 + (i % 6)}
                  opacity={giant ? 0.48 : 0.23}
                  fill="none"
                />
              ))}
          {giant && (
            <ellipse
              cx="210"
              cy="230"
              rx="27"
              ry="12"
              fill="#b44929"
              stroke="#fdddc0"
              strokeWidth="3"
            />
          )}
          <circle cx="250" cy="195" r="119" fill={"url(#" + prefix + "ink)"} />
          <circle cx="250" cy="195" r="119" fill={"url(#" + prefix + "shade)"} />
        </g>
      </g>
      <circle cx="391" cy="90" r="7" fill="#efb87a" />
    </svg>
  );
}

export function CourseArt({ illustration }: { illustration: Listing["illustration"] }) {
  if (illustration === "galaxy") return <div aria-hidden="true" className="galaxy-art" />;
  return (
    <>
      <Plate lesson={illustration} />
      <Horizon />
    </>
  );
}
