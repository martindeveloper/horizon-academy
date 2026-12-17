"use client";
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { published, coursePath } from "../content/catalog";
import type { CourseData } from "../content/data";
import { ui } from "../i18n";
import { Mark } from "./Atlas";
import Backup from "./Backup";
import { BadgeCollection } from "./Badges";
import { readProfile, summarize, type Item, type Profile } from "./profile";
import ThemeSwitch from "./ThemeSwitch";

const t = ui.profile;
const ids = published.map((c) => c.id);
type Stats = ReturnType<typeof summarize>;
function Graph({ name, stats: s, href }: { name: string; stats: Stats; href: string }) {
  const quiet = useReducedMotion();
  return (
    <Link className="progress-row" href={href}>
      <span>{name}</span>
      <b>{ui.format.count(s.seen, s.total)}</b>
      <span className="distribution" aria-hidden="true">
        {[s.ok, s.seen - s.ok].map((n, i) => (
          <motion.i
            key={i}
            initial={quiet ? false : { width: 0 }}
            animate={{ width: (n / s.total) * 100 + "%" }}
            transition={{ duration: 0.55 }}
          />
        ))}
      </span>
      <span className="sr-only">
        {[
          [t.ok, s.ok],
          [t.other, s.seen - s.ok],
          [t.remaining, s.total - s.seen],
        ]
          .map((pair) => pair.join(" "))
          .join(", ")}
      </span>
      <ChevronRight size={14} />
    </Link>
  );
}
export default function Dashboard({
  id,
  lessons,
  items,
  hasExam,
}: {
  hasExam: boolean;
  id: string;
  lessons: (CourseData["lessons"][number] & { slug: string })[];
  items: Item[];
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, fail] = useState(false);
  const [now, tick] = useState(0);
  const quiet = useReducedMotion();
  const refresh = useCallback(() => {
    try {
      setProfile(readProfile(ids));
      fail(false);
      tick(Date.now());
    } catch {
      fail(true);
    }
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [refresh]);
  const course = published.find((c) => c.id === id)!;
  const base = coursePath(id);
  const stats = (pool: Item[]) => summarize(pool, profile?.[id] ?? {}, now);
  const s = stats(items);
  const fraction = s.seen / s.total;
  return (
    <>
      <header>
        <div className="wrap bar directory-bar">
          <Link href="/" className="brand" aria-label={ui.directory.back}>
            <Mark />
            {ui.brand.name}
          </Link>
          <div className="utilities">
            <Link className="return-courses" href="/">
              <ChevronLeft size={15} />
              {t.back}
            </Link>
            <ThemeSwitch />
          </div>
        </div>
      </header>
      <main className="wrap profile">
        <div className="profile-heading">
          <div>
            <div className="exam-kicker">{t.personal}</div>
            <h1>{ui.nav.progress}</h1>
          </div>
          <Link href={base}>
            {course.title}
            <ArrowRight size={16} />
          </Link>
        </div>
        {published.length > 1 && (
          <fieldset className="course-picker" aria-label={t.choose}>
            {published.map((c) => (
              <Link
                key={c.id}
                aria-current={c.id === id ? "page" : undefined}
                href={"/progress/" + c.id}
              >
                {c.title}
              </Link>
            ))}
          </fieldset>
        )}
        {failed ? (
          <p role="alert">{ui.backup.readError}</p>
        ) : !profile ? (
          <p>{t.loading}</p>
        ) : (
          <>
            <section className="progress-cover" aria-label={course.title}>
              <div className="orbit">
                <svg viewBox="0 0 160 160" aria-hidden="true">
                  <circle cx="80" cy="80" r="74" strokeDasharray="1 4.166" strokeWidth="4" />
                  <circle cx="80" cy="80" r="65" />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="65"
                    initial={quiet ? false : { pathLength: 0 }}
                    animate={{ pathLength: fraction }}
                    transition={{ duration: 0.75, ease: "easeOut" }}
                    stroke="#f0cd88"
                  />
                </svg>
                <b>{t.percent(100 * fraction)}</b>
                <span>{t.coverage}</span>
              </div>
              <div className="progress-numbers">
                <h2>{course.title}</h2>
                <dl>
                  {[
                    [t.coverage, ui.format.count(s.seen, s.total)],
                    [t.independent, s.attempts ? t.percent((s.correct / s.attempts) * 100) : "—"],
                    [t.retained, s.retained],
                    [t.due, s.due],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <p>{s.attempts ? t.summary(s.correct, s.attempts) : t.empty}</p>
              </div>
              <Link
                className="profile-cta"
                href={base + (s.due ? "/practice" : s.seen ? "" : "/learn")}
              >
                {s.due ? <RotateCcw size={15} /> : null}
                {s.due ? t.practice : s.seen ? t.open : t.start}
                <ArrowRight size={15} />
              </Link>
            </section>
            <BadgeCollection
              items={items}
              grades={profile[id]}
              hasExam={hasExam}
              course={course}
              lessons={lessons}
            />
            <div className="progress-key">
              {[t.ok, t.other, t.remaining].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="progress-charts">
              <section>
                <h2>{t.modes}</h2>
                {ui.training.modes.map((label, i) => {
                  const subset = items.filter((q) => q.mode === i);
                  return subset.length ? (
                    <Graph
                      key={label}
                      name={label}
                      stats={stats(subset)}
                      href={base + "/practice/" + ["sky", "calculations", "knowledge"][i]}
                    />
                  ) : null;
                })}
                <p>{t.detail}</p>
              </section>
              <section>
                <h2>{t.lessons}</h2>
                {lessons.map((l) => {
                  const subset = items.filter((q) => q.lesson === l.number);
                  return subset.length ? (
                    <Graph
                      key={l.id}
                      name={l.title}
                      stats={stats(subset)}
                      href={base + "/practice/lessons/" + l.slug}
                    />
                  ) : null;
                })}
              </section>
            </div>
            <Backup profile={profile} course={id} onChange={refresh} />
          </>
        )}
      </main>
    </>
  );
}
