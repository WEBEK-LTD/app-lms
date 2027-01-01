import {
  checkTestCodeAction,
  resetPlatformSettingAction,
  saveAdPixelsAction,
  saveContactAction,
  saveOtpSettingAction,
  savePublishingSettingAction,
  saveSmtpSettingAction,
  sendTestCodeAction,
  sendTestEmailAction,
} from "@/app/actions/admin-settings";
import { otpFallback } from "@/app/admin/settings/summary";
import { DEFAULT_CONTACT } from "../../../contact";
import { whatsappLines } from "../../../contact-lines";
import { smtpConfig } from "../../../env";
import { phonesTestTicket } from "../../../hosted/otp-test-ticket";
import { fact, field, saves } from "../../../owner/content/build";
import type { Action } from "../../../owner/content/types";
import { on } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { aboutSettings, note, now, quietly, savedBy, savedSetting, secretHint, told } from "./settings-kit";

/** 326 Settings › Email, Sign-in codes, Contact & publishing, and Ads & pixels. */

/** Back to what applies without the setting. */
export const resetTo = (key: string): AdminAct => ({ action: quietly(resetPlatformSettingAction, "Setting removed. What applies without it is used now."), data: (_c, _id, _v, form) => form.set("key", key) });
export const resetButton = (c: AdminContent, label: string, id = "reset"): Action => ({
  id,
  label,
  tone: "danger",
  confirm: c.w("This removes what is saved here. Secrets saved with it can't be read back.", "سيُحذف المحفوظ هنا. لا يمكن استرجاع الأسرار المحفوظة معه.", "Burada kayıtlı olan kaldırılır. Birlikte kayıtlı gizli anahtarlar geri alınamaz."),
});
export const toNetlify = (c: AdminContent) => c.w("Use the Netlify variables", "استخدام متغيرات Netlify", "Netlify değişkenlerini kullan");

/** 19 Without SMTP, production drops every email. */
export const smtpMissing = (c: AdminContent) =>
  note(
    c.w(
      "Email isn't set up. Emails to the team (new publishing and set-up requests, build problems) aren't sent, and clients don't get their emails. Set up SMTP in Settings › Email.",
      "البريد غير مُعدّ. لا تُرسل رسائل الفريق (طلبات النشر والإعداد الجديدة ومشاكل البناء)، ولا تصل رسائل العملاء. اضبط SMTP في الإعدادات › البريد.",
      "E-posta kurulu değil. Ekibe giden e-postalar (yeni yayınlama ve kurulum istekleri, derleme sorunları) gönderilmiyor, müşteriler de e-postalarını almıyor. SMTP'yi Ayarlar › E-posta'da kurun.",
    ),
    "warn",
    { facts: [{ label: c.w("Where", "المكان", "Nerede"), value: c.w("Settings › Email", "الإعدادات › البريد", "Ayarlar › E-posta"), to: { collection: "settings-email" } }] },
  );

