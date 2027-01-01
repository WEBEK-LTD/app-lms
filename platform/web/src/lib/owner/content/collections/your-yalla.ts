import { releaseYallaSiteAction, revealYallaCodeAction, setYallaRenewalAction } from "@/app/actions/yalla";
import { pluginDownloadUrl } from "../../../api";
import { appLabel, usesPlugin } from "../../../app/label";
import { isLifetimeEnd } from "../../../billing/periods";
import { getBlobStore } from "../../../blobs";
import { newId } from "../../../crypto/tokens";
import type { License, PluginRelease } from "../../../data/types";
import { effectivePlans } from "../../../entitlements";
import type { FormState } from "../../../forms";
import { latestRelease, releaseFileBase } from "../../../license/service";
import { licenseState } from "../../../license/status";
import { hitRateLimit, RATE_LIMITS } from "../../../rate-limit";
import { accountYalla, licenseProducts, type YallaSource } from "../../../yalla/access";
import { yallaCatalog } from "../../../yalla/catalog";
import { maskYallaCode, releaseAllowance, sitesOfCode } from "../../../yalla/codes";
import { megabytes, SHELF, type ShelfProduct } from "../../../yalla/shelf";
import { comesWith, holdingOf, isYallaProduct, YALLA_PRODUCTS, type YallaCodeStatus, type YallaProduct } from "../../../yalla/types";
import { count, day, dayTime, fact, field, joined } from "../build";
import type { Collection, Content, Fact, Row, Section, Status } from "../types";
import { inQuery, line, linkTo, note, pill, says, steps } from "./your-parts";

/**
 * 326 The account's plugins and themes (app/dashboard/yalla): each one it
 * has with its download, its code and how to install it, the codes with the
 * websites they work on, and the renewal turned off or on. What it doesn't
 * have isn't offered here.
 */

const NAME = { yalla_lms: "yalla.lmsName", yalla_theme: "yalla.themeName", yalla_exams: "yalla.examsName", yalla_seasons: "yalla.seasonsName", yalla_editor: "yalla.editorName", yalla_store: "yalla.storeName", yalla_agency: "yalla.agencyName", yalla_photo: "yalla.photoName", yalla_home: "yalla.homeName", yalla_boards: "yalla.boardsName", yalla_fashion: "yalla.fashionName", yalla_flora: "yalla.floraName", yalla_menswear: "yalla.menswearName", yalla_mens_next: "yalla.mensNextName", leng: "yalla.lengName" } as const satisfies Record<YallaProduct, string>;
const SOURCE = { plan: "yalla.sourcePlan", addon: "yalla.sourceAddon", purchase: "yalla.sourcePurchase" } as const satisfies Record<YallaSource, string>;
const names = (c: Content, products: readonly YallaProduct[]) => products.map((p) => c.t(NAME[p])).join(" · ");
const CHANGELOG_MAX = 2000;
/** Only the account's owner sees a code in full. */
const isOwner = (c: Content) => c.owner.access.role === "owner";

interface Has {
  shelf: ShelfProduct;
  state: Status;
  release: PluginRelease | null;
  /** It can be downloaded now. */
  open: boolean;
  masked: string | null;
  /** The licence whose code it is; null: the account's own code. */
  license: License | null;
  /** The plugin that connects the website takes the licence key itself. */
  key: boolean;
  canReveal: boolean;
  renew: boolean | null;
}

