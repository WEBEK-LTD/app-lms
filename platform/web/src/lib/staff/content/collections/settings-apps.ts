import { resetPlatformSettingAction, saveCourierHubSettingAction, saveMapsSettingAction, savePartnerAppAction } from "@/app/actions/admin-settings";
import { resetAppDefaultsAction, saveAppDefaultsAction } from "@/app/actions/app-defaults";
import { hubReviewCompany } from "../../../courier-hub/review";
import type { PlatformSetting } from "../../../data/types";
import { appUrl } from "../../../env";
import { searchFonts } from "../../../fonts/catalog";
import { languageName } from "../../../i18n/locales";
import { fact, field, saves, section } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { BUILT_IN_APP_DEFAULTS } from "../../../pages/defaults";
import { CARD_LABELS, CORNER_LABELS, TEMPLATE_LABELS, THEME_MODE_LABELS } from "../../../pages/labels";
import { APP_TEMPLATES, CARD_STYLES, CORNERS, LANGUAGE_CODES, THEME_MODES } from "../../../pages/types";
import { many, on } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { note, quietly, savedBy, savedSetting, secretHint, told } from "./settings-kit";
import { resetButton, resetTo } from "./settings-messages";

/** 326 Settings › Store platforms, New apps, Maps and Yallapp Courier. */

const PARTNERS = [
  { key: "sallaApp", id: "salla", name: "Salla" },
  { key: "zidApp", id: "zid", name: "Zid" },
] as const;

const partnerHelp = (c: AdminContent, id: "salla" | "zid") =>
  id === "salla"
    ? c.w(
        "In the Salla Partners portal, create an app (Apps, then Create App) and choose the custom mode for its authorization. Set its callback URL to the address below, give it read access to the store, products, categories, orders and customers, and turn on offline access. For webhooks, set the webhook address below with the Signature security strategy. Copy its Client ID, Client Secret and Webhook Secret here.",
        "في بوابة شركاء سلة أنشئ تطبيقًا (Apps ثم Create App) واختر الوضع المخصص للتفويض. اجعل رابط العودة هو العنوان الموجود أدناه، وامنحه صلاحية قراءة المتجر والمنتجات والتصنيفات والطلبات والعملاء، وفعّل الوصول دون اتصال (offline access). للـ webhooks استخدم عنوان الـ webhook أدناه مع طريقة الحماية Signature. ثم انسخ Client ID وClient Secret وWebhook Secret هنا.",
        "Salla Partners portalında bir uygulama oluşturun (Apps, sonra Create App) ve yetkilendirme için özel modu seçin. Geri dönüş adresini aşağıdaki adres yapın; mağaza, ürünler, kategoriler, siparişler ve müşteriler için okuma izni verin ve offline access'i açın. Webhook'lar için aşağıdaki webhook adresini Signature güvenlik yöntemiyle ayarlayın. Client ID, Client Secret ve Webhook Secret değerlerini buraya kopyalayın.",
      )
    : c.w(
        "In the Zid Partner Dashboard, create an app with the redirect URL below and read access to the store, products, categories, orders and customers. Copy its Client ID and Client Secret here.",
        "في لوحة شركاء زد أنشئ تطبيقًا برابط إعادة التوجيه الموجود أدناه، مع صلاحية قراءة المتجر والمنتجات والتصنيفات والطلبات والعملاء. ثم انسخ Client ID وClient Secret هنا.",
        "Zid Partner Dashboard'da aşağıdaki yönlendirme adresiyle; mağaza, ürünler, kategoriler, siparişler ve müşteriler için okuma izni olan bir uygulama oluşturun. Client ID ve Client Secret değerlerini buraya kopyalayın.",
      );

