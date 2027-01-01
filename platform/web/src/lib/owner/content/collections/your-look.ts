import type { Collection } from "../types";
import { CHOICES, DESIGN_COLLECTIONS } from "./your-look-design";
import { FIGMA_COLLECTIONS } from "./your-look-figma";
import { draftMark } from "./your-look-kit";
import { LANGUAGE_COLLECTIONS } from "./your-look-languages";
import { MORE_COLLECTIONS } from "./your-look-more";
import { PAGES_COLLECTIONS } from "./your-look-pages";
import { SETUP_COLLECTIONS } from "./your-look-setup";

/** 326 The app's look, its source, languages and protection, in Yallapp Business. */
export const YOUR_LOOK: readonly Collection[] = [...SETUP_COLLECTIONS, ...[...DESIGN_COLLECTIONS, ...PAGES_COLLECTIONS, ...FIGMA_COLLECTIONS, ...LANGUAGE_COLLECTIONS].map((x) => ({ ...x, mark: draftMark })), ...MORE_COLLECTIONS, ...CHOICES];
