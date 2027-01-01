import { cancelPayoutAction, markPayoutSentAction, preparePayoutsAction, reviewPayoutDetailsAction } from "@/app/actions/admin-market-money";
import { GET as openDocument } from "@/app/admin/market/payouts/documents/[id]/route";
import { GET as exportPayouts } from "@/app/admin/market/payouts/export/route";
import { countryName } from "../../../account/country";
import type { DesignerPayout, DesignerPayoutDetails, PayoutDetailsStatus } from "../../../data/types";
import { encryptionKey } from "../../../env";
import { count, fact, field, saves } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { idDocumentLink } from "../../../studio-market/id-document";
import { designerMoney, PAYOUT_MIN_CENTS, payoutPeriod, payoutRun, payoutsToDo, type RunRow } from "../../../studio-market/money";
import { lastSalesDayOf, nextPeriod, payoutDayOf } from "../../../studio-market/payout-calendar";
import { payoutNow } from "../../../studio-market/payout-clock";
import { DETAILS_LIMITS, detailsView } from "../../../studio-market/payout-details";
import { formatUsd } from "../../../studio-market/plans";
import { status, word, type Words } from "../build";
import { asStaff } from "../run";
import type { AdminCollection, AdminContent } from "../types";
import { counted, fileFrom, given, moment, noted } from "./market-kit";

/** 326 Admin › Studio Market › Payouts and Payout checks: the designers' money by SWIFT on the 1st, and who they are before the first one. */

const STATES: Words = { processing: ["To send", "بانتظار الإرسال", "Gönderilecek"], sent: ["Sent", "أُرسل", "Gönderildi"], cancelled: ["Cancelled", "أُلغي", "İptal edildi"] };
const TONES = { processing: "warn", sent: "success", cancelled: "neutral" } as const;

const prepared = (query: URLSearchParams): string => {
  const n = Number(query.get("n"));
  if (!n) return "No payout was due.";
  return `Prepared ${n === 1 ? "1 payout" : `${n} payouts`}: download the bank file, send the transfers from Yallapp's bank, then mark each one sent.${query.get("skipped") ? " Some balances changed meanwhile: they're left for the next try." : ""}`;
};

async function payoutsShown(c: AdminContent): Promise<DesignerPayout[]> {
  const [processing, sent] = await Promise.all([c.store.listDesignerPayouts({ statuses: ["processing"] }), c.store.listDesignerPayouts({ statuses: ["sent"] })]);
  return [...processing.sort((a, b) => a.preparedAt.getTime() - b.preparedAt.getTime()), ...sent.slice(0, 50)];
}

const sum = (cents: number[]) => formatUsd(cents.reduce((n, x) => n + x, 0));
const where = (r: RunRow, c: AdminContent) => `${r.designer.name} (${countryName(r.designer.country, c.lang)})`;
const toDesigner = (r: RunRow) => ({ collection: "market-designers", item: r.designer.id });

