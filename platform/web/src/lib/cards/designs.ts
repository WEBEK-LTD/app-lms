/**
 * 306 The gift cards a shop chooses from, for every kind of shop and every
 * occasion. A card is A6, landscape. Its art is a picture without a word on it
 * (`public/gift-cards/<id>.jpg`, drawn by scripts/gift-cards/), so any
 * language goes on it; the customer's words, who signs, and the shop's logo
 * are written over it (print.ts). The ones without art are drawn in the shop's
 * own colour (`marks`).
 *
 * A new card: a line here, its art in scripts/gift-cards/art.mjs, its name in
 * i18n/dashboard/owner.ts; the app shows it with no update.
 */

export const CARD_GROUPS = ["simple", "premium", "flowers", "love", "birthday", "wedding", "baby", "thanks", "congrats", "graduation", "eid", "mother", "newyear", "gifts", "getwell", "sympathy"] as const;
export type CardGroup = (typeof CARD_GROUPS)[number];

/** A part of the page: left, top, width and height, each of 1. */
export type CardBox = readonly [number, number, number, number];

export interface CardMark {
  box: CardBox;
  /** The line's width in points; filled without it. */
  line?: number;
}

export interface CardDesign {
  id: string;
  group: CardGroup;
  /** Drawn in the shop's colour, with no picture: rectangles, filled, or a line round them. */
  marks?: readonly CardMark[];
  /** The words' colour, and the shop's name's. */
  ink: string;
  soft: string;
  /** Where the words go. */
  words: CardBox;
  /** Where the shop's logo goes; its name in place of it on a dark card. */
  foot: CardBox;
  dark?: boolean;
  /** The largest letters, in points. */
  most?: number;
}

/** A6 on its side, in points. */
export const CARD_PAGE = { width: 419.53, height: 297.64 };

/** A rectangle given in points. */
const mark = (left: number, top: number, width: number, height: number, line?: number): CardMark => ({
  box: [left / CARD_PAGE.width, top / CARD_PAGE.height, width / CARD_PAGE.width, height / CARD_PAGE.height],
  ...(line ? { line } : {}),
});
const { width: W, height: H } = CARD_PAGE;
/** Two short bars at each corner. */
const CORNERS = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [mark(x ? W - 20 - 44 : 20, y ? H - 20 - 2.4 : 20, 44, 2.4), mark(x ? W - 20 - 2.4 : 20, y ? H - 20 - 44 : 20, 2.4, 44)]));

const INK = "#1F1D2B";
const SOFT = "#6B6675";

/** The words to the right of a picture, to its left, or in the middle. */
const RIGHT: Pick<CardDesign, "words" | "foot"> = { words: [0.47, 0.12, 0.46, 0.62], foot: [0.55, 0.82, 0.3, 0.09] };
const LEFT: Pick<CardDesign, "words" | "foot"> = { words: [0.07, 0.12, 0.46, 0.62], foot: [0.15, 0.82, 0.3, 0.09] };
const MIDDLE: Pick<CardDesign, "words" | "foot"> = { words: [0.15, 0.17, 0.7, 0.52], foot: [0.35, 0.76, 0.3, 0.09] };
/** Above a picture that stands along the foot. */
const ABOVE: Pick<CardDesign, "words" | "foot"> = { words: [0.13, 0.07, 0.74, 0.4], foot: [0.37, 0.5, 0.26, 0.075] };

