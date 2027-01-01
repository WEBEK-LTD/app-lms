import type { Metadata } from "next";
import type { DashKey } from "@/i18n/dashboard";
import { KINDS, kindById } from "@/lib/app/kinds";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import { platformDefinitions } from "@/lib/hosted/connectors/registry";
import { STUDIO_ONLY_KINDS, studioSourcesFor } from "@/lib/studio/section";
import { premiumAcademyChoice } from "@/lib/studio/new-choices";
import { SECTION_DEMOS, SHOP_SECTIONS, shopTypesIn, shopTypeTemplate } from "@/lib/studio/shop-types";
import { isStoreTemplateDemo } from "@/lib/demo/constants";
import { mainTemplateOf } from "@/lib/studio/demo-designs";
import { appTypeOn, getSwitches } from "@/lib/switches";
import { StudioScreen } from "../chrome";
import { NewProjectForm, type KindChoice, type ShopSectionChoice } from "./form";
import { sampleEntries } from "@/lib/studio/sample-entries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await dashboardText();
  return { title: t("studio.newProject") };
}
export const dynamic = "force-dynamic";

const ERRORS: Record<string, DashKey> = {
  kind: "studio.errKind",
  limit: "studio.errLimit",
  unavailable: "studio.errUnavailable",
};

/** 103R.3 A new Studio project in three steps: what it is, where its content comes from, and how its home starts. */
export default async function NewStudioProjectPage({ searchParams }: PageProps<"/studio/new">) {
  const context = await requireClient("apps");
  const { t, k, lang, dir } = await dashboardText();
  const store = await getStore();
  const switches = await getSwitches(store);
  // 323 The kinds only Studio offers say so where there is another editor.
  const regular = await mayUseRegularEditor(store, context.client, context.apps);
  const query = await searchParams;
  const platforms = platformDefinitions();
  const choiceOf = (kind: (typeof KINDS)[number]): KindChoice => ({
    id: kind.id,
    name: k(kind.name),
    icon: kind.icon,
    sources: studioSourcesFor(kind).map((source) => ({
      value: source,
      label:
        source === "platform"
          ? platforms
              .filter((p) => p.appType === kind.engine)
              .map((p) => p.name)
              .join(" · ")
          : t(({ catalog: "studio.srcCatalog", wordpress: "studio.srcWordpress", shopify: "studio.srcShopify", custom_api: "studio.srcApi" } as const)[source]),
      short: source === "catalog" ? t("studio.srcCatalogShort") : null,
    })),
  });
  const offered = KINDS.filter((kind) => appTypeOn(switches, kind.engine, null));
  // 104 Kinds only Studio offers; the ones still being made show as soon.
  const delivery = kindById("delivery");
  const food = kindById("food");
  const marketplace = kindById("marketplace");
  const ridesKind = kindById("rides");
  const taxi = kindById("taxi");
  const instructors = kindById("instructors");
  const school = kindById("school");
  const travel = kindById("travel");
  const community = kindById("community");
  const showroom = kindById("car_showroom");
  const realty = kindById("realty");
  const academy = kindById("academy");
  // 124.6 The premium academy: an academy with its template for the whole project already chosen (step 3 still offers the others).
  const premium = academy && offered.includes(academy) ? premiumAcademyChoice(choiceOf(academy), t("studio.tpl_academy_premium"), t("studio.kindPremiumAcademyText")) : null;
  const studioKinds = [
    ...(premium ? [premium] : []),
    delivery && offered.includes(delivery)
      ? { ...choiceOf(delivery), name: t("studio.kindDelivery"), text: t("studio.kindDeliveryText"), soon: false }
      : { id: "delivery", name: t("studio.kindDelivery"), icon: "local_shipping", sources: [], text: t("studio.soon"), soon: true },
    food && offered.includes(food)
      ? { ...choiceOf(food), name: t("studio.kindFood"), icon: "delivery_dining", text: t("studio.kindFoodText"), soon: false }
      : { id: "food", name: t("studio.kindFood"), icon: "delivery_dining", sources: [], text: t("studio.soon"), soon: true },
    // 115.13
    marketplace && offered.includes(marketplace)
      ? { ...choiceOf(marketplace), name: t("studio.kindMarketplace"), icon: "storefront", text: t("studio.kindMarketplaceText"), soon: false }
      : { id: "marketplace", name: t("studio.kindMarketplace"), icon: "storefront", sources: [], text: t("studio.soon"), soon: true },
    // 105.2
    ridesKind && offered.includes(ridesKind)
      ? { ...choiceOf(ridesKind), name: t("studio.kindRides"), icon: "local_taxi", text: t("studio.kindRidesText"), soon: false }
      : { id: "rides", name: t("studio.kindRides"), icon: "local_taxi", sources: [], text: t("studio.soon"), soon: true },
    // 105.9
    taxi && offered.includes(taxi)
      ? { ...choiceOf(taxi), name: t("studio.kindTaxi"), icon: "map", text: t("studio.kindTaxiText"), soon: false }
      : { id: "taxi", name: t("studio.kindTaxi"), icon: "map", sources: [], text: t("studio.soon"), soon: true },
    // 105.3
    instructors && offered.includes(instructors)
      ? { ...choiceOf(instructors), name: t("studio.kindInstructors"), icon: "groups", text: t("studio.kindInstructorsText"), soon: false }
      : { id: "instructors", name: t("studio.kindInstructors"), icon: "groups", sources: [], text: t("studio.soon"), soon: true },
    // 105.4
    school && offered.includes(school)
      ? { ...choiceOf(school), name: t("studio.kindSchool"), icon: "school", text: t("studio.kindSchoolText"), soon: false }
      : { id: "school", name: t("studio.kindSchool"), icon: "school", sources: [], text: t("studio.soon"), soon: true },
    // 126
    travel && offered.includes(travel)
      ? { ...choiceOf(travel), name: t("studio.kindTravel"), icon: "travel_explore", text: t("studio.kindTravelText"), soon: false }
      : { id: "travel", name: t("studio.kindTravel"), icon: "travel_explore", sources: [], text: t("studio.soon"), soon: true },
    // 235 Only while Admin › Switches has app_type:community on (it is off until then), so no "Soon" card either.
    ...(community && offered.includes(community) ? [{ ...choiceOf(community), name: t("studio.kindCommunity"), icon: "groups", text: t("studio.kindCommunityText"), soon: false }] : []),
    // 310.8 The real estate company, launched: offered while app_type:realty is on (it is by default).
    ...(realty && offered.includes(realty) ? [{ ...choiceOf(realty), name: t("studio.kindRealty"), icon: "location_city", text: t("studio.kindRealtyText"), soon: false }] : []),
    // 260.8 The car showroom, launched: offered while app_type:car_showroom is on (it is by default), else soon, as the others.
    showroom && offered.includes(showroom)
      ? { ...choiceOf(showroom), name: t("studio.kindShowroom"), icon: "directions_car", text: t("studio.kindShowroomText"), soon: false }
      : { id: "car_showroom", name: t("studio.kindShowroom"), icon: "directions_car", sources: [], text: t("studio.soon"), soon: true },
  ];
  // 208 Studio's shop types by section (lib/studio/shop-types.ts): a ready one is the store with its look A chosen; the others coming soon.
  const storeKind = kindById("store");
  const shopOn = storeKind ? offered.includes(storeKind) : false;
  const shopSections: ShopSectionChoice[] = shopOn
    ? SHOP_SECTIONS.map((section) => ({
        id: section,
        name: t(`shopTypes.section_${section}`),
        types: [
          ...shopTypesIn(section).map((type) => {
            // 223 The type's main look (C where it has one).
            const template = shopTypeTemplate(type);
            const base = { id: `shop_${type.id}`, name: t(`shopTypes.type_${type.id}`), icon: type.icon };
            return template && storeKind ? { ...choiceOf(storeKind), ...base, kind: storeKind.id, template, text: t(`shopTypes.text_${type.id}`), soon: false } : { ...base, sources: [], text: t("shopTypes.soon"), soon: true };
          }),
          // Studio's shops already offered that sit in this section (the flower shop, the marketplace).
          ...(SECTION_DEMOS[section] ?? []).flatMap((demo) => {
            const own = isStoreTemplateDemo(demo) ? storeKind : kindById(demo);
            // A store template demo is the store with its main look.
            if (!own || !offered.includes(own)) return [];
            const base = { id: `shop_${demo}`, name: t(`shopTypes.demo_${demo}` as DashKey), icon: demo === "flowers" ? "local_florist" : "storefront", text: t(`shopTypes.demoText_${demo}` as DashKey), soon: false };
            return [{ ...choiceOf(own), ...base, kind: own.id, ...(isStoreTemplateDemo(demo) ? { template: mainTemplateOf(demo) } : {}) }];
          }),
        ],
      }))
    : [];
  const problem = typeof query.error === "string" ? query.error : null;
  const error = problem === "name" ? k("Give the project a name of up to 30 characters.") : problem && ERRORS[problem] ? t(ERRORS[problem]) : null;
  return (
    <StudioScreen dir={dir} lang={lang}>
      <NewProjectForm
        samples={sampleEntries(new Date())}
        studioKinds={studioKinds}
        heading={t(regular ? "studio.studioOnly" : "studio.biggerKinds")}
        shopSections={shopSections}
        kinds={offered.filter((kind) => !STUDIO_ONLY_KINDS.has(kind.id)).map(choiceOf)}
        error={error}
      />
    </StudioScreen>
  );
}
