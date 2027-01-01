import { cancelContractAction, changeContractAction, createContractAction, resendContractAction, saveAutoNoteAction, sendContractAction } from "@/app/actions/admin-contracts";
import { accountsForContracts } from "../../../contracts/auto";
import { clientForContract } from "../../../contracts/clients";
import { contractPdfResponse } from "../../../contracts/download";
import { CONTRACT_APP_DAYS, CONTRACT_ROW_STATES, contractRows } from "../../../contracts/in-app";
import { CONTRACT_KEEP_DAYS, CONTRACT_REFUSALS, contractDeletesOn, ensureDefaultTemplates, newestTemplates, NOT_SIGNED, partyReady, versionIntact, yallappParty, type ContractRefusal } from "../../../contracts/service";
import { CONTRACT_FIELD_MAX, CONTRACT_STATUSES, type Contract, type ContractFields, type ContractSignature, type ContractTemplate, type ContractVersion } from "../../../contracts/types";
import type { FormState } from "../../../forms";
import { count, day, fact, field, joined, saves, section } from "../../../owner/content/build";
import type { Field, FileOut, Form, Option } from "../../../owner/content/types";
import type { StaffContext } from "../../api/http";
import { choices, status, toneOf, word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { said, told, utc, wrong, type Ends } from "./contracts-kit";
import { failedSyncs } from "./contracts-people";
import { contractSections } from "./contracts-text";
import { actor, DONE, EVENT, IN_APP, IN_APP_TONE, LANGUAGE, METHOD, STATUS, STATUS_TONE, VERSION, VERSION_TONE, WHO_HAS_NO_PLAN, WHO_HAS_PLAN } from "./contracts-words";

/** 326 Admin › Contracts: every contract with its versions, words, signatures and history; making, sending, changing and cancelling one. */

const ends: Ends = (to) => {
  const refused = to.get("refused");
  return said(DONE, to.get("done")) ?? (refused !== null && refused in CONTRACT_REFUSALS ? wrong(CONTRACT_REFUSALS[refused as ContractRefusal]) : undefined);
};

const versionText = (c: AdminContent, n: number) => c.w(`version ${count(c, n)}`, `النسخة ${count(c, n)}`, `sürüm ${count(c, n)}`);
const VersionText = (c: AdminContent, n: number) => c.w(`Version ${count(c, n)}`, `النسخة ${count(c, n)}`, `Sürüm ${count(c, n)}`);

async function pdfOf(c: AdminContent, contract: Contract | null, version: number | null): Promise<FileOut | null> {
  const answer = contract ? await contractPdfResponse(c.store, contract, version, { signedOnly: false }) : null;
  if (!answer?.ok) return null;
  const name = /filename="([^"]+)"/.exec(answer.headers.get("content-disposition") ?? "")?.[1] ?? "contract.pdf";
  return { name, type: "application/pdf", content: Buffer.from(await answer.arrayBuffer()) };
}

const pdfFact = (c: AdminContent, signed: boolean) => ({
  label: signed ? c.w("The signed PDF", "ملف PDF الموقّع", "İmzalı PDF") : c.w("Preview PDF", "معاينة PDF", "PDF önizleme"),
  value: signed ? c.w("Signed contract.pdf", "العقد الموقّع.pdf", "İmzalı sözleşme.pdf") : c.w("Contract preview.pdf", "معاينة العقد.pdf", "Sözleşme önizlemesi.pdf"),
  file: "pdf",
});

const signedLine = (c: AdminContent, s: ContractSignature) =>
  c.w(
    `Signed ${utc(c, s.signedAt)} by ${s.signerName}, ${s.signerTitle}`,
    `وُقّعت ${utc(c, s.signedAt)} بواسطة ${s.signerName}، ${s.signerTitle}`,
    `${utc(c, s.signedAt)} tarihinde ${s.signerName}, ${s.signerTitle} imzaladı`,
  );

const madeLine = (c: AdminContent, v: ContractVersion) =>
  joined(c, [
    c.w(`Made ${utc(c, v.createdAt)} by ${actor(c, v.createdBy)}`, `أُنشئت ${utc(c, v.createdAt)} بواسطة ${actor(c, v.createdBy)}`, `${utc(c, v.createdAt)} tarihinde ${actor(c, v.createdBy)} hazırladı`),
    v.sentAt ? c.w(`sent ${utc(c, v.sentAt)}`, `أُرسلت ${utc(c, v.sentAt)}`, `gönderildi: ${utc(c, v.sentAt)}`) : null,
    v.openedAt ? c.w(`opened ${utc(c, v.openedAt)}`, `فُتحت ${utc(c, v.openedAt)}`, `açıldı: ${utc(c, v.openedAt)}`) : null,
  ]);

