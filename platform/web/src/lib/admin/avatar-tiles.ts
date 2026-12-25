/**
 * The soft tiles behind a client's initials (the same in both themes, with
 * dark text), by `avatarTone` (command-centre.ts). 295.16 In a file of their
 * own: a page on the server can't read a value out of a "use client" file,
 * and the clients' tiles in Admin had no colour.
 */
export const AVATAR_TILE: Record<1 | 2 | 3 | 4 | 5, string> = { 1: "bg-tile-1", 2: "bg-tile-2", 3: "bg-tile-3", 4: "bg-tile-4", 5: "bg-tile-5" };
