import type { AdminArea } from "../types";
import { releases, releaseSays } from "./app-versions";
import { bot, botSays, botUnmatched } from "./bot-dictionary";
import { demoSays, demos } from "./demo-apps";
import { designs, designSays } from "./design-catalog";
import { liveActivity, liveSays } from "./live-card";
import { reviews, reviewSays, reviewsPreview } from "./site-reviews";

/** 326 Admin › Content: the website's live activity and reviews, the demo apps, the designs, the bot's words, and the plugins' versions. */
export const releasesArea: AdminArea = {
  collections: [liveActivity, reviews, reviewsPreview, demos, designs, bot, botUnmatched, releases],
  says: [...liveSays, ...reviewSays, ...demoSays, ...designSays, ...botSays, ...releaseSays],
  pages: { "live-activity": "live-activity", reviews: "reviews", demos: "demos", designs: "designs", bot: "bot", "bot/unmatched": "bot-unmatched", releases: "releases" },
};