const labels = (c: AdminContent): Record<keyof ContractFields, string> => ({
  client_company: c.w("Client company", "شركة العميل", "Müşteri şirketi"),
  service: c.w("Service", "الخدمة", "Hizmet"),
  service_details: c.w("Service details", "تفاصيل الخدمة", "Hizmet ayrıntıları"),
  price: c.w("Price", "السعر", "Fiyat"),
  period: c.w("Period", "المدة", "Süre"),
  our_duties: c.w("More of our duties (one per line)", "التزامات أخرى علينا (كل التزام في سطر)", "Ek yükümlülüklerimiz (her satıra bir tane)"),
  client_duties: c.w("More of the client's duties (one per line)", "التزامات أخرى على العميل (كل التزام في سطر)", "Müşterinin ek yükümlülükleri (her satıra bir tane)"),
});

function contractFields(c: AdminContent, when?: Field["when"]): Field[] {
  const of = labels(c);
  const more = when ? { when } : {};
  return [
    field.text("client_company", of.client_company, { max: CONTRACT_FIELD_MAX.client_company, required: true, ...more }),
    field.text("service", of.service, { max: CONTRACT_FIELD_MAX.service, required: true, ...more }),
    field.text("price", of.price, { max: CONTRACT_FIELD_MAX.price, hint: c.w("As it should read, for example: USD 1,200 a year.", "كما سيظهر في العقد، مثل: 1,200 دولار في السنة.", "Sözleşmede okunacağı gibi, örneğin: yılda 1.200 USD."), ...more }),
    field.text("period", of.period, { max: CONTRACT_FIELD_MAX.period, hint: c.w("For example: 12 months from 1 January 2027.", "مثل: 12 شهرًا من 1 يناير 2027.", "Örneğin: 1 Ocak 2027'den itibaren 12 ay."), ...more }),
    field.long("service_details", of.service_details, { max: CONTRACT_FIELD_MAX.service_details, ...more }),
    field.long("our_duties", of.our_duties, { max: CONTRACT_FIELD_MAX.our_duties, hint: c.w("Added after the template's list of what Yallapp does.", "تُضاف بعد قائمة ما تقدمه Yallapp في القالب.", "Şablondaki Yallapp'ın yaptıkları listesinden sonra eklenir."), ...more }),
    field.long("client_duties", of.client_duties, { max: CONTRACT_FIELD_MAX.client_duties, hint: c.w("Added after the template's list of what the client does.", "تُضاف بعد قائمة ما على العميل في القالب.", "Şablondaki müşterinin yaptıkları listesinden sonra eklenir."), ...more }),
  ];
}

const lawyer = (c: AdminContent) => c.w("Draft, have a lawyer review before sending", "مسودة، اعرضها على محامٍ قبل الإرسال", "Taslak, göndermeden önce bir avukata inceletin");
const templateOptions = (c: AdminContent, templates: ContractTemplate[], withLanguage: boolean): Option[] =>
  templates.map((t) => ({ value: t.id, label: joined(c, [`${t.name} (${withLanguage ? `${word(c, LANGUAGE, t.lang)}, ` : ""}${versionText(c, t.version)})`, t.review === "draft" ? lawyer(c) : null]) }));

/** Each choice of the form asks only for what its contract needs: a client with a plan has theirs made from it, and only a note is added. */
async function createContract(data: FormData, who: StaffContext): Promise<FormState | void> {
  const kind = data.get("who");
  if (kind === "plan" || kind === "account") {
    const id = String(data.get("account") ?? "");
    const client = id ? await clientForContract(who.deps.store, id, who.deps.now) : null;
    if (client && client.subscriber !== (kind === "plan")) return wrong(kind === "plan" ? WHO_HAS_NO_PLAN : WHO_HAS_PLAN, "account");
    data.set("who", "account");
  }
  return told(saves(createContractAction), ends)(data);
}

