import type { Collection } from "../types";
import { articles, articleSections, articleSettings } from "./learn-articles";
import { courseBundles, courseCategories, courseCoupons, courseCurrency, courseDownloads, coursePoints, learningPaths } from "./learn-catalog";
import { courseQuestions, courseReviews, questionAnswers } from "./learn-community";
import { courseReportPages, courses, coursesToReview } from "./learn-courses";
import { courseBank, courseSections, sectionItems } from "./learn-sections";
import { courseCohorts, courseLeaderboard, courseStudents, courseSubmissions, submissions } from "./learn-students";
import { applicationsSetting, teacherApplications, teachers, teacherStatements } from "./learn-teachers";
import { importOf } from "./imports";

/** 315 Academies (also with many teachers) and the articles written in Yallapp. */
export const LEARN: readonly Collection[] = [
  courses,
  courseSections,
  sectionItems,
  courseBank,
  courseStudents,
  courseSubmissions,
  courseReportPages,
  courseLeaderboard,
  courseCohorts,
  courseCategories,
  importOf("courses-import", "courses", "catalog"),
  courseBundles,
  learningPaths,
  courseCoupons,
  teachers,
  teacherStatements,
  submissions,
  courseQuestions,
  questionAnswers,
  courseReviews,
  coursesToReview,
  teacherApplications,
  courseCurrency,
  coursePoints,
  courseDownloads,
  applicationsSetting,
  articles,
  articleSections,
  articleSettings,
];
