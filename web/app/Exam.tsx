import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  DraftingCompass,
  Telescope,
  Check,
  SkipForward,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { type Q } from "../content/deck";
import { ui } from "../i18n";
import { Horizon } from "./Atlas";
import { useCourse } from "./CourseContext";
import Field from "./Field";
import { fits } from "./review.mjs";
import type { Attempt } from "./session";
import Sky from "./Sky";
const icons = [Telescope, DraftingCompass, BookOpen];

function NightSky() {
  return (
    <div className="exam-night" aria-hidden="true">
      <svg viewBox="0 0 520 340" fill="none" className="star-trails">
        <g transform="translate(321 123)" strokeLinecap="round">
          {Array.from({ length: 104 }, (_, i) => {
            const radius = 13 + ((i * 71) % 329);
            const length = radius * (0.1 + ((i * 23) % 40) / 100);
            return (
              <circle
                key={i}
                r={radius}
                transform={`rotate(${i * 137.508})`}
                stroke={i % 5 === 0 ? "#ffe1a0" : "#d4e5ff"}
                opacity={0.14 + (i % 7) * 0.07}
                strokeWidth={i % 9 === 0 ? 1.4 : 0.7}
                strokeDasharray={`${length} 2500`}
              />
            );
          })}
          <circle r="2" fill="#ffefcb" />
          <path d="M-10 0H10M0 -10V10" stroke="#ffe0a6" strokeWidth=".8" />
        </g>
      </svg>
      <Horizon />
    </div>
  );
}