async function shelfOf(c: Content) {
  const { client, licenses } = c.owner;
  const [account, catalog, releases] = await Promise.all([accountYalla(c.store, client, c.now), yallaCatalog(c.store), c.store.listReleases()]);
  const { code } = account;
  const out: Has[] = SHELF.flatMap((shelf): Has[] => {
    if (!isYallaProduct(shelf.product)) {
      const connected = [licenses.find((l) => l.appId === c.app.id), ...licenses].find((l) => l && usesPlugin(c.owner.apps.find((a) => a.id === l.appId))) ?? null;
      if (!connected) return [];
      const active = licenseState(client, connected, c.now) === "active";
      const release = latestRelease(releases);
      return [{ shelf, state: active ? pill(c.t("yalla.withPlan"), "success") : pill(c.t("yalla.planOff"), "neutral"), release, open: Boolean(release) && active, masked: maskYallaCode(connected.keyLast4).replace("YLMS", "YALL"), license: connected, key: true, canReveal: isOwner(c), renew: null }];
    }
    const p = shelf.product;
    const included = holdingOf(account.included, p);
    const own = account.entitlements.find((e) => e.product === p) ?? null;
    const withOthers = !included && !account.owned[p] ? holdingOf(account.owned, p) : undefined;
    const ent = withOthers ? null : own;
    const has = Boolean(included || account.owned[p] || withOthers);
    const waiting = !has && (account.held.includes(p) || comesWith(p, account.held));
    if (!has && !waiting && !ent) return [];
    const lifetime = Boolean(ent && isLifetimeEnd(ent.activeUntil));
    const state = included
      ? pill(c.t("yalla.withPlan"), "success")
      : withOthers
        ? pill(c.t("yalla.withOthers"), "success")
        : waiting || !ent
          ? pill(c.t("trial.opensLater"), "info")
          : lifetime
            ? pill(c.t("yalla.ownedForGood"), "success")
            : ent.activeUntil <= c.now
              ? pill(c.t("yalla.ended", { date: day(c, ent.activeUntil)! }), "neutral")
              : ent.renew
                ? pill(c.t("yalla.owned", { date: day(c, ent.activeUntil)! }), "success")
                : pill(c.t("yalla.renewOff", { date: day(c, ent.activeUntil)! }), "warn");
    const release = catalog.latest[p] ?? null;
    return [
      {
        shelf,
        state,
        release,
        open: has && release !== null,
        masked: !has ? null : included ? maskYallaCode(included.license.keyLast4) : code ? maskYallaCode(code.codeLast4) : null,
        license: included?.license ?? null,
        key: false,
        canReveal: isOwner(c) && (Boolean(included) || code?.status === "active"),
        renew: has && !included && ent && !lifetime && catalog.items.includes(p) ? ent.renew : null,
      },
    ];
  });
  return { account, catalog, products: out };
}

/** A code asked for: the action answers the owner only. */
const revealed = async (license: string, key: boolean): Promise<FormState> => {
  const answer = await revealYallaCodeAction(license || undefined, key ? "key" : undefined);
  return answer.code ? { ok: true, values: { code: answer.code } } : { message: answer.error ?? "There's no code yet." };
};
const shownCode = (c: Content, state: FormState | void): Section[] => [{ title: null, facts: [fact(c.t("phoneAccount.yourCode"), state?.values?.code, "code")] }];

