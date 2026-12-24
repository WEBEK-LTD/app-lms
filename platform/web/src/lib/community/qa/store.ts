import type { BookmarkKind, CommunityLang, ContentStatus, SectionKind, TutorialKind, TutorialLevel, VoteKind, VoteValue } from "./types";

/**
 * 231 The Q&A and tutorials' storage (area B): kept in memory for tests
 * and the e2e server, in the database otherwise (the community_* tables of
 * lib/db/community-schema.ts). Dates are Date; ids are strings (UUIDs).
 */

export interface SectionRecord {
  id: string;
  kind: SectionKind;
  slug: string;
  names: Record<CommunityLang, string>;
  /** A Material Symbols Rounded name. */
  icon: string;
  position: number;
}

export interface TagRecord {
  id: string;
  slug: string;
  name: string;
}

export interface QuestionRecord {
  id: string;
  slug: string;
  sectionId: string;
  tagIds: string[];
  title: string;
  body: string;
  authorId: string;
  status: ContentStatus;
  /** The language it is written in. */
  language: CommunityLang;
  viewCount: number;
  /** Published answers only. */
  answerCount: number;
  score: number;
  acceptedAnswerId: string | null;
  createdAt: Date;
  updatedAt: Date;
  /** Asked, answered or replied to last. */
  lastActivityAt: Date;
}

export interface AnswerRecord {
  id: string;
  questionId: string;
  body: string;
  authorId: string;
  status: ContentStatus;
  official: boolean;
  score: number;
  /** Published replies only. */
  replyCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReplyRecord {
  id: string;
  answerId: string;
  body: string;
  authorId: string;
  status: ContentStatus;
  createdAt: Date;
}

export interface TutorialRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  kind: TutorialKind;
  sectionId: string;
  level: TutorialLevel;
  language: CommunityLang;
  body: string;
  videoUrl: string | null;
  durationSeconds: number;
  coverUrl: string | null;
  tags: string[];
  authorId: string;
  official: boolean;
  status: ContentStatus;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export type PointReason = "answer_accepted" | "answer_upvoted" | "answer_downvoted" | "question_upvoted" | "question_downvoted" | "tutorial_published" | "accepted_an_answer";

export interface PointEvent {
  id: string;
  memberId: string;
  reason: PointReason;
  points: number;
  /** What earned it (an answer's or question's id), so taking a vote back takes its points back. */
  ref: string;
  createdAt: Date;
}

export type QuestionOrder = "newest" | "active" | "votes";

export interface QuestionFilter {
  statuses?: readonly ContentStatus[];
  /** A member's own questions also when not published yet. */
  orAuthorId?: string | null;
  sectionIds?: readonly string[];
  tagId?: string;
  authorIds?: readonly string[];
  /** 231 Questions this member has a published answer on (their profile's Answers). */
  answeredBy?: string;
  language?: CommunityLang;
  unanswered?: boolean;
  /** With an accepted answer. */
  answered?: boolean;
  /** With a published official answer. */
  official?: boolean;
  since?: Date;
  ids?: readonly string[];
  /** Every word in the title or body (lower case, already split). */
  words?: readonly string[];
  /** 285.8 At least one of these words in the title or body. */
  anyWords?: readonly string[];
  excludeAuthorIds?: readonly string[];
}

export interface TutorialFilter {
  statuses?: readonly ContentStatus[];
  sectionId?: string;
  level?: TutorialLevel;
  language?: CommunityLang;
  kind?: TutorialKind;
  authorId?: string;
  ids?: readonly string[];
  words?: readonly string[];
  /** 285.8 At least one of these words in the title, summary or body. */
  anyWords?: readonly string[];
}

export interface QaStore {
  // Sections and tags
  listSections(kind: SectionKind): Promise<SectionRecord[]>;
  /** Adds the section, or renames the one with its kind and address. */
  upsertSection(section: SectionRecord): Promise<void>;
  followedSectionIds(memberId: string): Promise<string[]>;
  setSectionFollow(memberId: string, sectionId: string, on: boolean, now: Date): Promise<void>;
  listTags(filter?: { ids?: readonly string[]; slugs?: readonly string[]; prefix?: string; limit?: number }): Promise<TagRecord[]>;
  /** The tag with this address, made when there is none. */
  ensureTag(slug: string, name: string, now: Date): Promise<TagRecord>;
  /** Published questions by section id or by tag id, or published tutorials by section id. */
  counts(of: "questionSections" | "tags" | "tutorialSections"): Promise<Record<string, number>>;
  /** 285.8 The published questions in one read: how many, how many without an answer, how many asked since then. */
  questionFigures(since: Date): Promise<{ all: number; unanswered: number; since: number }>;