export const settingsEmail: AdminCollection = {
  id: "settings-email",
  icon: "mail",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Email", "البريد", "E-posta"),
  waits: async (c) => Number(!(await savedSetting(c, "smtp")) && !smtpConfig()),
  head: async (c) => {
    const smtp = await savedSetting(c, "smtp");
    const env = smtpConfig();
    return [
      ...(smtp || env ? [] : [smtpMissing(c)]),
      note(c.w("Password links, activations, build results and new-order emails go out through this server.", "تُرسل عبر هذا الخادم روابط كلمة المرور ورسائل التفعيل ونتائج البناء والطلبات الجديدة.", "Parola bağlantıları, etkinleştirmeler, derleme sonuçları ve yeni sipariş e-postaları bu sunucudan gider.")),
      note(savedBy(c, smtp, now(c, env ? `Netlify variables (${env.host}:${env.port} as ${env.from})` : "Not set: emails are not sent"))),
      note(aboutSettings(c), "info"),
    ];
  },
  tools: async (c) => [
    { id: "test", label: c.w("Send a test email to me", "إرسال رسالة تجريبية إليّ", "Bana deneme e-postası gönder"), confirm: c.w(`A test email goes to ${c.staff.user.email} with the saved setting.`, `تُرسل رسالة تجريبية إلى ${c.staff.user.email} بالإعداد المحفوظ.`, `Kayıtlı ayarla ${c.staff.user.email} adresine bir deneme e-postası gider.`) },
    (await savedSetting(c, "smtp")) && resetButton(c, toNetlify(c)),
  ],
  form: async (c) => {
    const v = (await savedSetting(c, "smtp"))?.value;
    return {
      fields: [
        field.text("host", c.w("Mail server", "خادم البريد", "E-posta sunucusu"), { required: true, hint: c.w("Like mail.yallapp.com.tr.", "مثل mail.yallapp.com.tr.", "Örneğin mail.yallapp.com.tr.") }),
        field.whole("port", c.w("Port", "المنفذ", "Port"), { required: true }),
        field.switch("secure", c.w("TLS from the start (port 465). Off uses STARTTLS (port 587).", "تشفير TLS من البداية (المنفذ 465). عند إيقافه يُستخدم STARTTLS (المنفذ 587).", "Baştan TLS (port 465). Kapalıysa STARTTLS kullanılır (port 587).")),
        field.text("user", c.w("Username", "اسم المستخدم", "Kullanıcı adı")),
        field.secret("pass", c.w("Password", "كلمة المرور", "Parola"), { hint: secretHint(c, Boolean(v?.passEncrypted), v?.passEncrypted ? c.w("Another username needs its own password.", "اسم المستخدم الجديد يحتاج إلى كلمة مروره.", "Başka bir kullanıcı adı kendi parolasını ister.") : undefined) }),
        field.text("from", c.w("From", "المرسل", "Gönderen"), { required: true, hint: c.w("Like Yallapp <info@yallapp.com.tr>.", "مثل Yallapp <info@yallapp.com.tr>.", "Örneğin Yallapp <info@yallapp.com.tr>.") }),
      ],
      values: { host: v?.host ?? "", port: v ? String(v.port) : "465", secure: on(v?.secure ?? true), user: v?.user ?? "", from: v?.from || "Yallapp <info@yallapp.com.tr>" },
    };
  },
  save: { action: told(saves(saveSmtpSettingAction)) },
  acts: { test: { action: told(() => sendTestEmailAction()) }, reset: resetTo("smtp") },
};