const products: Collection = {
  id: "your-yalla",
  icon: "extension",
  group: "account",
  permission: "billing",
  modern: true,
  label: (c) => c.t("yalla.title"),
  empty: (c) => c.t("phoneAccount.noProducts"),
  shown: async (c) => {
    const { account, products: list } = await shelfOf(c);
    return list.length > 0 || account.code !== null;
  },
  head: async (c) => {
    const { account } = await shelfOf(c);
    return [
      { title: null, text: c.t("yalla.description") },
      ...(account.held.length ? [note(`${names(c, account.held)}: ${c.t("trial.opensLater")}`)] : []),
      ...(account.code || c.owner.licenses.length ? [{ title: null, lines: [line(c.t("yalla.codeTitle"), c.t("yalla.codeSummary"), { to: { collection: "yalla-codes" } })] }] : []),
    ];
  },
  list: async (c) => (await shelfOf(c)).products.map(({ shelf, state, release }) => ({ id: shelf.product, title: c.t(shelf.name), subtitle: release ? c.t("yalla.version", { version: release.version }) : c.t("yalla.noRelease"), status: state })),
  detail: async (c, id) => {
    const x = (await shelfOf(c)).products.find((p) => p.shelf.product === id);
    if (!x) return null;
    const { shelf, release } = x;
    return {
      title: c.t(shelf.name),
      images: shelf.picture ? [c.link(shelf.picture)] : [],
      status: x.state,
      actions: [
        ...(x.masked && x.canReveal ? [{ id: "show", label: c.t("phoneAccount.showCode") }] : []),
        ...(x.renew === true ? [{ id: "renew-off", label: c.t("yalla.cancel"), tone: "danger" as const, confirm: c.t("phoneAccount.askCancelRenewal") }] : []),
        ...(x.renew === false ? [{ id: "renew-on", label: c.t("yalla.resume") }] : []),
      ],
      sections: [
        {
          title: null,
          text: c.t(shelf.text),
          facts: [
            fact(c.t(x.key ? "yalla.licenceKey" : "yalla.activationCode"), x.masked),
            release ? fact(c.t("yalla.version", { version: release.version }), joined(c, [day(c, release.createdAt), c.t("yalla.megabytes", { size: megabytes(release.size) })])) : fact(c.t("yalla.changelog"), c.t("yalla.noRelease")),
            // The connector's link is signed for anyone who has it for ten minutes; the others are handed out here.
            x.open && release ? (x.key ? linkTo(c.t("phoneAccount.download"), pluginDownloadUrl(release, 10 * 60)) : ({ label: c.t("phoneAccount.download"), value: fileName(release), file: "zip" } satisfies Fact)) : null,
          ],
        },
        ...(x.masked && !isOwner(c) ? [note(c.t("yalla.ownerOnly"))] : []),
        steps(c.t("yalla.howToInstall"), [c.t("yalla.stepDownload"), c.t(shelf.kind === "theme" ? "yalla.stepUploadTheme" : "yalla.stepUploadPlugin"), c.t(shelf.enterCode)]),
        ...(release?.changelog.trim() ? [{ title: c.t("yalla.changelog"), text: release.changelog.slice(0, CHANGELOG_MAX) }] : []),
      ],
    };
  },
  files: {
    zip: async (c, id) => {
      const x = (await shelfOf(c)).products.find((p) => p.shelf.product === id);
      if (!x?.open || !x.release || x.key) return null;
      // As the dashboard's download: so many in an hour for each person.
      if (!(await hitRateLimit(c.store, RATE_LIMITS.yallaDownloadUser, c.owner.user.id, c.now)).allowed) return null;
      const file = await getBlobStore().get(x.release.blobKey);
      // Each is in the account's log, as the website's.
      if (file && isYallaProduct(x.release.product)) await c.store.recordYallaDownload({ id: newId(), clientId: c.owner.client.id, userId: (c.owner.staff ?? c.owner.user).id, product: x.release.product, releaseId: x.release.id, version: x.release.version, createdAt: c.now });
      return file && { name: fileName(x.release), type: "application/zip", content: file.data };
    },
  },
  acts: {
    show: {
      action: (data) => revealed(String(data.get("license") ?? ""), data.get("as") === "key"),
      data: async (c, id, _values, form) => {
        const x = (await shelfOf(c)).products.find((p) => p.shelf.product === id);
        form.set("license", x?.license?.id ?? "");
        if (x?.key) form.set("as", "key");
      },
      shows: shownCode,
    },
    "renew-off": { action: says(setYallaRenewalAction, (to, who) => (inQuery(to, "renewal") === "off" ? { ok: true, message: who.t("yalla.cancelled") } : null)), data: (_c, id, _values, form) => (form.set("product", id), form.set("renew", "0")) },
    "renew-on": { action: says(setYallaRenewalAction, (to, who) => (inQuery(to, "renewal") === "on" ? { ok: true, message: who.t("yalla.resumed") } : null)), data: (_c, id, _values, form) => (form.set("product", id), form.set("renew", "1")) },
  },
};
const fileName = (release: PluginRelease) => `${releaseFileBase(release.product)}-${release.version}.zip`;

