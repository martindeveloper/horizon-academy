/* oxlint-disable next/no-html-link-for-pages -- Recover with a fresh document even if the router failed. */
import { ArrowRight, RotateCcw } from "lucide-react";

import { ui } from "../i18n";
import { Horizon, Mark } from "./Atlas";
import ThemeSwitch from "./ThemeSwitch";

export default function ErrorView({ retry }: { retry?: () => void }) {
  const t = ui.errorPage;
  const copy = retry ? t.failure : t.missing;
  const code = retry ? "500" : "404";
  return (
    <>
      <header>
        <div className="wrap bar directory-bar">
          <a className="brand" href="/">
            <Mark />
            {ui.brand.name}
          </a>
          <ThemeSwitch />
        </div>
      </header>
      <main className="wrap lost">
        <div className="lost-sky" aria-hidden="true">
          <svg className="lost-stars" viewBox="0 0 960 360" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 320 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 619 + 17 * i * i) % 961}
                cy={(i * 113 + 53 * i * i) % 359}
                r={i % 17 === 0 ? 1.35 : 0.65}
                fill={i % 4 ? "#fff" : "#ffdcac"}
                opacity={0.25 + (i % 6) / 9}
              />
            ))}
            <path
              d="M86 145q6 -1 7 -10q1 9 7 10q-6 1 -7 10q-1 -9 -7 -10M744 82q7 -1 8 -11q1 10 8 11q-7 1 -8 11q-1 -10 -8 -11"
              fill="#ffe2aa"
            />
          </svg>
          <div className="lost-code">
            <span>{code[0]}</span>
            <i />
            <span>{code[2]}</span>
          </div>
          <Horizon />
        </div>
        <h1>
          <span className="sr-only">{code} </span>
          {copy.title}
        </h1>
        <p>{copy.detail}</p>
        <div className="lost-links">
          {retry && (
            <button className="primary" onClick={() => retry()}>
              <RotateCcw size={16} />
              {t.retry}
            </button>
          )}
          <a href="/" className={retry ? undefined : "primary"}>
            {t.home}
            <ArrowRight size={17} />
          </a>
        </div>
      </main>
    </>
  );
}
