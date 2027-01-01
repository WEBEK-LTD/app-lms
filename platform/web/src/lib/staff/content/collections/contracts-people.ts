import { contractClientsAction, retryContractSyncAction, sendToCurrentSubscribersAction, setContractNeededAction } from "@/app/actions/admin-contracts";
import { accountsForContracts, CONTRACTS_WAIT_HOURS, everyoneFrom } from "../../../contracts/auto";
import { CONTRACT_APP_DAYS, CONTRACT_ROW_STATES, contractRows } from "../../../contracts/in-app";
import { CONTRACT_REFUSALS, partyReady, yallappParty } from "../../../contracts/service";
import type { ContractSync } from "../../../contracts/types";
import type { ClientRow } from "../../../data/store";
import type { FormState } from "../../../forms";
import { count, day, fact, joined } from "../../../owner/content/build";
import type { Plan } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { choices, status, word } from "../build";
import { asStaff } from "../run";
import type { AdminCollection, AdminContent } from "../types";
import { appName, good, paged, planEnd, said, told, utc } from "./contracts-kit";
import { IN_APP, IN_APP_TEXT, IN_APP_TONE, NEEDED, RETRIED, SENT_TO_ALL } from "./contracts-words";

/** 326 Admin › Contracts: who will get theirs, who needs none, what failed, and who signed in Yallapp Business. */

/** 254 Automatic contracts that failed, with their account. 317.13 Not those that only wait for Yallapp's details. */
export async function failedSyncs(c: AdminContent): Promise<(ContractSync & { name: string; email: string })[]> {
  const [syncs, party] = await Promise.all([c.store.listContractSyncs(), yallappParty(c.store)]);
  const ready = partyReady(party);
  return Promise.all(
    syncs
      .filter((s) => s.lastError && (ready || s.lastError !== CONTRACT_REFUSALS.no_party))
      .map(async (s) => {
        const client = await c.store.getClientById(s.clientId);
        const user = client ? await c.store.getUserById(client.userId) : null;
        return { ...s, name: user?.name ?? s.clientId, email: user?.email ?? "" };
      }),
  );
}

export const contractAttention: AdminCollection = {
  id: "contract-attention",
  icon: "warning",
  group: "clients",
  permission: "view",
  change: "contracts.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("Needs attention", "يحتاج إلى متابعة", "İlgilenilmesi gerekenler"),
  empty: (c) => c.w("Nothing failed.", "لا توجد أخطاء.", "Hata yok."),
  list: async (c) => (await failedSyncs(c)).map((f) => ({ id: f.clientId, title: f.name, subtitle: c.k(f.lastError ?? ""), meta: [f.email, utc(c, f.failedAt)] })),
  detail: async (c, id) => {
    const f = (await failedSyncs(c)).find((one) => one.clientId === id);
    if (!f) return null;
    return {
      title: f.name,
      subtitle: f.email,
      actions: [{ id: "retry", label: c.w("Retry", "إعادة المحاولة", "Yeniden dene"), tone: "primary" }],
      sections: [
        { title: null, tone: "bad", text: c.k(f.lastError ?? "") },
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: f.name, to: { collection: "clients", item: f.clientId } },
            fact(c.w("Tries", "عدد المحاولات", "Deneme sayısı"), count(c, f.attempts)),
            fact(c.w("Last", "آخر محاولة", "Son deneme"), utc(c, f.failedAt) || "-"),
            fact(c.w("Next", "المحاولة القادمة", "Sonraki deneme"), utc(c, f.dueAt)),
          ],
        },
      ],
    };
  },
  acts: { retry: { action: told(retryContractSyncAction, (to) => said(RETRIED, to.get("retried"))), data: (_c, id, _v, form) => form.set("clientId", id) } },
};

