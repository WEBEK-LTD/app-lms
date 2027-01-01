import type { Collection } from "../types";
import { CHAT } from "./your-people-chat";
import { NOTIFY } from "./your-people-notify";
import { SIGN_IN } from "./your-people-signin";
import { STATS } from "./your-people-stats";
import { STORE } from "./your-people-store";
import { REALTY } from "./your-realty";

/** 326 How the app's people sign in, hear from it, write to it and pay in it, its numbers, and a real estate office's settings and files, in Yallapp Business. */
export const YOUR_PEOPLE: readonly Collection[] = [...NOTIFY, ...SIGN_IN, ...CHAT, ...STATS, ...STORE, ...REALTY];