export const settingsStorePlatforms: AdminCollection = {
  id: "settings-store-platforms",
  icon: "storefront",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  page: true,
  modern: true,
  label: (c) => c.w("Store platforms", "منصات المتاجر", "Mağaza platformları"),
  detail: async (c) => ({
    title: c.w("Store platforms", "منصات المتاجر", "Mağaza platformları"),
    subtitle: c.w("The Salla and Zid partner apps stores connect through.", "تطبيقات الشركاء في سلة وزد التي تُربط المتاجر من خلالها.", "Mağazaların bağlandığı Salla ve Zid iş ortağı uygulamaları."),
    sections: await Promise.all(
      PARTNERS.map(async ({ key, id, name }): Promise<Section> => {
        const setting: PlatformSetting<"sallaApp"> | PlatformSetting<"zidApp"> | null = await savedSetting(c, key);
        const webhook = id === "salla" ? `${appUrl()}/api/webhooks/salla` : null;
        const saved = c.w("Saved", "محفوظ", "Kayıtlı");
        return {
          title: c.w(`${name} partner app`, `تطبيق الشريك في ${id === "salla" ? "سلة" : "زد"}`, `${name} iş ortağı uygulaması`),
          text: `${c.w(
            `Store apps connect a ${name} store with “Connect with ${name}” on their Website step, through this app. Until it's set, ${name} shows as not available yet.`,
            `تربط تطبيقات المتاجر متجر ${name} بزر «الربط مع ${name}» في خطوة الموقع من خلال هذا التطبيق. قبل ضبطه يظهر ${name} على أنه غير متاح بعد.`,
            `Mağaza uygulamaları, Web sitesi adımındaki “${name} ile bağlan” düğmesiyle bir ${name} mağazasını bu uygulama üzerinden bağlar. Ayarlanana kadar ${name} henüz kullanılamaz görünür.`,
          )}\n\n${partnerHelp(c, id)}`,
          facts: [
            fact(c.w("Status", "الحالة", "Durum"), savedBy(c, setting, c.w(`not set. Store apps can't connect a ${name} store yet.`, `غير مضبوط. لا تستطيع تطبيقات المتاجر ربط متجر ${name} بعد.`, `ayarlı değil. Mağaza uygulamaları henüz bir ${name} mağazası bağlayamaz.`))),
            fact(id === "salla" ? c.w("Callback URL", "رابط العودة", "Geri dönüş adresi") : c.w("Redirect URL", "رابط إعادة التوجيه", "Yönlendirme adresi"), `${appUrl()}/oauth/${id}`, "code"),
            fact(c.w("Webhook address", "عنوان الـ webhook", "Webhook adresi"), webhook, "code"),
            fact("Client ID", setting?.value.clientId, "code"),
            setting && fact("Client Secret", saved),
            setting?.value.webhookSecretEncrypted ? fact("Webhook Secret", saved) : null,
          ],
          actions: [
            {
              id,
              label: setting ? c.w("Change", "تغيير", "Değiştir") : c.w("Add the app", "إضافة التطبيق", "Uygulamayı ekle"),
              fields: [
                field.text("clientId", "Client ID", { required: true }),
                field.secret("clientSecret", "Client Secret", { required: !setting, hint: secretHint(c, Boolean(setting)) }),
                field.secret("webhookSecret", c.w("Webhook Secret (optional)", "Webhook Secret (اختياري)", "Webhook Secret (isteğe bağlı)"), {
                  hint: secretHint(c, Boolean(setting?.value.webhookSecretEncrypted), webhook ? c.w(`Checks the webhooks ${name} sends to ${webhook}.`, `يتحقق من الإشعارات التي يرسلها ${name} إلى ${webhook}.`, `${name} tarafından ${webhook} adresine gönderilen webhook'ları doğrular.`) : c.w(`Kept for ${name}'s webhooks; stores connect without it.`, `يُحفظ لإشعارات ${name}، وتُربط المتاجر بدونه.`, `${name} webhook'ları için saklanır; mağazalar onsuz bağlanır.`)),
                }),
              ],
              values: { clientId: setting?.value.clientId ?? "" },
            },
            setting && resetButton(c, c.w("Remove the app", "إزالة التطبيق", "Uygulamayı kaldır"), `${id}-remove`),
          ],
        };
      }),
    ),
  }),
  acts: Object.fromEntries(
    PARTNERS.flatMap(({ key, id }) => [
      [id, { action: told(saves(savePartnerAppAction)), data: (_c: AdminContent, _id: string, _v: unknown, form: FormData) => form.set("key", key) }],
      [`${id}-remove`, { action: quietly(resetPlatformSettingAction, "Removed. Store apps can't connect to it now."), data: (_c: AdminContent, _id: string, _v: unknown, form: FormData) => form.set("key", key) }],
    ]),
  ),
};

