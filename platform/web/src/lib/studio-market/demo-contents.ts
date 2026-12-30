import { STORE_LOOKS_OPEN } from "../studio/store-looks-open";
import type { PhoneContent } from "./phone-contents";

/**
 * 295.9 What Yallapp's templates show in the market's phones: the products,
 * courses, hotels, sales of the demo each is made from, as its app lists
 * them, in the three languages, and Maarad's own. Recorded by
 * tests/unit/phase295-phone-contents.test.ts, which fails when a demo or a
 * template's pages no longer give the same and says how to record them
 * again; never edited by hand. Read by the market's pages alone, on the
 * server, each file when it is asked for.
 */
const FILES: Readonly<Record<string, () => Promise<{ default: unknown }>>> = {
  delivery: () => import("./demo-contents/delivery.json"),
  food: () => import("./demo-contents/food.json"),
  marketplace: () => import("./demo-contents/marketplace.json"),
  rides: () => import("./demo-contents/rides.json"),
  taxi: () => import("./demo-contents/taxi.json"),
  school: () => import("./demo-contents/school.json"),
  instructors: () => import("./demo-contents/instructors.json"),
  travel: () => import("./demo-contents/travel.json"),
  car_showroom: () => import("./demo-contents/car_showroom.json"),
  realty: () => import("./demo-contents/realty.json"),
  premium_academy: () => import("./demo-contents/premium_academy.json"),
  flowers: () => import("./demo-contents/flowers.json"),
  clothes: () => import("./demo-contents/clothes.json"),
  clothes_maarad: () => import("./demo-contents/clothes_maarad.json"),
  // 311 The seven store looks', once they open.
  ...(STORE_LOOKS_OPEN ? { clothes_looks: () => import("./demo-contents/clothes_looks.json") } : {}),
  beauty: () => import("./demo-contents/beauty.json"),
  kids: () => import("./demo-contents/kids.json"),
  toys: () => import("./demo-contents/toys.json"),
  decor: () => import("./demo-contents/decor.json"),
  crochet: () => import("./demo-contents/crochet.json"),
  furniture: () => import("./demo-contents/furniture.json"),
  electronics: () => import("./demo-contents/electronics.json"),
  mobiles: () => import("./demo-contents/mobiles.json"),
  computers: () => import("./demo-contents/computers.json"),
};

/** Whose contents are recorded (house.ts `houseContent`). */
export const DEMO_CONTENTS: readonly string[] = Object.keys(FILES);

/** A demo's content in a language, or in English for one its templates aren't in; null for one that isn't recorded. */
export async function demoContent(key: string, lang: string): Promise<PhoneContent | null> {
  const recorded = (await FILES[key]?.())?.default as Partial<Record<string, PhoneContent>> | undefined;
  return recorded?.[lang] ?? recorded?.en ?? null;
}