export const settingsSignInCodes: AdminCollection = {
  id: "settings-sign-in-codes",
  icon: "key",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Sign-in codes", "رموز تسجيل الدخول", "Giriş kodları"),
  waits: async (c) => Number(!(await savedSetting(c, "otp")) && otpFallback().startsWith("Not set")),
  head: async (c) => [
    note(c.w("How apps on the hosted API send customers their 6-digit sign-in codes.", "كيف ترسل التطبيقات التي تعمل على Yallapp إلى العملاء رموز تسجيل الدخول المكوّنة من 6 أرقام.", "Barındırılan API'deki uygulamaların müşterilere 6 haneli giriş kodlarını nasıl gönderdiği.")),
    note(savedBy(c, await savedSetting(c, "otp"), now(c, otpFallback()))),
    note(aboutSettings(c), "info"),
  ],
  tools: async (c) => {
    const ticket = await phonesTestTicket(c.staff.user.id);
    return [
      {
        id: "send",
        label: c.w("Send a test code", "إرسال رمز تجريبي", "Deneme kodu gönder"),
        fields: [field.phone("phone", c.w("Your number", "رقمك", "Numaranız"), { required: true, hint: c.w("A real code goes to this number with the saved setting. Like +20 100 123 4567.", "يُرسل رمز حقيقي إلى هذا الرقم بالإعداد المحفوظ. مثل ‎+20 100 123 4567.", "Kayıtlı ayarla bu numaraya gerçek bir kod gider. Örneğin +20 100 123 4567.") })],
      },
      // Once one was sent from this phone.
      ticket && ticket.expiresAt > c.now.getTime() && {
        id: "check",
        label: c.w("Check the code", "تحقق من الرمز", "Kodu kontrol et"),
        tone: "primary",
        fields: [field.whole("code", c.w("The code you got", "الرمز الذي وصلك", "Gelen kod"), { required: true, hint: c.w(`Sent to ${ticket.phone}.`, `أُرسل إلى ‎${ticket.phone}.`, `${ticket.phone} numarasına gönderildi.`) })],
      },
      (await savedSetting(c, "otp")) && resetButton(c, toNetlify(c)),
    ];
  },
  form: async (c) => {
    const v = (await savedSetting(c, "otp"))?.value;
    const only = (kind: string) => ({ when: { field: "kind", is: [kind] } });
    return {
      fields: [
        field.select("kind", c.w("Send codes by", "إرسال الرموز عبر", "Kodları gönderme yolu"), [
          { value: "whatsapp", label: "WhatsApp" },
          { value: "webhook", label: c.w("Our gateway", "بوابتنا", "Kendi ağ geçidimiz") },
          { value: "waabek", label: "WABEK" },
          { value: "off", label: c.w("Off", "متوقف", "Kapalı") },
        ], { required: true }),
        field.info("aboutWhatsapp", c.w("WhatsApp Cloud API with an approved authentication template.", "WhatsApp Cloud API مع قالب مصادقة معتمد.", "Onaylı bir kimlik doğrulama şablonuyla WhatsApp Cloud API."), only("whatsapp")),
        field.info("aboutWebhook", c.w("We post each code to our SMS gateway, signed with a shared secret.", "نرسل كل رمز إلى بوابة الرسائل القصيرة الخاصة بنا موقّعًا بسر مشترك.", "Her kodu, paylaşılan bir anahtarla imzalayıp SMS ağ geçidimize göndeririz."), only("webhook")),
        field.info("aboutWaabek", c.w("WABEK sends the code on WhatsApp from one of your numbers, through its approved OTP template when needed.", "يرسل WABEK الرمز على WhatsApp من أحد أرقامك، عبر قالب OTP المعتمد عند الحاجة.", "WABEK kodu WhatsApp'tan numaralarınızdan biriyle, gerektiğinde onaylı OTP şablonuyla gönderir."), only("waabek")),
        field.info("aboutOff", c.w("No codes are sent; customers can't sign in to apps on the hosted API.", "لا تُرسل أي رموز، ولا يستطيع العملاء تسجيل الدخول إلى التطبيقات التي تعمل على Yallapp.", "Kod gönderilmez; müşteriler barındırılan API'deki uygulamalara giriş yapamaz."), only("off")),
        field.secret("accessToken", c.w("Access token", "رمز الوصول", "Erişim anahtarı"), { ...only("whatsapp"), hint: secretHint(c, v?.kind === "whatsapp", c.w("A permanent token of a system user in Meta Business, with WhatsApp messaging permission.", "رمز دائم لمستخدم نظام في Meta Business لديه صلاحية رسائل WhatsApp.", "Meta Business'ta WhatsApp mesajlaşma izni olan bir sistem kullanıcısının kalıcı anahtarı.")) }),
        field.text("phoneNumberId", c.w("Phone number ID", "معرّف رقم الهاتف", "Telefon numarası kimliği"), only("whatsapp")),
        field.text("template", c.w("Template", "القالب", "Şablon"), only("whatsapp")),
        field.text("language", c.w("Language", "اللغة", "Dil"), only("whatsapp")),
        field.secret("apiKey", c.w("API key", "مفتاح API", "API anahtarı"), { ...only("waabek"), hint: secretHint(c, v?.kind === "waabek", c.w("From your WABEK account. Sent as X-API-Key.", "من حسابك في WABEK. يُرسل باسم X-API-Key.", "WABEK hesabınızdan. X-API-Key olarak gönderilir.")) }),
        field.text("instanceId", c.w("Instance ID", "معرّف الرقم (Instance ID)", "Örnek kimliği (Instance ID)"), { ...only("waabek"), hint: c.w("The WhatsApp number that sends the codes, from WABEK › Instances. Empty: WABEK uses your first connected number.", "رقم WhatsApp الذي يرسل الرموز، من WABEK › Instances. إذا تُرك فارغًا يستخدم WABEK أول رقم متصل.", "Kodları gönderen WhatsApp numarası; WABEK › Instances'tan. Boşsa WABEK ilk bağlı numaranızı kullanır.") }),
        field.url("baseUrl", c.w("WABEK address", "عنوان WABEK", "WABEK adresi"), { ...only("waabek"), hint: c.w("Codes are sent with POST /api/v1/send.", "تُرسل الرموز بطلب POST /api/v1/send.", "Kodlar POST /api/v1/send ile gönderilir.") }),
        field.url("url", c.w("Gateway address", "عنوان البوابة", "Ağ geçidi adresi"), { ...only("webhook"), hint: c.w("Like https://sms.example.com/yallapp.", "مثل https://sms.example.com/yallapp.", "Örneğin https://sms.example.com/yallapp.") }),
        field.secret("secret", c.w("Signing secret", "سر التوقيع", "İmza anahtarı"), { ...only("webhook"), hint: secretHint(c, v?.kind === "webhook", c.w("Each request carries X-Yallapp-Signature: sha256=<base64url HMAC-SHA256 of the body>.", "يحمل كل طلب X-Yallapp-Signature: sha256=<base64url HMAC-SHA256 of the body>.", "Her istek X-Yallapp-Signature: sha256=<base64url HMAC-SHA256 of the body> taşır.")) }),
      ],
      values: {
        kind: v?.kind ?? "whatsapp",
        phoneNumberId: v?.kind === "whatsapp" ? v.phoneNumberId : "",
        template: (v?.kind === "whatsapp" && v.template) || "yallapp_code",
        language: (v?.kind === "whatsapp" && v.language) || "en",
        url: v?.kind === "webhook" ? v.url : "",
        baseUrl: (v?.kind === "waabek" && v.baseUrl) || "https://waabek.com",
        instanceId: v?.kind === "waabek" ? (v.instanceId ?? "") : "",
      },
    };
  },
  save: { action: told(saves(saveOtpSettingAction)) },
  acts: { send: { action: told(saves(sendTestCodeAction)) }, check: { action: told(saves(checkTestCodeAction)) }, reset: resetTo("otp") },
};