/** 97.1 Every free font, for the fields that choose one; the value is its name. */
export const settingsFonts: AdminCollection = {
  id: "settings-fonts",
  icon: "title",
  group: "settings",
  permission: "view",
  listed: false,
  searches: true,
  label: (c) => c.w("Fonts", "الخطوط", "Yazı tipleri"),
  empty: (c) => c.w("No font has this name.", "لا يوجد خط بهذا الاسم.", "Bu adda yazı tipi yok."),
  filters: (c) => [{ value: "arabic", label: c.w("Only fonts with Arabic letters", "الخطوط التي تدعم العربية فقط", "Yalnızca Arap harfli yazı tipleri") }],
  pages: async (c, { filter, search, page, perPage }) => {
    // The catalogue answers 100 at most: typing more of the name finds the rest.
    const found = searchFonts({ q: search ?? "", arabic: filter === "arabic", limit: 100 });
    const arabic = c.w("Arabic letters", "يدعم العربية", "Arap harfleri");
    return { rows: found.slice((page - 1) * perPage, page * perPage).map((f) => ({ id: f.family, title: f.family, meta: [f.arabic && arabic] })), total: found.length };
  },
};

const labelled = <T extends string>(c: AdminContent, ids: readonly T[], labels: Record<T, string>) => ids.map((value) => ({ value, label: c.k(labels[value]) }));

export const settingsAppDefaults: AdminCollection = {
  id: "settings-app-defaults",
  icon: "smartphone",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("New apps", "التطبيقات الجديدة", "Yeni uygulamalar"),
  head: async (c) => [
    note(c.w("The look and languages a new app starts with. Clients change them on their Pages & look page; apps that already have pages keep theirs.", "الشكل واللغات التي يبدأ بها كل تطبيق جديد. يغيّرها العملاء من صفحة الصفحات والشكل، وتحتفظ التطبيقات التي لها صفحات بما لديها.", "Yeni bir uygulamanın başladığı görünüm ve diller. Müşteriler bunları Sayfalar ve görünüm sayfasında değiştirir; sayfaları olan uygulamalar kendininkini korur.")),
    note(savedBy(c, await savedSetting(c, "appDefaults"), c.w("the built-in defaults.", "القيم الافتراضية المدمجة.", "yerleşik varsayılanlar."))),
  ],
  tools: async (c) => [(await savedSetting(c, "appDefaults")) && resetButton(c, c.w("Use the built-in defaults", "استخدام القيم المدمجة", "Yerleşik varsayılanları kullan"))],
  form: async (c) => {
    const { appearance: a, languages } = (await savedSetting(c, "appDefaults"))?.value ?? BUILT_IN_APP_DEFAULTS;
    const codes = LANGUAGE_CODES.map((value) => ({ value, label: languageName(value) }));
    return {
      fields: [
        field.select("template", c.w("Template", "القالب", "Şablon"), labelled(c, APP_TEMPLATES, TEMPLATE_LABELS), { required: true }),
        field.select("theme_mode", c.w("Opens in", "يفتح في الوضع", "Açılış modu"), labelled(c, THEME_MODES, THEME_MODE_LABELS), { required: true }),
        field.switch("user_can_change_mode", c.w("People can switch between light and dark mode", "يمكن للمستخدمين التبديل بين الوضع الفاتح والداكن", "Kişiler açık ve koyu mod arasında geçiş yapabilir")),
        field.select("corners", c.w("Corners", "الزوايا", "Köşeler"), labelled(c, CORNERS, CORNER_LABELS), { required: true }),
        field.select("cards", c.w("Cards", "البطاقات", "Kartlar"), labelled(c, CARD_STYLES, CARD_LABELS), { required: true }),
        field.find("font", c.w("Font", "الخط", "Yazı tipi"), { collection: "settings-fonts" }, { required: true }),
        field.find("arabic_font", c.w("Font for Arabic text", "خط النص العربي", "Arapça metin yazı tipi"), { collection: "settings-fonts", filter: "arabic" }, { required: true }),
        ...section(c.w("Languages", "اللغات", "Diller"), [
          field.select("default_language", c.w("Default language", "اللغة الافتراضية", "Varsayılan dil"), codes, { required: true }),
          field.many("languages", c.w("Languages turned on", "اللغات المفعّلة", "Açık diller"), codes, { hint: c.w("The default language is always on.", "اللغة الافتراضية مفعّلة دائمًا.", "Varsayılan dil her zaman açıktır.") }),
        ]),
      ],
      values: {
        template: a.template,
        theme_mode: a.theme_mode,
        user_can_change_mode: on(a.user_can_change_mode),
        corners: a.corners,
        cards: a.cards,
        font: a.font_family ?? a.font,
        arabic_font: a.arabic_font || "Readex Pro",
        default_language: languages.default,
        languages: many(languages.available),
      },
    };
  },
  save: { action: told(saves(saveAppDefaultsAction)) },
  acts: { reset: { action: quietly(() => resetAppDefaultsAction(), "Back to the built-in defaults.") } },
};

