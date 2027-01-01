import {
  archiveMailCampaignAction,
  cancelMailCampaignAction,
  createMailCampaignAction,
  deleteMailCampaignAction,
  duplicateMailCampaignAction,
  mailCampaignProblemsAction,
  pauseMailCampaignAction,
  resumeMailCampaignAction,
  saveMailTemplateAction,
  scheduleMailCampaignAction,
  sendMailCampaignAction,
  sendMailTestAction,
  unscheduleMailCampaignAction,
} from "@/app/actions/admin-mail";
import { LANG_INFO } from "@/i18n/config";
import { readLocalDateTime, localDateTimeValue } from "../../../events/forms";
import { audiencePeople } from "../../../mailing/audience";
import { MAIL_MIN_PER_MINUTE, MAIL_PACE_WINDOW_MS, runPerMinute, type CampaignProblem } from "../../../mailing/campaigns";
import { previewMail } from "../../../mailing/preview";
import { MAIL_TEMPLATES } from "../../../mailing/templates";
import { DEFAULT_MAIL_PER_MINUTE, MAIL_LANGS, MAX_MAIL_PER_MINUTE, type MailCampaign, type MailCampaignStatus, type MailLang, type MailRecipientStatus } from "../../../mailing/types";
import { count, dayTime, fact, field, joined, section } from "../../../owner/content/build";
import type { Detail, Field, Form, Option, Section } from "../../../owner/content/types";
import { zoneOptions } from "../../../time/zones";
import { asStaff } from "../run";
import { button, choices, on, status, word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { describeAudience, reachOf, saveCampaign } from "./campaigns-audience";
import { contactTagsNote, langCodes, langName, percent, RECIPIENT, RECIPIENT_TONE, STATUS, STATUS_TONE, tagsHint } from "./campaigns-words";
import { templateName } from "./campaigns-templates";
import { said } from "./content-editing";

/** 326 Admin › Email campaigns: every campaign, its review before it goes, and how it went. */

export const openCampaign = (x: Pick<MailCampaign, "status">): boolean => x.status === "draft" || x.status === "scheduled";
const mainSubject = (x: MailCampaign) => x.contents[x.defaultLang]?.subject ?? "";
const statusOf = (c: AdminContent, x: MailCampaign) => status(word(c, STATUS, x.status), STATUS_TONE[x.status]);

const FILTERS: { id: string; words: readonly [string, string, string]; statuses: MailCampaignStatus[] }[] = [
  { id: "drafts", words: ["Drafts", "المسودات", "Taslaklar"], statuses: ["draft"] },
  { id: "scheduled", words: ["Scheduled", "المجدولة", "Planlananlar"], statuses: ["scheduled"] },
  { id: "sending", words: ["Sending", "قيد الإرسال", "Gönderilenler"], statuses: ["sending", "paused"] },
  { id: "sent", words: ["Sent", "المُرسلة", "Gönderilmiş"], statuses: ["sent", "cancelled"] },
];

function when(c: AdminContent, x: MailCampaign): string {
  const at = (date: Date | null, zone?: string | null) => dayTime(c, date, zone ?? "UTC");
  if (x.status === "scheduled" && x.scheduledAt) {
    const time = `${at(x.scheduledAt, x.timeZone)}${x.timeZone ? ` (${x.timeZone})` : ""}`;
    return c.w(`Goes ${time}`, `موعدها ${time}`, `Gidiş: ${time}`);
  }
  if (x.finishedAt) return x.status === "cancelled" ? c.w(`Cancelled ${at(x.finishedAt)}`, `أُلغيت ${at(x.finishedAt)}`, `İptal: ${at(x.finishedAt)}`) : c.w(`Sent ${at(x.finishedAt)}`, `أُرسلت ${at(x.finishedAt)}`, `Gönderildi: ${at(x.finishedAt)}`);
  if (x.startedAt) return c.w(`Started ${at(x.startedAt)}`, `بدأت ${at(x.startedAt)}`, `Başladı: ${at(x.startedAt)}`);
  return c.w(`Edited ${at(x.updatedAt)}`, `عُدّلت ${at(x.updatedAt)}`, `Düzenlendi: ${at(x.updatedAt)}`);
}

const numbersOf = async (c: AdminContent, x: MailCampaign) => {
  const [counts, stats] = await Promise.all([c.store.countMailRecipients(x.id), x.status === "draft" ? null : c.store.mailEventStats(x.id)]);
  return { counts, stats };
};

const problemText = (c: AdminContent, p: CampaignProblem) => `${p.lang ? `${langName(c, p.lang)}: ` : ""}${c.k(p.message)}`;

/** The designs a new campaign starts from. */
async function sources(c: AdminContent): Promise<Option[]> {
  const saved = await c.store.listMailTemplates();
  return [
    { value: "blank", label: c.w("Blank email: the logo, a heading, a paragraph and a button", "رسالة فارغة: الشعار وعنوان وفقرة وزر", "Boş e-posta: logo, başlık, paragraf ve düğme") },
    ...saved.map((t) => ({ value: `saved:${t.id}`, label: c.w(`Your template: ${t.name}`, `تصميم محفوظ: ${t.name}`, `Şablonunuz: ${t.name}`) })),
    ...MAIL_TEMPLATES.map((t) => ({ value: `ready:${t.id}`, label: templateName(c, t) })),
  ];
}

/** Steps 2 to 4 of a campaign that hasn't started: what it says, whether it's ready, its test and its sending. */
async function review(c: AdminContent, x: MailCampaign): Promise<Detail> {
  const [problems, reach] = await Promise.all([asStaff(c.staff, () => mailCampaignProblemsAction(x.id)), reachOf(c, x.audience)]);
  const langs = MAIL_LANGS.filter((l) => x.contents[l]);
  const minutes = Math.ceil(reach.count / x.perMinute);
  const note = audiencePeople(x.audience) === "accounts" ? null : contactTagsNote(c, x.contents);
  const zone = x.timeZone ?? "Europe/Istanbul";
  const people = count(c, reach.count);
  const ready = problems.length === 0;
  const sending = c.may("marketing.send");
  const sections: Section[] = [
    ...(x.status === "scheduled" && x.scheduledAt
      ? [{ title: null, tone: "info" as const, text: c.w(`Scheduled for ${dayTime(c, x.scheduledAt, zone)}${x.timeZone ? ` (${x.timeZone})` : ""}.`, `مجدولة في ${dayTime(c, x.scheduledAt, zone)}${x.timeZone ? ` (${x.timeZone})` : ""}.`, `Planlanan zaman: ${dayTime(c, x.scheduledAt, zone)}${x.timeZone ? ` (${x.timeZone})` : ""}.`) }]
      : []),
    {
      title: c.w("Before it goes", "قبل الإرسال", "Gitmeden önce"),
      tone: ready ? "good" : "warn",
      text: ready ? c.w("Ready to send", "جاهزة للإرسال", "Göndermeye hazır") : problems.map((p) => `• ${problemText(c, p)}`).join("\n"),
      facts: [
        { label: c.w("People", "الأشخاص", "Kişi sayısı"), value: people, to: { collection: "mail-audience", parent: x.id } },
        fact(c.w("Who", "من تصله", "Kime"), describeAudience(c, x.audience)),
        fact(c.w("Languages", "اللغات", "Diller"), langCodes(x.contents)),
        fact(
          c.w("Rate", "السرعة", "Hız"),
          joined(c, [
            c.w(`${x.perMinute} a minute`, `${x.perMinute} في الدقيقة`, `dakikada ${x.perMinute}`),
            reach.count ? (minutes < 60 ? c.w(`about ${minutes} min`, `حوالي ${minutes} دقيقة`, `yaklaşık ${minutes} dk`) : c.w(`about ${Math.round(minutes / 6) / 10} h`, `حوالي ${Math.round(minutes / 6) / 10} ساعة`, `yaklaşık ${Math.round(minutes / 6) / 10} sa`)) : null,
          ]),
        ),
        fact(c.w("Tracking", "القياس", "İzleme"), x.track ? c.w("Opens and clicks", "الفتح والنقر", "Açılma ve tıklama") : c.w("Off", "متوقف", "Kapalı")),
      ],
    },
    ...(note ? [{ title: null, tone: "info" as const, text: note }] : []),
    ...(sending ? [] : [{ title: null, tone: "neutral" as const, text: c.w("Sending a campaign is for the team's owners and admins.", "إرسال الحملات متاح لمالكي الفريق ومديريه فقط.", "Kampanya göndermek ekibin sahiplerine ve yöneticilerine aittir.") }]),
    {
      title: c.w("What the inbox shows", "ما يظهر في صندوق البريد", "Gelen kutusunda görünen"),
      lines: langs.map((l) => ({
        title: x.contents[l]!.subject || c.w("No subject yet", "لا يوجد عنوان بعد", "Henüz konu yok"),
        detail: joined(c, [langName(c, l), x.contents[l]!.preview]),
        ...(l === x.defaultLang ? { status: status(c.w("Main", "الأساسية", "Ana"), "info") } : {}),
        to: { collection: "mail-design", item: l, parent: x.id },
      })),
    },
    {
      title: c.w("Sender and sending", "المُرسل والإرسال", "Gönderen ve gönderim"),
      facts: [
        fact(c.w("From name", "اسم المُرسل", "Gönderen adı"), x.fromName || "Yallapp"),
        fact(c.w("Replies go to", "الردود تصل إلى", "Yanıtlar"), x.replyTo ?? c.w("Yallapp's address", "بريد Yallapp", "Yallapp'ın adresi"), x.replyTo ? "email" : undefined),
        fact(c.w("Main language", "اللغة الأساسية", "Ana dil"), langName(c, x.defaultLang)),
      ],
    },
  ];
  const zones = zoneOptions(LANG_INFO[c.lang].intl, zone, c.now).map((z) => ({ value: z.value, label: z.label }));
  return {
    title: x.name,
    subtitle: when(c, x),
    status: statusOf(c, x),
    sections,
    canEdit: true,
    canDelete: x.status === "draft",
    deleteText: c.w("Delete this draft?", "هل تريد حذف هذه المسودة؟", "Bu taslak silinsin mi?"),
    children: [
      { collection: "mail-audience", label: c.w("Audience", "الجمهور", "Hedef kitle"), detail: c.w(`${people} people`, `${people} شخص`, `${people} kişi`), to: { collection: "mail-audience", parent: x.id } },
      { collection: "mail-design", label: c.w("The email, in each language", "الرسالة بكل لغة", "Her dilde e-posta"), detail: langCodes(x.contents) },
    ],
    actions: [
      ...(ready
        ? [
            button("send", c.w("Send now", "إرسال الآن", "Şimdi gönder"), {
              tone: "primary",
              confirm: c.w(
                `Send “${x.name}” to ${people} people now? It can be paused or cancelled while it goes, but emails already sent can't be taken back.`,
                `هل تريد إرسال «${x.name}» إلى ${people} شخص الآن؟ يمكنك إيقافها أو إلغاؤها أثناء الإرسال، لكن لا يمكن استرجاع ما أُرسل.`,
                `“${x.name}” şimdi ${people} kişiye gönderilsin mi? Giderken duraklatılabilir veya iptal edilebilir; gönderilen e-postalar geri alınamaz.`,
              ),
            }),
            button("schedule", x.status === "scheduled" ? c.w("Change the time", "تغيير الموعد", "Zamanı değiştir") : c.w("Schedule", "جدولة", "Planla"), {
              fields: [field.datetime("at", c.w("Date and time", "التاريخ والوقت", "Tarih ve saat"), { required: true }), field.select("zone", c.w("Time zone", "المنطقة الزمنية", "Saat dilimi"), zones, { required: true })],
              values: { at: localDateTimeValue(x.scheduledAt, zone), zone },
            }),
          ]
        : []),
      ...(x.status === "scheduled" ? [button("unschedule", c.w("Take it off the schedule", "إلغاء الجدولة", "Plandan çıkar"))] : []),
      button("test", c.w("Send a test", "إرسال تجربة", "Deneme gönder"), {
        fields: [
          field.text("emails", c.w("Test addresses", "عناوين التجربة", "Deneme adresleri"), { required: true, hint: c.w("Up to 5 addresses, separated by commas. Marked [Test], filled in with an example person, and not counted.", "حتى 5 عناوين بينها فواصل. تظهر عليها كلمة [Test]، وتُملأ ببيانات شخص افتراضي، ولا تُحسب في الأرقام.", "Virgülle ayrılmış en fazla 5 adres. [Test] olarak işaretlenir, örnek bir kişiyle doldurulur ve sayılmaz.") }),
          field.select("lang", c.w("Language", "اللغة", "Dil"), langs.map((l) => ({ value: l, label: langName(c, l) }))),
        ],
        values: { emails: c.staff.user.email, lang: x.defaultLang },
      }),
      button("template", c.w("Save as template", "حفظ كتصميم", "Şablon olarak kaydet"), { fields: [field.text("name", c.w("Name the template", "اسم التصميم", "Şablonun adı"), { required: true, max: 120 })], values: { name: x.name } }),
    ],
  };
}

/** How a campaign that started goes or went. */
async function report(c: AdminContent, x: MailCampaign): Promise<Detail> {
  const [counts, stats, runs, lastFive] = await Promise.all([c.store.countMailRecipients(x.id), c.store.mailEventStats(x.id), c.store.listMailRuns(x.id, 8), c.store.countMailSentSince(x.id, new Date(c.now.getTime() - MAIL_PACE_WINDOW_MS))]);
  const pace = Math.round((lastFive / (MAIL_PACE_WINDOW_MS / 60_000)) * 10) / 10;
  const floor = Math.min(MAIL_MIN_PER_MINUTE, x.perMinute);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const done = counts.sent + counts.failed + counts.skipped;
  const live = x.status === "sending";
  const slow = pace < floor && x.startedAt !== null && x.startedAt.getTime() < c.now.getTime() - MAIL_PACE_WINDOW_MS;
  const main = x.contents[x.defaultLang];
  const n = (value: number) => count(c, value);
  const statuses = Object.keys(RECIPIENT) as MailRecipientStatus[];
  const sections: Section[] = [
    ...(total > 0 && (live || x.status === "paused")
      ? [
          {
            title: live ? c.w(`Sending, ${x.perMinute} a minute`, `قيد الإرسال، ${x.perMinute} في الدقيقة`, `Gönderiliyor, dakikada ${x.perMinute}`) : c.w("Paused", "متوقفة مؤقتًا", "Duraklatıldı"),
            tone: live && !slow ? ("info" as const) : ("warn" as const),
            text: [
              c.w(`${n(done)} of ${n(total)} emails done`, `تم ${n(done)} من ${n(total)} رسالة`, `${n(total)} e-postanın ${n(done)} tanesi tamam`),
              live ? c.w(`${pace} a minute over the last 5 minutes (at least ${floor} expected)`, `${pace} في الدقيقة خلال آخر 5 دقائق (المتوقع ${floor} على الأقل)`, `Son 5 dakikada dakikada ${pace} (en az ${floor} beklenir)`) : null,
              live ? c.w("Live: pull down to see the newest numbers.", "مباشر: اسحب الشاشة لأسفل لرؤية أحدث الأرقام.", "Canlı: en yeni sayılar için aşağı çekin.") : null,
            ]
              .filter(Boolean)
              .join("\n"),
          },
        ]
      : []),
    {
      title: c.w("Results", "النتائج", "Sonuçlar"),
      tiles: [
        { label: c.w("People", "الأشخاص", "Kişi sayısı"), value: n(total), to: { collection: "mail-recipients", parent: x.id } },
        { label: c.w("Sent", "أُرسلت", "Gönderildi"), value: n(counts.sent), tone: "good", detail: counts.queued ? c.w(`${n(counts.queued)} waiting`, `${n(counts.queued)} في الانتظار`, `${n(counts.queued)} bekliyor`) : null },
        { label: c.w("Opened", "فُتحت", "Açıldı"), value: percent(stats.uniqueOpens, counts.sent), detail: c.w(`${n(stats.uniqueOpens)} people · ${n(stats.opens)} opens`, `${n(stats.uniqueOpens)} شخص · ${n(stats.opens)} مرة`, `${n(stats.uniqueOpens)} kişi · ${n(stats.opens)} açılma`) },
        { label: c.w("Clicked", "نُقرت", "Tıklandı"), value: percent(stats.uniqueClicks, counts.sent), detail: c.w(`${n(stats.uniqueClicks)} people · ${n(stats.clicks)} clicks`, `${n(stats.uniqueClicks)} شخص · ${n(stats.clicks)} نقرة`, `${n(stats.uniqueClicks)} kişi · ${n(stats.clicks)} tıklama`) },
        { label: c.w("Unsubscribed", "ألغوا الاشتراك", "Abonelikten çıkan"), value: n(stats.unsubscribes), tone: stats.unsubscribes ? "warn" : undefined, detail: percent(stats.unsubscribes, counts.sent) },
        { label: c.w("Failed", "فشلت", "Başarısız"), value: n(counts.failed), tone: counts.failed ? "warn" : undefined, detail: stats.bounces ? c.w(`${n(stats.bounces)} bounced`, `${n(stats.bounces)} ارتدت`, `${n(stats.bounces)} geri döndü`) : counts.skipped ? c.w(`${n(counts.skipped)} skipped`, `${n(counts.skipped)} لم تُرسل`, `${n(counts.skipped)} atlandı`) : null },
      ],
      text: x.track ? null : c.w("Opens and clicks weren't counted for this campaign.", "لم يُقَس الفتح والنقر في هذه الحملة.", "Bu kampanyada açılma ve tıklama sayılmadı."),
    },
    ...(total
      ? [
          {
            title: c.w("Where the emails are", "حالة الرسائل", "E-postaların durumu"),
            chart: { kind: "share" as const, labels: statuses.filter((s) => counts[s]).map((s) => word(c, RECIPIENT, s)), series: [{ name: c.w("Emails", "الرسائل", "E-postalar"), values: statuses.filter((s) => counts[s]).map((s) => counts[s]) }] },
          },
          ...(x.track && counts.sent
            ? [
                {
                  title: c.w("What people did", "ماذا فعل الأشخاص", "Kişiler ne yaptı"),
                  chart: {
                    kind: "bars" as const,
                    labels: [c.w("Sent", "أُرسلت", "Gönderildi"), c.w("Opened", "فُتحت", "Açıldı"), c.w("Clicked", "نُقرت", "Tıklandı"), c.w("Unsubscribed", "ألغوا الاشتراك", "Abonelikten çıkan")],
                    series: [{ name: c.w("People", "الأشخاص", "Kişi"), values: [counts.sent, stats.uniqueOpens, stats.uniqueClicks, stats.unsubscribes] }],
                  },
                },
              ]
            : []),
        ]
      : []),
    ...(runs.length
      ? [
          {
            title: c.w("Sending runs", "دفعات الإرسال", "Gönderim turları"),
            text: c.w(`Each run sends up to the campaign's rate for the minute (${x.perMinute}); the minute job runs every minute.`, `ترسل كل دفعة حتى سرعة الحملة في الدقيقة (${x.perMinute})، وتعمل كل دقيقة.`, `Her tur, kampanyanın dakikalık hızına (${x.perMinute}) kadar gönderir ve her dakika çalışır.`),
            table: {
              columns: [{ label: c.w("Started", "البداية", "Başladı") }, { label: c.w("Sent", "أُرسلت", "Gönderildi"), number: true }, { label: c.w("Failed", "فشلت", "Başarısız"), number: true }, { label: c.w("Took", "المدة", "Süre"), number: true }, { label: c.w("A minute while sending", "في الدقيقة أثناء الإرسال", "Gönderirken dakikada"), number: true }],
              rows: runs.map((r) => ({ cells: [dayTime(c, r.startedAt), n(r.sent), n(r.failed), c.w(`${Math.round((r.finishedAt.getTime() - r.startedAt.getTime()) / 100) / 10} s`, `${Math.round((r.finishedAt.getTime() - r.startedAt.getTime()) / 100) / 10} ث`, `${Math.round((r.finishedAt.getTime() - r.startedAt.getTime()) / 100) / 10} sn`), n(runPerMinute(r))] })),
            },
          },
        ]
      : []),
    {
      title: c.w("Links clicked", "الروابط المنقورة", "Tıklanan bağlantılar"),
      text: stats.links.length ? null : c.w("No clicks yet.", "لا توجد نقرات بعد.", "Henüz tıklama yok."),
      table: {
        columns: [{ label: c.w("Link", "الرابط", "Bağlantı") }, { label: c.w("Clicks", "النقرات", "Tıklama"), number: true }, { label: c.w("People", "الأشخاص", "Kişi"), number: true }, { label: c.w("Of those sent", "من المُرسل إليهم", "Gönderilenlerin"), number: true }],
        rows: stats.links.map((l) => ({ cells: [l.url, n(l.clicks), n(l.unique), percent(l.unique, counts.sent)] })),
      },
      facts: stats.links.slice(0, 20).map((l, i) => ({ label: c.w(`Link ${i + 1}`, `الرابط ${i + 1}`, `Bağlantı ${i + 1}`), value: l.url, kind: "link" as const })),
    },
    ...(main ? [{ title: c.w("The email as it went", "الرسالة كما أُرسلت", "Gönderildiği hâliyle e-posta"), html: previewMail(main, x.defaultLang, c.link("")) }] : []),
  ];
  return {
    title: x.name,
    subtitle: joined(c, [mainSubject(x), x.startedAt ? c.w(`started ${dayTime(c, x.startedAt)}`, `بدأت ${dayTime(c, x.startedAt)}`, `başladı: ${dayTime(c, x.startedAt)}`) : null, x.finishedAt ? c.w(`finished ${dayTime(c, x.finishedAt)}`, `انتهت ${dayTime(c, x.finishedAt)}`, `bitti: ${dayTime(c, x.finishedAt)}`) : null]),
    status: statusOf(c, x),
    sections,
    canEdit: false,
    canDelete: false,
    children: [{ collection: "mail-recipients", label: c.w("People", "الأشخاص", "Kişiler"), count: total }],
    actions: [
      ...(live ? [button("pause", c.w("Pause", "إيقاف مؤقت", "Duraklat"))] : []),
      ...(x.status === "paused" ? [button("resume", c.w("Resume", "استئناف", "Sürdür"), { tone: "primary" })] : []),
      ...(live || x.status === "paused" ? [button("cancel", c.w("Cancel", "إلغاء الحملة", "İptal et"), { tone: "danger", confirm: c.w("Cancel the campaign? Nobody else gets it; the emails already sent stay sent.", "هل تريد إلغاء الحملة؟ لن تصل إلى أحد آخر، وما أُرسل يبقى كما هو.", "Kampanya iptal edilsin mi? Başka kimseye gitmez; gönderilenler gönderilmiş kalır.") })] : []),
      button("duplicate", c.w("Duplicate", "نسخ", "Kopyala")),
      ...(x.status === "sent" || x.status === "cancelled" ? [x.archived ? button("restore", c.w("Restore", "إعادة من الأرشيف", "Arşivden çıkar")) : button("archive", c.w("Archive", "نقل إلى الأرشيف", "Arşivle"))] : []),
    ],
  };
}

/** One step: an action of the campaign's ID, and what the page says after it. */
const byId = (run: (id: string) => Promise<{ ok: true } | { ok: false; error: string; problems?: CampaignProblem[] }>, done: string) => async (data: FormData) => said(await run(String(data.get("id") ?? "")), done);

export const emailCampaigns: AdminCollection = {
  id: "email-campaigns",
  icon: "send",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  modern: true,
  label: (c) => c.w("Email campaigns", "حملات البريد", "E-posta kampanyaları"),
  addLabel: (c) => c.w("New campaign", "حملة جديدة", "Yeni kampanya"),
  empty: (c) => (c.picked.show === "archived" ? c.w("Nothing here", "لا يوجد شيء هنا", "Burada bir şey yok") : c.w("No campaigns yet. Pick one of the ready-made designs or start from a blank email.", "لا توجد حملات بعد. اختر أحد التصاميم الجاهزة أو ابدأ برسالة فارغة.", "Henüz kampanya yok. Hazır tasarımlardan birini seçin veya boş bir e-postayla başlayın.")),
  picksOn: "list",
  picks: (c) => [{ name: "show", label: c.w("Show", "عرض", "Göster"), value: "active", options: [{ value: "active", label: c.w("Campaigns", "الحملات", "Kampanyalar") }, { value: "archived", label: c.w("Archived", "الأرشيف", "Arşiv") }] }],
  filters: (c) => FILTERS.map((f) => ({ value: f.id, label: c.w(...f.words) })),
  head: async (c) => {
    const [active, archived, suppressions] = await Promise.all([c.store.listMailCampaigns(), c.store.listMailCampaigns({ archived: true }), c.store.listMailSuppressions({ offset: 0, limit: 1 })]);
    const all = [...active, ...archived];
    const sent = await Promise.all(all.filter((x) => x.status !== "draft").map((x) => numbersOf(c, x)));
    const sum = (of: (s: (typeof sent)[number]) => number) => sent.reduce((n, s) => n + of(s), 0);
    const delivered = sum((s) => s.counts.sent);
    return [
      { title: null, tone: "info", text: c.w("Emails to the people registered on Yallapp: news, offers and reminders, built from blocks or your own HTML, in their language.", "رسائل إلى المسجلين في Yallapp: أخبار وعروض وتذكيرات، مبنية من أجزاء جاهزة أو من كود HTML الخاص بك، وبلغة كل شخص.", "Yallapp'a kayıtlı kişilere e-postalar: haberler, teklifler ve hatırlatmalar; bloklardan veya kendi HTML'inizden, onların dilinde.") },
      {
        title: null,
        tiles: [
          { label: c.w("Campaigns", "الحملات", "Kampanyalar"), value: count(c, all.length) },
          { label: c.w("Emails sent", "الرسائل المُرسلة", "Gönderilen e-posta"), value: count(c, delivered), tone: "good" },
          { label: c.w("Opened", "فُتحت", "Açıldı"), value: percent(sum((s) => s.stats?.uniqueOpens ?? 0), delivered), detail: c.w("Unique opens of the emails sent", "من فتحوا الرسائل المُرسلة، كل شخص مرة واحدة", "Gönderilen e-postaları açan kişiler") },
          { label: c.w("Clicked", "نُقرت", "Tıklandı"), value: percent(sum((s) => s.stats?.uniqueClicks ?? 0), delivered), detail: c.w("Unique clicks of the emails sent", "من نقروا في الرسائل المُرسلة، كل شخص مرة واحدة", "Gönderilen e-postalarda tıklayan kişiler") },
          { label: c.w("Never mailed", "لا نراسلهم", "Hiç gönderilmeyenler"), value: count(c, suppressions.total), tone: "warn", detail: c.w("Unsubscribed, bounced or kept out", "ألغوا الاشتراك أو ارتدت رسائلهم أو استُبعدوا", "Abonelikten çıkan, geri dönen veya hariç tutulan"), to: { collection: "mail-never" } },
        ],
      },
      {
        title: c.w("More", "المزيد", "Daha fazlası"),
        lines: [
          { title: c.w("Templates", "التصاميم", "Şablonlar"), detail: c.w("Ready-made designs and the ones your team saved", "تصاميم جاهزة وتصاميم حفظها فريقك", "Hazır tasarımlar ve ekibinizin kaydettikleri"), to: { collection: "mail-templates" } },
          { title: c.w("Audiences", "الجماهير", "Hedef kitleler"), detail: c.w("Saved filters and how many people they reach", "تصفيات محفوظة وعدد من تصل إليهم", "Kayıtlı filtreler ve ulaştıkları kişi sayısı"), to: { collection: "mail-audiences" } },
          ...(c.may("marketing.edit") ? [{ title: c.w("Contacts", "جهات الاتصال", "Kişiler"), detail: c.w("Customers and leads without a Yallapp account", "عملاء ومهتمون ليس لديهم حساب في Yallapp", "Yallapp hesabı olmayan müşteriler ve adaylar"), to: { collection: "mail-contacts" } }] : []),
          { title: c.w("Never mailed", "لا نراسلهم", "Hiç gönderilmeyenler"), detail: c.w("Addresses no campaign goes to", "عناوين لا تصلها أي حملة", "Hiçbir kampanyanın gitmediği adresler"), to: { collection: "mail-never" } },
        ],
      },
    ];
  },
  list: async (c) => {
    const list = await c.store.listMailCampaigns(c.picked.show === "archived" ? { archived: true } : undefined);
    return Promise.all(
      list.map(async (x) => {
        const { counts, stats } = await numbersOf(c, x);
        return {
          id: x.id,
          title: x.name,
          subtitle: mainSubject(x) || c.w("No subject yet", "لا يوجد عنوان بعد", "Henüz konu yok"),
          status: statusOf(c, x),
          meta: [
            when(c, x),
            langCodes(x.contents),
            stats
              ? c.w(
                  `${count(c, counts.sent)} sent, ${percent(stats.uniqueOpens, counts.sent)} opened, ${percent(stats.uniqueClicks, counts.sent)} clicked`,
                  `أُرسلت ${count(c, counts.sent)}، فُتحت ${percent(stats.uniqueOpens, counts.sent)}، نُقرت ${percent(stats.uniqueClicks, counts.sent)}`,
                  `${count(c, counts.sent)} gönderildi, ${percent(stats.uniqueOpens, counts.sent)} açıldı, ${percent(stats.uniqueClicks, counts.sent)} tıklandı`,
                )
              : null,
          ],
          filters: FILTERS.filter((f) => f.statuses.includes(x.status)).map((f) => f.id),
        };
      }),
    );
  },
  detail: async (c, id) => {
    const x = await c.store.getMailCampaign(id);
    return x ? (openCampaign(x) ? review(c, x) : report(c, x)) : null;
  },
  form: async (c, id): Promise<Form | null> => {
    if (!id) {
      return {
        fields: [
          field.select("source", c.w("Choose a design", "اختر تصميمًا", "Bir tasarım seçin"), await sources(c), {
            required: true,
            hint: c.w(
              "Every design is in Yallapp's look and changes block by block. The ready-made ones are in English; add Arabic or Turkish versions in the editor (Arabic reads right to left by itself). See each one in Templates.",
              "كل التصاميم بشكل Yallapp ويمكن تعديلها جزءًا جزءًا. التصاميم الجاهزة بالإنجليزية، ويمكنك إضافة نسخة عربية أو تركية (تظهر العربية من اليمين إلى اليسار تلقائيًا). شاهد كل تصميم في صفحة التصاميم.",
              "Her tasarım Yallapp görünümündedir ve blok blok değişir. Hazır olanlar İngilizcedir; Arapça veya Türkçe sürümlerini ekleyin (Arapça kendiliğinden sağdan sola okunur). Her birini Şablonlar'da görün.",
            ),
          }),
        ],
        values: { source: "blank" },
      };
    }
    const x = await c.store.getMailCampaign(id);
    if (!x || !openCampaign(x)) return null;
    const langs = MAIL_LANGS.filter((l) => x.contents[l]);
    const inbox = langs.flatMap((l): Field[] =>
      section(langs.length > 1 ? c.w(`What the inbox shows: ${langName(c, l)}`, `ما يظهر في صندوق البريد: ${langName(c, l)}`, `Gelen kutusunda görünen: ${langName(c, l)}`) : c.w("What the inbox shows", "ما يظهر في صندوق البريد", "Gelen kutusunda görünen"), [
        field.text(`subject.${l}`, c.w("Subject", "عنوان الرسالة", "Konu"), { max: 200, hint: tagsHint(c, c.w("Short and specific; 30 to 50 characters reads best on phones.", "قصير وواضح. من 30 إلى 50 حرفًا هو الأنسب للهاتف.", "Kısa ve net; telefonlarda 30-50 karakter en iyi okunur.")) }),
        field.text(`preview.${l}`, c.w("Preview line", "سطر المعاينة", "Önizleme satırı"), { max: 250, hint: c.w("The words inboxes show after the subject.", "الكلمات التي تظهر بعد العنوان في صندوق البريد.", "Gelen kutularının konudan sonra gösterdiği sözler.") }),
      ]),
    );
    return {
      fields: [
        field.text("name", c.w("Campaign name", "اسم الحملة", "Kampanya adı"), { max: 200 }),
        ...inbox,
        ...section(c.w("Language", "اللغة", "Dil"), [
          field.select("defaultLang", c.w("Main language", "اللغة الأساسية", "Ana dil"), langs.map((l) => ({ value: l, label: langName(c, l) })), { hint: c.w("Sent to people whose language has no version. Add a language under “The email, in each language”.", "تُرسل إلى من ليست له نسخة بلغته. أضف لغة من «الرسالة بكل لغة».", "Dilinde sürüm olmayan kişilere gönderilir. “Her dilde e-posta” bölümünden dil ekleyin.") }),
        ]),
        ...section(c.w("Sender and sending", "المُرسل والإرسال", "Gönderen ve gönderim"), [
          field.text("fromName", c.w("From name", "اسم المُرسل", "Gönderen adı"), { max: 120, hint: c.w("From Yallapp's own address, with this name. Empty: Yallapp.", "من بريد Yallapp وبهذا الاسم. فارغ: Yallapp.", "Yallapp'ın kendi adresinden, bu adla. Boş: Yallapp.") }),
          field.email("replyTo", c.w("Replies go to", "الردود تصل إلى", "Yanıtlar"), { hint: c.w("Empty: Yallapp's address.", "فارغ: بريد Yallapp.", "Boş: Yallapp'ın adresi.") }),
          field.whole("perMinute", c.w("At most, emails a minute", "أقصى عدد رسائل في الدقيقة", "Dakikada en fazla e-posta"), { hint: c.w(`From 5 to ${MAX_MAIL_PER_MINUTE}; ${DEFAULT_MAIL_PER_MINUTE} unless you change it.`, `من 5 إلى ${MAX_MAIL_PER_MINUTE}، والمعتاد ${DEFAULT_MAIL_PER_MINUTE}.`, `5 ile ${MAX_MAIL_PER_MINUTE} arasında; değiştirmezseniz ${DEFAULT_MAIL_PER_MINUTE}.`) }),
          field.switch("track", c.w("Count opens and clicks", "قياس الفتح والنقر", "Açılma ve tıklamaları say"), { hint: c.w("A tiny picture counts opens, and links pass through Yallapp to count clicks. Some inboxes open pictures by themselves, so opens are a rough guide.", "صورة صغيرة جدًا تحسب الفتح، وتمر الروابط عبر Yallapp لحساب النقر. بعض برامج البريد تفتح الصور تلقائيًا، لذلك عدد مرات الفتح تقريبي.", "Küçük bir görsel açılmaları sayar; bağlantılar tıklamaları saymak için Yallapp'tan geçer. Bazı gelen kutuları görselleri kendiliğinden açar, bu yüzden açılmalar yaklaşıktır.") }),
        ]),
      ],
      values: {
        name: x.name,
        ...Object.fromEntries(langs.flatMap((l) => [[`subject.${l}`, x.contents[l]!.subject], [`preview.${l}`, x.contents[l]!.preview]])),
        defaultLang: x.defaultLang,
        fromName: x.fromName ?? "",
        replyTo: x.replyTo ?? "",
        perMinute: String(x.perMinute),
        track: on(x.track),
      },
    };
  },
  save: {
    action: async (data, who) => {
      if (!data.has("id")) return said(await createMailCampaignAction(String(data.get("source") ?? "")), "The campaign is made from this design.");
      const x = await who.deps.store.getMailCampaign(String(data.get("id")));
      if (!x) return { message: "This campaign no longer exists." };
      const text = (name: string) => String(data.get(name) ?? "");
      const perMinute = Number(text("perMinute"));
      if (!Number.isInteger(perMinute) || perMinute < 5 || perMinute > MAX_MAIL_PER_MINUTE) return { errors: { perMinute: `From 5 to ${MAX_MAIL_PER_MINUTE}.` } };
      const contents = Object.fromEntries(Object.entries(x.contents).map(([l, content]) => [l, { ...content, ...(data.has(`subject.${l}`) ? { subject: text(`subject.${l}`), preview: text(`preview.${l}`) } : {}) }]));
      const answer = await saveCampaign(x, { name: text("name"), contents, defaultLang: x.contents[text("defaultLang") as MailLang] ? (text("defaultLang") as MailLang) : x.defaultLang, fromName: text("fromName"), replyTo: text("replyTo"), perMinute, track: data.get("track") === "on" });
      return said(answer.ok || !answer.error.startsWith("The reply-to") ? answer : { ...answer, errors: { replyTo: answer.error } }, "Campaign saved.");
    },
  },
  remove: { action: byId(deleteMailCampaignAction, "Deleted.") },
  acts: {
    send: { permission: "marketing.send", action: byId(sendMailCampaignAction, "Sending. The report shows it as it goes.") },
    schedule: {
      permission: "marketing.send",
      action: async (data) => {
        const zone = String(data.get("zone") ?? "");
        const at = readLocalDateTime(String(data.get("at") ?? ""), zone);
        if (!at) return { errors: { at: "Pick the date and time." } };
        const answer = await scheduleMailCampaignAction(String(data.get("id")), at.toISOString(), zone);
        return said(answer.ok || !answer.error.startsWith("Pick a time") ? answer : { ...answer, errors: { at: answer.error } }, "Scheduled. It goes by itself at that time.");
      },
    },
    unschedule: { permission: "marketing.send", action: byId(unscheduleMailCampaignAction, "Taken off the schedule: it's a draft again.") },
    test: { action: async (data) => said(await sendMailTestAction(String(data.get("id")), String(data.get("lang") || "en") as MailLang, String(data.get("emails") ?? "").split(/[\s,;]+/)), "Test sent. Check the inbox (and its spam folder).") },
    template: {
      action: async (data, who) => {
        const x = await who.deps.store.getMailCampaign(String(data.get("id")));
        const name = String(data.get("name") ?? "").trim();
        if (!name) return { errors: { name: "Write its name." } };
        return said(await saveMailTemplateAction({ name, contents: x?.contents }), "Saved in Templates. It's there for your next campaigns.");
      },
    },
    pause: { permission: "marketing.send", action: byId(pauseMailCampaignAction, "Paused.") },
    resume: { permission: "marketing.send", action: byId(resumeMailCampaignAction, "Sending again.") },
    cancel: { permission: "marketing.send", action: byId(cancelMailCampaignAction, "Cancelled. Nobody else gets it.") },
    duplicate: {
      action: async (data) => {
        const answer = await duplicateMailCampaignAction(String(data.get("id")));
        return { ...said(answer, "Duplicated: the copy is a draft."), ...(answer.ok ? { values: { made: answer.id } } : {}) };
      },
      shows: (c, state) => madeCampaign(c, state),
    },
    archive: { action: byId((id) => archiveMailCampaignAction(id, true), "Archived.") },
    restore: { action: byId((id) => archiveMailCampaignAction(id, false), "Restored.") },
  },
};

/** The campaign an action made, to open it. */
export async function madeCampaign(c: AdminContent, state: unknown): Promise<Section[]> {
  const id = (state as { values?: { made?: string } } | undefined)?.values?.made;
  const made = id ? await c.store.getMailCampaign(id) : null;
  return made ? [{ title: null, lines: [{ title: made.name, detail: c.w("Open the campaign", "فتح الحملة", "Kampanyayı aç"), status: statusOf(c, made), to: { collection: "email-campaigns", item: made.id } }] }] : [];
}

/** Each person a campaign goes to. */
export const mailRecipients: AdminCollection = {
  id: "mail-recipients",
  icon: "people",
  group: "content",
  permission: "view",
  parent: "email-campaigns",
  listed: false,
  modern: true,
  searches: true,
  label: (c) => c.w("People", "الأشخاص", "Kişiler"),
  empty: (c) => c.w("Nobody here. The list is made when the campaign starts sending.", "لا يوجد أحد هنا. تُنشأ القائمة عند بدء الإرسال.", "Burada kimse yok. Liste, kampanya gönderilmeye başlayınca oluşur."),
  filters: (c) => choices(c, RECIPIENT),
  pages: async (c, q) => {
    const { items, total } = await c.store.listMailRecipients(c.parent ?? "", { status: (q.filter as MailRecipientStatus | null) ?? undefined, query: q.search ?? undefined, offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return {
      total,
      rows: items.map((r) => ({
        id: String(r.id),
        title: r.name || r.email,
        subtitle: joined(c, [r.email, r.team ? c.w("team member", "عضو فريق", "ekip üyesi") : r.contactId ? c.w("contact", "جهة اتصال", "kişi") : null]),
        status: status(word(c, RECIPIENT, r.status), RECIPIENT_TONE[r.status]),
        meta: [r.lang.toUpperCase(), r.sentAt ? dayTime(c, r.sentAt) : r.nextAttemptAt ? c.w(`Again ${dayTime(c, r.nextAttemptAt)}`, `محاولة جديدة ${dayTime(c, r.nextAttemptAt)}`, `Yeniden: ${dayTime(c, r.nextAttemptAt)}`) : null, r.error ? errorText(c, r.error) : null],
      })),
    };
  },
  detail: async (c, id) => {
    const r = await c.store.getMailRecipient(Number(id));
    if (!r || (c.parent && r.campaignId !== c.parent)) return null;
    return {
      title: r.name || r.email,
      status: status(word(c, RECIPIENT, r.status), RECIPIENT_TONE[r.status]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), r.email, "email"),
            fact(c.w("Who", "الصفة", "Kim"), r.team ? c.w("Team member", "عضو فريق", "Ekip üyesi") : r.contactId ? c.w("Contact", "جهة اتصال", "Kişi") : c.w("Account owner", "صاحب حساب", "Hesap sahibi")),
            fact(c.w("Language", "اللغة", "Dil"), langName(c, r.lang)),
            fact(c.w("Sent", "وقت الإرسال", "Gönderildi"), dayTime(c, r.sentAt)),
            fact(c.w("Tried", "المحاولات", "Deneme"), r.attempts ? count(c, r.attempts) : null),
            fact(c.w("Tried again", "المحاولة القادمة", "Yeniden denenecek"), dayTime(c, r.nextAttemptAt)),
            fact(c.w("What happened", "ما حدث", "Ne oldu"), r.error ? errorText(c, r.error) : null),
            r.clientId ? { label: c.w("Client", "العميل", "Müşteri"), value: r.name || r.email, to: { collection: "clients", item: r.clientId } } : null,
            r.contactId && (await c.store.getMailContact(r.contactId)) ? { label: c.w("Contact", "جهة الاتصال", "Kişi"), value: r.name || r.email, to: { collection: "mail-contacts", item: r.contactId } } : null,
          ],
        },
      ],
    };
  },
};

const errorText = (c: AdminContent, error: string) => (error === "interrupted" ? c.w("The sending run stopped before it knew; not sent again, so it never arrives twice.", "توقفت دفعة الإرسال قبل معرفة النتيجة. لم تُرسل من جديد حتى لا تصل مرتين.", "Gönderim turu sonucu bilmeden durdu; iki kez gitmemesi için yeniden gönderilmedi.") : error);