export const payouts: AdminCollection = {
  id: "payouts",
  icon: "send",
  group: "market",
  permission: "view",
  change: "market.payouts",
  modern: true,
  label: (c) => c.w("Payouts", "تحويلات المصممين", "Tasarımcı ödemeleri"),
  empty: (c) => c.w("No payout waiting to be sent, and none sent yet.", "لا توجد تحويلات بانتظار الإرسال، ولم يُرسل أي تحويل بعد.", "Gönderilmeyi bekleyen veya gönderilmiş ödeme yok."),
  waits: (c) => payoutsToDo(c.store, payoutNow()),
  head: async (c) => {
    const run = await payoutRun(c.store, payoutNow());
    const key = encryptionKey();
    const day = payoutDayOf(run.period, c.lang);
    const lastDay = lastSalesDayOf(run.period, c.lang);
    const following = payoutDayOf(nextPeriod(run.period), c.lang);
    const by = (state: RunRow["state"]) => run.rows.filter((r) => r.state === state);
    const [due, waiting, below] = [by("due"), by("checks"), by("below")];
    const processing = await c.store.listDesignerPayouts({ statuses: ["processing"] });
    const due1 = c.w(`Due on ${day}`, `مستحق في ${day}`, `${day} ödemesi`);
    const toward = c.w(`Toward ${following}`, `لدفعة ${following}`, `${following} ödemesine`);
    const designer = { label: c.w("Designer", "المصمم", "Tasarımcı") };
    const sections: Section[] = [
      {
        title: null,
        text: c.w(
          "On the 1st of every month, by SWIFT, in US dollars: the sales paid up to the end of the month before (midnight Istanbul time), from USD 250; below that the balance carries over to the next 1st. Designers get exactly 75% of each sale: Yallapp's 25% covers taxes, the gateway's fees and the SWIFT and intermediary banks' fees. Nothing is sent from here: the team sends the transfers from Yallapp's bank and records them.",
          "في اليوم الأول من كل شهر عبر SWIFT بالدولار الأمريكي: المبيعات المدفوعة حتى نهاية الشهر السابق (منتصف الليل بتوقيت إسطنبول) بدءًا من 250 دولارًا، وما دون ذلك يُرحّل إلى الشهر التالي. يحصل المصمم على 75% كاملة من كل عملية بيع، وتغطي حصة Yallapp وهي 25% الضرائب ورسوم بوابة الدفع وSWIFT والبنوك الوسيطة. لا يُرسل شيء من هنا: يرسل الفريق التحويلات من بنك Yallapp ثم يسجلها.",
          "Her ayın 1'inde, SWIFT ile, ABD doları olarak: önceki ayın sonuna kadar (İstanbul saatiyle gece yarısı) ödenen satışlar, 250 USD'den başlayarak; altındaki bakiye bir sonraki ayın 1'ine devreder. Tasarımcılar her satışın tam %75'ini alır: Yallapp'in %25'i vergileri, ödeme altyapısı, SWIFT ve aracı banka ücretlerini karşılar. Buradan para gönderilmez: ekip havaleleri Yallapp'in bankasından gönderir ve kaydeder.",
        ),
        tiles: [
          { label: due1, value: sum(due.map((r) => r.dueCents)), detail: counted(c, due.length, "designer", "designers", "المصممون", "Tasarımcı") },
          { label: c.w("To send", "بانتظار الإرسال", "Gönderilecek"), value: sum(processing.map((p) => p.amountCents)), detail: counted(c, processing.length, "payout prepared", "payouts prepared", "التحويلات المجهزة", "Hazırlanan ödeme"), to: { collection: "payouts", filter: "processing" } },
          { label: c.w("Waiting for checks", "بانتظار التحقق", "Kontrol bekleyen"), value: count(c, waiting.length), detail: c.w(`${formatUsd(PAYOUT_MIN_CENTS)} or more, checks not approved`, `${formatUsd(PAYOUT_MIN_CENTS)} أو أكثر ولم تُقبل بياناتهم`, `${formatUsd(PAYOUT_MIN_CENTS)} ve üzeri, kontrolleri onaylanmamış`), to: { collection: "payout-checks" } },
          { label: toward, value: sum(run.rows.map((r) => r.laterCents)), detail: c.w(`Sales paid from ${day}`, `المبيعات المدفوعة من ${day}`, `${day} tarihinden itibaren ödenen satışlar`) },
        ],
      },
      {
        title: due1,
        text: [
          c.w(
            `The sales paid up to ${lastDay} (midnight Istanbul time): USD 250 or more, checks approved, no payout yet this month. Preparing fixes each of these balances as a payout, with the bank details as approved now; sales paid from ${day} go in the payout of ${following}.`,
            `المبيعات المدفوعة حتى ${lastDay} (منتصف الليل بتوقيت إسطنبول): 250 دولارًا أو أكثر، وبيانات مقبولة، ولا يوجد تحويل لهم هذا الشهر. التجهيز يثبّت كل رصيد منها كتحويل ببيانات البنك المقبولة الآن، والمبيعات المدفوعة من ${day} تدخل في دفعة ${following}.`,
            `${lastDay} sonuna kadar (İstanbul saatiyle gece yarısı) ödenen satışlar: 250 USD ve üzeri, kontrolleri onaylı, bu ay ödemesi olmayanlar. Hazırlamak, bu bakiyelerin her birini şu an onaylı banka bilgileriyle bir ödeme olarak sabitler; ${day} tarihinden itibaren ödenen satışlar ${following} ödemesine girer.`,
          ),
          due.length ? null : c.w(`Nothing due on ${day}.`, `لا شيء مستحق في ${day}.`, `${day} için ödenecek bir şey yok.`),
        ]
          .filter(Boolean)
          .join("\n\n"),
        table: {
          columns: [designer, { label: due1, number: true }, { label: c.w("Bank", "البنك", "Banka") }, { label: toward, number: true }, { label: c.w("Paid out", "حُوّل سابقًا", "Ödenen"), number: true }],
          rows: due.map((r) => ({ cells: [where(r, c), formatUsd(r.dueCents), r.details ? `${r.details.bankName} · ${detailsView(r.details, key, false).account}` : "—", formatUsd(r.laterCents), formatUsd(r.money.paidCents)], to: toDesigner(r) })),
        },
        actions: [
          due.length
            ? { id: "prepare", label: c.w("Prepare the bank file", "تجهيز ملف البنك", "Banka dosyasını hazırla"), tone: "primary", confirm: c.w("Each of these balances becomes a payout, with the bank details as approved now.", "سيصبح كل رصيد من هذه تحويلًا ببيانات البنك المقبولة الآن.", "Bu bakiyelerin her biri, şu an onaylı banka bilgileriyle bir ödeme olur.") }
            : null,
        ],
      },
    ];
    if (processing.length)
      sections.push({
        title: c.w("The bank file", "ملف البنك", "Banka dosyası"),
        text: c.w("Prepared payouts, their amounts fixed. The bank file has each account in full; every download is in the audit log.", "تحويلات مجهزة بمبالغ ثابتة. يحتوي ملف البنك على كل حساب كاملًا، وكل تنزيل يُسجل في سجل العمليات.", "Hazırlanan ödemeler, tutarları sabit. Banka dosyasında her hesap tam olarak yer alır; her indirme denetim kaydına yazılır."),
        facts: [c.may("market.payouts") && { label: c.w("Download the bank file (CSV)", "تنزيل ملف البنك (CSV)", "Banka dosyasını indir (CSV)"), value: bankFileName(), file: "bank" }],
      });
    if (waiting.length)
      sections.push({
        title: c.w("Waiting for their checks", "بانتظار التحقق من بياناتهم", "Kontrolleri bekleniyor"),
        table: {
          columns: [designer, { label: due1, number: true }, { label: c.w("Checks", "التحقق", "Kontroller") }],
          rows: waiting.map((r) => ({
            cells: [where(r, c), formatUsd(r.dueCents), r.details ? (r.details.status === "submitted" ? c.w("Sent, to review", "أُرسلت وتنتظر المراجعة", "Gönderildi, incelenecek") : c.w("Fix asked for", "طُلب تصحيحها", "Düzeltme istendi")) : c.w("Not sent yet", "لم تُرسل بعد", "Henüz gönderilmedi")],
            to: r.details ? { collection: "payout-checks", item: r.designer.id } : toDesigner(r),
          })),
        },
      });
    if (below.length)
      sections.push({
        title: c.w(`Below USD 250 on ${day}: carried over to ${following}`, `أقل من 250 دولارًا في ${day}: تُرحّل إلى ${following}`, `${day} itibarıyla 250 USD altı: ${following} ödemesine devreder`),
        table: {
          columns: [designer, { label: c.w(`Before ${day}`, `قبل ${day}`, `${day} öncesi`), number: true }, { label: toward, number: true }, { label: c.w("Earned in all", "إجمالي الأرباح", "Toplam kazanç"), number: true }, { label: c.w("Paid out", "حُوّل سابقًا", "Ödenen"), number: true }],
          rows: below.map((r) => ({ cells: [where(r, c), formatUsd(r.dueCents), formatUsd(r.laterCents), formatUsd(r.money.earnedCents), formatUsd(r.money.paidCents)], to: toDesigner(r) })),
        },
      });
    return sections;
  },
  filters: (c) => (["processing", "sent"] as const).map((value) => ({ value, label: word(c, STATES, value) })),
  list: async (c) => {
    const list = await payoutsShown(c);
    const designers = await c.store.listTemplateDesigners([...new Set(list.map((p) => p.designerId))]);
    return list.map((p) => ({
      id: p.id,
      title: designers.find((d) => d.id === p.designerId)?.name ?? p.payeeName,
      subtitle: `${p.payeeName} · ${p.bankName} (${p.bankCountry})`,
      status: status(word(c, STATES, p.status), TONES[p.status]),
      meta: [formatUsd(p.amountCents), p.period, p.status === "sent" ? p.sentOn : moment(c, p.preparedAt)],
      waiting: p.status === "processing",
      filters: [p.status],
      words: [p.bankReference, p.swift, p.accountHint],
    }));
  },
  detail: async (c, id) => {
    const p = await c.store.getDesignerPayout(id);
    if (!p) return null;
    const designer = await c.store.getTemplateDesigner(p.designerId);
    const today = payoutNow().toISOString().slice(0, 10);
    return {
      title: designer?.name ?? p.payeeName,
      subtitle: `${formatUsd(p.amountCents)} · ${p.period}`,
      status: status(word(c, STATES, p.status), TONES[p.status]),
      actions:
        p.status === "processing"
          ? [
              {
                id: "sent",
                label: c.w("Mark as sent", "تسجيل كمُرسل", "Gönderildi olarak işaretle"),
                tone: "primary",
                fields: [
                  field.text("reference", c.w("Bank reference", "الرقم المرجعي من البنك", "Banka referansı"), { required: true, max: 64 }),
                  field.date("sentOn", c.w("Sent on", "تاريخ الإرسال", "Gönderim tarihi"), { required: true }),
                ],
                values: { sentOn: today },
              },
              { id: "cancel", label: c.w("Not sent? Cancel it", "لم يُرسل؟ إلغاء التحويل", "Gönderilmedi mi? İptal et"), tone: "danger", fields: [field.text("note", c.w("Why it wasn't sent", "سبب عدم الإرسال", "Neden gönderilmedi"), { required: true, max: 500 })] },
            ]
          : [],
      sections: [
        {
          title: c.w("The payout", "التحويل", "Ödeme"),
          facts: [
            fact(c.w("Amount", "المبلغ", "Tutar"), formatUsd(p.amountCents)),
            fact(c.w("Month", "الشهر", "Ay"), p.period),
            fact(c.w("Prepared", "جُهّز", "Hazırlandı"), moment(c, p.preparedAt)),
            fact(c.w("Prepared by", "جهّزه", "Hazırlayan"), p.preparedBy),
            fact(c.w("Sent on", "تاريخ الإرسال", "Gönderim tarihi"), p.sentOn),
            fact(c.w("Bank reference", "الرقم المرجعي من البنك", "Banka referansı"), p.bankReference, "code"),
            p.sentAt && fact(c.w("Recorded", "سُجّل", "Kaydedildi"), `${moment(c, p.sentAt)} · ${p.sentBy}`),
            p.status === "sent" && fact(c.w("Receipt", "الإيصال", "Makbuz"), p.emailedAt ? c.w(`Emailed ${moment(c, p.emailedAt)}`, `أُرسل بالبريد ${moment(c, p.emailedAt)}`, `E-postayla gönderildi: ${moment(c, p.emailedAt)}`) : c.w("Not emailed", "لم يُرسل بالبريد", "E-postayla gönderilmedi")),
            p.status === "cancelled" && fact(c.w("Cancelled", "أُلغي", "İptal edildi"), [moment(c, p.cancelledAt), p.cancelNote].filter(Boolean).join(": ")),
          ],
        },
        {
          title: c.w("Designer and bank", "المصمم والبنك", "Tasarımcı ve banka"),
          facts: [
            { label: c.w("Designer", "المصمم", "Tasarımcı"), value: designer?.name ?? p.payeeName, to: designer ? { collection: "market-designers", item: designer.id } : undefined },
            fact(c.w("Account holder", "صاحب الحساب", "Hesap sahibi"), p.payeeName),
            fact(c.w("Bank", "البنك", "Banka"), `${p.bankName} (${countryName(p.bankCountry, c.lang)})`),
            fact(c.w("Account", "الحساب", "Hesap"), p.accountHint),
            fact("SWIFT/BIC", p.swift, "code"),
          ],
        },
      ],
    };
  },
  acts: {
    prepare: { action: noted(() => preparePayoutsAction(), prepared) },
    sent: { action: noted(saves(markPayoutSentAction), () => "Marked as sent. The designer was emailed a receipt."), data: given("payout") },
    cancel: { action: noted(saves(cancelPayoutAction), () => "Cancelled. The amount is back in the designer's balance."), data: given("payout") },
  },
  files: {
    bank: async (c) => (c.may("market.payouts") ? asStaff(c.staff, async () => fileFrom(await exportPayouts(), bankFileName())) : null),
  },
};