// The codes

const CODE_STATE: Record<YallaCodeStatus, { text: "yalla.statusActive" | "yalla.statusSuspended" | "yalla.statusRevoked"; tone: "success" | "danger" }> = {
  active: { text: "yalla.statusActive", tone: "success" },
  suspended: { text: "yalla.statusSuspended", tone: "danger" },
  revoked: { text: "yalla.statusRevoked", tone: "danger" },
};
/** The account's own code among its apps' (each a licence's). */
const OWN = "own";

/** What a code of an app opens, as the page's list of codes has it. */
async function appCode(c: Content, license: License) {
  const { client, apps } = c.owner;
  const [plans, account, catalog, activation] = await Promise.all([effectivePlans(c.store), accountYalla(c.store, client, c.now), yallaCatalog(c.store), c.store.getActivation(license.id)]);
  const { included, held } = await licenseProducts(c.store, client, license, plans, c.now, catalog.setting);
  const opens = YALLA_PRODUCTS.filter((p) => included[p] || account.owned[p]);
  const app = apps.find((a) => a.id === license.appId) ?? null;
  return { app, activation, opens, name: app ? appLabel(app) : (plans[license.plan]?.name ?? license.plan), sources: [...new Set(opens.map((p): YallaSource => included[p]?.source ?? "purchase"))], closed: held.length > 0 && !opens.length, active: licenseState(client, license, c.now) === "active" };
}

