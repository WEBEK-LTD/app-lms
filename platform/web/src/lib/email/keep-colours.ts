/**
 * 301.13 The `color-scheme` every email says in its head. Gmail's apps turn
 * an email's colours around at night by themselves (a dark band became light
 * and the logo on it couldn't be seen) unless the email says exactly this;
 * "light" or "light dark" don't stop it. A mail app that reads an email's own
 * night colours (Apple Mail) still takes them from its styles
 * (`:root{color-scheme:light dark}` and `prefers-color-scheme`).
 */
export const KEEP_COLOURS = "light only";
