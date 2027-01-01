import { saveStaffProfileAction } from "@/app/actions/admin-account-managers";
import { changeAdminRoleAction, inviteAdminAction, removeAdminAction, resetTeamTwoStepAction, setTeamTwoStepAction, type InviteState } from "@/app/actions/admin-team";
import { LANG_INFO } from "@/i18n/config";
import { DEFAULT_STAFF_TIMEZONE, hoursLabel, readProfileForm } from "../../../admin/account-managers";
import { ADMIN_ROLES } from "../../../admin/permissions";
import { listTeam, type TeamRow } from "../../../admin/team";
import { hasTwoStep } from "../../../auth/two-step";
import type { StaffProfile } from "../../../data/types";
import type { FormState } from "../../../forms";
import { day, dayTime, fact, field, saves, section } from "../../../owner/content/build";
import type { Action } from "../../../owner/content/types";
import { zoneOptions } from "../../../time/zones";
import { choices, many, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { landed, savedSetting } from "./settings-kit";

/** 326 Admin › Team: who opens the admin and as what, two-step sign-in for all of them, and each one's contact card. */

const ROLES: Words = { owner: ["Owner", "مالك", "Sahip"], admin: ["Admin", "مدير", "Yönetici"], support: ["Support", "دعم", "Destek"], viewer: ["Viewer", "مشاهد", "İzleyici"] };
const ROLE_TEXTS: Words = {
  owner: ["Everything, and manages the team and its mailboxes.", "كل شيء، ويدير الفريق وصناديق بريده.", "Her şey; ekibi ve posta kutularını da yönetir."],
  admin: [
    "Everything except the team and its mailboxes, including moving and copying clients' apps and Studio Market's payouts to designers.",
    "كل شيء ما عدا الفريق وصناديق بريده، ومن ذلك نقل تطبيقات العملاء ونسخها ومستحقات المصممين في سوق الاستوديو.",
    "Ekip ve posta kutuları dışında her şey; müşteri uygulamalarını taşıma ve kopyalama ile Studio Market'in tasarımcı ödemeleri dahil.",
  ],
  support: [
    "Sees everything; activates and extends licenses, changes clients' apps, publishes them for clients, works on add-on services, sends their emails, answers the mailboxes they were given, teaches the app-builder bot and reviews Studio Market templates. No prices, plans, payments, settings, releases, demo apps, custom apps, email campaigns, the SEO bot or the site editor.",
    "يرى كل شيء، ويفعّل التراخيص ويمددها، ويعدّل تطبيقات العملاء وينشرها لهم، ويعمل على الخدمات الإضافية، ويرسل رسائلهم، ويرد على صناديق البريد المخصصة له، ويعلّم روبوت إنشاء التطبيقات، ويراجع قوالب سوق الاستوديو. لا يشمل الأسعار والباقات والمدفوعات والإعدادات والإصدارات والتطبيقات التجريبية والمخصصة وحملات البريد وروبوت SEO ومحرر الموقع.",
    "Her şeyi görür; lisansları etkinleştirir ve uzatır, müşteri uygulamalarını değiştirir ve onlar için yayınlar, ek hizmetlerde çalışır, e-postalarını gönderir, kendisine verilen posta kutularını yanıtlar, uygulama botunu eğitir ve Studio Market şablonlarını inceler. Fiyatlar, planlar, ödemeler, ayarlar, sürümler, demo ve özel uygulamalar, e-posta kampanyaları, SEO botu ve site düzenleyici hariç.",
  ],
  viewer: ["Sees everything, changes nothing; reads the mailboxes they were given.", "يرى كل شيء ولا يغيّر شيئًا، ويقرأ صناديق البريد المخصصة له.", "Her şeyi görür, hiçbir şeyi değiştirmez; kendisine verilen posta kutularını okur."],
};
const DAYS: Words = {
  "1": ["Mon", "الاثنين", "Pzt"],
  "2": ["Tue", "الثلاثاء", "Sal"],
  "3": ["Wed", "الأربعاء", "Çar"],
  "4": ["Thu", "الخميس", "Per"],
  "5": ["Fri", "الجمعة", "Cum"],
  "6": ["Sat", "السبت", "Cmt"],
  "7": ["Sun", "الأحد", "Paz"],
};

/** What the page says after each change (`?done=…`). */
const DONE: Record<string, FormState> = {
  role: { ok: true, message: "Role changed." },
  removed: { ok: true, message: "Removed from the team. They can no longer open the admin." },
  required: { ok: true, message: "Two-step sign-in is now required: everyone without it sets it up before they can open the admin." },
  optional: { ok: true, message: "Two-step sign-in is no longer required. Those who have it keep it." },
  own_first: { message: "Turn on two-step sign-in for yourself first (Your account), then require it for the team." },
  two_step_reset: { ok: true, message: "Their two-step sign-in was reset, and we emailed them. They sign in with their password only, then set it up again when the team must use it." },
  profile: { ok: true, message: "Contact card saved." },
};
/** Back on the page without one: nothing was there to change. */
const GONE: FormState = { message: "This person isn't on the team any more." };
const afterTeam = (to: string): FormState | null => (to.startsWith("/admin/team") ? (DONE[/[?&]done=([a-z_]+)/.exec(to)?.[1] ?? ""] ?? GONE) : null);

/** The page shows one wrong field's words; beside each field here. */
const afterProfile = (to: string, data: FormData): FormState | null => {
  const wrong = /[?&]profile_error=([^&#]+)/.exec(to)?.[1];
  if (!wrong) return afterTeam(to);
  const message = decodeURIComponent(wrong.replace(/\+/g, " "));
  const form: Record<string, string | string[]> = {};
  for (const [key, value] of data.entries()) if (typeof value === "string" && key !== "days") form[key] = value;
  const read = readProfileForm({ ...form, days: data.getAll("days").map(String) });
  if (read.ok) return data.get("photo") instanceof File ? { errors: { photo: message } } : { message };
  const { hours, ...errors } = read.errors;
  return { errors: { ...errors, ...(hours ? { from: hours } : {}) } };
};

const idOf = (m: TeamRow) => m.userId ?? m.email;
const memberOf = async (c: AdminContent, id: string) => (await listTeam(c.store)).find((m) => idOf(m) === id) ?? null;
const twoStepOf = async (c: AdminContent, m: TeamRow) => Boolean(m.userId && (await hasTwoStep(c.store, m.userId)));
/** Owners from the Netlify variables, and yourself, aren't changed here. */
const editable = (c: AdminContent, m: TeamRow) => c.may("team.manage") && !m.bootstrap && m.userId !== null && m.userId !== c.staff.user.id;
const photoUrl = (c: AdminContent, p: StaffProfile | null) => (p?.photo ? c.link(`/api/staff/photo/${p.photo}`) : null);
const roleStatus = (c: AdminContent, m: TeamRow) => status(word(c, ROLES, m.role), m.role === "owner" ? "info" : "neutral");
const lastSeen = (c: AdminContent, m: TeamRow) =>
  m.invited
    ? c.w("Invited, no password yet", "مدعو، بدون كلمة مرور بعد", "Davet edildi, henüz parolası yok")
    : m.lastSignInAt
      ? c.w(`Last sign-in ${dayTime(c, m.lastSignInAt)}`, `آخر دخول ${dayTime(c, m.lastSignInAt)}`, `Son giriş ${dayTime(c, m.lastSignInAt)}`)
      : c.w("Hasn't signed in yet", "لم يسجّل الدخول بعد", "Henüz giriş yapmadı");
const required = async (c: AdminContent) => Boolean((await savedSetting(c, "security"))?.value.requireTeamTwoStep);
const roleOptions = (c: AdminContent) => choices(c, ROLES, ADMIN_ROLES);
const managerTag = (c: AdminContent) => c.w("Account manager", "مدير حسابات", "Hesap yöneticisi");

export const team: AdminCollection = {
  id: "team",
  icon: "group",
  group: "platform",
  permission: "view",
  change: "team.manage",
  modern: true,
  label: (c) => c.w("Team", "الفريق", "Ekip"),
  filters: (c) => [
    ...roleOptions(c),
    { value: "manager", label: c.w("Account managers", "مديرو الحسابات", "Hesap yöneticileri") },
  ],
  head: async (c) => {
    const must = await required(c);
    return [
      { title: null, text: c.w("Who can open the admin, and what they can change. Owners from the Netlify variables (SUPER_ADMIN_EMAILS) are always owners.", "من يستطيع فتح الإدارة وما الذي يمكنه تغييره. المالكون المحددون في متغيرات Netlify (SUPER_ADMIN_EMAILS) يبقون مالكين دائمًا.", "Yönetimi kimin açabildiği ve neyi değiştirebildiği. Netlify değişkenlerindeki sahipler (SUPER_ADMIN_EMAILS) her zaman sahiptir.") },
      {
        title: c.w("Two-step sign-in", "تسجيل الدخول بخطوتين", "İki adımlı giriş"),
        text: must
          ? c.w("Required: everyone on the team signs in with a code from an authenticator app after their password. Someone without it sets it up in Your account before opening anything else.", "إلزامي: يسجّل كل الفريق الدخول برمز من تطبيق مصادقة بعد كلمة المرور. من لم يفعّله يُعدّه في «حسابك» قبل فتح أي شيء آخر.", "Zorunlu: ekipteki herkes parolasından sonra doğrulama uygulamasındaki kodla giriş yapar. Olmayan kişi, başka bir şey açmadan önce Hesabınız'da kurar.")
          : c.w("Optional: each team member chooses in Your account. Requiring it makes everyone without it set it up at their next visit.", "اختياري: يختار كل عضو في «حسابك». إذا جعلته إلزاميًا فعلى كل من لم يفعّله إعداده في زيارته القادمة.", "İsteğe bağlı: her ekip üyesi Hesabınız'da seçer. Zorunlu yaparsanız olmayan herkes bir sonraki ziyaretinde kurar."),
        actions: [
          must
            ? { id: "optional", label: c.w("Stop requiring it", "اجعله اختياريًا", "Zorunlu olmasın") }
            : {
                id: "require",
                label: c.w("Require two-step sign-in for the team", "إلزام الفريق بتسجيل الدخول بخطوتين", "Ekip için iki adımlı girişi zorunlu yap"),
                confirm: c.w("Everyone without it is signed out of Yallapp Business, and sets it up on the website before they can open the admin.", "سيُسجَّل خروج كل من لم يفعّله من Yallapp Business، وعليه إعداده في الموقع قبل فتح الإدارة.", "Olmayan herkesin Yallapp Business oturumu kapanır ve yönetimi açmadan önce web sitesinde kurması gerekir."),
              },
        ],
      },
      { title: c.w("Roles", "الأدوار", "Roller"), lines: ADMIN_ROLES.map((r) => ({ title: word(c, ROLES, r), detail: word(c, ROLE_TEXTS, r) })) },
      {
        title: c.w("Contact cards and account managers", "بطاقات التواصل ومديرو الحسابات", "İletişim kartları ve hesap yöneticileri"),
        text: c.w(
          "A client whose plan comes with an account manager sees their manager in Yallapp Business: the photo, WhatsApp and phone, and the hours they take calls. Mark someone as an account manager to choose them on a client's page.",
          "العميل الذي تتضمن باقته مدير حساب يرى مديره في Yallapp Business: صورته ورقم WhatsApp والهاتف والساعات التي يستقبل فيها المكالمات. حدّد شخصًا كمدير حسابات لتختاره من صفحة العميل.",
          "Planında hesap yöneticisi olan müşteri, yöneticisini Yallapp Business'ta görür: fotoğrafı, WhatsApp ve telefonu, görüşme kabul ettiği saatler. Bir müşterinin sayfasında seçebilmek için kişiyi hesap yöneticisi olarak işaretleyin.",
        ),
      },
    ];
  },
  tools: (c) => [
    {
      id: "invite",
      label: c.w("Invite someone", "دعوة شخص", "Birini davet et"),
      tone: "primary",
      fields: [
        field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 120 }),
        field.email("email", c.w("Email", "البريد الإلكتروني", "E-posta"), { required: true }),
        field.select("role", c.w("Role", "الدور", "Rol"), roleOptions(c), { required: true }),
        ...ADMIN_ROLES.map((r) => field.info(`about_${r}`, word(c, ROLE_TEXTS, r), { when: { field: "role", is: [r] } })),
      ],
      values: { role: "support" },
    },
  ],
  list: async (c) => {
    const [rows, profiles] = await Promise.all([listTeam(c.store), c.store.listStaffProfiles()]);
    const cards = new Map(profiles.map((p) => [p.userId, p]));
    return Promise.all(
      rows.map(async (m) => {
        const p = (m.userId && cards.get(m.userId)) || null;
        return {
          id: idOf(m),
          title: m.name,
          subtitle: m.email,
          image: photoUrl(c, p),
          status: roleStatus(c, m),
          meta: [lastSeen(c, m), (await twoStepOf(c, m)) ? c.w("Two-step on", "الخطوتان مفعّلتان", "İki adım açık") : c.w("Two-step off", "الخطوتان غير مفعّلتين", "İki adım kapalı"), p?.accountManager && managerTag(c)],
          filters: [m.role, ...(p?.accountManager ? ["manager"] : [])],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const m = await memberOf(c, id);
    if (!m) return null;
    const [p, twoStep] = await Promise.all([m.userId ? c.store.getStaffProfile(m.userId) : null, twoStepOf(c, m)]);
    const canChange = editable(c, m);
    const none = c.w("None", "لا يوجد", "Yok");
    const actions: (Action | false)[] = [
      canChange && { id: "role", label: c.w("Change the role", "تغيير الدور", "Rolü değiştir"), fields: [field.select("role", c.w("Role", "الدور", "Rol"), roleOptions(c), { required: true }), ...ADMIN_ROLES.map((r) => field.info(`about_${r}`, word(c, ROLE_TEXTS, r), { when: { field: "role", is: [r] } }))], values: { role: m.role } },
      c.may("team.manage") && m.userId !== null && m.userId !== c.staff.user.id && twoStep && {
        id: "reset-two-step",
        label: c.w("Reset two-step sign-in", "إعادة ضبط الدخول بخطوتين", "İki adımlı girişi sıfırla"),
        tone: "danger",
        confirm: c.w("For a lost phone without its recovery codes. They then sign in with their password only, and we email them.", "لمن فقد هاتفه ولا يملك رموز الاسترداد. سيسجّل الدخول بكلمة المرور فقط، ونرسل إليه بريدًا بذلك.", "Kurtarma kodları olmadan telefonunu kaybedenler için. Artık yalnızca parolasıyla giriş yapar ve kendisine e-posta göndeririz."),
      },
    ];
    return {
      title: m.name,
      subtitle: m.email,
      images: [photoUrl(c, p)],
      status: roleStatus(c, m),
      canEdit: m.userId !== null,
      canDelete: canChange,
      deleteText: c.w(`Remove ${m.email} from the team? They can no longer open the admin.`, `هل تريد إزالة ${m.email} من الفريق؟ لن يستطيع فتح الإدارة بعد ذلك.`, `${m.email} ekipten çıkarılsın mı? Artık yönetimi açamaz.`),
      actions: actions.filter((a): a is Action => Boolean(a)),
      sections: [
        {
          title: c.w("On the team", "في الفريق", "Ekipte"),
          facts: [
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), m.email, "email"),
            fact(c.w("Role", "الدور", "Rol"), `${word(c, ROLES, m.role)}${m.bootstrap ? ` (${c.w("Netlify variable", "متغير Netlify", "Netlify değişkeni")})` : ""}`),
            fact(c.w("Last sign-in", "آخر دخول", "Son giriş"), lastSeen(c, m)),
            fact(c.w("Added", "تاريخ الإضافة", "Eklenme"), m.addedAt ? c.w(`${day(c, m.addedAt)} by ${m.addedBy}`, `${day(c, m.addedAt)} بواسطة ${m.addedBy}`, `${day(c, m.addedAt)}, ${m.addedBy}`) : null),
            { label: c.w("Two-step sign-in", "تسجيل الدخول بخطوتين", "İki adımlı giriş"), value: twoStep ? c.w("On", "مفعّل", "Açık") : c.w("Off", "غير مفعّل", "Kapalı"), tone: twoStep ? "good" : "neutral" },
          ],
          text: word(c, ROLE_TEXTS, m.role),
        },
        ...(m.userId
          ? [
              {
                title: c.w("Contact card", "بطاقة التواصل", "İletişim kartı"),
                facts: [
                  fact("WhatsApp", p?.whatsapp ?? none, p?.whatsapp ? "phone" : undefined),
                  fact(c.w("Phone", "الهاتف", "Telefon"), p?.phone ?? none, p?.phone ? "phone" : undefined),
                  fact(c.w("Takes calls", "يستقبل المكالمات", "Görüşme saatleri"), p?.hours ? `${hoursLabel(p.hours, c.lang)} (${p.hours.timezone})` : none),
                  fact(managerTag(c), p?.accountManager ? c.w("Yes: clients can be given them", "نعم، يمكن تعيينه للعملاء", "Evet: müşterilere atanabilir") : c.w("No", "لا", "Hayır")),
                ],
              },
            ]
          : []),
      ],
    };
  },
  form: async (c, id) => {
    const m = id ? await memberOf(c, id) : null;
    if (!m?.userId) return null;
    const p = await c.store.getStaffProfile(m.userId);
    const zone = p?.hours?.timezone ?? DEFAULT_STAFF_TIMEZONE;
    return {
      fields: [
        field.pictures("photo", c.w("Photo", "الصورة", "Fotoğraf"), 1),
        field.phone("whatsapp", "WhatsApp", { hint: c.w("Like +90 532 123 45 67.", "مثل ‎+90 532 123 45 67.", "Örneğin +90 532 123 45 67.") }),
        field.phone("phone", c.w("Phone", "الهاتف", "Telefon"), { hint: c.w("Like +90 212 123 45 67.", "مثل ‎+90 212 123 45 67.", "Örneğin +90 212 123 45 67.") }),
        ...section(c.w("When they take calls", "متى يستقبل المكالمات", "Görüşme saatleri"), [
          field.many("days", c.w("Days they take calls", "أيام استقبال المكالمات", "Görüşme günleri"), choices(c, DAYS)),
          field.time("from", c.w("From", "من", "Başlangıç")),
          field.time("to", c.w("To", "إلى", "Bitiş")),
          field.select("timezone", c.w("Time zone", "المنطقة الزمنية", "Saat dilimi"), zoneOptions(LANG_INFO[c.lang].intl, zone, c.now).map((z) => ({ value: z.value, label: z.label }))),
        ]),
        field.switch("accountManager", c.w("Account manager: clients can be given them", "مدير حسابات: يمكن تعيينه للعملاء", "Hesap yöneticisi: müşterilere atanabilir")),
      ],
      values: { whatsapp: p?.whatsapp ?? "", phone: p?.phone ?? "", days: many(p?.hours?.days), from: p?.hours?.from ?? "", to: p?.hours?.to ?? "", timezone: zone, accountManager: on(p?.accountManager) },
      pictures: { photo: p?.photo ? [{ id: p.photo, url: photoUrl(c, p) }] : [] },
    };
  },
  save: {
    action: landed(saveStaffProfileAction, afterProfile),
    data: (_c, sent, id, data) => {
      data.set("userId", id ?? "");
      data.set("back", "/admin/team");
      const photo = sent.pictures.photo;
      if (photo?.added[0]) data.set("photo", photo.added[0]);
      else if (!photo?.kept.length) data.set("removePhoto", "on");
    },
  },
  remove: { action: landed(removeAdminAction, afterTeam), data: (_c, id, data) => data.set("userId", id) },
  acts: {
    invite: {
      action: saves(inviteAdminAction),
      shows: (c, state) => {
        const link = (state as InviteState | undefined)?.link;
        return link ? [{ title: c.w("Set-password link", "رابط تعيين كلمة المرور", "Parola belirleme bağlantısı"), text: c.w("Shown only this once.", "يظهر هذه المرة فقط.", "Yalnızca bu kez gösterilir."), facts: [fact(c.w("Link", "الرابط", "Bağlantı"), link, "code")] }] : [];
      },
    },
    require: { action: landed(setTeamTwoStepAction, afterTeam), data: (_c, _id, _v, form) => form.set("required", "on") },
    optional: { action: landed(setTeamTwoStepAction, afterTeam) },
    role: { action: landed(changeAdminRoleAction, afterTeam), data: (_c, id, _v, form) => form.set("userId", id) },
    "reset-two-step": { action: landed(resetTeamTwoStepAction, afterTeam), data: (_c, id, _v, form) => form.set("userId", id) },
  },
};

const INVITED: Words = { Owner: ROLES.owner!, Admin: ROLES.admin!, Support: ROLES.support!, Viewer: ROLES.viewer! };
export const teamSays: Says[] = [
  ["Role changed.", "تم تغيير الدور.", "Rol değiştirildi."],
  ["Removed from the team. They can no longer open the admin.", "أُزيل من الفريق، ولن يستطيع فتح الإدارة بعد الآن.", "Ekipten çıkarıldı. Artık yönetimi açamaz."],
  ["Two-step sign-in is now required: everyone without it sets it up before they can open the admin.", "أصبح تسجيل الدخول بخطوتين إلزاميًا: على كل من لم يفعّله إعداده قبل فتح الإدارة.", "İki adımlı giriş artık zorunlu: olmayan herkes yönetimi açmadan önce kurar."],
  ["Two-step sign-in is no longer required. Those who have it keep it.", "لم يعد تسجيل الدخول بخطوتين إلزاميًا، ويبقى مفعّلًا لمن فعّله.", "İki adımlı giriş artık zorunlu değil. Kullananlar kullanmaya devam eder."],
  ["Turn on two-step sign-in for yourself first (Your account), then require it for the team.", "فعّل تسجيل الدخول بخطوتين لنفسك أولًا (من «حسابك»)، ثم اجعله إلزاميًا للفريق.", "Önce kendiniz için iki adımlı girişi açın (Hesabınız), sonra ekip için zorunlu yapın."],
  ["Their two-step sign-in was reset, and we emailed them. They sign in with their password only, then set it up again when the team must use it.", "أُعيد ضبط الدخول بخطوتين لهذا الشخص وأرسلنا إليه بريدًا. يسجّل الدخول بكلمة المرور فقط، ثم يُعدّه من جديد إذا كان إلزاميًا للفريق.", "İki adımlı girişi sıfırlandı ve kendisine e-posta gönderdik. Yalnızca parolasıyla girer, ekip için zorunluysa yeniden kurar."],
  ["Contact card saved.", "تم حفظ بطاقة التواصل.", "İletişim kartı kaydedildi."],
  ["This person isn't on the team any more.", "لم يعد هذا الشخص في الفريق.", "Bu kişi artık ekipte değil."],
  ["Enter when they start and finish, like 10:00 and 18:00.", "اكتب وقت البداية والنهاية، مثل 10:00 و18:00.", "Başlangıç ve bitiş saatini yazın, örneğin 10:00 ve 18:00."],
  ["Choose the days they work.", "اختر أيام العمل.", "Çalıştığı günleri seçin."],
  ["Choose a time zone.", "اختر المنطقة الزمنية.", "Bir saat dilimi seçin."],
  ["An account manager needs their working hours, for clients' calls.", "يحتاج مدير الحسابات إلى تحديد ساعات عمله لمكالمات العملاء.", "Hesap yöneticisinin, müşteri görüşmeleri için çalışma saatleri gerekir."],
  ["Enter their name.", "اكتب الاسم.", "Adını yazın."],
  ["Enter your email.", "اكتب البريد الإلكتروني.", "E-postayı yazın."],
  ["Choose a role.", "اختر دورًا.", "Bir rol seçin."],
  ["This email is an owner already, from the Netlify variables.", "هذا البريد لمالك بالفعل من متغيرات Netlify.", "Bu e-posta Netlify değişkenlerinden zaten sahip."],
  ["This email belongs to a client account. Use another email.", "هذا البريد لحساب عميل. استخدم بريدًا آخر.", "Bu e-posta bir müşteri hesabına ait. Başka bir e-posta kullanın."],
  ["This person is on the team already.", "هذا الشخص في الفريق بالفعل.", "Bu kişi zaten ekipte."],
  ["There's already an account with this email.", "يوجد حساب بهذا البريد بالفعل.", "Bu e-postayla zaten bir hesap var."],
  ...Object.entries(INVITED).flatMap(([label, [, ar, tr]]): Says[] => [
    [`{} is on the team as ${label}. They sign in with their password.`, `انضم {} إلى الفريق بدور ${ar}، ويسجّل الدخول بكلمة مروره.`, `{} ekipte, rolü ${tr}. Parolasıyla giriş yapar.`],
    [`{} is on the team as ${label}.`, `انضم {} إلى الفريق بدور ${ar}.`, `{} ekipte, rolü ${tr}.`],
    [
      `{} is on the team as ${label}. We emailed them a link to set their password; it works for 1 hour. You can also send it yourself:`,
      `انضم {} إلى الفريق بدور ${ar}. أرسلنا إليه رابطًا لتعيين كلمة المرور يعمل لمدة ساعة. يمكنك أيضًا إرساله بنفسك:`,
      `{} ekipte, rolü ${tr}. Parolasını belirlemesi için bir bağlantı gönderdik; 1 saat geçerlidir. Kendiniz de gönderebilirsiniz:`,
    ],
  ]),
];