const codes: Collection = {
  id: "yalla-codes",
  icon: "key",
  group: "account",
  permission: "billing",
  modern: true,
  listed: false,
  label: (c) => c.t("yalla.codeTitle"),
  list: async (c) => {
    const code = await c.store.getYallaCodeOfClient(c.owner.client.id);
    const own: Row[] = code ? [{ id: OWN, title: c.t("yalla.ownCode"), subtitle: maskYallaCode(code.codeLast4), status: pill(c.t(CODE_STATE[code.status].text), CODE_STATE[code.status].tone) }] : [];
    const theirs = await Promise.all(
      c.owner.licenses.map(async (license): Promise<Row> => {
        const x = await appCode(c, license);
        return { id: license.id, title: x.app ? c.t("yalla.appCodeOf", { app: x.name }) : c.t("yalla.planCodeOf", { plan: x.name }), subtitle: maskYallaCode(license.keyLast4), status: pill(c.t(x.active ? "yalla.statusActive" : "yalla.statusEnded"), x.active ? "success" : "neutral") };
      }),
    );
    return [...own, ...theirs];
  },
  detail: async (c, id) => {
    const until = (date: Date) => (isLifetimeEnd(date) ? c.t("yalla.forGood") : day(c, date)!);
    if (id === OWN) {
      const [account, catalog] = await Promise.all([accountYalla(c.store, c.owner.client, c.now), yallaCatalog(c.store)]);
      const { code } = account;
      if (!code) return null;
      const held = YALLA_PRODUCTS.filter((p) => account.owned[p] || account.included[p]);
      const ends = held.map((p) => account.included[p]?.until ?? account.owned[p]!.activeUntil).filter((d) => !isLifetimeEnd(d)).sort((a, b) => a.getTime() - b.getTime());
      const sites = sitesOfCode(await c.store.listYallaCodeSites(code.id));
      const allowance = releaseAllowance(code, c.now);
      const max = Math.max(1, ...held.map((p) => catalog.sites[p]));
      return {
        title: c.t("yalla.ownCode"),
        status: pill(c.t(CODE_STATE[code.status].text), CODE_STATE[code.status].tone),
        actions: isOwner(c) && code.status === "active" ? [{ id: "show", label: c.t("phoneAccount.showCode"), tone: "primary" }] : [],
        sections: [
          ...(code.status === "suspended" ? [note(c.t("yalla.suspended"), "bad")] : []),
          ...(isOwner(c) ? [] : [note(c.t("yalla.ownerOnly"))]),
          {
            title: null,
            facts: [
              fact(c.t("phoneAccount.yourCode"), maskYallaCode(code.codeLast4)),
              fact(c.t("yalla.products"), held.length ? names(c, held) : c.t("yalla.noProducts")),
              fact(c.t("yalla.until"), held.length ? (ends[0] ? until(ends[0]) : c.t("yalla.forGood")) : c.t("yalla.noProducts")),
              fact(c.t("yalla.source"), [...new Set(held.map((p): YallaSource => account.included[p]?.source ?? "purchase"))].map((s) => c.t(SOURCE[s])).join(" · ")),
            ],
          },
          {
            title: `${c.t("yalla.sites")} · ${c.t("yalla.sitesUsed", { used: count(c, sites.length), max: count(c, max) })}`,
            text: sites.length ? (allowance.left > 0 ? c.t("yalla.releasesLeft", { left: count(c, allowance.left) }) : c.t("yalla.releaseNone", { date: day(c, allowance.nextAt)! })) : c.t("yalla.siteNone"),
            lines: sites.map((x) => line(x.siteUrl, c.t("yalla.siteProducts", { products: names(c, x.products), date: day(c, x.boundAt)! }))),
            actions: [
              sites.length > 0 && allowance.left > 0 && code.status === "active"
                ? {
                    id: "release",
                    label: c.t("yalla.release"),
                    tone: "danger",
                    fields: [field.select("site", c.t("phoneAccount.whichSite"), sites.map((x) => ({ value: x.siteUrl, label: x.siteUrl })), { required: true, hint: c.t("yalla.releaseConfirm", { site: sites.length === 1 ? sites[0]!.siteUrl : c.t("yalla.site") }) })],
                    values: { site: sites[0]!.siteUrl },
                  }
                : null,
            ],
          },
        ],
      };
    }
    const license = c.owner.licenses.find((l) => l.id === id);
    if (!license) return null;
    const x = await appCode(c, license);
    return {
      title: x.app ? c.t("yalla.appCodeOf", { app: x.name }) : c.t("yalla.planCodeOf", { plan: x.name }),
      status: pill(c.t(x.active ? "yalla.statusActive" : "yalla.statusEnded"), x.active ? "success" : "neutral"),
      actions: isOwner(c) && !x.closed ? [{ id: "show", label: c.t("phoneAccount.showCode"), tone: "primary" }] : [],
      sections: [
        ...(x.closed ? [note(c.t("trial.opensLater"))] : []),
        {
          title: null,
          text: !x.app ? c.t("yalla.planCodeSite") : x.activation ? c.t("yalla.appCodeSite", { app: x.name, site: x.activation.siteUrl }) : c.t("yalla.appCodeNoSite", { app: x.name }),
          facts: [
            fact(c.t("phoneAccount.yourCode"), maskYallaCode(license.keyLast4)),
            fact(c.t("yalla.products"), x.opens.length ? names(c, x.opens) : c.t("yalla.noProducts")),
            fact(c.t("yalla.until"), until(license.expiresAt)),
            fact(c.t("yalla.source"), x.sources.map((s) => c.t(SOURCE[s])).join(" · ")),
            x.activation ? fact(c.t("license.activatedOn"), dayTime(c, x.activation.lastCheckedAt)) : null,
          ],
        },
      ],
    };
  },
  acts: {
    show: { action: (data) => revealed(String(data.get("id") ?? "") === OWN ? "" : String(data.get("id") ?? ""), false), shows: shownCode },
    release: {
      action: says(releaseYallaSiteAction, (to, who) => {
        const end = inQuery(to, "release");
        if (end === "done") return { ok: true, message: who.t("yalla.released") };
        return end === "limit" ? { message: who.t("yalla.releaseLimit", { date: inQuery(to, "until") ?? "" }) } : null;
      }),
    },
  },
};

export const YALLA: Collection[] = [products, codes];
