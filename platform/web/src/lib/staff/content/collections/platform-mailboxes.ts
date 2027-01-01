import { checkMailboxAction, removeMailboxAction, saveMailboxAction, saveMailboxPeopleAction, turnMailboxAction, type MailboxFormState } from "@/app/actions/admin-mailboxes";
import { listTeam } from "../../../admin/team";
import { dayTime, fact, field, section } from "../../../owner/content/build";
import type { Action, Field, Row } from "../../../owner/content/types";
import { mailboxesOf } from "../../mail/boxes";
import { IMAP_PORTS, MAILBOX_COLOURS, MAILBOX_PRESETS, SMTP_PORTS, type MailboxPreset } from "../../mail/presets";
import type { Mailbox } from "../../types";
import { choices, many, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";

/** 326 Admin › Mailboxes: connecting the team's mailboxes and who uses each, and a person's own. Reading the mail has its own screens. */

const HOSTS: Words = {
  cpanel: ["cPanel host", "استضافة cPanel", "cPanel barındırma"],
  gmail: ["Gmail", "Gmail", "Gmail"],
  yandex: ["Yandex", "Yandex", "Yandex"],
  zoho: ["Zoho Mail", "Zoho Mail", "Zoho Mail"],
  zoho_eu: ["Zoho Mail (EU)", "Zoho Mail (الاتحاد الأوروبي)", "Zoho Mail (AB)"],
  other: ["Other", "أخرى", "Diğer"],
};
const ZOHO = ["Turn on IMAP in Zoho Mail's settings. With two-factor sign-in, make an app password.", "فعّل IMAP في إعدادات Zoho Mail. إذا كان الدخول بخطوتين مفعّلًا فأنشئ كلمة مرور للتطبيق.", "Zoho Mail ayarlarında IMAP'i açın. İki adımlı giriş varsa bir uygulama şifresi oluşturun."] as const;
const HINTS: Words = {
  cpanel: ["The server's name is in cPanel › Email Accounts › Connect Devices. The username is the whole address.", "تجد اسم الخادم في cPanel › Email Accounts › Connect Devices. اسم المستخدم هو العنوان كاملًا.", "Sunucunun adı cPanel › Email Accounts › Connect Devices'ta yazar. Kullanıcı adı adresin tamamıdır."],
  gmail: ["Google needs an app password: turn on 2-Step Verification, then make one at myaccount.google.com/apppasswords.", "تطلب Google كلمة مرور للتطبيق: فعّل التحقق بخطوتين ثم أنشئها من myaccount.google.com/apppasswords.", "Google uygulama şifresi ister: 2 Adımlı Doğrulama'yı açın, sonra myaccount.google.com/apppasswords'ta oluşturun."],
  yandex: ["Allow email clients in Yandex Mail's settings, then make an app password for Mail in your Yandex ID.", "اسمح لبرامج البريد من إعدادات Yandex Mail، ثم أنشئ كلمة مرور تطبيق للبريد من Yandex ID.", "Yandex Mail ayarlarında e-posta istemcilerine izin verin, sonra Yandex ID'nizde Mail için uygulama şifresi oluşturun."],
  zoho: ZOHO,
  zoho_eu: ZOHO,
  other: ["Ask your email service for its IMAP and SMTP servers. Microsoft 365 and Outlook.com don't take a password here any more.", "اسأل مزوّد البريد عن خوادم IMAP وSMTP. لم يعد Microsoft 365 وOutlook.com يقبلان كلمة مرور هنا.", "E-posta hizmetinizden IMAP ve SMTP sunucularını sorun. Microsoft 365 ve Outlook.com artık burada parola kabul etmiyor."],
};
const COLOURS: Record<(typeof MAILBOX_COLOURS)[number], readonly [string, string, string]> = {
  "#E5572F": ["Orange", "برتقالي", "Turuncu"],
  "#2F6FE5": ["Blue", "أزرق", "Mavi"],
  "#2E8B57": ["Green", "أخضر", "Yeşil"],
  "#8A4FD3": ["Purple", "بنفسجي", "Mor"],
  "#C28A00": ["Gold", "ذهبي", "Altın"],
  "#0E8C99": ["Teal", "فيروزي", "Camgöbeği"],
  "#C2417C": ["Pink", "وردي", "Pembe"],
  "#5B6472": ["Grey", "رمادي", "Gri"],
};
const ROLE_NAMES: Words = { owner: ["Owner", "مالك", "Sahip"], admin: ["Admin", "مدير", "Yönetici"], support: ["Support", "دعم", "Destek"], viewer: ["Viewer", "مشاهد", "İzleyici"] };

const presetOf = (m: Mailbox | null): MailboxPreset["id"] => MAILBOX_PRESETS.find((p) => p.imapHost && p.imapHost === m?.imapHost)?.id ?? "cpanel";
/** The services whose servers the person types. */
const TYPED = MAILBOX_PRESETS.filter((p) => !p.imapHost).map((p) => p.id as string);

/** Whose a mailbox is, for the person looking: `listed` ones of other people only say that they're there. */
type Side = "team" | "own" | "others";

async function boxesFor(c: AdminContent): Promise<{ m: Mailbox; side: Side; manages: boolean }[]> {
  const me = { id: c.staff.user.id, role: c.role };
  const manage = c.may("mailboxes.manage");
  const mine = await mailboxesOf(c.staff.staff, me);
  const all = manage ? await c.staff.staff.listMailboxes() : mine;
  const sideOf = (m: Mailbox): Side => (!m.ownerUserId ? "team" : m.ownerUserId === me.id ? "own" : "others");
  const order: Side[] = ["team", "own", "others"];
  return all.map((m) => ({ m, side: sideOf(m), manages: m.ownerUserId ? m.ownerUserId === me.id : manage })).sort((a, b) => order.indexOf(a.side) - order.indexOf(b.side));
}
const boxFor = async (c: AdminContent, id: string) => (await boxesFor(c)).find((b) => b.m.id === id) ?? null;

const people = async (c: AdminContent) => (await listTeam(c.store)).flatMap((t) => (t.userId ? [{ id: t.userId, name: t.name, role: t.role }] : []));

const state = (c: AdminContent, m: Mailbox) =>
  !m.enabled
    ? status(c.w("Off", "متوقف", "Kapalı"))
    : m.error?.stopped
      ? status(c.w("Needs its password", "يحتاج إلى كلمة المرور", "Parolası gerekiyor"), "danger")
      : m.error
        ? status(c.w("Trying again", "تُعاد المحاولة", "Yeniden deneniyor"), "warn")
        : m.lastOkAt
          ? status(c.w("Connected", "متصل", "Bağlı"), "success")
          : status(c.w("First check", "أول فحص", "İlk kontrol"), "info");

const whoUses = async (c: AdminContent): Promise<Field> =>
  field.many("people", c.w("Who uses it", "من يستخدمه", "Kimler kullanıyor"), (await people(c)).filter((p) => p.role !== "owner").map((p) => ({ value: p.id, label: `${p.name} (${word(c, ROLE_NAMES, p.role)})` })), {
    hint: c.w("The team's owners always use it.", "يستخدمه مالكو الفريق دائمًا.", "Ekibin sahipleri onu her zaman kullanır."),
  });

const SIDES: Record<Side, readonly [string, string, string]> = {
  team: ["The team's", "للفريق", "Ekibin"],
  own: ["Your own", "الخاصة بك", "Size ait"],
  others: ["Other people's own", "الخاصة بغيرك", "Başkalarına ait"],
};

export const mailboxes: AdminCollection = {
  id: "mailboxes",
  icon: "inbox",
  group: "platform",
  permission: "view",
  modern: true,
  label: (c) => c.w("Mailboxes", "صناديق البريد", "Posta kutuları"),
  addLabel: (c) => c.w("Connect a mailbox", "ربط صندوق بريد", "Posta kutusu bağla"),
  empty: (c) => (c.may("mailboxes.manage") ? c.w("No mailbox is connected yet. Add the first one.", "لم يُربط أي صندوق بريد بعد. أضف الأول.", "Henüz bağlı posta kutusu yok. İlkini ekleyin.") : c.w("You don't use a team mailbox yet. An owner of the team chooses who uses each.", "لا تستخدم صندوق بريد للفريق بعد. يختار مالك الفريق من يستخدم كلًا منها.", "Henüz bir ekip posta kutusu kullanmıyorsunuz. Kimin kullanacağını ekibin sahibi seçer.")),
  filters: (c) => (["team", "own", ...(c.may("mailboxes.manage") ? (["others"] as const) : [])] as Side[]).map((value) => ({ value, label: c.w(...SIDES[value]) })),
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "The email the team reads and answers in Yallapp Business. Someone who uses several sees them together, or one at a time. A new email is noticed in about a minute or two. We keep the text of the last 90 days; everything stays on the mail server.",
        "البريد الذي يقرؤه الفريق ويرد عليه في Yallapp Business. من يستخدم أكثر من صندوق يراها معًا أو كلًا على حدة. تُلاحظ الرسالة الجديدة خلال دقيقة أو دقيقتين. نحتفظ بنص آخر 90 يومًا، ويبقى كل شيء على خادم البريد.",
        "Ekibin Yallapp Business'ta okuyup yanıtladığı e-posta. Birden fazlasını kullanan kişi hepsini birlikte veya tek tek görür. Yeni e-posta bir iki dakika içinde fark edilir. Son 90 günün metnini tutarız; her şey posta sunucusunda kalır.",
      ),
    },
    { title: c.w("Your own", "الخاصة بك", "Size ait"), text: c.w("Sign in to a mailbox of yours. Only you read it; the team's owners see that it's connected and can remove it.", "سجّل الدخول إلى صندوق بريد خاص بك. أنت وحدك تقرؤه، ويرى مالكو الفريق أنه مربوط ويمكنهم إزالته.", "Kendi posta kutunuza giriş yapın. Yalnızca siz okursunuz; ekibin sahipleri bağlı olduğunu görür ve kaldırabilir.") },
  ],
  tools: (c) => [{ id: "test", label: c.w("Test connection", "اختبار الاتصال", "Bağlantıyı test et"), withForm: true }],
  list: async (c) => {
    const [boxes, team] = [await boxesFor(c), await people(c)];
    return boxes.map(({ m, side }): Row => {
      const owner = team.find((p) => p.id === m.ownerUserId)?.name ?? c.w("Someone who left", "شخص غادر الفريق", "Ekipten ayrılan biri");
      if (side === "others") return { id: m.id, title: m.address, subtitle: c.w(`${owner}; read only by them`, `${owner}، لا يقرؤه غيره`, `${owner}; yalnızca kendisi okur`), filters: [side], meta: [c.w(...SIDES[side])] };
      return {
        id: m.id,
        title: m.name,
        subtitle: m.address,
        status: state(c, m),
        meta: [c.w(...SIDES[side]), m.lastOkAt && c.w(`Last checked ${dayTime(c, m.lastCheckedAt)}`, `آخر فحص ${dayTime(c, m.lastCheckedAt)}`, `Son kontrol ${dayTime(c, m.lastCheckedAt)}`)],
        waiting: Boolean(m.enabled && m.error?.stopped),
        filters: [side],
      };
    });
  },
  detail: async (c, id) => {
    const box = await boxFor(c, id);
    if (!box) return null;
    const { m, side, manages } = box;
    const team = await people(c);
    const kept = c.w("Its email stays on its own server.", "يبقى بريده على خادمه.", "E-postaları kendi sunucusunda kalır.");
    const removes = c.w(`Remove ${m.address} from Yallapp?`, `هل تريد إزالة ${m.address} من Yallapp؟`, `${m.address} Yallapp'ten kaldırılsın mı?`);
    if (side === "others") {
      const owner = team.find((p) => p.id === m.ownerUserId)?.name ?? c.w("Someone who left", "شخص غادر الفريق", "Ekipten ayrılan biri");
      return { title: m.address, subtitle: c.w(...SIDES.others), canEdit: false, deleteText: `${removes} ${kept}`, sections: [{ title: null, text: c.w(`${owner}; read only by them.`, `${owner}، لا يقرؤه غيره.`, `${owner}; yalnızca kendisi okur.`) }] };
    }
    const using = side === "team" && manages ? (await c.staff.staff.listMailboxPeople()).filter((u) => u.mailboxId === m.id).map((u) => u.userId) : [];
    const actions: (Action | false)[] = [
      manages && m.enabled && { id: "check", label: m.error ? c.w("Try again", "حاول مرة أخرى", "Yeniden dene") : c.w("Check now", "افحص الآن", "Şimdi kontrol et"), tone: "primary" },
      manages && side === "team" && { id: "people", label: c.w("Change who uses it", "تغيير من يستخدمه", "Kullananları değiştir"), fields: [await whoUses(c)], values: { people: many(using) } },
      manages && (m.enabled ? { id: "off", label: c.w("Turn off", "إيقاف", "Kapat") } : { id: "on", label: c.w("Turn on", "تشغيل", "Aç"), tone: "primary" as const }),
    ];
    return {
      title: m.name,
      subtitle: m.address,
      status: state(c, m),
      canEdit: manages,
      canDelete: manages,
      deleteText: `${removes} ${c.w("Its email stays on its own server; the drafts and who answered what are deleted here.", "يبقى بريده على خادمه، وتُحذف هنا المسودات ومعلومات من رد على ماذا.", "E-postaları kendi sunucusunda kalır; taslaklar ve kimin neyi yanıtladığı burada silinir.")}`,
      actions: actions.filter((a): a is Action => Boolean(a)),
      sections: [
        ...(m.error && m.enabled
          ? [
              {
                title: null,
                tone: m.error.stopped ? ("bad" as const) : ("warn" as const),
                text: [c.k(m.error.text), m.error.stopped ? c.w("The tries stopped so its host doesn't lock the address: type the password again under Edit, or try again.", "توقفت المحاولات حتى لا يقفل الخادم العنوان: اكتب كلمة المرور من جديد من «تعديل»، أو حاول مرة أخرى.", "Barındırıcı adresi kilitlemesin diye denemeler durdu: Düzenle'den parolayı yeniden yazın ya da yeniden deneyin.") : null].filter(Boolean).join(" "),
              },
            ]
          : []),
        {
          title: c.w("The mailbox", "صندوق البريد", "Posta kutusu"),
          facts: [
            fact(c.w("Email address", "عنوان البريد", "E-posta adresi"), m.address, "email"),
            fact(c.w("Whose it is", "لمن هو", "Kime ait"), c.w(...SIDES[side])),
            m.lastOkAt && fact(c.w("Last checked", "آخر فحص", "Son kontrol"), dayTime(c, m.lastCheckedAt)),
            fact(c.w("Colour in the app", "اللون في التطبيق", "Uygulamadaki rengi"), COLOURS[m.colour as (typeof MAILBOX_COLOURS)[number]] ? c.w(...COLOURS[m.colour as (typeof MAILBOX_COLOURS)[number]]) : m.colour),
          ],
        },
        ...(manages
          ? [
              {
                title: c.w("Servers", "الخوادم", "Sunucular"),
                facts: [
                  fact(c.w("Incoming server (IMAP)", "خادم الاستقبال (IMAP)", "Gelen sunucu (IMAP)"), `${m.imapHost}:${m.imapPort}`),
                  fact(c.w("Outgoing server (SMTP)", "خادم الإرسال (SMTP)", "Giden sunucu (SMTP)"), `${m.smtpHost}:${m.smtpPort}`),
                  fact(c.w("Username", "اسم المستخدم", "Kullanıcı adı"), m.username),
                ],
              },
              { title: c.w("Signature", "التوقيع", "İmza"), text: m.signature },
            ]
          : []),
        ...(manages && side === "team" ? [{ title: c.w("Who uses it", "من يستخدمه", "Kimler kullanıyor"), lines: team.filter((p) => p.role === "owner" || using.includes(p.id)).map((p) => ({ title: p.name, detail: word(c, ROLE_NAMES, p.role) })) }] : []),
      ],
    };
  },
  form: async (c, id) => {
    const box = id ? await boxFor(c, id) : null;
    if (id && !box?.manages) return null;
    const m = box?.m ?? null;
    const manage = c.may("mailboxes.manage");
    const typed = { when: { field: "preset", is: TYPED } };
    return {
      fields: [
        !id && manage
          ? field.select("whose", c.w("Whose it is", "لمن هو", "Kime ait"), [
              { value: "team", label: c.w("A team mailbox", "صندوق بريد للفريق", "Ekip posta kutusu") },
              { value: "own", label: c.w("A mailbox of yours, read only by you", "صندوق بريد خاص بك لا يقرؤه غيرك", "Size ait, yalnızca sizin okuduğunuz kutu") },
            ], { required: true })
          : null,
        field.select("preset", c.w("Where it's hosted", "أين يُستضاف", "Nerede barındırılıyor"), choices(c, HOSTS), { required: true }),
        ...MAILBOX_PRESETS.map((p) => field.info(`about_${p.id}`, word(c, HINTS, p.id), { when: { field: "preset", is: [p.id] } })),
        field.email("address", c.w("Email address", "عنوان البريد", "E-posta adresi"), { required: true }),
        field.text("name", c.w("Name people see", "الاسم الذي يراه الناس", "Görünen ad"), { max: 80, hint: c.w("On the emails it sends, and in the app.", "في الرسائل التي يرسلها وفي التطبيق.", "Gönderdiği e-postalarda ve uygulamada.") }),
        field.secret("password", c.w("Password", "كلمة المرور", "Parola"), {
          required: !id,
          hint: id ? c.w("Leave it empty to keep the saved one. It can't be read back.", "اتركها فارغة للاحتفاظ بالمحفوظة. لا يمكن عرضها مرة أخرى.", "Kayıtlı olanı korumak için boş bırakın. Geri okunamaz.") : c.w("Kept encrypted. It can't be read back, by anyone.", "تُحفظ مشفّرة، ولا يمكن لأحد عرضها مرة أخرى.", "Şifreli saklanır. Kimse geri okuyamaz."),
        }),
        field.text("username", c.w("Username", "اسم المستخدم", "Kullanıcı adı"), { hint: c.w("Empty: the address.", "إذا تُرك فارغًا: العنوان نفسه.", "Boş: adres.") }),
        ...section(c.w("Servers", "الخوادم", "Sunucular"), [
          field.text("imap_host", c.w("Incoming server (IMAP)", "خادم الاستقبال (IMAP)", "Gelen sunucu (IMAP)"), { ...typed, hint: c.w("Like mail.example.com.", "مثل mail.example.com.", "Örneğin mail.example.com.") }),
          field.select("imap_port", c.w("Incoming port", "منفذ الاستقبال", "Gelen port"), IMAP_PORTS.map((p) => ({ value: String(p), label: String(p) })), typed),
          field.text("smtp_host", c.w("Outgoing server (SMTP)", "خادم الإرسال (SMTP)", "Giden sunucu (SMTP)"), { ...typed, hint: c.w("Empty: the same as incoming.", "إذا تُرك فارغًا: مثل خادم الاستقبال.", "Boş: gelen sunucuyla aynı.") }),
          field.select("smtp_port", c.w("Outgoing port", "منفذ الإرسال", "Giden port"), SMTP_PORTS.map((p) => ({ value: String(p), label: String(p) })), typed),
        ]),
        ...section(c.w("How it looks", "الشكل", "Görünüm"), [
          field.long("signature", c.w("Signature", "التوقيع", "İmza"), { max: 2000 }),
          field.select("colour", c.w("Colour in the app", "اللون في التطبيق", "Uygulamadaki rengi"), MAILBOX_COLOURS.map((value) => ({ value, label: c.w(...COLOURS[value]) }))),
        ]),
        !id && manage ? { ...(await whoUses(c)), when: { field: "whose", is: ["team"] } } : null,
      ].filter((f): f is Field => f !== null),
      values: {
        whose: "team",
        preset: presetOf(m),
        address: m?.address ?? "",
        name: m?.name ?? "",
        username: m?.username ?? "",
        imap_host: m?.imapHost ?? "",
        imap_port: String(m?.imapPort ?? 993),
        smtp_host: m?.smtpHost ?? "",
        smtp_port: String(m?.smtpPort ?? 465),
        signature: m?.signature ?? "",
        colour: m?.colour ?? MAILBOX_COLOURS[0],
      },
    };
  },
  save: { action: (data) => saveMailboxAction({}, data), data: (_c, _sent, id, data) => complete(data, id) },
  remove: { action: removeMailboxAction },
  acts: {
    test: {
      action: async (data): Promise<MailboxFormState> => {
        const result = await saveMailboxAction({}, data);
        // Right or wrong, both answers are shown.
        return result.test ? { ok: true, test: result.test } : result;
      },
      data: (_c, _id, _v, form) => {
        complete(form, form.has("id") ? String(form.get("id")) : null);
        form.set("intent", "test");
      },
      shows: (c, answer) => {
        const test = (answer as MailboxFormState | undefined)?.test;
        const line = (title: string, r: { ok: boolean; text: string | null }) => ({ title, detail: r.ok ? c.w("Signed in", "تم تسجيل الدخول", "Giriş yapıldı") : c.k(r.text ?? ""), status: r.ok ? status(c.w("OK", "سليم", "Tamam"), "success") : status(c.w("Failed", "فشل", "Başarısız"), "danger") });
        return test ? [{ title: null, lines: [line(c.w("Reading", "الاستقبال", "Okuma"), test.imap), line(c.w("Sending", "الإرسال", "Gönderme"), test.smtp)] }] : [];
      },
    },
    check: { action: checkMailboxAction },
    people: { action: saveMailboxPeopleAction },
    on: { action: turnMailboxAction, data: (_c, _id, _v, form) => form.set("enabled", "1") },
    off: { action: turnMailboxAction, data: (_c, _id, _v, form) => form.set("enabled", "0") },
  },
};

/** What the page's form fills in by itself: a known service's servers, and that a mailbox is the person's own. */
function complete(data: FormData, id: string | null): void {
  const preset = MAILBOX_PRESETS.find((p) => p.id === data.get("preset"));
  if (preset?.imapHost) {
    data.set("imap_host", preset.imapHost);
    data.set("imap_port", String(preset.imapPort));
    data.set("smtp_host", preset.smtpHost);
    data.set("smtp_port", String(preset.smtpPort));
  }
  // Only who manages the team's is asked whose it is.
  if (!id && data.get("whose") !== "team") data.set("personal", "1");
}

export const mailboxSays: Says[] = [
  ["Saved.", "تم الحفظ.", "Kaydedildi."],
  ["Connected. Its email of the last 30 days is on its way.", "تم الربط. يصل بريد آخر 30 يومًا بعد قليل.", "Bağlandı. Son 30 günün e-postaları geliyor."],
  ["That didn't work. Try again.", "لم ينجح ذلك. حاول مرة أخرى.", "Olmadı. Yeniden deneyin."],
  ["That didn't work.", "لم ينجح ذلك.", "Olmadı."],
];