/** Their running plans, and how it was paid as the team wrote it: a customer, or a test account. */
function standing(c: AdminContent, row: ClientRow, plans: Record<Plan, { name: string }>): { plans: string; paid: string | null } {
  const running = row.apps.flatMap(({ app, license }) =>
    license && license.expiresAt.getTime() > c.now.getTime() ? [`${app ? appName(c, app) : c.w("First app", "أول تطبيق", "İlk uygulama")}: ${plans[license.plan].name}, ${planEnd(c, license.expiresAt)}`] : [],
  );
  return { plans: joined(c, running) || c.w("No plan now", "لا باقة الآن", "Şu anda plan yok"), paid: row.client.paymentNote ? row.client.paymentNote.trim().split("\n").at(-1)!.slice(0, 160) : null };
}

/** One account after the other, as the page's button does for one. */
const mark =
  (needed: boolean) =>
  async (data: FormData): Promise<FormState | void> => {
    const ids = data.getAll("clientId").map(String);
    let state: FormState | void = undefined;
    for (const clientId of ids) {
      const one = new FormData();
      one.set("clientId", clientId);
      one.set("needed", needed ? "yes" : "no");
      state = await told(setContractNeededAction, (to) => (to.get("needed") === "no" ? good(NEEDED.no) : to.get("needed") === "yes" ? good(NEEDED.yes) : undefined))(one);
    }
    return ids.length > 1 && state?.ok ? good(needed ? NEEDED.many_yes(ids.length) : NEEDED.many_no(ids.length)) : state;
  };
const chosen = (_c: AdminContent, id: string, _v: Record<string, string>, form: FormData, more: { items: string[] }) => {
  for (const one of more.items.length ? more.items : [id]) form.append("clientId", one);
};

const notNeededLabel = (c: AdminContent) => c.w("Not needed", "لا يحتاج إلى عقد", "Gerekmiyor");
const neededLabel = (c: AdminContent) => c.w("They need one", "يحتاج إلى عقد", "Sözleşme gerekiyor");

