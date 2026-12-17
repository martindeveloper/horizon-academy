import type { Listing } from "./catalog.ts";
import type { Q } from "./deck.ts";

export type Topic = {
  id: string;
  question: string;
  title: string;
  goal: string;
  source: string;
  prompt: string;
  choices: string[];
  correct: number;
  why: string;
  task: string;
  solution?: string;
  model?: string;
  choiceOrder?: string;
  frames?: [string, string, number, string][];
};
export type Unit = Omit<Topic, "question"> & { question: Q };
export type CourseData = {
  info: Listing;
  lessons: { number: number; id: string; title: string; date?: string }[];
  chapters: Record<string, string>;
  topics: Topic[];
  questions: Q[];
  fields: string[][];
  anchors: Record<string, { marker: number[]; focus: number[]; neighbors?: string[] }>;
  exam: {
    seasons?: [number, number];
    note: string;
    intro?: string;
    sections: { mode: number; count: number; description: string }[];
  } | null;
};