export const CARD_DESIGNS: readonly CardDesign[] = [
  { id: "frame", group: "simple", marks: [mark(14, 14, W - 28, H - 28, 1.6), mark(19, 19, W - 38, H - 38, 0.5)], ink: INK, soft: SOFT, words: [0.105, 0.115, 0.79, 0.635], foot: [0.35, 0.79, 0.3, 0.095] },
  { id: "clean", group: "simple", marks: [mark(W / 2 - 17, H * 0.75, 34, 1.6)], ink: INK, soft: SOFT, words: [0.12, 0.12, 0.76, 0.58], foot: [0.35, 0.8, 0.3, 0.1] },
  { id: "band", group: "simple", marks: [mark(0, 0, 40, H), mark(45, 0, 1.4, H)], ink: INK, soft: SOFT, words: [0.17, 0.12, 0.74, 0.6], foot: [0.39, 0.8, 0.3, 0.1] },
  { id: "corners", group: "simple", marks: CORNERS, ink: INK, soft: SOFT, words: [0.13, 0.14, 0.74, 0.58], foot: [0.35, 0.79, 0.3, 0.1] },
  { id: "olive", group: "simple", ink: INK, soft: SOFT, ...MIDDLE },
  { id: "cabana", group: "simple", ink: INK, soft: SOFT, words: [0.17, 0.17, 0.66, 0.5], foot: [0.36, 0.72, 0.28, 0.09] },

  { id: "deco", group: "premium", ink: "#F3E7CF", soft: "#D9BE8B", ...MIDDLE, dark: true },
  { id: "noir", group: "premium", ink: "#F6EFE2", soft: "#C8A76A", words: [0.14, 0.18, 0.72, 0.5], foot: [0.3, 0.75, 0.4, 0.08], dark: true },
  { id: "ivory-gold", group: "premium", ink: "#3A2F22", soft: "#8A6B3A", words: [0.17, 0.19, 0.66, 0.5], foot: [0.36, 0.735, 0.28, 0.085] },
  { id: "ginkgo", group: "premium", ink: "#F4EEDD", soft: "#D7BD84", words: [0.385, 0.14, 0.53, 0.58], foot: [0.45, 0.8, 0.4, 0.08], dark: true },
  { id: "burgundy", group: "premium", ink: "#F7E9DF", soft: "#DDB892", ...LEFT, dark: true },

  { id: "pink-roses", group: "flowers", ink: INK, soft: SOFT, ...RIGHT },
  { id: "white-lilies", group: "flowers", ink: INK, soft: SOFT, ...LEFT },
  { id: "botanical", group: "flowers", ink: "#33291F", soft: "#7A6A55", ...RIGHT },
  { id: "garden", group: "flowers", ink: INK, soft: SOFT, words: [0.5, 0.12, 0.43, 0.62], foot: [0.57, 0.82, 0.29, 0.09] },
  { id: "fuchsia", group: "flowers", ink: INK, soft: SOFT, ...LEFT },
  { id: "tulips", group: "flowers", ink: INK, soft: SOFT, words: [0.45, 0.12, 0.48, 0.62], foot: [0.54, 0.82, 0.3, 0.09] },
  { id: "meadow", group: "flowers", ink: INK, soft: SOFT, ...ABOVE },

  { id: "rose-heart", group: "love", ink: INK, soft: SOFT, words: [0.51, 0.12, 0.42, 0.62], foot: [0.57, 0.82, 0.3, 0.09] },
  { id: "red-roses", group: "love", ink: "#2A1518", soft: "#7C5257", ...LEFT },
  { id: "heart-line", group: "love", ink: "#3A1A1E", soft: "#8A5A5F", words: [0.29, 0.225, 0.42, 0.38], foot: [0.37, 0.885, 0.26, 0.075], most: 22 },
  { id: "paper-hearts", group: "love", ink: "#3A1A1E", soft: "#8A5A5F", words: [0.14, 0.4, 0.72, 0.38], foot: [0.36, 0.83, 0.28, 0.09] },
  { id: "love-letter", group: "love", ink: "#3A1A1E", soft: "#8A5A5F", words: [0.14, 0.15, 0.72, 0.5], foot: [0.12, 0.77, 0.28, 0.08] },

  { id: "balloons", group: "birthday", ink: INK, soft: SOFT, words: [0.44, 0.13, 0.48, 0.6], foot: [0.53, 0.81, 0.3, 0.09] },
  { id: "candles", group: "birthday", ink: INK, soft: SOFT, words: [0.12, 0.09, 0.76, 0.42], foot: [0.37, 0.53, 0.26, 0.07] },
  { id: "confetti", group: "birthday", ink: INK, soft: SOFT, words: [0.17, 0.2, 0.66, 0.48], foot: [0.36, 0.73, 0.28, 0.09] },
  { id: "bunting", group: "birthday", ink: INK, soft: SOFT, words: [0.14, 0.32, 0.72, 0.43], foot: [0.36, 0.8, 0.28, 0.09] },
  { id: "cake", group: "birthday", ink: "#2E1D16", soft: "#7B6257", ...LEFT },

  { id: "rings", group: "wedding", ink: "#33302A", soft: "#8A7750", words: [0.15, 0.38, 0.7, 0.36], foot: [0.36, 0.8, 0.28, 0.085] },
  { id: "eucalyptus", group: "wedding", ink: "#2C362E", soft: "#6C7D6D", words: [0.27, 0.23, 0.46, 0.42], foot: [0.37, 0.67, 0.26, 0.07], most: 22 },
  { id: "white-roses", group: "wedding", ink: "#2C362E", soft: "#6C7D6D", ...RIGHT },

  { id: "moon-blue", group: "baby", ink: "#24364A", soft: "#5D7388", words: [0.42, 0.15, 0.5, 0.55], foot: [0.53, 0.77, 0.28, 0.085] },
  { id: "moon-pink", group: "baby", ink: "#4A2A35", soft: "#8D6571", words: [0.42, 0.15, 0.5, 0.55], foot: [0.53, 0.77, 0.28, 0.085] },
  { id: "teddy", group: "baby", ink: "#3C2E22", soft: "#80694F", ...RIGHT },

  { id: "tulip-row", group: "thanks", ink: INK, soft: SOFT, ...ABOVE },
  { id: "kraft", group: "thanks", ink: "#2F2318", soft: "#5F4A35", words: [0.33, 0.15, 0.58, 0.55], foot: [0.48, 0.77, 0.28, 0.09] },
  { id: "blush-lilies", group: "thanks", ink: INK, soft: SOFT, ...LEFT },

  { id: "fireworks", group: "congrats", ink: "#FBF3E4", soft: "#E9C989", words: [0.14, 0.37, 0.72, 0.37], foot: [0.3, 0.79, 0.4, 0.08], dark: true },
  { id: "gold-rain", group: "congrats", ink: "#33291F", soft: "#8A6B3A", words: [0.14, 0.33, 0.72, 0.42], foot: [0.36, 0.8, 0.28, 0.09] },
  { id: "shapes", group: "congrats", ink: INK, soft: SOFT, words: [0.4, 0.13, 0.52, 0.6], foot: [0.51, 0.81, 0.3, 0.09] },

  { id: "cap-navy", group: "graduation", ink: "#F6F0E2", soft: "#D9BE8B", words: [0.46, 0.15, 0.46, 0.55], foot: [0.48, 0.79, 0.4, 0.08], dark: true },
  { id: "cap-light", group: "graduation", ink: "#1F2A3A", soft: "#5D6A7C", words: [0.14, 0.4, 0.72, 0.36], foot: [0.36, 0.81, 0.28, 0.085] },

  { id: "lanterns", group: "eid", ink: "#F8F0DD", soft: "#E3C27E", words: [0.43, 0.17, 0.49, 0.54], foot: [0.475, 0.79, 0.4, 0.08], dark: true },
  { id: "eid-star", group: "eid", ink: "#17362F", soft: "#5F7B6F", words: [0.36, 0.14, 0.55, 0.58], foot: [0.49, 0.8, 0.29, 0.09] },
  { id: "crescents", group: "eid", ink: "#33291F", soft: "#8A6B3A", words: [0.15, 0.37, 0.7, 0.38], foot: [0.36, 0.8, 0.28, 0.09] },
  { id: "domes", group: "eid", ink: "#4A2719", soft: "#8D5F47", words: [0.13, 0.09, 0.74, 0.42], foot: [0.37, 0.53, 0.26, 0.07] },

  { id: "soft-pink", group: "mother", ink: "#3F2A30", soft: "#8D6A74", ...RIGHT },
  { id: "carnations", group: "mother", ink: "#3F2A30", soft: "#8D6A74", words: [0.1, 0.14, 0.56, 0.58], foot: [0.23, 0.79, 0.3, 0.09] },

  { id: "pine", group: "newyear", ink: "#22302A", soft: "#66776D", ...MIDDLE },
  { id: "midnight", group: "newyear", ink: "#FBF3E4", soft: "#E3C27E", words: [0.2, 0.19, 0.6, 0.41], foot: [0.3, 0.64, 0.4, 0.075], dark: true },

  { id: "ribbon", group: "gifts", ink: INK, soft: SOFT, words: [0.38, 0.14, 0.54, 0.58], foot: [0.5, 0.8, 0.3, 0.09] },
  { id: "gift-boxes", group: "gifts", ink: INK, soft: SOFT, words: [0.12, 0.08, 0.76, 0.41], foot: [0.37, 0.51, 0.26, 0.07] },
  { id: "terrazzo", group: "gifts", ink: INK, soft: SOFT, words: [0.18, 0.19, 0.64, 0.47], foot: [0.36, 0.7, 0.28, 0.09] },

  { id: "daisies", group: "getwell", ink: INK, soft: SOFT, words: [0.44, 0.13, 0.48, 0.6], foot: [0.53, 0.81, 0.3, 0.09] },
  { id: "fruit", group: "getwell", ink: INK, soft: SOFT, ...LEFT },

  { id: "still-lilies", group: "sympathy", ink: "#33363A", soft: "#777B80", ...LEFT },
  { id: "one-branch", group: "sympathy", ink: "#33363A", soft: "#777B80", ...MIDDLE },
];

/** The card every shop had before there was a choice. */
export const DEFAULT_CARD = "frame";

export const cardDesign = (id: string | null | undefined): CardDesign | null => CARD_DESIGNS.find((d) => d.id === id) ?? null;

/** Where a card's art stands on the website, and its small picture for a phone's list. */
export const cardArt = (id: string) => `/gift-cards/${id}.jpg`;
export const cardPreview = (id: string) => `/gift-cards/small/${id}.webp`;