export const contractWaiting: AdminCollection = {
  id: "contract-waiting",
  icon: "groups",
  group: "clients",
  permission: "view",
  change: "contracts.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("Subscribers who will get theirs", "مشتركون سيصلهم العقد", "Sözleşmesi gidecek aboneler"),
  empty: (c) => c.w("Every subscriber has their contract.", "لكل مشترك عقده.", "Her abonenin sözleşmesi var."),
  head: async (c) => {
    const [party, from, { missing }] = await Promise.all([yallappParty(c.store), everyoneFrom(c.store, c.now), accountsForContracts(c.store, c.now)]);
    const hours = from ? Math.ceil((from.getTime() - c.now.getTime()) / 3_600_000) : 0;
    const when = !partyReady(party)
      ? c.w(
          `Everyone here gets their contract by itself, by email and in Yallapp Business, ${CONTRACTS_WAIT_HOURS} hours after Yallapp's details are saved.`,
          `كل من هنا يصله عقده تلقائيًا بالبريد وفي Yallapp Business بعد ${CONTRACTS_WAIT_HOURS} ساعة من حفظ بيانات Yallapp.`,
          `Buradaki herkes sözleşmesini, Yallapp'ın bilgileri kaydedildikten ${CONTRACTS_WAIT_HOURS} saat sonra e-postayla ve Yallapp Business'ta otomatik alır.`,
        )
      : hours > 0
        ? c.w(
            `Everyone here gets their contract by itself in ${hours} ${hours === 1 ? "hour" : "hours"} (${utc(c, from)}), by email and in Yallapp Business.`,
            `كل من هنا يصله عقده تلقائيًا بالبريد وفي Yallapp Business. الساعات الباقية: ${hours} (${utc(c, from)}).`,
            `Buradaki herkes sözleşmesini ${hours} saat içinde (${utc(c, from)}) e-postayla ve Yallapp Business'ta otomatik alır.`,
          )
        : c.w("A new subscriber gets theirs by itself, by email and in Yallapp Business. Anyone here gets it within a day.", "يصل كل مشترك جديد عقده تلقائيًا بالبريد وفي Yallapp Business. ومن هنا يصله خلال يوم.", "Yeni bir abone sözleşmesini e-postayla ve Yallapp Business'ta otomatik alır. Buradaki herkese bir gün içinde gider.");
    const mark = missing.length ? c.w("Press “Not needed” for a free or a test account, like the one App Review signs in with.", "اضغط «لا يحتاج إلى عقد» للحساب المجاني أو التجريبي، مثل حساب مراجعي App Store.", "Ücretsiz ya da test hesabı için (App Review'un giriş yaptığı hesap gibi) “Gerekmiyor”a basın.") : "";
    return [{ title: null, tone: "info", text: [when, mark].filter(Boolean).join(" ") }];
  },
  filters: (c) => [
    { value: "waiting", label: c.w("Will get theirs", "سيصلهم العقد", "Sözleşmesi gidecek") },
    { value: "not_needed", label: c.w("Not needed", "لا يحتاجون إلى عقد", "Gerekmeyenler") },
  ],
  tools: async (c) => {
    const [party, { missing }] = await Promise.all([yallappParty(c.store), accountsForContracts(c.store, c.now)]);
    if (!partyReady(party) || !missing.length) return [];
    const n = missing.length;
    return [
      {
        id: "send-all",
        label: c.w("Send to everyone now", "الإرسال إلى الجميع الآن", "Herkese şimdi gönder"),
        confirm: c.w(
          `Send ${n === 1 ? "the contract to 1 subscriber" : `their contracts to ${n} subscribers`} now? Each gets an email to sign it.`,
          `إرسال العقود الآن؟ عدد المشتركين: ${n}. يصل كل منهم بريد للتوقيع.`,
          `Sözleşmeler şimdi ${n} aboneye gönderilsin mi? Her birine imzalaması için e-posta gider.`,
        ),
      },
    ];
  },
  bulk: (c) => [
    { id: "not-needed", label: notNeededLabel(c) },
    { id: "needed", label: neededLabel(c) },
  ],
  list: async (c) => {
    const [{ missing, notNeeded }, plans] = await Promise.all([accountsForContracts(c.store, c.now), getPlans(c.store)]);
    const row = (kind: "waiting" | "not_needed") => (r: ClientRow) => {
      const s = standing(c, r, plans);
      return { id: r.client.id, title: r.user.name, subtitle: r.user.email, status: kind === "not_needed" ? status(c.w("Not needed", "لا يحتاج إلى عقد", "Gerekmiyor")) : null, meta: [s.plans, s.paid], filters: [kind] };
    };
    const out = new Set(missing.map((r) => r.client.id));
    return [...missing.map(row("waiting")), ...notNeeded.filter((r) => !out.has(r.client.id)).map(row("not_needed"))];
  },
  detail: async (c, id) => {
    const [{ missing, notNeeded }, plans] = await Promise.all([accountsForContracts(c.store, c.now), getPlans(c.store)]);
    const waiting = missing.find((r) => r.client.id === id);
    const r = waiting ?? notNeeded.find((one) => one.client.id === id);
    if (!r) return null;
    const s = standing(c, r, plans);
    return {
      title: r.user.name,
      subtitle: r.user.email,
      status: waiting ? status(c.w("Will get theirs", "سيصله العقد", "Sözleşmesi gidecek"), "info") : status(c.w("Not needed", "لا يحتاج إلى عقد", "Gerekmiyor")),
      actions: [waiting ? { id: "not-needed", label: notNeededLabel(c) } : { id: "needed", label: neededLabel(c) }],
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: r.user.name, to: { collection: "clients", item: r.client.id } },
            fact(c.w("Email", "البريد", "E-posta"), r.user.email, "email"),
            fact(c.w("Plans", "الباقات", "Planlar"), s.plans),
            fact(c.w("How it was paid", "طريقة الدفع", "Nasıl ödendi"), s.paid),
          ],
        },
      ],
    };
  },
  acts: {
    "send-all": {
      action: told(
        () => sendToCurrentSubscribersAction(),
        (to) => {
          const m = /^(\d+)\.(\d+)$/.exec(to.get("subscribers") ?? "");
          if (!m) return undefined;
          return good(m[1] === "0" ? SENT_TO_ALL.none : (Number(m[1]) > Number(m[2]) ? SENT_TO_ALL.some : SENT_TO_ALL.all)(m[1]!, m[2]!));
        },
      ),
    },
    "not-needed": { action: mark(false), data: chosen },
    needed: { action: mark(true), data: chosen },
  },
};

