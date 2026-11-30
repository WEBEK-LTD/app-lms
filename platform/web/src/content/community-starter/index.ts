import { STARTER_COURSES as FIRST_COURSES } from "./courses";
import { COURSES_MORE } from "./courses-more";
import { STARTER_QUESTIONS as FIRST_QUESTIONS } from "./questions";
import { QUESTIONS_BUSINESS } from "./questions-business";
import { QUESTIONS_STUDIO } from "./questions-studio";
import { STARTER_TUTORIALS as FIRST_TUTORIALS } from "./tutorials";
import { TUTORIALS_KINDS } from "./tutorials-kinds";
import { TUTORIALS_MORE } from "./tutorials-more";
import type { StarterCourse, StarterQuestion, StarterTutorial } from "./types";

export * from "./types";

/** Every item, in the order the admin's preview lists them. Keys never change once imported. */
export const STARTER_QUESTIONS: StarterQuestion[] = [...FIRST_QUESTIONS, ...QUESTIONS_STUDIO, ...QUESTIONS_BUSINESS];
export const STARTER_TUTORIALS: StarterTutorial[] = [...FIRST_TUTORIALS, ...TUTORIALS_KINDS, ...TUTORIALS_MORE];
export const STARTER_COURSES: StarterCourse[] = [...FIRST_COURSES, ...COURSES_MORE];