const bankFileName = () => `yallapp-studio-market-payouts-${payoutPeriod(payoutNow())}.csv`;

const CHECKS: Words = { submitted: ["To review", "بانتظار المراجعة", "İncelenecek"], changes_requested: ["Fix asked for", "طُلب تصحيحها", "Düzeltme istendi"], approved: ["Approved", "مقبولة", "Onaylandı"] };
const CHECK_TONES: Record<PayoutDetailsStatus, string> = { submitted: "warn", changes_requested: "error", approved: "success" };
const ORDER: Record<PayoutDetailsStatus, number> = { submitted: 0, changes_requested: 1, approved: 2 };

const documentName = (d: DesignerPayoutDetails, type: string) => `id-${d.designerId.slice(0, 8)}.${type === "application/pdf" ? "pdf" : type === "image/png" ? "png" : "jpg"}`;

export const payoutChecks: AdminCollection = {
  id: "payout-checks",
  icon: "verified_user",
  group: "market",
  permission: "view",
  change: "market.payouts",
  modern: true,
  label: (c) => c.w("Payout checks", "التحقق قبل التحويل", "Ödeme kontrolleri"),
  empty: (c) => c.w("No designer has sent their payout details yet.", "لم يرسل أي مصمم بيانات التحويل بعد.", "Henüz hiçbir tasarımcı ödeme bilgilerini göndermedi."),
  waits: async (c) => (await c.store.listDesignerPayoutDetails(["submitted"])).length,
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "Each designer's ID, name and country and their bank for SWIFT, checked once before their first payout (never before publishing); a change comes back here. ID numbers and accounts are encrypted, shown in full only to the team with Studio Market payouts.",
        "هوية كل مصمم واسمه وبلده وبنكه لتحويل SWIFT، تُراجع مرة واحدة قبل أول تحويل (وليس قبل النشر)، وأي تعديل يعود إلى هنا. أرقام الهويات والحسابات مشفرة ولا تظهر كاملة إلا لمن لديه صلاحية تحويلات سوق الاستوديو.",
        "Her tasarımcının kimliği, adı, ülkesi ve SWIFT için bankası ilk ödemeden önce bir kez kontrol edilir (yayından önce değil); bir değişiklik buraya geri gelir. Kimlik numaraları ve hesaplar şifrelidir, yalnızca Studio Market ödemeleri yetkisi olan ekibe tam gösterilir.",
      ),
      facts: [{ label: c.w("Payouts", "تحويلات المصممين", "Tasarımcı ödemeleri"), value: c.w("Open", "فتح", "Aç"), to: { collection: "payouts" } }],
    },
  ],
  filters: (c) => (["submitted", "changes_requested", "approved"] as const).map((value) => ({ value, label: word(c, CHECKS, value) })),
  list: async (c) => {
    const list = [...(await c.store.listDesignerPayoutDetails())].sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.submittedAt.getTime() - b.submittedAt.getTime());
    const designers = await c.store.listTemplateDesigners(list.map((d) => d.designerId));
    return list.map((d) => ({
      id: d.designerId,
      title: designers.find((x) => x.id === d.designerId)?.name ?? d.legalName,
      subtitle: c.w(`Sent ${moment(c, d.submittedAt)}`, `أُرسلت ${moment(c, d.submittedAt)}`, `Gönderildi: ${moment(c, d.submittedAt)}`),
      status: status(word(c, CHECKS, d.status), CHECK_TONES[d.status]),
      waiting: d.status === "submitted",
      filters: [d.status],
      words: [d.legalName],
    }));
  },
  detail: async (c, id) => {
    const d = await c.store.getDesignerPayoutDetails(id);
    if (!d) return null;
    const reveal = c.may("market.payouts");
    const [designer, document] = await Promise.all([c.store.getTemplateDesigner(id), d.idDocumentAssetId ? c.store.getAsset(d.idDocumentAssetId) : null]);
    const view = detailsView(d, encryptionKey(), reveal);
    const money = designer ? (await designerMoney(c.store, id, payoutNow())).money : null;
    // The checks as they are seen now: changed meanwhile, the decision is refused.
    const seen = d.submittedAt.toISOString();
    const sentField = field.select("seen", c.w("The checks sent on", "البيانات المرسلة في", "Gönderilme zamanı"), [{ value: seen, label: moment(c, d.submittedAt)! }]);
    return {
      title: designer?.name ?? view.legalName,
      subtitle: designer ? `${designer.slug} · ${c.w("profile in", "الملف في", "profil ülkesi:")} ${countryName(designer.country, c.lang)}` : null,
      status: status(word(c, CHECKS, d.status), CHECK_TONES[d.status]),
      actions:
        d.status === "submitted"
          ? [
              { id: "approve", label: c.w("Approve", "قبول", "Onayla"), tone: "primary", fields: [sentField], values: { seen } },
              { id: "fix", label: c.w("Ask for a fix", "طلب تصحيح", "Düzeltme iste"), fields: [sentField, field.long("note", c.w("Note to the designer", "ملاحظة للمصمم", "Tasarımcıya not"), { required: true, max: DETAILS_LIMITS.note })], values: { seen } },
            ]
          : [],
      sections: [
        ...(d.status !== "submitted" && d.reviewedAt
          ? [
              {
                title: null,
                text: `${d.status === "approved" ? c.w(`Approved by ${d.reviewedBy} on ${moment(c, d.reviewedAt)}`, `قبلها ${d.reviewedBy} في ${moment(c, d.reviewedAt)}`, `${moment(c, d.reviewedAt)} tarihinde ${d.reviewedBy} onayladı`) : c.w(`Fix asked for by ${d.reviewedBy} on ${moment(c, d.reviewedAt)}`, `طلب ${d.reviewedBy} تصحيحها في ${moment(c, d.reviewedAt)}`, `${moment(c, d.reviewedAt)} tarihinde ${d.reviewedBy} düzeltme istedi`)}${d.reviewNote ? `: “${d.reviewNote}”` : "."}`,
              },
            ]
          : []),
        ...(view.masked ? [{ title: null, tone: "info" as const, text: c.w("The ID number, the account and the ID document need the Studio Market payouts permission (owners and admins).", "رقم الهوية والحساب ووثيقة الهوية تحتاج إلى صلاحية تحويلات سوق الاستوديو (المالكون والمديرون).", "Kimlik numarası, hesap ve kimlik belgesi için Studio Market ödemeleri yetkisi gerekir (sahipler ve yöneticiler).") }] : []),
        ...(money ? [{ title: c.w("Balance", "الرصيد", "Bakiye"), facts: [fact(c.w("Balance", "الرصيد", "Bakiye"), formatUsd(money.availableCents)), fact(c.w("Earned", "الأرباح", "Kazanç"), formatUsd(money.earnedCents))] }] : []),
        {
          title: c.w("ID", "الهوية", "Kimlik"),
          facts: [
            fact(c.w("Name on the ID", "الاسم في الهوية", "Kimlikteki ad"), view.legalName),
            fact(c.w("Lives in", "يقيم في", "Yaşadığı ülke"), countryName(view.country, c.lang)),
            fact(c.w("Kind", "النوع", "Tür"), view.idType === "passport" ? c.w("Passport", "جواز سفر", "Pasaport") : c.w("National ID card", "بطاقة هوية وطنية", "Ulusal kimlik kartı")),
            fact(c.w("Number", "الرقم", "Numara"), view.idNumber, reveal ? "code" : "text"),
            document && reveal
              ? { label: c.w("Document", "الوثيقة", "Belge"), value: `${document.contentType === "application/pdf" ? "PDF" : c.w("Picture", "صورة", "Resim")}, ${Math.ceil(document.size / 1024)} KB`, file: "document" }
              : fact(c.w("Document", "الوثيقة", "Belge"), document ? c.w("Added", "مضافة", "Eklendi") : c.w("None", "لا توجد", "Yok")),
          ],
        },
        {
          title: c.w("Bank for SWIFT", "البنك لتحويل SWIFT", "SWIFT için banka"),
          facts: [
            fact(c.w("Account holder", "صاحب الحساب", "Hesap sahibi"), view.holderName),
            fact(view.accountKind === "iban" ? "IBAN" : c.w("Account number", "رقم الحساب", "Hesap numarası"), view.account, reveal ? "code" : "text"),
            fact("SWIFT/BIC", view.swift, "code"),
            fact(c.w("Routing or sort code", "رمز التوجيه أو الفرز", "Yönlendirme veya şube kodu"), view.bankCode),
            fact(c.w("Bank", "البنك", "Banka"), view.bankName),
            fact(c.w("Bank's country", "بلد البنك", "Bankanın ülkesi"), countryName(view.bankCountry, c.lang)),
            fact(c.w("Address", "العنوان", "Adres"), view.address),
          ],
        },
        { title: null, facts: designer ? [{ label: c.w("Designer", "المصمم", "Tasarımcı"), value: designer.name, to: { collection: "market-designers", item: id } }] : [] },
      ],
    };
  },
  acts: {
    approve: { action: noted(saves(reviewPayoutDetailsAction), () => "Approved. Their payouts can go out; they were emailed."), data: given("designer", { decision: "approve" }) },
    fix: { action: noted(saves(reviewPayoutDetailsAction), () => "Sent back to the designer with your note; they were emailed."), data: given("designer", { decision: "fix" }) },
  },
  files: {
    document: async (c, id) => {
      const details = c.may("market.payouts") ? await c.store.getDesignerPayoutDetails(id) : null;
      const document = details?.idDocumentAssetId ? await c.store.getAsset(details.idDocumentAssetId) : null;
      if (!details || !document) return null;
      return asStaff(c.staff, async () => fileFrom(await openDocument(new Request(c.link(idDocumentLink(document.id))), { params: Promise.resolve({ id: document.id }) }), documentName(details, document.contentType)));
    },
  },
};