export type Mark = { id: string; grade: string };
export function Exam({
  attempt,
  change,
  commit,
  learn,
  practice,
  ready,
}: {
  attempt: Attempt | null;
  change: (a: Attempt) => void;
  commit: (list: Mark[]) => boolean;
  learn: (i: number) => void;
  practice: (q: Q) => void;
  ready: boolean;
}) {
  const [value, type] = useState("");
  const { examSet, topicIndex, units, explanation, exam, examSize } = useCourse();
  const e = ui.exam;
  const quiet = useReducedMotion();
  if (!exam) return null;
  const sections = exam.sections;
  function begin() {
    change({ items: examSet(), answers: [], done: false });
    window.scrollTo(0, 0);
    type("");
  }
  if (!attempt)
    return (
      <section className="exam exam-intro">
        <div className="exam-cover">
          <NightSky />
          <div className="exam-copy">
            <div className="exam-kicker">{e.overview(examSize)}</div>
            <h1>{e.title}</h1>
            <p>{exam.intro ?? e.intro}</p>
            <button className="primary" onClick={begin} disabled={!ready}>
              {e.start}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <ol className="exam-parts">
          {sections.map(({ mode: i, count, description }, indexInExam) => {
            const label = ui.training.modes[i];
            const Icon = icons[i];
            return (
              <li key={label}>
                <div className="exam-kicker">
                  <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                  {e.part(indexInExam + 1, count)}
                </div>
                <h2>{label}</h2>
                <p>{description}</p>
              </li>
            );
          })}
        </ol>
        <details className="exam-rules">
          <summary>
            {e.scoring}
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>{exam?.note}</p>
        </details>
      </section>
    );
  const { items, answers, done } = attempt;
  const index = answers.length;
  const q = items[index];
  function advance(input: string) {
    const all = answers.concat(input.trim());
    const last = all.length === items.length;
    if (
      last &&
      !commit(
        items.map((item, i) => ({
          id: item.id,
          grade: fits(all[i], item.answers, item.tolerance) ? "ok" : "miss",
        })),
      )
    )
      return;
    change({ items, answers: all, done: last });
    window.scrollTo(0, 0);
    type("");
  }
  if (done) {
    const rows = items.map((item, i) => ({
      item,
      answer: answers[i],
      ok: fits(answers[i], item.answers, item.tolerance),
    }));
    const misses = rows.filter((row) => !row.ok);
    return (
      <section className="exam">
        <div className="study-label">{e.title}</div>
        <h1>{e.score(rows.length - misses.length, rows.length)}</h1>
        <div className="exam-grid">
          {sections.map(({ mode: i }) => (
            <div className="panel" key={i}>
              <strong>{ui.training.modes[i]}</strong>
              <h3>
                {ui.format.count(
                  rows.filter((r) => r.item.mode === i && r.ok).length,
                  rows.filter((r) => r.item.mode === i).length,
                )}
              </h3>
            </div>
          ))}
        </div>
        <h2>{misses.length ? e.fix : e.perfect}</h2>
        <p className="my-4">{e.saved}</p>
        {rows
          .toSorted((a, b) => Number(a.ok) - Number(b.ok))
          .map(({ item, answer, ok }) => (
            <details key={item.id} className="report" open={!ok}>
              <summary>
                {ui.format.pair(
                  ok ? ui.answer.ok : e.missed,
                  item.map ? units[topicIndex(item)].title : item.title,
                )}
              </summary>
              {(item.region || item.sky) && (
                <Field q={item} answer={answer} choose={() => {}} reveal />
              )}
              {item.map && (
                <Sky answered={item} code={item.map} turn={(items.indexOf(item) + 1) * 0.39} />
              )}
              <p>{e.yours(answer || ui.answer.unknown)}</p>
              <b>{ui.answer.feedback(ui.answer.miss, item.answers[0], item.unit)}</b>
              <p>{explanation(item)}</p>
              <div className="actions">
                <button onClick={() => learn(topicIndex(item))}>{e.explain}</button>
                <button onClick={() => practice(item)}>{e.retry}</button>
              </div>
            </details>
          ))}
        <button className="primary" onClick={begin}>
          {e.restart}
          <ArrowRight size={18} />
        </button>
      </section>
    );
  }
  const map = !!(q.region || q.map || q.sky);
  const title = q.blindTitle ?? q.title;
  return (
    <section className="exam-task">
      <h1 className="sr-only">{e.title}</h1>
      <div className="exam-steps">
        {sections.map(({ mode: i }, position) => {
          const label = ui.training.modes[i];
          const complete = position < sections.findIndex((part) => part.mode === q.mode);
          const Icon = complete ? Check : icons[i];
          return (
            <div
              key={label}
              aria-current={i === q.mode ? "step" : undefined}
              data-complete={complete}
            >
              <div>
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </div>
              <div className="exam-ticks" aria-hidden="true">
                {items.map(
                  (item, k) =>
                    item.mode === i && (
                      <i
                        key={item.id}
                        className={k === index ? "current" : k < index ? "answered" : ""}
                      />
                    ),
                )}
              </div>
            </div>
          );
        })}
      </div>
      <motion.div
        key={index}
        initial={quiet ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26 }}
        className={map ? (q.map ? "work map-work star-field" : "work map-work") : "exam-paper"}
      >
        {(q.region || q.sky) && (
          <Field key={q.id} q={q} answer={value} choose={type} reveal={false} />
        )}
        {q.map && (
          <Sky
            key={q.id}
            title={q.blindTitle ?? q.title}
            code={q.map}
            turn={(index + 1) * 0.39}
            showLines={false}
          />
        )}
        <div className="task">
          <div className="question-label" aria-live="polite">
            {e.question}
            <i />
            {ui.format.count(index + 1, items.length)}
          </div>
          <h2 className={title.length > 75 ? "long" : ""}>{title}</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (value.trim()) advance(value);
            }}
          >
            <label className="answerlabel" htmlFor="exam-answer">
              {q.unit ? ui.training.number : ui.answer.label}
            </label>
            <div className="field">
              <input
                key={q.id}
                id="exam-answer"
                placeholder={
                  q.sky?.kind === "locate"
                    ? ui.sky.letter
                    : q.sky?.kind === "navigate"
                      ? ui.sky.compass
                      : q.region
                        ? e.marker
                        : q.unit
                          ? ui.training.numberPlaceholder
                          : ui.answer.placeholder
                }
                autoComplete="off"
                inputMode={q.region ? "numeric" : q.unit ? "decimal" : "text"}
                enterKeyHint={index === items.length - 1 ? "done" : "next"}
                value={value}
                onChange={(event) => type(event.target.value)}
              />
              {q.unit && <span>{q.unit}</span>}
            </div>
            <button className="primary" disabled={!ready || !value.trim()}>
              {index === items.length - 1 ? e.finish : e.next}
              <ArrowRight size={18} />
            </button>
            <button
              className="exam-skip"
              type="button"
              disabled={!ready}
              onClick={() => advance("")}
            >
              <SkipForward size={15} aria-hidden="true" />
              {e.skip}
            </button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