/** What a change of this contract starts from: the newest words of its own template. */
async function changeOf(c: AdminContent, contract: Contract) {
  await ensureDefaultTemplates(c.store, c.now);
  const templates = await c.store.listContractTemplates();
  const sameKind = newestTemplates(templates).filter((t) => t.lang === contract.lang);
  const own = contract.templateId ? templates.find((t) => t.id === contract.templateId) : undefined;
  return { sameKind, chosen: sameKind.find((t) => t.family === own?.family) ?? sameKind[0], own };
}

export const contracts: AdminCollection = {
  id: "contracts",
  icon: "signature",
  group: "clients",
  permission: "view",
  change: "contracts.manage",
  modern: true,
  label: (c) => c.w("Contracts", "العقود", "Sözleşmeler"),
  addLabel: (c) => c.w("New contract", "عقد جديد", "Yeni sözleşme"),
  empty: (c) => c.w("No contracts here.", "لا توجد عقود هنا.", "Burada sözleşme yok."),
  waits: async (c) => (await c.store.listContracts({ statuses: ["sent", "opened", "new_version"], limit: 500 })).length,
  head: async (c) => {
    const [party, accounts, syncs] = await Promise.all([yallappParty(c.store), accountsForContracts(c.store, c.now), failedSyncs(c)]);
    const ready = partyReady(party);
    const rows = await contractRows(c.store, c.now, accounts.missing);
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          `Contracts between Yallapp and its clients. Every subscriber gets theirs by itself: sent by email, confirmed with a code and signed online or in Yallapp Business. A client who hasn't signed ${CONTRACT_APP_DAYS} days after seeing it there can open Yallapp Business only to sign it; their app, its customers and their payments never wait for it.`,
          `العقود بين Yallapp وعملائها. يصل كل مشترك عقده تلقائيًا: يُرسل بالبريد ويُؤكد بكود ويُوقّع على الموقع أو في Yallapp Business. العميل الذي لم يوقّع بعد ${CONTRACT_APP_DAYS} أيام من رؤيته هناك يفتح Yallapp Business للتوقيع فقط، أما تطبيقه وعملاؤه ومدفوعاته فلا تتوقف أبدًا.`,
          `Yallapp ile müşterileri arasındaki sözleşmeler. Her abone kendisininkini otomatik alır: e-postayla gönderilir, kodla onaylanır, internette ya da Yallapp Business'ta imzalanır. Orada gördükten ${CONTRACT_APP_DAYS} gün sonra hâlâ imzalamayan müşteri Yallapp Business'ı yalnızca imzalamak için açabilir; uygulaması, müşterileri ve ödemeleri bunu hiç beklemez.`,
        ),
      },
      ready ? { title: null } : { title: null, tone: "warn", text: c.w("Yallapp's details aren't saved yet. Save them once, and every subscriber gets their contract by itself.", "بيانات Yallapp غير محفوظة بعد. احفظها مرة واحدة ويصل كل مشترك عقده تلقائيًا.", "Yallapp'ın bilgileri henüz kaydedilmedi. Bir kez kaydedin, her abone sözleşmesini otomatik alsın.") },
      {
        title: null,
        facts: [
          { label: c.w("Yallapp's details", "بيانات Yallapp", "Yallapp'ın bilgileri"), value: ready ? party.name : c.w("Not saved yet", "لم تُحفظ بعد", "Henüz kaydedilmedi"), tone: ready ? undefined : "warn", to: { collection: "contract-party" } },
          { label: c.w("Subscribers who will get theirs", "مشتركون سيصلهم العقد", "Sözleşmesi gidecek aboneler"), value: count(c, accounts.missing.length), to: { collection: "contract-waiting", filter: "waiting" } },
          accounts.notNeeded.length ? { label: c.w("Not needed", "لا يحتاجون إلى عقد", "Sözleşme gerekmeyenler"), value: count(c, accounts.notNeeded.length), to: { collection: "contract-waiting", filter: "not_needed" } } : null,
          c.may("contracts.manage") ? { label: c.w("Contract templates", "قوالب العقود", "Sözleşme şablonları"), value: c.w("Open", "فتح", "Aç"), to: { collection: "contract-templates" } } : null,
        ],
      },
      syncs.length
        ? {
            title: c.w("Needs attention", "يحتاج إلى متابعة", "İlgilenilmesi gerekenler"),
            text: c.w(
              "Automatic contracts that couldn't be made or sent. Payments are never held for them; each is tried again an hour later, or now with Retry.",
              "عقود تلقائية تعذّر إنشاؤها أو إرسالها. لا تتوقف أي دفعة بسببها، وتُعاد المحاولة بعد ساعة أو الآن من صفحة كل منها.",
              "Hazırlanamayan ya da gönderilemeyen otomatik sözleşmeler. Ödemeler bunları beklemez; her biri bir saat sonra ya da hemen, kendi sayfasından yeniden denenir.",
            ),
            tone: "warn",
            lines: syncs.map((f) => ({ title: f.name, detail: c.k(f.lastError ?? ""), to: { collection: "contract-attention", item: f.clientId } })),
          }
        : { title: null },
      {
        title: c.w("Who signed in Yallapp Business", "من وقّع في Yallapp Business", "Yallapp Business'ta kimler imzaladı"),
        tiles: CONTRACT_ROW_STATES.map((state) => {
          const n = rows.filter((r) => r.state === state).length;
          return { label: word(c, IN_APP, state), value: count(c, n), tone: n ? toneOf(IN_APP_TONE[state]) : undefined, to: { collection: "contract-signers", filter: state } };
        }),
      },
    ];
  },
  filters: (c) => [{ value: "not_signed", label: c.w("Not signed", "غير موقّعة", "İmzalanmamış") }, ...choices(c, STATUS, CONTRACT_STATUSES)],
  list: async (c) =>
    (await c.store.listContracts({ limit: 1000 })).map((x) => ({
      id: x.id,
      title: x.companyName,
      subtitle: joined(c, [x.number, versionText(c, x.currentVersion), word(c, LANGUAGE, x.lang), x.recipientEmail]),
      status: status(word(c, STATUS, x.status), STATUS_TONE[x.status]),
      meta: [
        x.clientId ? c.w("on Yallapp", "على Yallapp", "Yallapp'ta") : null,
        x.autoClientId ? c.w("automatic", "تلقائي", "otomatik") : null,
        c.w(`Changed ${day(c, x.updatedAt)}`, `آخر تغيير ${day(c, x.updatedAt)}`, `Değişiklik: ${day(c, x.updatedAt)}`),
      ],
      filters: [x.status, ...(NOT_SIGNED.includes(x.status) ? ["not_signed"] : [])],
    })),
  detail: async (c, id) => {
    const contract = await c.store.getContract(id);
    if (!contract) return null;
    const [versions, signatures, events, party, client, { chosen, own }] = await Promise.all([
      c.store.listContractVersions(contract.id),
      c.store.listContractSignatures(contract.id),
      c.store.listContractEvents(contract.id),
      yallappParty(c.store),
      contract.clientId ? c.store.getClientById(contract.clientId) : null,
      changeOf(c, contract),
    ]);
    const latest = versions.at(-1)!;
    const open = !contract.cancelledAt;
    const signed = signatures.some((s) => s.versionId === latest.id);
    const next = latest.version + 1;
    const draftWords = open && (chosen ?? own)?.review === "draft";
    return {
      title: contract.companyName,
      subtitle: joined(c, [contract.number, versionText(c, contract.currentVersion), word(c, LANGUAGE, contract.lang), contract.recipientEmail]),
      status: status(word(c, STATUS, contract.status), STATUS_TONE[contract.status]),
      canEdit: open && Boolean(chosen) && !contract.autoClientId,
      actions: !open
        ? []
        : [
            ...(latest.status === "draft"
              ? [{ id: "send", label: c.w("Send to sign", "إرسال للتوقيع", "İmzaya gönder"), tone: "primary" as const, confirm: c.w(`Send version ${latest.version} to ${contract.recipientEmail} to sign?`, `إرسال النسخة ${latest.version} إلى ${contract.recipientEmail} للتوقيع؟`, `Sürüm ${latest.version}, imzalanması için ${contract.recipientEmail} adresine gönderilsin mi?`) }]
              : []),
            ...(latest.status === "sent" || latest.status === "opened"
              ? [{ id: "resend", label: c.w("Send again", "إرسال مرة أخرى", "Yeniden gönder"), confirm: c.w(`Send the link again to ${contract.recipientEmail}? The earlier link stops working.`, `إرسال الرابط مرة أخرى إلى ${contract.recipientEmail}؟ سيتوقف الرابط السابق.`, `Bağlantı ${contract.recipientEmail} adresine yeniden gönderilsin mi? Önceki bağlantı çalışmaz olur.`) }]
              : []),
            {
              id: "cancel",
              label: c.w("Cancel the contract", "إلغاء العقد", "Sözleşmeyi iptal et"),
              tone: "danger" as const,
              confirm: c.w("Cancel this contract? Its waiting version can't be signed any more; signed versions stay.", "إلغاء هذا العقد؟ لن يمكن توقيع النسخة المنتظرة، وتبقى النسخ الموقّعة.", "Bu sözleşme iptal edilsin mi? Bekleyen sürümü artık imzalanamaz; imzalı sürümler kalır."),
              fields: [field.text("note", c.w("Why (for the history)", "السبب (للسجل)", "Neden (geçmiş için)"), { max: 300 })],
            },
          ],
      children: [{ collection: "contract-versions", label: c.w("Versions", "النسخ", "Sürümler"), count: versions.length }],
      sections: [
        contract.accountDeletedAt
          ? {
              title: null,
              tone: "info",
              text: c.w(
                `The client's account was deleted on ${utc(c, contract.accountDeletedAt)}. This contract is kept ${CONTRACT_KEEP_DAYS} days, then deleted on ${utc(c, contractDeletesOn(contract))} with its versions and signatures.`,
                `حُذف حساب العميل في ${utc(c, contract.accountDeletedAt)}. يُحتفظ بهذا العقد ${CONTRACT_KEEP_DAYS} يومًا، ثم يُحذف في ${utc(c, contractDeletesOn(contract))} مع نسخه وتوقيعاته.`,
                `Müşterinin hesabı ${utc(c, contract.accountDeletedAt)} tarihinde silindi. Bu sözleşme ${CONTRACT_KEEP_DAYS} gün saklanır, sonra ${utc(c, contractDeletesOn(contract))} tarihinde sürümleri ve imzalarıyla silinir.`,
              ),
            }
          : { title: null },
        draftWords ? { title: null, tone: "warn", text: c.w("Draft, have a lawyer review before sending. The template's words are a starting point, not legal advice.", "مسودة، اعرضها على محامٍ قبل الإرسال. نص القالب نقطة بداية وليس استشارة قانونية.", "Taslak, göndermeden önce bir avukata inceletin. Şablondaki metin bir başlangıçtır, hukuki tavsiye değildir.") } : { title: null },
        open && latest.status === "draft" && !partyReady(party) && c.may("contracts.manage")
          ? { title: null, tone: "warn", text: c.w("Sending needs Yallapp's details: save them on the Contracts page.", "الإرسال يحتاج إلى بيانات Yallapp: احفظها من صفحة العقود.", "Göndermek için Yallapp'ın bilgileri gerekir: Sözleşmeler sayfasında kaydedin.") }
          : { title: null },
        {
          title: null,
          facts: [
            client
              ? { label: c.w("Client", "العميل", "Müşteri"), value: c.w("The client's account", "حساب العميل", "Müşterinin hesabı"), to: { collection: "clients", item: client.id } }
              : fact(c.w("Client", "العميل", "Müşteri"), c.w("Not on Yallapp", "ليس على Yallapp", "Yallapp'ta değil")),
            fact(c.w("Goes to", "يُرسل إلى", "Gittiği adres"), contract.recipientEmail, "email"),
            pdfFact(c, signed),
          ],
        },
        {
          title: c.w("Versions", "النسخ", "Sürümler"),
          lines: [...versions].reverse().map((v) => {
            const s = signatures.find((one) => one.versionId === v.id);
            return {
              title: VersionText(c, v.version),
              detail: [madeLine(c, v), s ? signedLine(c, s) : null, versionIntact(contract, v) ? null : c.w("The words no longer match this version's hash.", "لم يعد النص مطابقًا لبصمة هذه النسخة.", "Metin artık bu sürümün özetiyle eşleşmiyor.")].filter(Boolean).join("\n"),
              status: status(word(c, VERSION, v.status), VERSION_TONE[v.status]),
              to: { collection: "contract-versions", item: String(v.version), parent: contract.id },
            };
          }),
        },
        ...(contract.autoClientId
          ? [
              {
                title: c.w("Automatic contract", "عقد تلقائي", "Otomatik sözleşme"),
                text: c.w(
                  "Made from the account's services (its apps' plans with the period and price paid, the plans' features and limits, paid add-ons, Yalla products and a bundle offer). A change to them makes a new version to sign; a renewal doesn't. The services aren't picked here: only a note.",
                  "يُكتب من خدمات الحساب (باقات تطبيقاته بالمدة والسعر المدفوع، ومزايا الباقات وحدودها، والإضافات المدفوعة، ومنتجات Yalla، وعرض الحزمة). أي تغيير فيها ينشئ نسخة جديدة للتوقيع، والتجديد لا ينشئها. لا تُختار الخدمات هنا: ملاحظة فقط.",
                  "Hesabın hizmetlerinden hazırlanır (uygulamalarının planları, ödenen süre ve fiyat, planların özellikleri ve sınırları, ücretli ek hizmetler, Yalla ürünleri ve paket teklifi). Bunlardaki bir değişiklik imzalanacak yeni bir sürüm oluşturur; yenileme oluşturmaz. Hizmetler burada seçilmez: yalnızca not eklenir.",
                ),
                facts: [fact(c.w("Note", "الملاحظة", "Not"), contract.note)],
                actions: open
                  ? [
                      {
                        id: "note",
                        label: c.w("Save the note and send a new version", "حفظ الملاحظة وإرسال نسخة جديدة", "Notu kaydet ve yeni sürüm gönder"),
                        confirm: c.w(`Save the note and send version ${next} to sign?`, `حفظ الملاحظة وإرسال النسخة ${next} للتوقيع؟`, `Not kaydedilip sürüm ${next} imzaya gönderilsin mi?`),
                        fields: [field.long("note", c.w("Note", "الملاحظة", "Not"), { max: 1000 })],
                        values: { note: contract.note ?? "" },
                      },
                    ]
                  : [],
              },
            ]
          : []),
        {
          title: `${VersionText(c, latest.version)}: ${latest.title}`,
          text: partiesText(c, latest),
        },
        ...contractSections(latest.body),
        {
          title: c.w("History", "السجل", "Geçmiş"),
          lines: [...events].reverse().map((e) => ({
            title: joined(c, [word(c, EVENT, e.kind), e.version ? versionText(c, e.version) : null]),
            detail: joined(c, [utc(c, e.createdAt), actor(c, e.actor), e.ip, e.note]),
          })),
        },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    if (!id) {
      await ensureDefaultTemplates(c.store, c.now);
      const [templates, party] = await Promise.all([c.store.listContractTemplates(), yallappParty(c.store)]);
      const newest = newestTemplates(templates);
      const filled = { field: "who", is: ["account", "company"] };
      return {
        fields: [
          field.info(
            "about",
            c.w(
              "For a special contract, or a company that isn't on Yallapp. Subscribers get theirs by themselves, so there is nothing to do here for them.",
              "لعقد خاص، أو لشركة ليست على Yallapp. المشتركون تصلهم عقودهم تلقائيًا، فلا حاجة إلى شيء هنا.",
              "Özel bir sözleşme ya da Yallapp'ta olmayan bir şirket içindir. Aboneler kendi sözleşmelerini otomatik alır, onlar için burada yapılacak bir şey yok.",
            ),
          ),
          ...(partyReady(party) ? [] : [field.info("party", c.w("Yallapp's details aren't saved yet: the draft can be made, but it can't be sent until they are (at the top of Contracts).", "بيانات Yallapp غير محفوظة بعد: يمكن إنشاء المسودة، لكن لا يمكن إرسالها حتى تُحفظ (أعلى صفحة العقود).", "Yallapp'ın bilgileri henüz kaydedilmedi: taslak hazırlanabilir, ancak bilgiler kaydedilene kadar (Sözleşmeler sayfasının üstünde) gönderilemez."))]),
          field.select("who", c.w("Who it is for", "لمن العقد", "Kimin için"), [
            { value: "account", label: c.w("A client on Yallapp", "عميل على Yallapp", "Yallapp'taki bir müşteri") },
            { value: "plan", label: c.w("A client with a plan", "عميل له باقة", "Planı olan bir müşteri") },
            { value: "company", label: c.w("A company not on Yallapp yet", "شركة ليست على Yallapp بعد", "Henüz Yallapp'ta olmayan bir şirket") },
          ]),
          field.info(
            "plan",
            c.w(
              "This client has a plan: their contract is made from what they have with us, and goes to their email and to Yallapp Business. Here you can only add a note to it, and send it now.",
              "لهذا العميل باقة: يُكتب عقده مما لديه معنا، ويصل إلى بريده وإلى Yallapp Business. هنا تضيف ملاحظة فقط وترسله الآن.",
              "Bu müşterinin bir planı var: sözleşmesi bizdeki hizmetlerinden hazırlanır, e-postasına ve Yallapp Business'a gider. Burada yalnızca bir not ekleyip şimdi gönderebilirsiniz.",
            ),
            { when: { field: "who", is: ["plan"] } },
          ),
          field.find("account", c.w("Client", "العميل", "Müşteri"), { collection: "contract-clients" }, { required: true, when: { field: "who", is: ["account", "plan"] }, hint: c.w("Search by name, app or email.", "ابحث بالاسم أو التطبيق أو البريد.", "Ad, uygulama ya da e-postayla arayın.") }),
          field.long("note", c.w("Note on their contract (optional)", "ملاحظة على عقده (اختيارية)", "Sözleşmesine not (isteğe bağlı)"), { max: 1000, when: { field: "who", is: ["plan"] } }),
          field.email("email", c.w("Email the contract goes to", "البريد الذي يُرسل إليه العقد", "Sözleşmenin gideceği e-posta"), {
            when: filled,
            hint: c.w("The signer confirms it with a code. Empty for a client on Yallapp: the client's own email.", "يؤكده الموقّع بكود. فارغ لعميل على Yallapp: بريد العميل نفسه.", "İmzalayan kişi kodla onaylar. Yallapp'taki bir müşteri için boş bırakılırsa müşterinin kendi e-postası kullanılır."),
          }),
          field.select("template", c.w("Template", "القالب", "Şablon"), templateOptions(c, newest, true), { when: filled }),
          ...contractFields(c, filled),
        ],
        values: { who: "account", template: newest[0]?.id ?? "" },
      };
    }
    const contract = await c.store.getContract(id);
    const latest = contract ? (await c.store.listContractVersions(contract.id)).at(-1) : null;
    if (!contract || !latest || contract.cancelledAt || contract.autoClientId) return null;
    const { sameKind, chosen } = await changeOf(c, contract);
    if (!chosen) return null;
    const draft = latest.status === "draft";
    const next = latest.version + 1;
    return {
      fields: section(draft ? c.w("Change the draft", "تعديل المسودة", "Taslağı değiştir") : c.w("Change the contract", "تعديل العقد", "Sözleşmeyi değiştir"), [
        field.info(
          "about",
          draft
            ? c.w("The draft hasn't been sent: its words can change.", "لم تُرسل المسودة بعد: يمكن تغيير نصها.", "Taslak gönderilmedi: metni değişebilir.")
            : c.w(
                `Version ${latest.version} was sent, so its words never change. Saving makes version ${next}, emails it to the client and asks them to sign again. ${latest.status === "signed" ? "The signed version stays stored and downloadable." : `Version ${latest.version} can no longer be signed.`}`,
                `أُرسلت النسخة ${latest.version}، فلا يتغير نصها أبدًا. الحفظ ينشئ النسخة ${next} ويرسلها بالبريد إلى العميل ليوقّع من جديد. ${latest.status === "signed" ? "تبقى النسخة الموقّعة محفوظة ويمكن تنزيلها." : `ولن يمكن توقيع النسخة ${latest.version} بعد ذلك.`}`,
                `Sürüm ${latest.version} gönderildi, metni artık değişmez. Kaydetmek sürüm ${next} oluşturur, müşteriye e-postayla gönderir ve yeniden imza ister. ${latest.status === "signed" ? "İmzalı sürüm saklanır ve indirilebilir." : `Sürüm ${latest.version} artık imzalanamaz.`}`,
              ),
        ),
        field.email("email", c.w("Email the contract goes to", "البريد الذي يُرسل إليه العقد", "Sözleşmenin gideceği e-posta"), { required: true }),
        field.select("template", c.w("Template", "القالب", "Şablon"), templateOptions(c, sameKind, false)),
        ...contractFields(c),
      ]),
      values: { template: chosen.id, email: contract.recipientEmail, ...latest.fields },
    };
  },
  save: { action: (data, who) => (data.has("id") ? told(saves(changeContractAction), ends)(data) : createContract(data, who)) },
  files: { pdf: async (c, id) => pdfOf(c, await c.store.getContract(id), null) },
  acts: {
    send: { action: told(sendContractAction, ends) },
    resend: { action: told(resendContractAction, ends) },
    cancel: { action: told(cancelContractAction, ends) },
    note: { action: told(saveAutoNoteAction, ends) },
  },
};

const partiesText = (c: AdminContent, v: ContractVersion) => {
  const ours = v.parties.yallapp.name || c.w("Yallapp (details not saved yet)", "Yallapp (البيانات غير محفوظة بعد)", "Yallapp (bilgiler henüz kaydedilmedi)");
  const theirs = `${v.parties.client.company} (${v.parties.client.email})`;
  return c.w(`${ours} and ${theirs}`, `${ours} و${theirs}`, `${ours} ve ${theirs}`);
};

/** One version: its words, its PDF, and who signed it. */
export const contractVersions: AdminCollection = {
  id: "contract-versions",
  parent: "contracts",
  icon: "description",
  group: "clients",
  permission: "view",
  modern: true,
  label: (c) => c.w("Versions", "النسخ", "Sürümler"),
  list: async (c) => {
    const contract = c.parent ? await c.store.getContract(c.parent) : null;
    if (!contract) return [];
    return [...(await c.store.listContractVersions(contract.id))].reverse().map((v) => ({
      id: String(v.version),
      title: VersionText(c, v.version),
      subtitle: v.title,
      status: status(word(c, VERSION, v.status), VERSION_TONE[v.status]),
      meta: [utc(c, v.createdAt)],
    }));
  },
  detail: async (c, id) => {
    const contract = c.parent ? await c.store.getContract(c.parent) : null;
    const version = contract ? (await c.store.listContractVersions(contract.id)).find((v) => String(v.version) === id) : null;
    if (!contract || !version) return null;
    const signature = await c.store.getContractSignature(version.id);
    const intact = versionIntact(contract, version);
    return {
      title: `${contract.companyName}: ${versionText(c, version.version)}`,
      subtitle: version.title,
      status: status(word(c, VERSION, version.status), VERSION_TONE[version.status]),
      sections: [
        {
          title: null,
          facts: [
            pdfFact(c, signature !== null),
            fact(c.w("Made", "أُنشئت", "Hazırlandı"), `${utc(c, version.createdAt)} · ${actor(c, version.createdBy)}`),
            fact(c.w("Sent", "أُرسلت", "Gönderildi"), utc(c, version.sentAt)),
            fact(c.w("Opened", "فُتحت", "Açıldı"), utc(c, version.openedAt)),
            { label: c.w("The words' hash (SHA-256)", "بصمة النص (SHA-256)", "Metnin özeti (SHA-256)"), value: version.contentHash, kind: "code" },
          ],
        },
        intact ? { title: null } : { title: null, tone: "bad", text: c.w("The words no longer match this version's hash.", "لم يعد النص مطابقًا لبصمة هذه النسخة.", "Metin artık bu sürümün özetiyle eşleşmiyor.") },
        signature
          ? {
              title: c.w("Signature", "التوقيع", "İmza"),
              facts: [
                fact(c.w("Signed", "وُقّعت", "İmzalandı"), utc(c, signature.signedAt)),
                fact(c.w("By", "الموقّع", "İmzalayan"), signature.signerName),
                fact(c.w("Their position", "صفته", "Görevi"), signature.signerTitle),
                fact(c.w("Email, confirmed with a code", "البريد، مؤكد بكود", "E-posta, kodla onaylandı"), signature.signerEmail, "email"),
                fact(c.w("How", "الطريقة", "Nasıl"), word(c, METHOD, signature.method)),
                fact(c.w("From (IP)", "من عنوان (IP)", "IP adresi"), signature.ip, "code"),
                { label: c.w("The signature itself", "صورة التوقيع", "İmzanın görüntüsü"), value: c.w("Signature.png", "التوقيع.png", "İmza.png"), file: "signature" },
              ],
            }
          : { title: null },
        { title: version.title, text: partiesText(c, version) },
        ...contractSections(version.body),
      ],
    };
  },
  files: {
    pdf: async (c, id) => (c.parent && /^\d{1,4}$/.test(id) ? pdfOf(c, await c.store.getContract(c.parent), Number(id)) : null),
    signature: async (c, id) => {
      const version = c.parent ? (await c.store.listContractVersions(c.parent)).find((v) => String(v.version) === id) : null;
      const signature = version ? await c.store.getContractSignature(version.id) : null;
      const png = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(signature?.image ?? "")?.[1];
      return png ? { name: `signature-v${id}.png`, type: "image/png", content: Buffer.from(png, "base64") } : null;
    },
  },
};
