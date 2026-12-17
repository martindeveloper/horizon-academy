"use client";
import {
  ArrowRight,
  Telescope,
  Shuffle,
  Map as MapIcon,
  Dices,
  Target,
  Layers,
  ClipboardCheck,
  ChartNoAxesColumn,
  DraftingCompass,
  BookOpen,
  Lightbulb,
  ChevronRight,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { coursePath } from "../content/catalog";
import { skills, type Q } from "../content/deck";
import { ui } from "../i18n/index.ts";
import { achievements, recordMilestones } from "./achievements";
import { Mark, Plate } from "./Atlas";
import { useAwardNotice } from "./Badges";
import { status } from "./course";
import { useCourse } from "./CourseContext";
import { Exam, type Mark as GradeMark } from "./Exam";
import Field from "./Field";
import Landing from "./Landing";
import Learn from "./Learn";
import { homeTab } from "./navigation";
import { type Grades } from "./progress";
import ProgressLink from "./ProgressLink";
import { fits, update } from "./review.mjs";
import { assignment } from "./schedule";
import { type Attempt } from "./session";
import Sky from "./Sky";
import ThemeSwitch from "./ThemeSwitch";

const modes = ui.training.modes;

const tabs = [
  { id: 4, label: ui.nav.learn, Icon: BookOpen },
  { id: 0, label: ui.nav.training, Icon: Target },
  { id: 1, label: ui.nav.lessons, Icon: Layers },
  { id: 5, label: ui.exam.tab, Icon: ClipboardCheck },
  { id: 2, label: ui.nav.results, Icon: ChartNoAxesColumn },
];
const filters = [...ui.training.filters, ui.exam.maps, ui.exam.random];

function ModeGlyph({ index }: { index: number }) {
  if (index === 1)
    return (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path d="M3 9 8 18 14 5 21 12" strokeWidth="1.5" strokeLinejoin="round" />
        {[
          [3, 9],
          [8, 18],
          [14, 5],
          [21, 12],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={1.6} fill="currentColor" />
        ))}
      </svg>
    );
  const Glyph = [Shuffle, Shuffle, DraftingCompass, BookOpen, MapIcon, Dices][index];
  return <Glyph size={18} strokeWidth={1.75} aria-hidden="true" />;
}
function Bar({ value, max }: { value: number; max: number }) {
  const quiet = useReducedMotion();
  return (
    <div className="track">
      <progress className="sr-only" aria-label={ui.training.progress} max={max} value={value} />
      <motion.div
        initial={false}
        animate={{ scaleX: value / max }}
        transition={{ duration: quiet ? 0 : 0.45, ease: "easeOut" }}
      />
    </div>
  );
}
export default function CourseApp() {
  const {
    info,
    exam,
    deck,
    atlas,
    constellation,
    topics,
    lessons,
    units,
    draw,
    topicIndex,
    navigate,
    readView,
    storageKey,
    readProgress,
    remember,
    recover,
    subset,
    availableSkills,
  } = useCourse();
  const suggestedTopic = useCallback(
    (g: Grades) =>
      Math.max(
        0,
        topics.findIndex((t) => g[t.question]?.grade !== "ok"),
      ),
    [topics],
  );
  const options = [ui.training.mixed, ...filters]
    .map((name, i) => ({ name, i }))
    .filter(({ i }) => subset(i - 1).length);
  const quiet = useReducedMotion();
  const rise = quiet
    ? {}
    : {
        initial: { opacity: 0, y: 9 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.23, ease: "easeOut" as const },
      };

  const [topic, setTopic] = useState(0),
    [step, setStep] = useState(0);
  const [tab, changeTab] = useState(homeTab),
    [mode, setMode] = useState(-1),
    [lesson, setLesson] = useState(0);
  const [grades, save] = useState<Grades>({}),
    [activeQuestion, setQ] = useState<Q | null>(null);
  const q = activeQuestion ?? deck[0];
  const [answer, type] = useState(""),
    [hint, show] = useState(false),
    [result, setResult] = useState(""),
    [round, count] = useState(0);
  const [notice, tell] = useState(""),
    [ready, enable] = useState(false);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  function changeAttempt(next: Attempt | null) {
    remember(next);
    setAttempt(next);
  }
  const notifyAwards = useAwardNotice(info.id);
  const [now, tick] = useState(0);
  const restore = useCallback(
    (g: Grades, available = true) => {
      const view = readView(new URL(window.location.href));
      if (view.tab === 3) {
        window.location.replace("/progress/" + info.id);
        return;
      }
      save(g);
      enable(available);
      tell(available ? "" : ui.errors.load);
      changeTab(view.tab);
      tick(Date.now());
      if (view.tab === 4) {
        const selected = view.topic ?? suggestedTopic(g);
        setTopic(selected);
        setStep(view.step ?? 0);
        navigate({ ...view, topic: selected }, true);
      } else if (view.tab === 0) {
        const selectedMode = view.mode ?? -1,
          selectedLesson = view.lesson ?? 0;
        const question =
          view.question ??
          assignment(subset(selectedMode, selectedLesson), g, Date.now()) ??
          deck[0];
        setMode(selectedMode);
        setLesson(selectedLesson);
        const currentTask = draw(question);
        setQ(currentTask);
        setResult("");
        show(false);
        type("");
        count(0);
        navigate({ ...view, question: currentTask }, true);
      } else navigate(view, true);
    },
    [info.id, deck, draw, navigate, readView, subset, suggestedTopic],
  );
  useEffect(() => {
    const base = coursePath(info.id);
    function load() {
      const path = window.location.pathname;
      if (path !== base && !path.startsWith(base + "/")) return;
      setAttempt(recover());
      let g: Grades;
      try {
        g = readProgress();
      } catch {
        restore({}, false);
        return;
      }
      restore(g);
    }
    load();
    function sync(e: StorageEvent) {
      if (e.key === storageKey || e.key === null) {
        if (e.newValue === null || e.newValue === "{}") remember(null);
        load();
      }
    }
    window.addEventListener("popstate", load);
    window.addEventListener("storage", sync);
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => {
      window.removeEventListener("popstate", load);
      window.removeEventListener("storage", sync);
      clearInterval(timer);
    };
  }, [info.id, restore, readProgress, recover, remember, storageKey]);
  function learn(selected: number, phase = 0) {
    window.scrollTo(0, 0);
    setTopic(selected);
    setStep(phase);
    changeTab(4);
    navigate({ tab: 4, topic: selected, step: phase });
  }
  function setTab(target: number) {
    if (target === tab) return;
    window.scrollTo(0, 0);
    if (target === 0 && !activeQuestion) {
      start(mode, lesson);
      return;
    }
    if (target === 4) {
      learn(suggestedTopic(grades));
      return;
    }
    changeTab(target);
    navigate({ tab: target, mode, lesson, question: q });
  }
  function start(m: number, l = 0, selected?: Q, r = 0, previous?: Q) {
    const choice = selected ?? assignment(subset(m, l), grades, Date.now(), previous);
    if (!choice) return;
    window.scrollTo(0, 0);
    const next = draw(choice);
    setQ(next);
    setMode(m);
    setLesson(l);
    changeTab(0);
    navigate({ tab: 0, mode: m, lesson: l, question: next }, r > 0);
    type("");
    show(false);
    setResult("");
    count(r);
    tick(Date.now());
  }
  function practice(index: number, selected?: Q) {
    if (selected?.sky) return start(5 + skills.indexOf(selected.sky.kind), 0, selected);
    const unit = units[index];
    const pool = deck.filter((item) => item.topic === unit.question.id);
    const task =
      pool.find((item) => (item.variant || item.region) && !grades[item.id]) ??
      assignment(pool, grades, Date.now(), unit.question) ??
      unit.question;
    start(-1, task.lesson, task);
  }
  function submit(reveal = false) {
    if (!ready || result || (!answer.trim() && !reveal)) return;
    const correct = !reveal && fits(answer, q.answers, q.tolerance);
    const grade = correct ? (hint ? "help" : "ok") : "miss";
    if (record(q.id, grade)) setResult(grade);
  }
  function record(id: string, grade: string) {
    return commit([{ id, grade }]);
  }
  function commit(list: GradeMark[]) {
    const at = Date.now();
    tell("");
    try {
      const current = readProgress();
      const next = { ...current };
      for (const { id, grade } of list) next[id] = update(current[id], grade, at);
      recordMilestones(
        current,
        next,
        list,
        tab === 5 ? "exam" : tab === 4 ? "learn" : "practice",
        at,
      );
      const previous = new Set(
        achievements(deck, current, !!exam)
          .filter((b) => b.earned)
          .map((b) => b.id),
      );
      const unlocked = achievements(deck, next, !!exam).filter(
        (b) => b.earned && !previous.has(b.id),
      );
      localStorage.setItem(storageKey, JSON.stringify(next));
      notifyAwards(unlocked);
      save(next);
      tick(at);
      return true;
    } catch {
      tell(ui.errors.save);
      return false;
    }
  }
  const stats = (pool: Q[]) => {
    const all = pool.map((x) => grades[x.id]).filter(Boolean);
    return {
      seen: all.filter((x) => x.attempts).length,
      due: all.filter((x) => x.due <= now).length,
      ok: all.filter((x) => x.grade === "ok").length,
    };
  };
  const summary = stats(deck);
  const current = lessons.find((l) => l.number === q.lesson);

  const blind = !!q.map && (grades[q.id]?.attempts ?? 0) - (result ? 1 : 0) > 0;
  const figure = constellation(q);
  const isMap = !!figure;
  const prompt = blind ? (q.blindTitle ?? q.title) : q.title;
  const highlight = q.emphasis ? prompt.indexOf(q.emphasis) : -1;
  const active = lesson
    ? lessons.find((l) => l.number === lesson)?.title
    : mode < 0
      ? ui.training.mixed
      : mode >= 5
        ? ui.sky.skills[skills[mode - 5]]
        : filters[mode];
  return (
    <MotionConfig reducedMotion="user">
      <header>
        <div className="wrap bar">
          <div className="course-brand">
            <Link href="/" className="brand" aria-label={ui.directory.back}>
              <Mark />
              <span>{ui.brand.name}</span>
            </Link>
            <ChevronRight size={13} />
            <button aria-label={info.title} onClick={() => setTab(homeTab)}>
              {info.code}
            </button>
          </div>
          <nav className={exam ? undefined : "no-exam"}>
            {tabs
              .filter((t) => t.id !== 5 || exam)
              .map(({ id: i, label, Icon }) => {
                return (
                  <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>
                    <Icon aria-hidden="true" size={17} strokeWidth={1.75} />
                    {label}
                    {tab === i && (
                      <motion.span
                        className="underline-tab"
                        layoutId={quiet ? undefined : "activeNav"}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 36,
                        }}
                      />
                    )}
                  </button>
                );
              })}
          </nav>
          <div className="utilities">
            <ThemeSwitch />
            <ProgressLink course={info.id} />
          </div>
        </div>
      </header>
      <motion.main key={tab} {...(ready ? rise : {})} className="wrap">
        {notice && <output className="notice block">{notice}</output>}
        {tab === homeTab && (
          <Landing
            started={deck.some((item) => grades[item.id])}
            seen={summary.seen}
            total={deck.length}
            due={summary.due}
            exam={attempt ? (attempt.done ? "results" : "resume") : "start"}
            open={setTab}
            practice={start}
          />
        )}
        {tab === 0 && activeQuestion && (
          <>
            <h1 className="sr-only">{ui.training.title}</h1>
            <div className="modebar">
              <label className="mobile-mode">
                <ModeGlyph index={lesson ? 0 : mode >= 5 ? 1 : mode + 1} />
                <span>{lesson ? ui.nav.lessons : active}</span>
                <ChevronDown size={16} />
                <select
                  aria-label={ui.training.mode}
                  value={lesson ? "lesson" : mode}
                  onChange={(event) => start(Number(event.target.value))}
                >
                  {lesson > 0 && (
                    <option disabled value="lesson">
                      {active}
                    </option>
                  )}
                  {options.map(({ name, i }) => (
                    <option key={name} value={i - 1}>
                      {name}
                    </option>
                  ))}
                  <optgroup label={ui.sky.study}>
                    {availableSkills.map((key) => (
                      <option key={key} value={skills.indexOf(key) + 5}>
                        {ui.sky.skills[key]}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <fieldset className="modes" aria-label={ui.training.mode}>
                {options.map(({ name: t, i }) => (
                  <button
                    key={t}
                    aria-label={t}
                    title={t === ui.exam.random ? ui.exam.randomHelp : undefined}
                    aria-pressed={!lesson && (mode >= 5 ? 0 : mode) === i - 1}
                    onClick={() => start(i - 1)}
                  >
                    {!lesson && (mode >= 5 ? 0 : mode) === i - 1 && (
                      <motion.span
                        className="mode-marker"
                        layoutId={quiet ? undefined : "mode-selection"}
                        transition={{
                          type: "spring",
                          stiffness: 480,
                          damping: 36,
                        }}
                      />
                    )}
                    <ModeGlyph index={i} />
                    <span>{t}</span>
                  </button>
                ))}
              </fieldset>
              <div className="practice-links">
                <button
                  className="counter"
                  onClick={() => setTab(2)}
                  aria-label={ui.training.showResults}
                >
                  <span>
                    {ui.training.seen} <b>{ui.format.count(summary.seen, deck.length)}</b>
                  </span>
                  <Bar max={deck.length} value={summary.seen} />
                </button>
                {exam && (
                  <button onClick={() => setTab(5)}>
                    {attempt ? ui.exam.resume : ui.exam.title}
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>
            {!lesson && availableSkills.length > 0 && (mode === 0 || mode >= 5) && (
              <fieldset className="sky-skills" aria-label={ui.sky.study}>
                <button aria-pressed={mode === 0} onClick={() => start(0)}>
                  {ui.sky.allSkills}
                </button>
                {availableSkills.map((k) => (
                  <button
                    key={k}
                    aria-pressed={mode === 5 + skills.indexOf(k)}
                    onClick={() => start(5 + skills.indexOf(k))}
                  >
                    {ui.sky.skills[k]}
                  </button>
                ))}
              </fieldset>
            )}
            {lesson > 0 && (
              <button className="selected" onClick={() => setTab(1)}>
                {ui.lessons.selected(lesson, active ?? "")}
              </button>
            )}
            <motion.section
              className={
                q.map ? "work map-work star-field" : q.region || q.sky ? "work map-work" : "work"
              }
              key={q.id + ":" + round}
              {...rise}
            >
              {q.region || q.sky ? (
                <Field q={q} answer={answer} choose={type} reveal={!!result} guide={hint} />
              ) : q.map ? (
                <Sky
                  answered={result ? q : undefined}
                  showLines={!blind || hint || !!result}
                  key={q.id + ":" + round}
                  title={prompt}
                  code={q.map}
                  turn={((grades[q.id]?.attempts ?? 0) - (result ? 1 : 0)) * 0.46}
                />
              ) : (
                <div className={"concept topic" + q.mode}>
                  <span className="maplabel">{ui.training.plate(q.lesson)}</span>
                  <Plate lesson={q.lesson} />
                  <div className="caption">{current?.title}</div>
                </div>
              )}
              <div className="task">
                <div className="question-label">
                  <span>{String(round + 1).padStart(2, "0")}</span>
                  <i />
                  {q.sky ? ui.sky.skills[q.sky.kind] : modes[q.mode]}
                </div>
                <h2 className={prompt.length > 75 ? "long" : ""}>
                  {q.emphasis && highlight >= 0 ? (
                    <>
                      {prompt.slice(0, highlight)}
                      <em>{q.emphasis}</em>
                      {prompt.slice(highlight + q.emphasis.length)}
                    </>
                  ) : (
                    prompt
                  )}
                </h2>
                {!result ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submit();
                    }}
                  >
                    <label className="answerlabel" htmlFor="response">
                      {q.unit ? ui.training.number : ui.answer.label}
                    </label>
                    <div className="field">
                      <input
                        key={q.id}
                        id="response"
                        aria-label={ui.answer.label}
                        autoComplete="off"
                        inputMode={q.region ? "numeric" : q.unit ? "decimal" : "text"}
                        enterKeyHint="done"
                        placeholder={
                          q.sky?.kind === "locate"
                            ? ui.sky.letter
                            : q.sky?.kind === "navigate"
                              ? ui.sky.compass
                              : q.region
                                ? ui.exam.marker
                                : q.map
                                  ? ui.training.mapPlaceholder
                                  : q.unit
                                    ? ui.training.numberPlaceholder
                                    : ui.answer.placeholder
                        }
                        value={answer}
                        onChange={(e) => type(e.target.value)}
                      />
                      {q.unit && <span>{q.unit}</span>}
                    </div>
                    {hint && (
                      <motion.p
                        className="tip"
                        initial={quiet ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        style={{ overflow: "hidden" }}
                      >
                        {q.hint}
                      </motion.p>
                    )}
                    <button className="primary" disabled={!answer.trim() || !ready}>
                      {ui.answer.check} <ArrowRight size={18} />
                    </button>
                    <div className="actions">
                      <button type="button" disabled={hint} onClick={() => show(true)}>
                        <Lightbulb size={17} />
                        {q.unit ? ui.training.example : blind ? ui.sky.show : ui.answer.hint}
                      </button>
                      <button type="button" disabled={!ready} onClick={() => submit(true)}>
                        {ui.answer.unknown}
                      </button>
                    </div>
                  </form>
                ) : (
                  <motion.div aria-live="polite" {...rise}>
                    <div className={"feedback " + result}>
                      <b>
                        {result !== "miss" && (
                          <svg
                            aria-hidden="true"
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            className="mr-2 inline"
                          >
                            <motion.path
                              d="M4 13 L10 19 L21 5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={quiet ? false : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.35, delay: 0.08 }}
                            />
                          </svg>
                        )}
                        {ui.answer.feedback(
                          result === "miss"
                            ? ui.answer.miss
                            : result === "help"
                              ? ui.answer.help
                              : ui.answer.ok,
                          q.sky?.name ? ui.sky.answerStar(q.answers[0], q.sky.name) : q.answers[0],
                          q.unit,
                        )}
                      </b>
                      {isMap ? (
                        q.region && <span className="map-answer">{figure.name}</span>
                      ) : (
                        <>
                          <p>{q.explain}</p>
                          <small>{ui.lessons.source(q.lesson, q.source)}</small>
                        </>
                      )}
                    </div>
                    <button
                      className="primary"
                      onClick={() => start(mode, lesson, undefined, round + 1, q)}
                    >
                      {ui.training.next} <ArrowRight size={18} />
                    </button>
                    {figure && (
                      <div className="observing-note">
                        <div className="note-label">
                          <Telescope size={16} aria-hidden="true" />
                          {q.sky ? ui.sky.skills[q.sky.kind] : ui.sky.observe}
                        </div>
                        <p>{q.sky ? q.explain : q.hint}</p>
                        <details
                          onToggle={(event) => {
                            const details = event.currentTarget;
                            if (details.open)
                              details.scrollIntoView({
                                block: "nearest",
                                behavior: quiet ? "instant" : "smooth",
                              });
                          }}
                        >
                          <summary>
                            {ui.sky.more}
                            <ChevronRight size={14} aria-hidden="true" />
                          </summary>
                          {!q.sky && <p>{q.explain}</p>}
                          <dl>
                            <div>
                              <dt>{ui.sky.latin}</dt>
                              <dd>{ui.format.pair(figure.latin, figure.question.map!)}</dd>
                            </div>
                            <div>
                              <dt>{ui.sky.genitive}</dt>
                              <dd>{figure.genitive}</dd>
                            </div>
                          </dl>
                          <small>{ui.lessons.source(q.lesson, q.source)}</small>
                        </details>
                      </div>
                    )}
                    <button className="mt-4" onClick={() => learn(topicIndex(q), 1)}>
                      {ui.exam.explain}
                      <ChevronRight size={15} />
                    </button>
                    {lesson > 0 && topicIndex(q) + 1 < units.length && (
                      <button className="mt-4 ml-4" onClick={() => learn(topicIndex(q) + 1)}>
                        {ui.learn.next}
                        <ChevronRight size={15} />
                      </button>
                    )}
                    <p className="muted mt-3 text-sm">
                      {ui.training.review} {ui.dates.review(grades[q.id]?.due)}
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.section>
            {summary.due > 0 && (
              <button className="practice-due" onClick={() => setTab(2)}>
                <RotateCcw size={14} />
                {ui.results.dueCount(summary.due)}
                <ChevronRight size={15} />
              </button>
            )}
          </>
        )}
        {tab === 5 && exam && (
          <Exam
            attempt={attempt}
            change={changeAttempt}
            ready={ready}
            commit={commit}
            learn={(i) => learn(i, 1)}
            practice={(item) =>
              start(
                -1,
                item.lesson,
                deck.find((x) => x.id === item.id),
              )
            }
          />
        )}
        {tab === 4 && (
          <Learn
            key={units[topic].question.id}
            index={topic}
            step={step}
            select={learn}
            grades={grades}
            ready={ready}
            record={record}
            practice={practice}
            exam={exam ? () => setTab(5) : undefined}
          />
        )}
        {tab === 1 && (
          <>
            <h1 className="lessons-title">{ui.nav.lessons}</h1>
            <p>{ui.lessons.description}</p>
            <div className="lesson-list">
              {lessons.map((l) => {
                const pool = subset(-1, l.number);
                const first = units.findIndex((t) => t.question.lesson === l.number);
                const next = units.findIndex(
                  (t) => t.question.lesson === l.number && status(grades, t.question) < 3,
                );
                const seen = stats(pool).seen;
                const available = pool.length > 0;
                return (
                  <div className="chapter-row" key={l.id}>
                    <button
                      className="chapter-open"
                      disabled={!available}
                      title={available ? (first < 0 ? ui.nav.training : ui.exam.from) : undefined}
                      onClick={() =>
                        first < 0 ? start(-1, l.number) : learn(next < 0 ? first : next)
                      }
                    >
                      <span className="chapter-number">{String(l.number).padStart(2, "0")}</span>
                      <span>
                        {l.title}
                        <small>
                          {available && (
                            <span className="chapter-meter" aria-hidden="true">
                              <span style={{ width: (100 * seen) / pool.length + "%" }} />
                            </span>
                          )}
                          {available ? ui.lessons.attempted(seen, pool.length) : ui.lessons.pending}
                        </small>
                      </span>
                    </button>
                    {available && first >= 0 && (
                      <button
                        className="chapter-practice"
                        aria-label={ui.format.pair(ui.nav.training, l.title)}
                        onClick={() => start(-1, l.number)}
                      >
                        <Target size={15} strokeWidth={1.6} aria-hidden="true" />
                        {ui.nav.training}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {atlas.length > 0 && <h2 className="atlas-title">{ui.lessons.atlas}</h2>}
            <div className="atlas-list mt-5 grid sm:grid-cols-2 lg:grid-cols-3">
              {atlas.map(({ question, name, latin, stars }) => (
                <button
                  key={question.id}
                  className="row"
                  onClick={() => {
                    start(0, 0, question);
                  }}
                >
                  <strong>{question.map}</strong>
                  <span>
                    {name === latin ? name : ui.format.pair(name, latin)}
                    <small>{stars || ui.lessons.shape}</small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <h1>{ui.nav.results}</h1>
            <div className="levels">
              {ui.exam.levels.map((label, i) => (
                <button
                  key={label}
                  disabled={!units.some((t) => status(grades, t.question) === i)}
                  onClick={() => learn(units.findIndex((t) => status(grades, t.question) === i))}
                >
                  <b>{units.filter((t) => status(grades, t.question) === i).length}</b>
                  {label}
                </button>
              ))}
            </div>
            <p className="mb-4">{ui.exam.description}</p>
            <p>{ui.results.description}</p>
            <div className="my-7 grid gap-4 md:grid-cols-3">
              {modes.map((m, i) => {
                const pool = subset(i, 0),
                  s = stats(pool);
                if (!pool.length) return null;
                return (
                  <motion.div
                    key={m}
                    className="panel"
                    {...rise}
                    transition={{ duration: 0.24, delay: i * 0.055 }}
                  >
                    <strong>{String(i + 1).padStart(2, "0")}</strong>
                    <h3>{m}</h3>
                    <h2>{ui.format.count(s.ok, pool.length)}</h2>
                    <p>{ui.results.independent}</p>
                    <Bar value={s.ok} max={pool.length} />
                    <p>{ui.results.stats(s.seen, s.due)}</p>
                    <button className="primary" onClick={() => start(i)}>
                      {ui.results.practice} <ArrowRight size={17} />
                    </button>
                  </motion.div>
                );
              })}
            </div>
            <h2>{ui.results.due}</h2>
            {!summary.due && <p className="mt-3">{ui.results.empty}</p>}
            {deck
              .filter((x) => grades[x.id]?.due <= now)
              .map((x) => (
                <button
                  key={x.id}
                  className="row mt-2"
                  onClick={() => {
                    start(-1, 0, x);
                  }}
                >
                  {x.variant ? units[topicIndex(x)].title : x.title}
                  <ChevronRight />
                </button>
              ))}
          </>
        )}
      </motion.main>
    </MotionConfig>
  );
}
