import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  DraftingCompass,
  Map as MapIcon,
  BookOpen,
} from "lucide-react";

import { ui } from "../i18n";
import { CourseArt } from "./Atlas";
import { useCourse } from "./CourseContext";

type Props = {
  started: boolean;
  seen: number;
  total: number;
  due: number;
  exam: "start" | "resume" | "results";
  open: (tab: number) => void;
  practice: (mode: number) => void;
};

export default function Landing({ started, seen, total, due, exam, open, practice }: Props) {
  const { info, exam: settings, examSize, subset } = useCourse();
  const t = ui.home;
  const links = [
    { icon: MapIcon, title: ui.exam.maps, description: t.maps, go: () => practice(3) },
    {
      icon: DraftingCompass,
      title: ui.training.filters[1],
      description: t.numbers,
      go: () => practice(4),
    },
    {
      icon: ClipboardCheck,
      title: exam === "results" ? t.results : exam === "resume" ? ui.exam.resume : ui.exam.title,
      description: exam === "results" ? t.review : exam === "resume" ? t.resume : t.exam(examSize),
      go: () => open(5),
    },
  ].filter((_, i) => (i === 2 ? settings : subset(i + 3).length));
  return (
    <>
      <section className="welcome">
        <div aria-hidden="true" className="welcome-sky">
          <CourseArt illustration={info.illustration} />
        </div>
        <div className="welcome-copy">
          <div className="exam-kicker">
            {info.year ? ui.format.pair(info.code, info.year) : info.code}
          </div>
          <h1>{info.title}</h1>
          <p>{info.intro ?? info.description}</p>
          <div className="welcome-links">
            <button className="primary" onClick={() => open(4)}>
              <BookOpen size={17} />
              {started ? t.continue : t.begin}
              <ArrowRight size={17} />
            </button>
            <button onClick={() => practice(-1)}>
              {ui.training.mixed}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
      {links.length > 0 && (
        <div className="study-links">
          {links.map(({ icon: Icon, title, description, go }) => (
            <button key={title} onClick={go}>
              <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
              <span>{title}</span>
              <ArrowRight size={18} aria-hidden="true" />
              <small>{description}</small>
            </button>
          ))}
        </div>
      )}
      {started && (
        <div className="welcome-progress">
          <button onClick={() => open(2)}>
            {t.progress} <ChevronRight size={15} />
          </button>
          <span>{ui.lessons.attempted(seen, total)}</span>
          <button onClick={() => practice(-1)} disabled={!due}>
            {ui.results.dueCount(due)}
            {due > 0 && <ArrowRight size={15} />}
          </button>
        </div>
      )}
    </>
  );
}
