import type { Collection } from "../types";
import { BOOK } from "./book";
import { LEARN } from "./learn";
import { MORE } from "./more";
import { MOVE } from "./move";
import { SCHOOL } from "./school";
import { SHOP } from "./shop";
import { SHOWROOM } from "./showroom";
import { STAY, STORIES } from "./stay";

/** 315 Every kind of entry of every app type, in the order the phone lists them. */
export const COLLECTIONS: readonly Collection[] = [...SHOP, ...LEARN, ...BOOK, ...MOVE, ...SCHOOL, ...STAY, ...SHOWROOM, ...STORIES, ...MORE];
