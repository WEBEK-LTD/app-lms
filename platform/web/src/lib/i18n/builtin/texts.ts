/**
 * 239.6 The three written dictionaries together (Arabic, Turkish and
 * French, about 0.9 MB as built), for ./index.ts alone, which loads them
 * with `await import()`: a module like this one stays in one file of the
 * server's code, where a plain import had the build copy it into every
 * group of routes that answers in a customer's language (8 copies).
 */
export { PAGE_TEXTS_AR, SERVER_MESSAGES_AR } from "./ar";
export { PAGE_TEXTS_FR, SERVER_MESSAGES_FR } from "./fr";
export { PAGE_TEXTS_TR, SERVER_MESSAGES_TR } from "./tr";
