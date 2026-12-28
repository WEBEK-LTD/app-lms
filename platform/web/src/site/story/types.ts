/**
 * The Studio story pages (/yallapp-studio/<story>): one long page per
 * Studio bundle that tells a day with the apps, explains every part of
 * them, compares them with the companies that make such apps and shows the
 * Studio plans. The words are in src/content/stories/<lang>.ts; the shape
 * (icons, screens, photos, numbers) is in ./stories.ts, item by item.
 */

export const STORY_IDS = ["school", "rides", "delivery", "multi-vendor", "academy", "flowers", "clothes", "beauty", "kids", "toys", "decor", "crochet", "furniture", "electronics", "mobiles", "computers", "car-showroom", "fashion-boutiques"] as const;
export type StoryId = (typeof STORY_IDS)[number];

export function isStoryId(value: string): value is StoryId {
  return (STORY_IDS as readonly string[]).includes(value);
}

/** A story page's English path. */
export function storyPath(id: StoryId): string {
  return `/yallapp-studio/${id}`;
}

export function storyParams(): { story: StoryId }[] {
  return STORY_IDS.map((story) => ({ story }));
}

/** A notification as the phone shows it, in the app's own words. */
export interface PushText {
  app: string;
  title: string;
  body: string;
}

/** One scene of the story, at its time of day. */
export interface ChapterText {
  time: string;
  kicker: string;
  title: string;
  text: string;
  push?: PushText;
  /**
   * 299.10 What the phone beside it shows, where that isn't what the text
   * tells (another of the shop's products): its caption and its picture's
   * description. The Arabic page has other pictures in places, and its own words for them.
   */
  shown?: string;
}

/** One app or one side of the system, explained in full. */
export interface SystemText {
  /** "Student", "Driver app". */
  name: string;
  title: string;
  text: string;
  /** [title, what it does], one per feature icon in ./stories.ts. */
  features: [string, string][];
}

/** Everything a story page says, in one language. */
export interface StoryText {
  /** Its name in links and the breadcrumb ("School app"). */
  navName: string;
  metaTitle: string;
  metaDescription: string;
  /** One line for cards and the share image. */
  summary: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** Who is who in the story, and that the screens are the demo's. */
  cast: string;
  chapters: ChapterText[];
  interlude: { quote: string; text: string };
  statsTitle: string;
  /** One label per number in ./stories.ts. */
  stats: string[];
  systemsTitle: string;
  systemsText: string;
  systems: SystemText[];
  bundleTitle: string;
  bundleText: string;
  /** [name, who uses it], one per bundle node. */
  bundleNodes: [string, string][];
  /** What travels between the apps, as short lines. */
  bundleFlows: string[];
  compareTitle: string;
  compareText: string;
  finale: { title: string; text: string };
  /** Each photo slot's description, by its name. */
  photos: Record<string, string>;
}

/** The words every story page shares, in one language. */
export interface StoryUi {
  studio: string;
  tryDemo: string;
  seePlans: string;
  /** 299.10 Under the first buttons and above the plans: the app is designed and tried before a plan is chosen. */
  designFirst: string;
  readStory: string;
  scroll: string;
  chapter: string;
  inTheApp: string;
  everything: string;
  realScreen: string;
  plansTitle: string;
  plansText: string;
  allPlans: string;
  /**
   * 299.10 Which plan the story's app needs (./plan.ts): it works on any, or
   * needs {plan} ({unit}: what its {price} is for, "none" when it has none),
   * the plan for the whole design ({more}: "yes" with more languages too),
   * and the mark on that plan's card.
   */
  planAny: string;
  planNeeds: string;
  planWhole: string;
  planMark: string;
  compareLabel: string;
  compareChecked: string;
  compareSources: string;
  compareRows: { kind: string; apps: string; ownName: string; pricing: string; published: string; arabic: string };
  yallapp: string;
  agency: string;
  creditsTitle: string;
  creditsText: string;
  creditsNone: string;
  photoBy: string;
  photoSource: string;
  /** 299.10 Before what a scene's phone shows (`ChapterText.shown`). */
  onScreen: string;
  otherStories: string;
  /** 299.10 The button over the stories further from this one, and the way on from a story. */
  moreStories: string;
  allStories: string;
  howItWorks: string;
  compareKinds: string;
  /** 299.10 To the story's designs on Studio Market (./templates.ts): an app's ({brand}), its one template, or the car showrooms'. */
  templatesOf: string;
  templateOf: string;
  templatesOfKind: string;
  demoTitle: string;
  demoText: string;
  solutionLink: string;
  /** The stories' section on the Yallapp Studio page, and the link on a solution page. */
  fromStudioTitle: string;
  fromStudioText: string;
  storyOfThis: string;
  /** A notification's time: "now". */
  now: string;
  /**
   * 266 A story with no demo app to try: the hero's button and its band
   * start a project in Studio instead, and the hero says its screens are
   * the app's own (278 also a story whose screens are several templates',
   * the car showroom's, which now has its demo).
   */
  startApp: string;
  startTitle: string;
  startText: string;
  realScreenApp: string;
  /** 299.10 A number's unit ({count}) under "what it adds up to". */
  units: Record<StatUnit, string>;
  /** The words in the drawn pictures. */
  art: StoryArtText;
}

/** 299.10 What a number in ./stories.ts is of, when it isn't a plain count or a percentage. */
export type StatUnit = "seconds" | "minutes" | "hours";

export interface StoryArtText {
  gate: string;
  gateNote: string;
  present: string;
  late: string;
  absent: string;
  fareParts: [string, string, string, string];
  priceWays: [string, string, string];
  newRide: string;
  secondsLeft: string;
  accept: string;
  running: string;
  runningNote: string;
  /** 299.10 The sums and units on the drawn cards, as each language writes them. */
  lateBy: string;
  weighed: string;
  estimate: string;
  perKg: string;
  weight: string;
  kiloPrice: string;
  estimatePrice: string;
  liveMap: string;
  /** Five first names in the drawn class register. */
  registerNames: [string, string, string, string, string];
  /** 131.40 The flower shop's drawn cards: the day and slot, the flash sale, the card and the fee. */
  when: string;
  today: string;
  todayClosed: string;
  tomorrow: string;
  pickDate: string;
  slotFull: string;
  flashSale: string;
  flashItem: string;
  onlyLeft: string;
  cardTo: string;
  cardFrom: string;
  /** The card's words with their quotation marks, as each language writes them. */
  cardMessage: string;
  cardOccasion: string;
  codeApplied: string;
  feeTitle: string;
  feeParts: [string, string, string, string];
  /**
   * 266 The car showroom's drawn cards: a test drive's free times, a
   * rental's price and deposit, a car offered with its photos and the
   * showroom's offer, and a question answered.
   */
  driveTitle: string;
  driveDay: string;
  driveTaken: string;
  driveNote: string;
  /** The rental's lines: 3 days' rent, insurance, the total, the deposit paid in the app, at pick-up, the security deposit and due now. */
  rentParts: [string, string, string, string, string, string, string];
  rentHeld: string;
  sellTitle: string;
  sellCar: string;
  sellPhotos: string;
  sellOffer: string;
  askKind: string;
  askQuestion: string;
  askReply: string;
  askFrom: string;
}

export interface StoryCopy {
  ui: StoryUi;
  stories: Record<StoryId, StoryText>;
}
