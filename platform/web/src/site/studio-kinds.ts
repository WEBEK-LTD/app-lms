import type { IconName } from "@/components/icon-names";
import { messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { PUBLIC_KINDS } from "@/lib/app/kinds";
import type { StudioDemoId } from "@/lib/demo/constants";
import type { AppScreen } from "@/lib/marketing";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";
import { shownScreen, STORIES } from "./story/stories";
import { demoHref } from "./story/templates";
import { storyPath, type StoryId } from "./story/types";

/** A kind of app only Studio makes, as Yallapp Studio's page shows it. */
export interface StudioKindCard {
  id: string;
  icon: IconName;
  title: string;
  text: string;
  screen: AppScreen;
  href: string;
  /** Where it leads: its story, or its demo where it has none. */
  way: "story" | "demo";
}

/**
 * 299.10 The kinds of app only Studio makes, from the registry
 * (lib/app/kinds.ts), each with its demo's screen and the way on. The live
 * taxi map is told with rides, and the community waits for its switch
 * (lib/switches.ts): tests/unit/phase299-studio-kinds.test.ts fails for any
 * other kind that has no words here.
 */
export function studioKindCards(lang: Lang): StudioKindCard[] {
  const m = messagesFor(lang).studio;
  const story = (id: StoryId) => ({ href: localePath(lang, storyPath(id)), way: "story" as const });
  const demo = (id: StudioDemoId) => ({ href: demoHref(lang, id), way: "demo" as const });
  // 130.49 Each kind's demo as it is now, its Signature look A.
  const cards: Record<string, Omit<StudioKindCard, "id" | "icon">> = {
    delivery: { title: m.deliveryTitle, text: m.deliveryText, screen: "sahm-job", ...story("delivery") },
    food: { title: m.foodTitle, text: m.foodText, screen: "sofra-home", ...story("multi-vendor") },
    marketplace: { title: m.vendorsTitle, text: m.vendorsText, screen: "zad-home", ...story("multi-vendor") },
    rides: { title: m.ridesTitle, text: m.ridesText, screen: "lamha-home", ...story("rides") },
    school: { title: m.schoolTitle, text: m.schoolText, screen: "nakhla-home", ...story("school") },
    instructors: { title: m.academyTitle, text: m.academyText, screen: "rawaq-home", ...demo("instructors") },
    travel: { title: m.travelTitle, text: m.travelText, screen: "safra-explore", ...demo("travel") },
    car_showroom: { title: m.showroomTitle, text: m.showroomText, screen: shownScreen(STORIES["car-showroom"], lang, "showroom-majd-home"), ...story("car-showroom") },
    realty: { title: m.realtyTitle, text: m.realtyText, screen: "realty-nasma-home", ...demo("realty") },
  };
  return PUBLIC_KINDS.filter((kind) => STUDIO_ONLY_KINDS.has(kind.id) && cards[kind.id]).flatMap((kind) => {
    const card = { id: kind.id, icon: kind.marketing.icon, ...cards[kind.id]! };
    // 113 A university is a school project of its own, and a part of the school's story.
    return kind.id === "school" ? [card, { ...card, id: "university", icon: "workspace_premium", title: m.universityTitle, text: m.universityText, screen: "school-sig-b-home" }] : [card];
  });
}
