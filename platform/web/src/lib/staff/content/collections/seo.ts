import type { AdminArea } from "../types";
import { audit, links, speed } from "./seo-audit";
import { changes } from "./seo-changes";
import { overview } from "./seo-overview";
import { pages, pageTexts } from "./seo-pages";
import { redirects, redirectSuggestions } from "./seo-redirects";
import { NOTE_SAYS } from "./seo-says";
import { competitors, keywords, rankings, search } from "./seo-search";

/** 326 Admin › SEO: the website's pages, its tabs as entries of the menu (its settings: seo-settings.ts). */
export const seoArea: AdminArea = {
  collections: [overview, pages, pageTexts, audit, links, speed, rankings, search, keywords, redirects, redirectSuggestions, changes, competitors],
  says: NOTE_SAYS,
  pages: {
    seo: "seo",
    "seo/pages": "seo-pages",
    "seo/pages/edit": "seo-pages",
    "seo/audit": "seo-audit",
    "seo/links": "seo-links",
    "seo/speed": "seo-speed",
    "seo/rankings": "seo-rankings",
    "seo/keywords": "seo-keywords",
    "seo/redirects": "seo-redirects",
    "seo/changes": "seo-changes",
    "seo/competitors": "seo-competitors",
  },
};