export const settingsContact: AdminCollection = {
  id: "settings-contact",
  icon: "call",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  page: true,
  modern: true,
  label: (c) => c.w("Contact & publishing", "التواصل والنشر", "İletişim ve yayınlama"),
  detail: async (c) => {
    const [contact, publishing] = [await savedSetting(c, "contact"), await savedSetting(c, "publishing")];
    // As the website shows them now (294 a setting saved before Türkiye had its own number included).
    const lines = whatsappLines(contact?.value ?? DEFAULT_CONTACT);
    const email = contact?.value.email ?? DEFAULT_CONTACT.email;
    const teamEmail = publishing?.value.teamEmail ?? email;
    const international = c.w("WhatsApp number (international)", "رقم WhatsApp (دولي)", "WhatsApp numarası (uluslararası)");
    const turkiye = c.w("WhatsApp number (in Türkiye)", "رقم WhatsApp (في تركيا)", "WhatsApp numarası (Türkiye'de)");
    const egypt = c.w("WhatsApp number (in Egypt)", "رقم WhatsApp (في مصر)", "WhatsApp numarası (Mısır'da)");
    const mail = c.w("Email", "البريد الإلكتروني", "E-posta");
    const team = c.w("Publishing team email", "بريد فريق النشر", "Yayın ekibinin e-postası");
    return {
      title: c.w("Contact & publishing", "التواصل والنشر", "İletişim ve yayınlama"),
      sections: [
        {
          title: c.w("Contact details", "بيانات التواصل", "İletişim bilgileri"),
          text: c.w(
            "How clients reach Yallapp: shown on every page of the website, in the dashboard and in emails. People in Egypt and in Türkiye get their own WhatsApp number, everyone else the international one; where there's room all of them are shown, each with where it's for.",
            "كيف يتواصل العملاء مع Yallapp: تظهر في كل صفحات الموقع وفي لوحة التحكم ورسائل البريد. يظهر لمن في مصر وتركيا رقم WhatsApp الخاص ببلدهم، ولغيرهم الرقم الدولي، وحيث تتسع المساحة تظهر كل الأرقام مع بلد كل رقم.",
            "Müşterilerin Yallapp'e nasıl ulaştığı: web sitesinin her sayfasında, panelde ve e-postalarda görünür. Mısır'daki ve Türkiye'deki kişiler kendi WhatsApp numarasını, diğer herkes uluslararası numarayı görür; yer olan yerlerde hepsi, nereye ait olduklarıyla gösterilir.",
          ),
          facts: [
            fact(international, lines.international.display, "phone"),
            fact(turkiye, lines.turkiye.display, "phone"),
            fact(egypt, lines.egypt.display, "phone"),
            fact(mail, email, "email"),
            fact(c.w("Saved", "الحفظ", "Kayıt"), savedBy(c, contact, c.w("the defaults", "القيم الافتراضية", "varsayılanlar"))),
          ],
          actions: [
            {
              id: "contact",
              label: c.w("Change", "تغيير", "Değiştir"),
              fields: [
                field.phone("whatsapp", international, { required: true, hint: c.w("For every country but Egypt and Türkiye, and wherever the country isn't known. As it should look, with the country code.", "لكل الدول ما عدا مصر وتركيا، وحيث لا تُعرف الدولة. اكتبه كما يجب أن يظهر مع رمز الدولة.", "Mısır ve Türkiye dışındaki her ülke ve ülkenin bilinmediği yerler için. Görünmesi gerektiği gibi, ülke koduyla.") }),
                field.phone("whatsappTurkiye", turkiye, { required: true, hint: c.w("For customers in Türkiye. As it should look, with the country code.", "للعملاء في تركيا. اكتبه كما يجب أن يظهر مع رمز الدولة.", "Türkiye'deki müşteriler için. Görünmesi gerektiği gibi, ülke koduyla.") }),
                field.phone("whatsappEgypt", egypt, { required: true, hint: c.w("For customers in Egypt. As it should look, with the country code.", "للعملاء في مصر. اكتبه كما يجب أن يظهر مع رمز الدولة.", "Mısır'daki müşteriler için. Görünmesi gerektiği gibi, ülke koduyla.") }),
                field.email("email", mail, { required: true }),
              ],
              values: { whatsapp: lines.international.display, whatsappTurkiye: lines.turkiye.display, whatsappEgypt: lines.egypt.display, email },
            },
            contact && resetButton(c, c.w("Use the defaults", "استخدام القيم الافتراضية", "Varsayılanları kullan"), "contact-reset"),
          ],
        },
        {
          title: c.w("Publishing service", "خدمة النشر", "Yayınlama hizmeti"),
          text: c.w(
            "“Publish it for me”: clients invite this email to their Google Play Console, App Store Connect and Firebase accounts, and new requests are sent to it.",
            "«انشره لي»: يدعو العملاء هذا البريد إلى حساباتهم في Google Play Console وApp Store Connect وFirebase، وتُرسل إليه الطلبات الجديدة.",
            "“Benim için yayınla”: müşteriler bu e-postayı Google Play Console, App Store Connect ve Firebase hesaplarına davet eder; yeni istekler buraya gönderilir.",
          ),
          facts: [fact(team, teamEmail, "email"), fact(c.w("Saved", "الحفظ", "Kayıt"), savedBy(c, publishing, c.w(`the contact email, ${email}`, `بريد التواصل ${email}`, `iletişim e-postası, ${email}`)))],
          actions: [
            {
              id: "publishing",
              label: c.w("Change", "تغيير", "Değiştir"),
              fields: [field.email("teamEmail", team, { required: true, hint: c.w("A Google account (for Google Play and Firebase) that also has an Apple Account. New publishing requests are emailed here too.", "حساب Google (لـ Google Play وFirebase) له أيضًا حساب Apple. تُرسل طلبات النشر الجديدة إليه أيضًا.", "Apple hesabı da olan bir Google hesabı (Google Play ve Firebase için). Yeni yayınlama istekleri de buraya gönderilir.") })],
              values: { teamEmail },
            },
            publishing && resetButton(c, c.w("Use the contact email", "استخدام بريد التواصل", "İletişim e-postasını kullan"), "publishing-reset"),
          ],
        },
        note(aboutSettings(c), "info"),
      ],
    };
  },
  acts: {
    contact: { action: told(saves(saveContactAction)) },
    "contact-reset": resetTo("contact"),
    publishing: { action: told(saves(savePublishingSettingAction)) },
    "publishing-reset": resetTo("publishing"),
  },
};