export const settingsMaps: AdminCollection = {
  id: "settings-maps",
  icon: "map",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: (c) => c.w("Maps", "الخرائط", "Haritalar"),
  waits: async (c) => Number(!(await savedSetting(c, "maps"))),
  head: async (c) => [
    note(
      c.w(
        "Ride hailing apps without a map of their own open on this map (riders, drivers and the trip), and delivery and food apps show the courier, the pickup, the drop-off and the route on it; Studio's demo apps use it too. Until it's set, the apps draw the places on a plain background and open the phone's maps app for directions. OpenStreetMap's own tile, search and routing servers don't allow use in apps: use a provider such as MapTiler, Stadia Maps or Thunderforest, on a plan that fits the apps' traffic. With MapTiler's tiles, place search and the address shown for “My location” use MapTiler's geocoding with the same key, from Yallapp's servers, unless a search server is set; MapTiler counts those requests in its plan too.",
        "تفتح تطبيقات توصيل الركاب التي ليست لها خريطة خاصة على هذه الخريطة (الركاب والسائقون والرحلة)، وتعرض عليها تطبيقات التوصيل والطعام المندوب ومكان الاستلام والتسليم والمسار، وتستخدمها أيضًا تطبيقات Studio التجريبية. قبل ضبطها ترسم التطبيقات الأماكن على خلفية بسيطة وتفتح تطبيق الخرائط في الهاتف للاتجاهات. لا تسمح خوادم OpenStreetMap نفسها (المربعات والبحث والمسارات) باستخدامها في التطبيقات: استخدم مزوّدًا مثل MapTiler أو Stadia Maps أو Thunderforest بباقة تناسب حجم الاستخدام. مع مربعات MapTiler يستخدم البحث عن الأماكن والعنوان الظاهر لـ«موقعي» خدمة MapTiler بالمفتاح نفسه من خوادم Yallapp ما لم يُضبط خادم بحث، وتُحسب هذه الطلبات من باقة MapTiler أيضًا.",
        "Kendi haritası olmayan araç çağırma uygulamaları bu haritada açılır (yolcular, sürücüler ve yolculuk); teslimat ve yemek uygulamaları kuryeyi, alış ve teslim noktalarını ve rotayı onun üzerinde gösterir; Studio'nun demo uygulamaları da onu kullanır. Ayarlanana kadar uygulamalar yerleri düz bir zeminde çizer ve yol tarifi için telefonun harita uygulamasını açar. OpenStreetMap'in kendi karo, arama ve rota sunucuları uygulamalarda kullanıma izin vermez: MapTiler, Stadia Maps veya Thunderforest gibi bir sağlayıcıyı, uygulamaların trafiğine uyan bir planla kullanın. MapTiler karolarıyla, arama sunucusu ayarlanmadıkça yer araması ve “Konumum” için gösterilen adres aynı anahtarla MapTiler'ın coğrafi kodlamasını Yallapp sunucularından kullanır; MapTiler bu istekleri de planına sayar.",
      ),
    ),
    note(savedBy(c, await savedSetting(c, "maps"), c.w("no map: apps draw the places without one.", "لا توجد خريطة: ترسم التطبيقات الأماكن بدونها.", "harita yok: uygulamalar yerleri haritasız çizer."))),
  ],
  tools: async (c) => [(await savedSetting(c, "maps")) && resetButton(c, c.w("Remove the map", "إزالة الخريطة", "Haritayı kaldır"))],
  form: async (c) => {
    const v = (await savedSetting(c, "maps"))?.value;
    return {
      fields: [
        field.url("tilesUrl", c.w("Tile address", "عنوان المربعات", "Karo adresi"), { required: true, hint: c.w("An https address with {z}, {x} and {y} (and {s} for subdomains), from a provider whose terms allow apps to use it. A key in it is seen by the apps. Like https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=…", "عنوان https يحتوي على {z} و{x} و{y} (و{s} للنطاقات الفرعية) من مزوّد تسمح شروطه باستخدامه في التطبيقات. المفتاح الموجود فيه تراه التطبيقات. مثل https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=…", "{z}, {x} ve {y} içeren (alt alan adları için {s}) bir https adresi; koşulları uygulamalarda kullanıma izin veren bir sağlayıcıdan. İçindeki anahtarı uygulamalar görür. Örneğin https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=…") }),
        field.text("attribution", c.w("Attribution", "حقوق الخريطة", "Kaynak bilgisi"), { max: 200, hint: c.w("What the provider asks to be shown on the map. Like © MapTiler © OpenStreetMap contributors.", "ما يطلب المزوّد إظهاره على الخريطة. مثل © MapTiler © OpenStreetMap contributors.", "Sağlayıcının haritada gösterilmesini istediği bilgi. Örneğin © MapTiler © OpenStreetMap contributors.") }),
        field.url("searchUrl", c.w("Search server (optional)", "خادم البحث (اختياري)", "Arama sunucusu (isteğe bağlı)"), { hint: c.w("A Nominatim server (its /search, /lookup and /reverse), so riders and customers find places by name and get the address of their position. Without it, MapTiler tiles search with MapTiler's geocoding and the same key; other tiles choose places by their position, a maps link or on the map.", "خادم Nominatim (بمساراته ‎/search و‎/lookup و‎/reverse) ليجد الركاب والعملاء الأماكن بالاسم ويعرفوا عنوان موقعهم. بدونه تبحث مربعات MapTiler بخدمة MapTiler والمفتاح نفسه، ومع غيرها يُختار المكان بالموقع الحالي أو رابط خريطة أو من الخريطة.", "Bir Nominatim sunucusu (/search, /lookup ve /reverse); yolcular ve müşteriler yerleri adıyla bulur ve konumlarının adresini alır. Onsuz MapTiler karoları aynı anahtarla MapTiler'ın coğrafi kodlamasını kullanır; diğer karolarda yerler konumla, harita bağlantısıyla veya haritadan seçilir.") }),
        field.url("routingUrl", c.w("Routing server (optional)", "خادم المسارات (اختياري)", "Rota sunucusu (isteğe bağlı)"), { hint: c.w("An OSRM server (its /route/v1/driving), for the route drawn between places, its time, and ride fares by the road's distance. Without it the apps draw a straight line.", "خادم OSRM (بمساره ‎/route/v1/driving) لرسم الطريق بين الأماكن ومدته وحساب أجرة الرحلة بمسافة الطريق. بدونه ترسم التطبيقات خطًا مستقيمًا.", "Bir OSRM sunucusu (/route/v1/driving); yerler arasında çizilen rota, süresi ve yol mesafesine göre yolculuk ücreti için. Onsuz uygulamalar düz bir çizgi çizer.") }),
      ],
      values: { tilesUrl: v?.tilesUrl ?? "", attribution: v?.attribution ?? "", searchUrl: v?.searchUrl ?? "", routingUrl: v?.routingUrl ?? "" },
    };
  },
  save: { action: told(saves(saveMapsSettingAction)) },
  acts: { reset: resetTo("maps") },
};

