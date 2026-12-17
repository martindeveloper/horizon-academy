import type { CourseData } from "../content/data.ts";
import { createCourse } from "./course.ts";
import { createNavigation } from "./navigation.ts";
import { createProgress } from "./progress.ts";
import { createSession } from "./session.ts";

export function createRuntime(data: CourseData) {
  const course = createCourse(data);
  return {
    ...course,
    ...createNavigation(course),
    ...createProgress(course.info.id),
    ...createSession(course),
  };
}
