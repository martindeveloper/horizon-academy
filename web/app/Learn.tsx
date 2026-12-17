import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState, useEffect } from "react";

import type { Unit } from "../content/data";
import { type Q } from "../content/deck";
import { ui } from "../i18n/index.ts";
import { Plate } from "./Atlas";
import { status } from "./course";
import { useCourse } from "./CourseContext";
import Field from "./Field";
import Models from "./Models";
import { movable, permutations, predictionOrder } from "./order";
import type { Grades } from "./progress";
import { fits } from "./review.mjs";
import Sky from "./Sky";

type Props = {
  index: number;
  step: number;
  select: (index: number, step?: number) => void;
  grades: Grades;
  ready: boolean;
  record: (id: string, grade: string) => boolean;
  practice: (index: number, selected?: Q) => void;
  exam?: () => void;
};
export default function Learn(props: Props) {
  const { units: modules, lessons } = useCourse();
  const { grades } = props;
  const [result, finish] = useState("");
  const concealed = props.step === 2 && !result;
  const passed = (item: Unit) => grades[item.question.id]?.grade === "ok";
  const { index, select } = props;
  const current = modules[index];
  const chapters = lessons.filter((l) => modules.some((m) => m.question.lesson === l.number));
  const chapter = current.question.lesson;
  const options = modules
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => m.question.lesson === chapter);
  return (
    <div className="learn">
      <aside>
        <div className="study-label">
          {ui.learn.progress(modules.filter(passed).length, modules.length)}
        </div>
        <select
          className="chapters"
          aria-label={ui.exam.chapter}
          value={chapter}
          onChange={(event) => {
            const n = Number(event.target.value);
            const first = modules.findIndex((m) => m.question.lesson === n && !passed(m));
            select(first < 0 ? modules.findIndex((m) => m.question.lesson === n) : first);
          }}
        >
          {chapters.map((l) => (
            <option key={l.id} value={l.number}>
              {ui.format.pair(l.number, l.title)}
            </option>
          ))}
        </select>
        <div className="topic-panel" data-locked={concealed}>
          <div className="topic-list" inert={concealed}>
            <select
              aria-label={ui.learn.topic}
              value={index}
              onChange={(event) => select(Number(event.target.value))}
            >
              {options.map(({ m: item, i }) => (
                <option key={item.question.id} value={i}>
                  {ui.format.pair(
                    i + 1,
                    concealed ? ui.exam.levels[status(grades, item.question)] : item.title,
                  )}
                  {passed(item) ? " ✓" : ""}
                </option>
              ))}
            </select>
            <div className="syllabus">
              {options.map(({ m: item, i }) => {
                const level = status(grades, item.question);
                const label = ui.exam.levels[level];
                return (
                  <button
                    key={item.question.id}
                    aria-pressed={i === index}
                    onClick={() => select(i)}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span className="unit-name">
                      {item.title}
                      {level !== 0 && <small>{label}</small>}
                    </span>
                    {level === 0 ? (
                      <span className="unread-dot" title={label}>
                        <span className="sr-only">{label}</span>
                      </span>
                    ) : passed(item) ? (
                      <Check size={16} aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="topic-glass" aria-hidden={!concealed}>
            <LockKeyhole size={19} strokeWidth={1.6} aria-hidden="true" />
            <span>{ui.learn.locked}</span>
          </div>
        </div>
        {props.exam && (
          <button className="chapter-exam" onClick={props.exam}>
            {ui.exam.title}
            <ArrowRight size={15} />
          </button>
        )}
      </aside>
      <Lesson
        result={result}
        finish={finish}
        {...props}
        item={current}
        next={index + 1 < modules.length ? () => select(index + 1) : undefined}
      />
    </div>
  );
}

function Lesson({
  result,
  finish,
  index,
  select,
  step,
  item,
  record,
  ready,
  practice,
  next,
  exam,
  grades,
}: Props & {
  result: string;
  finish: (grade: string) => void;
  item: Unit;
  next?: () => void;
}) {
  const { explanation } = useCourse();
  const { question: q, frames } = item;
  const [guess, pick] = useState(-1);
  const [frame, setFrame] = useState(0);
  const [lines, toggle] = useState(true);

  const [answer, type] = useState("");
  const [hint, show] = useState(false);

  const quiet = useReducedMotion();

  function submit(reveal = false) {
    if (!ready || result || (!answer.trim() && !reveal)) return;
    const correct = !reveal && fits(answer, q.answers, q.tolerance);
    const grade = correct ? (hint ? "help" : "ok") : "miss";
    if (record(q.id, grade)) finish(grade);
  }
  return (
    <article>
      <div className="study-steps">
        {ui.learn.steps.map((name, i) => (
          <span key={name} aria-current={i === step ? "step" : undefined}>
            {ui.format.pair(i + 1, name)}
          </span>
        ))}
      </div>
      <motion.div
        key={step}
        initial={quiet ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        aria-live="polite"
      >
        {step === 0 && (
          <>
            <div className="study-intro">
              <h1>{item.title}</h1>
              {q.map ? (
                <Sky code={q.map} showLines={false} />
              ) : (
                <div className="engraving">
                  <Plate lesson={q.lesson} />
                </div>
              )}
            </div>
            <h2>{item.prompt}</h2>
            <Prediction
              item={item}
              onPick={(i) => {
                pick(i);
                if (ready && !grades[q.id]) record(q.id, "seen");
                select(index, 1);
              }}
            />
            <small>{ui.learn.ungraded}</small>
            <details className="goal">
              <summary>{ui.exam.goal}</summary>
              <p>{item.goal}</p>
            </details>
          </>
        )}
        {step === 1 && (
          <>
            <p className="muted">{item.prompt}</p>
            <h2>
              {ui.format.pair(
                guess === item.correct ? ui.learn.right : ui.learn.explain,
                item.choices[item.correct],
              )}
            </h2>
            {guess >= 0 && guess !== item.correct && (
              <p className="muted">{ui.learn.guess(item.choices[guess])}</p>
            )}
            <p>{item.why}</p>
            <p>
              <strong>{item.task}</strong>
            </p>
            {item.model && <Models id={item.model} />}
            {item.solution && (
              <details className="solution">
                <summary>{ui.exam.check}</summary>
                <p>{item.solution}</p>
              </details>
            )}
            {frames && (
              <div className="experiment">
                <div className="switches">
                  {frames.map(([label], i) => (
                    <button key={label} aria-pressed={i === frame} onClick={() => setFrame(i)}>
                      {label}
                    </button>
                  ))}
                </div>
                <b>{frames[frame][1]}</b>
                <div className="gauge">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: frames[frame][2] / 100 }}
                    transition={{ duration: quiet ? 0 : 0.35 }}
                  />
                </div>
                <div>{frames[frame][3]}</div>
              </div>
            )}
            {q.map && (
              <>
                <Sky code={q.map} showLines={lines} />
                <button className="mt-3" onClick={() => toggle(!lines)}>
                  {lines ? ui.sky.hide : ui.sky.show}
                </button>
                <SkyLab key={q.id} topic={q.id} train={(task) => practice(index, task)} />
              </>
            )}
            <small>{item.source}</small>
            <small>{ui.exam.source}</small>
            <button className="primary" onClick={() => select(index, 2)}>
              {ui.learn.recall} <ArrowRight size={18} />
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <h2>{q.blindTitle ?? q.title}</h2>
            {q.map && (
              <Sky
                title={q.blindTitle ?? q.title}
                code={q.map}
                turn={0.85}
                answered={result ? q : undefined}
                showLines={hint || !!result}
              />
            )}
            {!result ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <div className="field">
                  <input
                    aria-label={ui.answer.label}
                    placeholder={ui.answer.placeholder}
                    autoComplete="off"
                    inputMode={q.unit ? "decimal" : "text"}
                    enterKeyHint="done"
                    value={answer}
                    onChange={(e) => type(e.target.value)}
                  />
                  {q.unit && <span>{q.unit}</span>}
                </div>
                {hint && <p className="tip">{q.hint}</p>}
                <button className="primary" disabled={!ready || !answer.trim()}>
                  {ui.answer.check} <ArrowRight size={18} />
                </button>
                <div className="actions">
                  <button type="button" disabled={hint} onClick={() => show(true)}>
                    {ui.answer.hint}
                  </button>
                  <button type="button" disabled={!ready} onClick={() => submit(true)}>
                    {ui.answer.unknown}
                  </button>
                </div>
                <small>{ui.learn.notice}</small>
              </form>
            ) : (
              <>
                <div className={"feedback " + result}>
                  <b>
                    {ui.answer.feedback(
                      result === "miss"
                        ? ui.answer.miss
                        : result === "help"
                          ? ui.answer.help
                          : ui.answer.ok,
                      q.answers[0],
                      q.unit,
                    )}
                  </b>
                  <p>{explanation(q)}</p>
                </div>
                {grades[q.id] && (
                  <small>
                    {ui.format.pair(ui.learn.review, ui.dates.review(grades[q.id].due))}
                  </small>
                )}
                {!next && exam && (
                  <button className="primary" onClick={exam}>
                    {ui.exam.title}
                    <ArrowRight size={18} />
                  </button>
                )}
                {next && (
                  <button className="primary" onClick={next}>
                    {ui.learn.next} <ArrowRight size={18} />
                  </button>
                )}
                <button className="study-practice" onClick={() => practice(index)}>
                  {ui.exam.focus}
                  <ArrowRight size={18} />
                </button>
                <div className="actions">
                  <button
                    onClick={() => {
                      select(index, 1);
                      finish("");
                      type("");
                      show(false);
                    }}
                  >
                    {ui.learn.back}
                  </button>
                  {next && exam && <button onClick={exam}>{ui.exam.title}</button>}
                </div>
              </>
            )}
          </>
        )}
      </motion.div>
    </article>
  );
}

function SkyLab({ topic, train }: { topic: string; train: (task: Q) => void }) {
  const { deck, draw } = useCourse();
  const [selected, pick] = useState("");
  const [answer, choose] = useState("");
  const [revealed, reveal] = useState(false);
  const [tasks] = useState(() => deck.filter((q) => q.topic === topic && q.sky).map(draw));
  const task = tasks.find((q) => q.id === selected) ?? tasks[0];
  if (!task) return null;
  return (
    <section className="sky-lab">
      <h3>{ui.sky.study}</h3>
      <fieldset className="sky-skills" aria-label={ui.sky.study}>
        {tasks.map((option) => (
          <button
            type="button"
            key={option.id}
            aria-pressed={task.id === option.id}
            onClick={() => {
              pick(option.id);
              reveal(false);
              choose("");
            }}
          >
            {option.sky!.kind === "locate" && option.sky!.name
              ? option.sky!.name
              : ui.sky.skills[option.sky!.kind]}
          </button>
        ))}
      </fieldset>
      <p>{task.title}</p>
      <Field
        key={task.id}
        q={task}
        answer={answer}
        choose={choose}
        reveal={revealed}
        guide={task.sky?.kind === "bright"}
      />
      {revealed ? (
        <div aria-live="polite">
          <strong>
            {task.sky?.name ? ui.sky.answerStar(task.answers[0], task.sky.name) : task.answers[0]}
          </strong>
          <p>{task.explain}</p>
          <small>{task.source}</small>
        </div>
      ) : (
        <button onClick={() => reveal(true)}>{ui.sky.reveal}</button>
      )}
      <button className="study-practice" onClick={() => train(deck.find((q) => q.id === task.id)!)}>
        {ui.sky.trySkill} <ArrowRight size={16} />
      </button>
    </section>
  );
}

function Prediction({ item, onPick }: { item: Unit; onPick: (index: number) => void }) {
  const { info } = useCourse();
  const key = info.id + "-prediction-" + item.question.id;
  const [seed] = useState(() => {
    const count = permutations(movable(item));
    try {
      const saved = sessionStorage.getItem(key);
      const n = Number(saved);
      if (saved !== null && Number.isSafeInteger(n) && n >= 0 && n < count) return n;
    } catch {
      /* Bez úložiště zůstane pořadí stabilní do opuštění stránky. */
    }
    return Math.floor(Math.random() * count);
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(key, String(seed));
    } catch {
      /* Úložiště není dostupné. */
    }
  }, [key, seed]);
  return (
    <div className="choices">
      {predictionOrder(item, seed).map((original, position) => (
        <button
          key={original}
          onClick={() => {
            try {
              sessionStorage.removeItem(key);
            } catch {
              /* Úložiště není dostupné. */
            }
            onPick(original);
          }}
        >
          <span>{String.fromCharCode(65 + position)}</span>
          {item.choices[original]}
        </button>
      ))}
    </div>
  );
}
