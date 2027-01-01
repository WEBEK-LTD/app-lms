import type { Collection } from "../types";
import { BOOK } from "./book";
import { LEARN } from "./learn";
import { MORE } from "./more";
import { MOVE } from "./move";
import { SCHOOL } from "./school";
import { SHOP } from "./shop";
import { SHOWROOM } from "./showroom";
import { STAY, STORIES } from "./stay";
import { YOUR_LOOK } from "./your-look";
import { YOUR_STUDIO } from "./your-studio";
import { YOUR_PEOPLE } from "./your-people";
import { YOUR_PUBLISHING } from "./your-publishing";
import { YOUR_ACCOUNT } from "./your-account";
import { YOUR_HELP } from "./your-help";

/** 315 Every kind of entry of every app type, in the order the phone lists them. */
export const COLLECTIONS: readonly Collection[] = [...SHOP, ...LEARN, ...BOOK, ...MOVE, ...SCHOOL, ...STAY, ...SHOWROOM, ...STORIES, ...MORE, ...YOUR_LOOK, ...YOUR_STUDIO, ...YOUR_PEOPLE, ...YOUR_PUBLISHING, ...YOUR_ACCOUNT, ...YOUR_HELP];
