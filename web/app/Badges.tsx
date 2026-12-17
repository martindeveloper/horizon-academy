"use client";
import {
  Sunrise,
  Orbit,
  Telescope,
  Compass,
  BookOpen,
  Map,
  RefreshCw,
  Rocket,
  Galaxy,
  Brain,
  ScrollText,
  Trophy,
  Check,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { coursePath, type Listing } from "../content/catalog";
import type { CourseData } from "../content/data";
import { ui } from "../i18n";
import { achievements, type Badge } from "./achievements";
import type { Item } from "./profile";
import type { Grades } from "./progress";
import Modal from "./ui/Modal";
import { useToast } from "./ui/Toast";

const t = ui.badges;
const symbols = {
  first: Sunrise,
  ten: Orbit,
  sky: Telescope,
  math: Compass,
  knowledge: BookOpen,
  maps: Map,
  review: RefreshCw,
  fifty: Rocket,
  hundred: Galaxy,
  memory: Brain,
  exam: ScrollText,
  perfect: Trophy,
};
const sources = { learn: ui.nav.learn, practice: ui.nav.training, exam: ui.exam.tab };
function Medal({ badge: b }: { badge: Badge }) {
  const Icon = symbols[b.id];
  return (
    <span className="medal" data-earned={b.earned} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor">
        <circle cx="32" cy="32" r="30" opacity=".45" />
        <circle cx="32" cy="32" r="26" strokeDasharray="1 3.084" opacity=".6" strokeWidth="2" />
        <circle
          cx="32"
          cy="32"
          r="29"
          pathLength="100"
          strokeDasharray={(b.count / b.target) * 100 + " 100"}
          transform="rotate(-90 32 32)"
          strokeWidth="2.5"
          className="medal-ring"
        />
        <path d="M32 2l4 4-4 4-4-4z" fill="currentColor" stroke="none" />
      </svg>
      <Icon size={25} strokeWidth={1.6} />
      <i>{b.earned ? <Check size={12} /> : <LockKeyhole size={10} />}</i>
    </span>
  );
}
export function BadgeCollection({
  items,
  grades,
  hasExam,
  course,
  lessons,
}: {
  items: Item[];
  grades: Grades;
  hasExam: boolean;
  course: Listing;
  lessons: CourseData["lessons"];
}) {
  const all = achievements(items, grades, hasExam);
  const [filter, setFilter] = useState(0);
  const [selected, select] = useState<Badge["id"]>();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (location.hash === "#achievements") ref.current?.scrollIntoView();
  }, []);
  const earned = all.filter((b) => b.earned).length;
  const visible = all.filter((b) => !filter || b.earned === (filter === 1));
  const badge = all.find((b) => b.id === selected);
  const origin = badge?.stamp;
  return (
    <section className="achievements" id="achievements" ref={ref}>
      <div className="badge-top">
        <h2>{t.title}</h2>
        <div>
          {[t.all, t.earned, t.locked].map((name, i) => (
            <button key={name} aria-pressed={filter === i} onClick={() => setFilter(i)}>
              {name}
              <b>{[all.length, earned, all.length - earned][i]}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="badge-grid">
        {visible.map((b) => (
          <button
            key={b.id}
            aria-haspopup="dialog"
            onClick={() => {
              select(b.id);
            }}
          >
            <Medal badge={b} />
            <span>
              {t.names[b.id][0]}
              <small>{b.earned ? t.awarded : ui.format.count(b.count, b.target)}</small>
            </span>
          </button>
        ))}
      </div>
      {!visible.length && <p>{filter === 1 ? t.empty : t.complete}</p>}
      <Modal
        open={!!badge}
        className="badge-dialog"
        label={badge ? t.names[badge.id][0] : t.title}
        onClose={() => select(undefined)}
      >
        {badge && (
          <>
            <Medal badge={badge} />
            <div className="exam-kicker">
              {ui.format.pair(course.code, badge.earned ? t.awarded : t.pending)}
            </div>
            <h2 id="award-name">{t.names[badge.id][0]}</h2>
            <p>{t.names[badge.id][1]}</p>
            {badge.earned ? (
              <strong>
                {origin
                  ? [
                      sources[origin.source],
                      origin.source !== "exam" &&
                        lessons.find((l) => l.number === badge.lesson)?.title,
                      t.when(origin.at),
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : t.legacy}
              </strong>
            ) : (
              <>
                <strong>{ui.format.count(badge.count, badge.target)}</strong>
                <Link
                  href={coursePath(course.id) + "/" + badge.path}
                  onClick={() => select(undefined)}
                >
                  {t.go}
                  <ArrowRight size={16} />
                </Link>
              </>
            )}
          </>
        )}
      </Modal>
    </section>
  );
}
export function useAwardNotice(course: string) {
  const notify = useToast();
  return (badges: Badge[]) => {
    const b = badges[0];
    if (!b) return;
    notify({
      caption: t.new,
      title: t.names[b.id][0] + (badges.length > 1 ? " " + t.more(badges.length - 1) : ""),
      icon: <Medal badge={b} />,
      href: "/progress/" + course + "#achievements",
    });
  };
}