/** 315 Who agreed and who didn't, as Yallapp Business sees it. */
export const contractSigners: AdminCollection = {
  id: "contract-signers",
  icon: "how_to_reg",
  group: "clients",
  permission: "view",
  listed: false,
  modern: true,
  label: (c) => c.w("Who signed in Yallapp Business", "من وقّع في Yallapp Business", "Yallapp Business'ta kimler imzaladı"),
  empty: (c) => c.w("Nobody here.", "لا أحد هنا.", "Burada kimse yok."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: [
        c.w(
          `Each client sees their contract as they open the app, has ${CONTRACT_APP_DAYS} days, and then has to sign it to go on.`,
          `يرى كل عميل عقده عند فتح التطبيق، وله ${CONTRACT_APP_DAYS} أيام، ثم عليه التوقيع ليكمل.`,
          `Her müşteri uygulamayı açtığında sözleşmesini görür, ${CONTRACT_APP_DAYS} günü vardır; sonra devam etmek için imzalaması gerekir.`,
        ),
        ...CONTRACT_ROW_STATES.map((state) => `${word(c, IN_APP, state)}: ${word(c, IN_APP_TEXT, state)}`),
      ].join("\n"),
    },
  ],
  filters: (c) => choices(c, IN_APP, CONTRACT_ROW_STATES),
  list: async (c) =>
    (await contractRows(c.store, c.now)).map((r) => ({
      id: r.contractId ?? r.clientId ?? r.email,
      title: r.name,
      subtitle: joined(c, [r.email, r.number]),
      status: status(word(c, IN_APP, r.state), IN_APP_TONE[r.state]),
      meta: [
        r.signedAt
          ? c.w(`Signed ${day(c, r.signedAt)}`, `وُقّع ${day(c, r.signedAt)}`, `${day(c, r.signedAt)} tarihinde imzalandı`)
          : r.dueAt
            ? r.state === "late"
              ? c.w(`Seen ${day(c, r.shownAt)}, due ${day(c, r.dueAt)}`, `رآه ${day(c, r.shownAt)}، وكان الموعد ${day(c, r.dueAt)}`, `Gördü: ${day(c, r.shownAt)}, son gün: ${day(c, r.dueAt)}`)
              : c.w(`Seen ${day(c, r.shownAt)}, until ${day(c, r.dueAt)}`, `رآه ${day(c, r.shownAt)}، حتى ${day(c, r.dueAt)}`, `Gördü: ${day(c, r.shownAt)}, süre: ${day(c, r.dueAt)}`)
            : null,
      ],
      filters: [r.state],
      to: r.contractId ? { collection: "contracts", item: r.contractId } : { collection: "clients", item: r.clientId ?? undefined },
    })),
};

/** 317.13 The clients a contract is made for, chosen in its form: by name, app or email. */
export const contractClients: AdminCollection = {
  id: "contract-clients",
  icon: "groups",
  group: "clients",
  permission: "contracts.manage",
  listed: false,
  modern: true,
  searches: true,
  label: (c) => c.w("Clients", "العملاء", "Müşteriler"),
  empty: (c) => c.w("No client has this name, app or email.", "لا يوجد عميل بهذا الاسم أو التطبيق أو البريد.", "Bu ad, uygulama ya da e-postada müşteri yok."),
  pages: async (c, query) => {
    const found = await asStaff(c.staff, () => contractClientsAction(query.search ?? ""));
    return paged(
      found.map((x) => ({
        id: x.id,
        title: x.name,
        subtitle: joined(c, [x.email, x.apps]),
        status: x.subscriber ? status(c.w("Has a plan", "له باقة", "Planı var"), "success") : null,
      })),
      { ...query, search: null },
    );
  },
};
