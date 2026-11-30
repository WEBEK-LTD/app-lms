import { afterAll, describe } from "vitest";
import { createPool } from "@/lib/data/mysql";
import { mysqlCommunityStore } from "@/lib/community/store/mysql";
import { starterSuite } from "./community-starter-suite";

/**
 * The starter content's import on MySQL or MariaDB (migration 0180), with
 * YALLAPP_TEST_DATABASE_URL: a database with the migrations applied that
 * this suite may empty (it deletes the community's members and content).
 */
const url = process.env.YALLAPP_TEST_DATABASE_URL;

describe.skipIf(!url)("starter content on MySQL", () => {
  const pool = createPool({ url: url!, ssl: "disabled" });
  afterAll(async () => {
    await pool.end();
  });
  starterSuite(async () => {
    for (const t of ["community_starter_items", "community_certificates", "community_lesson_progress", "community_course_access", "community_quiz_questions", "community_lessons", "community_courses", "community_point_events", "community_bookmarks", "community_replies", "community_votes", "community_question_tags", "community_answers", "community_questions", "community_tutorials", "community_tags"])
      await pool.query(`DELETE FROM \`${t}\``);
    await pool.query("DELETE FROM community_members");
    return mysqlCommunityStore(pool);
  });
});