export const settingsCourier: AdminCollection = {
  id: "settings-yallapp-courier",
  icon: "local_shipping",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  single: true,
  modern: true,
  label: () => "Yallapp Courier",
  waits: async (c) => Number(!(await savedSetting(c, "courierHub"))?.value.reviewCode),
  head: async (c) => {
    const [setting, company] = await Promise.all([savedSetting(c, "courierHub"), hubReviewCompany(c.store)]);
    return [
      note(
        c.w(
          "The one courier app for every delivery company that chooses it in Delivery settings. Its couriers sign in with the number (or email) a company added and a code from Yallapp's own sender. The stores' reviewers sign in with the review account below: no message is sent, and their only company is Studio's demo delivery company, where they are a test courier with a sample job.",
          "تطبيق المناديب الموحّد لكل شركة توصيل تختاره في إعدادات التوصيل. يسجّل المندوب الدخول بالرقم (أو البريد) الذي أضافته الشركة وبرمز من مرسل Yallapp. يسجّل مراجعو المتاجر الدخول بحساب المراجعة أدناه: لا تُرسل أي رسالة، وشركتهم الوحيدة هي شركة التوصيل التجريبية في Studio، حيث يكونون مندوبًا تجريبيًا لديه مهمة نموذجية.",
          "Teslimat ayarlarında onu seçen her teslimat şirketi için tek kurye uygulaması. Kuryeler, şirketin eklediği numara (veya e-posta) ve Yallapp'in kendi göndericisinden gelen kodla giriş yapar. Mağazaların inceleyicileri aşağıdaki inceleme hesabıyla girer: mesaj gönderilmez ve tek şirketleri, örnek bir işi olan deneme kuryesi oldukları Studio'nun demo teslimat şirketidir.",
        ),
      ),
      note(savedBy(c, setting, c.w("no review account: the stores can't review Yallapp Courier.", "لا يوجد حساب مراجعة: لا تستطيع المتاجر مراجعة Yallapp Courier.", "inceleme hesabı yok: mağazalar Yallapp Courier'ı inceleyemez."))),
      ...(company
        ? []
        : [
            note(c.w("Studio's demo delivery company isn't there yet, so reviewers would see no company. Make the demos on Demo apps.", "شركة التوصيل التجريبية في Studio غير موجودة بعد، فلن يرى المراجعون أي شركة. أنشئ التطبيقات التجريبية من صفحة التطبيقات التجريبية.", "Studio'nun demo teslimat şirketi henüz yok; inceleyiciler hiçbir şirket görmez. Demoları Demo uygulamalar sayfasında oluşturun."), "bad", {
              facts: [{ label: c.w("Where", "المكان", "Nerede"), value: c.w("Demo apps", "التطبيقات التجريبية", "Demo uygulamalar"), to: { collection: "demos" } }],
            }),
          ]),
      {
        title: null,
        facts: [{ label: c.w("The notes for the reviewers of Yallapp Courier's own listing", "ملاحظات المراجعين لصفحة Yallapp Courier في المتاجر", "Yallapp Courier'ın kendi mağaza sayfası için inceleyici notları"), value: c.w("Publishing", "النشر", "Yayınlama"), to: { collection: "publishing-courier" } }],
      },
    ];
  },
  tools: async (c) => [(await savedSetting(c, "courierHub")) && resetButton(c, c.w("Remove the review account and links", "إزالة حساب المراجعة والروابط", "İnceleme hesabını ve bağlantıları kaldır"))],
  form: async (c) => {
    const v = (await savedSetting(c, "courierHub"))?.value;
    return {
      fields: [
        field.phone("reviewPhone", c.w("Review phone number", "رقم هاتف المراجعة", "İnceleme telefon numarası"), { hint: c.w("With its country code, like +20 100 123 4567. Signing in with it sends no message.", "مع رمز الدولة، مثل ‎+20 100 123 4567. لا يرسل تسجيل الدخول به أي رسالة.", "Ülke koduyla, örneğin +20 100 123 4567. Onunla giriş yapmak mesaj göndermez.") }),
        field.email("reviewEmail", c.w("Or review email", "أو بريد المراجعة", "Veya inceleme e-postası"), { hint: c.w("Instead of a number, not both.", "بدلًا من الرقم، وليس الاثنين معًا.", "Numara yerine, ikisi birden değil.") }),
        field.text("reviewCode", c.w("Fixed code", "الرمز الثابت", "Sabit kod"), { max: 6, hint: c.w("The 6 digits reviewers type. Choose one used nowhere else.", "الأرقام الستة التي يكتبها المراجعون. اختر رمزًا لا يُستخدم في مكان آخر.", "İnceleyicilerin yazacağı 6 rakam. Başka yerde kullanılmayan bir kod seçin.") }),
        field.url("playUrl", c.w("Google Play link (once published)", "رابط Google Play (بعد النشر)", "Google Play bağlantısı (yayınlanınca)"), { hint: c.w("Shown to delivery companies that choose Yallapp Courier, for their couriers. Like https://play.google.com/store/apps/details?id=tr.com.yallapp.courier.", "يظهر لشركات التوصيل التي تختار Yallapp Courier ليثبّته مناديبها. مثل https://play.google.com/store/apps/details?id=tr.com.yallapp.courier.", "Yallapp Courier'ı seçen teslimat şirketlerine kuryeleri için gösterilir. Örneğin https://play.google.com/store/apps/details?id=tr.com.yallapp.courier.") }),
        field.url("appStoreUrl", c.w("App Store link (once published)", "رابط App Store (بعد النشر)", "App Store bağlantısı (yayınlanınca)"), { hint: c.w("Shown with the Google Play link. Like https://apps.apple.com/app/yallapp-courier/id….", "يظهر مع رابط Google Play. مثل https://apps.apple.com/app/yallapp-courier/id….", "Google Play bağlantısıyla birlikte gösterilir. Örneğin https://apps.apple.com/app/yallapp-courier/id….") }),
      ],
      values: { reviewPhone: v?.reviewPhone ?? "", reviewEmail: v?.reviewEmail ?? "", reviewCode: v?.reviewCode ?? "", playUrl: v?.playUrl ?? "", appStoreUrl: v?.appStoreUrl ?? "" },
    };
  },
  save: { action: told(saves(saveCourierHubSettingAction)) },
  acts: { reset: resetTo("courierHub") },
};

