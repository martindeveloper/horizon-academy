import { ArrowRight, Clock3 } from "lucide-react";
import Link from "next/link";

import { courses, coursePath } from "../content/catalog";
import { ui } from "../i18n";
import { Mark, CourseArt } from "./Atlas";
import ProgressLink from "./ProgressLink";
import ThemeSwitch from "./ThemeSwitch";

export default function Directory() {
  const t = ui.directory;
  return (
    <>
      <header>
        <div className="wrap bar directory-bar">
          <div className="brand">
            <Mark />
            {ui.brand.name}
          </div>
          <div className="utilities">
            <ThemeSwitch />
            <ProgressLink />
          </div>
        </div>
      </header>
      <main className="wrap directory">
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <div className="course-grid">
          {courses.map((course) => {
            const open = course.state === "open";
            const body = (
              <>
                <div className="course-art">
                  <CourseArt illustration={course.illustration} />
                  <div className="exam-kicker">
                    {course.year ? ui.format.pair(course.code, course.year) : course.code}
                  </div>
                </div>
                <div className="course-description">
                  <h2>{course.title}</h2>
                  <p>{course.description}</p>
                  <span>
                    {open ? (
                      <>
                        {t.open}
                        <ArrowRight size={18} />
                      </>
                    ) : (
                      <>
                        <Clock3 size={16} />
                        {t.planned}
                      </>
                    )}
                  </span>
                </div>
              </>
            );
            return open ? (
              <Link
                key={course.id}
                className="course-tile"
                href={coursePath(course.id)}
                prefetch={false}
              >
                {body}
              </Link>
            ) : (
              <article key={course.id} className="course-tile">
                {body}
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