  // Questions
  /** Made with its address, or the address with "-2", "-3"… when taken. */
  createQuestion(q: QuestionRecord): Promise<QuestionRecord>;
  getQuestion(id: string): Promise<QuestionRecord | null>;
  getQuestionBySlug(slug: string): Promise<QuestionRecord | null>;
  updateQuestion(id: string, patch: Partial<Omit<QuestionRecord, "id">>): Promise<void>;
  /** Adds `by` to its published answers (negative to take one off), never below 0. */
  addAnswerCount(id: string, by: number, lastActivityAt: Date | null): Promise<void>;
  listQuestions(filter: QuestionFilter, order: QuestionOrder, page: { offset: number; limit: number }): Promise<QuestionRecord[]>;
  countQuestions(filter: QuestionFilter): Promise<number>;
  /** Those of these questions with a published official answer. */
  withOfficialAnswer(questionIds: readonly string[]): Promise<string[]>;
  addQuestionView(id: string): Promise<void>;

  // Answers and replies
  createAnswer(a: AnswerRecord): Promise<AnswerRecord>;
  getAnswer(id: string): Promise<AnswerRecord | null>;
  updateAnswer(id: string, patch: Partial<Omit<AnswerRecord, "id">>): Promise<void>;
  addReplyCount(id: string, by: number): Promise<void>;
  /** Oldest first. */
  listAnswers(questionIds: readonly string[], filter?: { statuses?: readonly ContentStatus[]; orAuthorId?: string | null }): Promise<AnswerRecord[]>;
  countAnswers(filter: { authorId: string; statuses?: readonly ContentStatus[]; accepted?: boolean }): Promise<number>;
  /** 285.8 These members' published answers that were accepted, by member id (none: missing). */
  acceptedAnswersOf(memberIds: readonly string[]): Promise<Record<string, number>>;
  /** A member's last answers, newest first, whatever their status. */
  answersBy(authorId: string, limit: number): Promise<AnswerRecord[]>;
  createReply(r: ReplyRecord): Promise<ReplyRecord>;
  getReply(id: string): Promise<ReplyRecord | null>;
  updateReply(id: string, patch: Partial<Omit<ReplyRecord, "id">>): Promise<void>;
  /** Oldest first. */
  listReplies(answerIds: readonly string[], filter?: { statuses?: readonly ContentStatus[]; orAuthorId?: string | null }): Promise<ReplyRecord[]>;

  // Votes and bookmarks
  getVote(memberId: string, kind: VoteKind, targetId: string): Promise<VoteValue>;
  /**
   * Sets the member's vote (0 takes it back) and moves the post's score by
   * the change, as one step: parallel votes neither double-count nor write
   * a stale score. The previous vote and the score now.
   */
  castVote(memberId: string, kind: VoteKind, targetId: string, value: VoteValue, now: Date): Promise<{ before: VoteValue; score: number }>;
  votesOf(memberId: string, kind: VoteKind, targetIds: readonly string[]): Promise<Record<string, VoteValue>>;
  setBookmark(memberId: string, kind: BookmarkKind, targetId: string, on: boolean, now: Date): Promise<void>;
  /** The member's saved ones of this kind (of these, when given), the last saved first. */
  bookmarksOf(memberId: string, kind: BookmarkKind, targetIds?: readonly string[]): Promise<string[]>;

  // Tutorials
  /** Made with its address, or the address with "-2", "-3"… when taken. */
  createTutorial(t: TutorialRecord): Promise<TutorialRecord>;
  getTutorial(id: string): Promise<TutorialRecord | null>;
  getTutorialBySlug(slug: string): Promise<TutorialRecord | null>;
  updateTutorial(id: string, patch: Partial<Omit<TutorialRecord, "id">>): Promise<void>;
  /** Newest published first. */
  listTutorials(filter: TutorialFilter, page: { offset: number; limit: number }): Promise<TutorialRecord[]>;
  countTutorials(filter: TutorialFilter): Promise<number>;
  addTutorialView(id: string): Promise<void>;

  // Points
  /** Records the event once per member, reason and ref (a second is ignored); whether it was recorded. */
  addPoints(e: PointEvent): Promise<boolean>;
  /** Takes back the points this reason gave for this ref (a vote taken back). */
  removePoints(memberId: string, reason: PointReason, ref: string): Promise<number>;
  pointsOf(memberIds: readonly string[]): Promise<Record<string, number>>;
  /** Points earned since a date by this community's members, the most first (only those above 0). */
  topEarners(since: Date, limit: number): Promise<{ memberId: string; points: number }[]>;
  /** The member's last question, answer or reply. */
  lastActivityOf(memberId: string): Promise<Date | null>;
}