export const settingsAds: AdminCollection = {
  id: "settings-ads",
  icon: "campaign",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Ads & pixels", "الإعلانات والبكسل", "Reklamlar ve pikseller"),
  head: async (c) => [
    note(
      c.w(
        "The pixels measure which ads bring visitors to Yallapp's website and who signs up. They run on the public pages, sign-in, sign-up and the page after it, never in the admin, a client's dashboard, the payment page or a page of a client's. Once one is set, visitors see a cookie banner in their language (Allow, Only necessary) and nothing loads until they allow it; the footer's Cookie settings changes the choice. With none set there is no banner. Mention the pixels in the privacy policy (Website content › Privacy).",
        "تقيس وحدات البكسل أي الإعلانات تجلب الزوار إلى موقع Yallapp ومن يُنشئ حسابًا. تعمل في الصفحات العامة وصفحات تسجيل الدخول وإنشاء الحساب والصفحة التي تليها، ولا تعمل أبدًا في لوحة الإدارة أو لوحة العميل أو صفحة الدفع أو صفحات العملاء. عند ضبط أي منها يرى الزائر شريط ملفات تعريف الارتباط بلغته (السماح، الضرورية فقط) ولا يُحمَّل شيء حتى يوافق، ويمكنه تغيير اختياره من إعدادات ملفات تعريف الارتباط أسفل الموقع. بدون أي بكسل لا يظهر الشريط. اذكر وحدات البكسل في سياسة الخصوصية (محتوى الموقع › الخصوصية).",
        "Pikseller hangi reklamların Yallapp'in web sitesine ziyaretçi getirdiğini ve kimin kaydolduğunu ölçer. Herkese açık sayfalarda, giriş, kayıt ve sonraki sayfada çalışır; yönetimde, müşteri panelinde, ödeme sayfasında veya müşteri sayfalarında asla çalışmaz. Biri ayarlanınca ziyaretçiler kendi dillerinde çerez bildirimini görür (İzin ver, Yalnızca gerekli) ve izin verene kadar hiçbir şey yüklenmez; alt bölümdeki Çerez ayarları seçimi değiştirir. Hiçbiri yoksa bildirim de yoktur. Pikselleri gizlilik politikasında belirtin (Web sitesi içeriği › Gizlilik).",
      ),
    ),
    note(savedBy(c, await savedSetting(c, "adPixels"), c.w("no pixel: no banner, nothing loads.", "لا يوجد بكسل: لا شريط ولا يُحمَّل شيء.", "piksel yok: bildirim yok, hiçbir şey yüklenmez."))),
  ],
  tools: async (c) => [(await savedSetting(c, "adPixels")) && resetButton(c, c.w("Remove every pixel", "إزالة كل وحدات البكسل", "Tüm pikselleri kaldır"))],
  form: async (c) => {
    const v = (await savedSetting(c, "adPixels"))?.value;
    return {
      fields: [
        field.text("metaPixelId", c.w("Meta pixel ID (optional)", "معرّف Meta pixel (اختياري)", "Meta pixel kimliği (isteğe bağlı)"), { hint: c.w("Meta Events Manager › Data sources › your pixel: the number under its name, like 123456789012345. Reports page views and sign-ups (CompleteRegistration).", "من Meta Events Manager › Data sources › البكسل الخاص بك: الرقم الموجود تحت اسمه، مثل 123456789012345. يسجّل مشاهدات الصفحات وإنشاء الحسابات (CompleteRegistration).", "Meta Events Manager › Data sources › pikseliniz: adının altındaki numara, örneğin 123456789012345. Sayfa görüntülemelerini ve kayıtları (CompleteRegistration) bildirir.") }),
        field.text("googleTagId", c.w("Google tag ID (optional)", "معرّف وسم Google (اختياري)", "Google etiket kimliği (isteğe bağlı)"), { hint: c.w("Google Ads › Goals › Conversions › Tag setup (AW-…), or a Google Analytics measurement ID (G-…).", "من Google Ads › Goals › Conversions › Tag setup (AW-…)، أو معرّف القياس في Google Analytics (G-…).", "Google Ads › Goals › Conversions › Tag setup (AW-…) ya da bir Google Analytics ölçüm kimliği (G-…).") }),
        field.text("googleSignUpLabel", c.w("Google Ads sign-up conversion label (optional)", "تصنيف تحويل إنشاء الحساب في Google Ads (اختياري)", "Google Ads kayıt dönüşüm etiketi (isteğe bağlı)"), { hint: c.w("The part after the slash in the conversion's send_to (AW-…/label). Counted when someone signs up.", "الجزء الذي يأتي بعد الشرطة المائلة في send_to (AW-…/label). يُحسب عندما يُنشئ شخص حسابًا.", "Dönüşümün send_to değerinde eğik çizgiden sonraki bölüm (AW-…/label). Biri kaydolunca sayılır.") }),
        field.text("tiktokPixelId", c.w("TikTok pixel ID (optional)", "معرّف TikTok pixel (اختياري)", "TikTok pixel kimliği (isteğe bağlı)"), { hint: c.w("TikTok Ads Manager › Tools › Events › Web events: the pixel's ID. Reports page views and sign-ups (CompleteRegistration).", "من TikTok Ads Manager › Tools › Events › Web events: معرّف البكسل. يسجّل مشاهدات الصفحات وإنشاء الحسابات (CompleteRegistration).", "TikTok Ads Manager › Tools › Events › Web events: pikselin kimliği. Sayfa görüntülemelerini ve kayıtları (CompleteRegistration) bildirir.") }),
      ],
      values: { metaPixelId: v?.metaPixelId ?? "", googleTagId: v?.googleTagId ?? "", googleSignUpLabel: v?.googleSignUpLabel ?? "", tiktokPixelId: v?.tiktokPixelId ?? "" },
    };
  },
  save: { action: told(saves(saveAdPixelsAction)) },
  acts: { reset: resetTo("adPixels") },
};
