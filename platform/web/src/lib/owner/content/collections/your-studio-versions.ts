import { restoreLayoutVersionAction } from "@/app/actions/pages";
import { layoutHistory } from "../../../pages/layout";
import { dayTime } from "../build";
import type { Collection } from "../types";
import { addStep, doing, draftActs, draftOf, draftState, draftTools, forgetDraft, gone, refusal, studioOnly } from "./your-studio-draft";
import { designedHere } from "./your-studio-pages";
import { pageTitle } from "./your-studio-kit";
import { pictureOf, summaryOf } from "./your-studio-names";
import { shownUrl } from "./your-studio-controls";

/** 326 The project's kept publishes (the editor's Published versions), each one to bring back as the draft. */
export const versions: Collection = {
  id: "studio-versions",
  icon: "schedule",
  group: "app",
  permission: "settings",
  modern: true,
  has: studioOnly,
  shown: designedHere,
  label: (c) => c.t("studio.history"),
  empty: (c) => c.t("studio.historyNone"),
  head: async (c) => [...(await draftState(c)), { title: null, text: c.t("studio.historyHint") }],
  tools: draftTools,
  list: async (c) => (await layoutHistory(c.store, c.app.id)).map((v, i) => ({ id: String(v.number), title: dayTime(c, v.at)!, subtitle: v.by ? c.t("studio.historyBy", { name: v.by }) : c.t("studio.historyPublished"), status: i === 0 ? { label: c.t("studio.historyLive"), tone: "good" } : null })),
  detail: async (c, id) => {
    const entries = await layoutHistory(c.store, c.app.id);
    const entry = entries.find((v) => String(v.number) === id);
    const version = entry && (await c.store.getLayoutVersion(c.app.id, entry.number));
    if (!entry || !version) return null;
    const { pages, languages } = version.layout;
    const date = dayTime(c, entry.at)!;
    return {
      title: date,
      subtitle: entry.by ? c.t("studio.historyBy", { name: entry.by }) : c.t("studio.historyPublished"),
      status: entry === entries[0] ? { label: c.t("studio.historyLive"), tone: "good" } : null,
      sections: [{ title: c.t("phoneStudio.pages"), lines: pages.map((p) => ({ title: pageTitle(c, p, languages.default), detail: p.studio ? summaryOf(p.studio.body) || null : null, image: p.studio ? shownUrl(c, pictureOf(p.studio.body)) : null })) }],
      actions: [{ id: "restore", label: c.t("studio.historyRestore"), tone: "primary", confirm: c.t("studio.restoreConfirm", { date }) }],
    };
  },
  acts: {
    ...draftActs,
    restore: doing(async ({ c, id }) => {
      const entry = (await layoutHistory(c.store, c.app.id)).find((v) => String(v.number) === id);
      if (!entry) throw gone(c);
      forgetDraft(c);
      const before = await draftOf(c);
      const r = await restoreLayoutVersionAction(entry.number, { appId: c.app.id });
      forgetDraft(c);
      if (!r.ok) return refusal(c, r);
      await addStep(c, before, r.savedAt, { kind: "restored", at: entry.at });
      return { ok: true, message: c.t("studio.restored", { date: dayTime(c, entry.at)! }) };
    }),
  },
};
