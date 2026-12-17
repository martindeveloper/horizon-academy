import { ArrowRight } from "lucide-react";
import { useState } from "react";

import type { Q } from "../content/deck";
import { ui } from "../i18n";
import { examSet, topicIndex, units } from "./course";
import Field from "./Field";
import { fits } from "./review.mjs";
import type { Attempt } from "./session";
import Sky from "./Sky";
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
  const e = ui.exam;
  function begin() {
    change({ items: examSet(), answers: [], done: false });
    window.scrollTo(0, 0);
    type("");
  }
  if (!attempt)
    return (
      <section className="exam">
        <h1>{e.title}</h1>
        <p>{e.intro}</p>
        <div className="exam-grid">
          {ui.training.modes.map((label, i) => (
            <div className="panel" key={label}>
              <strong>{e.part(i + 1)}</strong>
              <h3>{label}</h3>
              <p>{e.details[i]}</p>
            </div>
          ))}
        </div>
        <button className="primary" onClick={begin} disabled={!ready}>
          {e.start}
          <ArrowRight size={18} />
        </button>
        <p className="muted mt-4">{e.note}</p>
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
          {ui.training.modes.map((label, i) => (
            <div className="panel" key={label}>
              <strong>{label}</strong>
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
              {item.region && <Field q={item} answer={answer} choose={() => {}} reveal />}
              {item.map && <Sky code={item.map} turn={(items.indexOf(item) + 1) * 0.39} />}
              <p>{e.yours(answer || ui.answer.unknown)}</p>
              <b>{ui.answer.feedback(ui.answer.miss, item.answers[0], item.unit)}</b>
              <p>{item.explain}</p>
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
  return (
    <section className="exam exam-task">
      <div className="study-label">
        {ui.format.pair(ui.training.modes[q.mode], ui.format.count(index + 1, items.length))}
      </div>
      <progress max={items.length} value={index} aria-label={ui.training.progress} />
      <h2>{q.blindTitle ?? q.title}</h2>
      {q.region && <Field key={q.id} q={q} answer={value} choose={type} reveal={false} />}
      {q.map && <Sky key={q.id} code={q.map} turn={(index + 1) * 0.39} showLines={false} />}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (value.trim()) advance(value);
        }}
      >
        <div className="field">
          <input
            key={q.id}
            aria-label={ui.answer.label}
            placeholder={q.region ? e.marker : ui.answer.placeholder}
            autoComplete="off"
            inputMode={q.unit || q.region ? "decimal" : "text"}
            value={value}
            onChange={(event) => type(event.target.value)}
          />
          {q.unit && <span>{q.unit}</span>}
        </div>
        <button className="primary" disabled={!ready || !value.trim()}>
          {index === items.length - 1 ? e.finish : e.next}
          <ArrowRight size={18} />
        </button>
        <button className="mt-4" type="button" disabled={!ready} onClick={() => advance("")}>
          {e.skip}
        </button>
      </form>
    </section>
  );
}
