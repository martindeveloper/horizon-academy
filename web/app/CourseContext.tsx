"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { CourseData } from "../content/data";
import { createRuntime } from "./runtime";
const Context = createContext<ReturnType<typeof createRuntime> | null>(null);
export function CourseProvider({ data, children }: { data: CourseData; children: ReactNode }) {
  const value = useMemo(() => createRuntime(data), [data]);
  return <Context value={value}>{children}</Context>;
}
export function useCourse() {
  const course = useContext(Context);
  if (!course) throw new Error("CourseProvider");
  return course;
}
