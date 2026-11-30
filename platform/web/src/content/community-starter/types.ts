/**
 * Yallapp Community's starter content: the team's official questions with
 * their answers, tutorials and free Academy courses, in English, Arabic
 * (MSA) and Turkish. Written only from what Yallapp does today (the /docs
 * guides and the roadmap's done items). An admin imports it from the
 * Community admin ("Starter content"); each item's `key` never changes, so
 * a second import updates the same records instead of adding new ones.
 */

export type StarterLang = "en" | "ar" | "tr";
export type Localized = Record<StarterLang, string>;
export type StarterSection = "stores" | "studio" | "restaurants" | "publishing" | "payments" | "courses" | "design" | "general";
export type StarterLevel = "beginner" | "intermediate" | "advanced";

export interface StarterQuestion {
  /** Stable, never renamed: "create-account". */
  key: string;
  section: StarterSection;
  /** Up to 5, lower case. */
  tags: string[];
  title: Localized;
  /** What the member asks (20 characters or more). */
  body: Localized;
  /** The Yallapp Team's official answer (Markdown), step by step, linking the guide. */
  answer: Localized;
}

export interface StarterTutorial {
  key: string;
  section: StarterSection;
  level: StarterLevel;
  tags: string[];
  title: Localized;
  /** 10–400 characters. */
  summary: Localized;
  /** Markdown with screenshots under /community/starter/. */
  body: Localized;
  /** A screenshot under /community/starter/, or null. */
  cover: string | null;
}

export interface StarterQuiz {
  prompt: Localized;
  /** 2–6 options, in the same order in each language. */
  options: Localized[];
  /** The right option's index. */
  answer: number;
}

export interface StarterLesson {
  key: string;
  title: Localized;
  /** Markdown with screenshots under /community/starter/. */
  body: Localized;
}

export interface StarterCourse {
  key: string;
  level: StarterLevel;
  title: Localized;
  summary: Localized;
  cover: string | null;
  lessons: StarterLesson[];
  /** The course's quiz, after its last lesson. */
  quiz: StarterQuiz[];
}

export const STARTER_LANGS: readonly StarterLang[] = ["en", "ar", "tr"];
