import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  DraftingCompass,
  Map as MapIcon,
  BookOpen,
  HardDrive,
} from "lucide-react";

import { ui } from "../i18n";
import { Horizon, Plate } from "./Atlas";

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
      description: exam === "results" ? t.review : exam === "resume" ? t.resume : t.exam,
      go: () => open(5),
    },
  ];
  return (
    <>
      <section className="welcome">
        <div aria-hidden="true" className="welcome-sky">
          <Plate lesson={7} />
          <Horizon />
        </div>
        <div className="welcome-copy">
          <div className="exam-kicker">{ui.format.pair(ui.brand.code, ui.brand.course)}</div>
          <h1>{ui.brand.name}</h1>
          <p>{t.intro}</p>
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
      <div className="welcome-progress">
        {started ? (
          <>
            <button onClick={() => open(2)}>
              {t.progress} <ChevronRight size={15} />
            </button>
            <span>{ui.lessons.attempted(seen, total)}</span>
            <button onClick={() => practice(-1)} disabled={!due}>
              {ui.results.dueCount(due)}
              {due > 0 && <ArrowRight size={15} />}
            </button>
          </>
        ) : (
          <button onClick={() => open(3)}>
            <HardDrive size={16} />
            {t.local}
            <ChevronRight size={14} />
          </button>
        )}
      </div>
    </>
  );
}
