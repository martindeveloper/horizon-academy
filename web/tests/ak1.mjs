import { createRuntime } from "../app/runtime.ts";
import { project as projectField } from "../app/skyGeometry.ts";
import { loadCourse } from "../content/load.ts";
export const {
  deck,
  atlas,
  anchors,
  chart,
  units,
  topicIndex,
  variant,
  examSet,
  readView,
  viewUrl,
  remember,
  recover,
  encode,
  decode,
} = createRuntime(loadCourse("ak1"));
export const project = (...args) => projectField(anchors, ...args);
export { checkDeck, skills } from "../content/deck.ts";
export { status } from "../app/course.ts";
export { homeTab, questionCode } from "../app/navigation.ts";
export { validate } from "../app/progress.ts";
export { letterPoints, projection } from "../app/skyGeometry.ts";
