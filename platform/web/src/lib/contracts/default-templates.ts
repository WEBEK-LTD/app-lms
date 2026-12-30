import type { Lang } from "@/i18n/config";

/**
 * 252 The starting service agreement, in English, Arabic and Turkish, in
 * plain, firm words, reviewed by a lawyer (the owner, 5 December 2026). A
 * new version the team saves is a draft ("Draft, have a lawyer review
 * before sending") until it is marked reviewed. What Yallapp does is what the product does (lib/plans.ts, the
 * terms of service): the apps, the dashboard, Studio, hosting, publishing
 * help, updates and support. The fields ({{service}}, {{price}}, …) are
 * filled for each contract; a field left empty drops its line.
 */

export const DEFAULT_TEMPLATE_FAMILY = "service";

export interface DefaultTemplate {
  name: string;
  title: string;
  body: string;
}

const EN: DefaultTemplate = {
  name: "Service agreement",
  title: "Technical service agreement",
  body: `## 1. The parties and the purpose
This agreement is between {{yallapp_name}} ("Yallapp", "we") and {{client_company}} ("the client", "you"). Its number is {{contract_number}}.
Yallapp provides the client with a technical service only: the technology to build, run and update the client's app. The client runs their own business through it. This agreement sets out clearly what Yallapp does, what it does not do, and what the client is fully responsible for.

## 2. The service
- Service: {{service}}
- Details: {{service_details}}
- Price: {{price}}
- Period: {{period}}

## 3. Yallapp is a technical provider only
- Yallapp is an independent technology provider. It is not the client's employee, agent, partner, representative or manager, and does not work for the client's business.
- Yallapp's role is limited to the technical part described in section 4. Anything not written there is not part of the service.
- Nothing in this agreement makes Yallapp responsible for running, managing or growing the client's business.

## 4. What Yallapp does (the technical part)
- Building the app: Yallapp builds the client's Android and iOS apps on the Yallapp platform. The app shows content from a source the client connects: the client's WordPress website through the Yallapp plugin, a supported platform, the client's own API, or content the client adds in the Yallapp dashboard. Building the app does not include connecting it to the client's website or systems (section 5).
- The dashboard: Yallapp gives the client the Yallapp dashboard at yallapp.com.tr, the tool the client uses to manage their app.
- Studio: where the service includes Yallapp Studio, the client can design every screen of the app in it.
- Hosting: Yallapp hosts the data of apps that have no website of their own, and the app's build files.
- Publishing help: Yallapp gives publishing guides, and uploads the app's builds to the stores under the client's own store accounts when the client gives access to them.
- Updates: Yallapp makes new builds of the app when the client asks for them (or automatically, where the plan includes it), and keeps the Yallapp platform and plugin up to date.
- Technical support: Yallapp answers on WhatsApp and by email about how to use the platform and about technical faults in it.
- Signing key: Yallapp makes the app's Android signing key and keeps it encrypted so it can build updates. The client can ask for a copy in their dashboard; Yallapp checks each request first.
- {{our_duties}}

## 5. Connecting the client's website and systems is the client's job
- Connecting the app to the client's website, platform, API, payment gateways or any other system (the integration) is done by the client, using the plugin, the settings and the guides Yallapp provides.
- Yallapp has no access to the client's website, server, hosting, database or accounts, and does not ask for it. Yallapp does not install, set up, configure, update or fix plugins, themes, servers or code on the client's side.
- Integration is not part of this agreement or its price. If the client wants Yallapp to do an integration, it is a separate service with its own price, agreed in writing before any work starts.
- Yallapp is not responsible for problems caused by the client's website, hosting, plugins, themes, platform or API, or by changes the client or others make to them.

## 6. What Yallapp does not do
Unless both sides agree in writing on a specific, separate task with its own price, Yallapp does not:
- access or work on the client's website, server or hosting, or do integration work (section 5);
- add, write, edit or remove the client's products, courses, prices, offers, texts, pictures or any other content;
- manage the client's orders, bookings, customers, deliveries, stock, refunds or complaints;
- answer, serve or contact the client's customers or app users on the client's behalf;
- do marketing, advertising, sales or social media for the client;
- receive, hold or pass on any money paid by the client's customers;
- give legal, tax, accounting or business advice.
When Yallapp's team helps the client in the dashboard at the client's request, it does so on the client's instructions, and the result stays the client's responsibility.

## 7. The client has full control
- The client has full control of their app and their dashboard: the client adds, edits and removes their products, courses, prices, offers, pictures and all content, and decides what the app shows and sells.
- The client manages their orders, bookings, customers, notifications, team members and settings.
- The client decides when to publish and what to publish, under their own name and their own store accounts.
- Everything the client or their team does in the dashboard and the app is done by the client and is the client's decision and responsibility.

## 8. What the client is responsible for
- Content: the client's content, its accuracy, and the right to use it (including other people's names, brands and pictures).
- Store accounts and fees: opening and keeping their own developer accounts with the stores (Google Play, the App Store and any others) and paying their fees.
- Payment gateways: opening and keeping their own payment accounts (for example iyzico, Kashier, Fawaterk, Stripe, PayPal or their website's own checkout) for payments from their customers.
- Their website and systems: keeping their website, hosting, plugins, platform and API working, and doing the integration with the app (section 5).
- Licences: holding valid licences for the plugins, platforms and services their website and app use.
- The law: making sure their business, app, products, prices and content follow the laws that apply to them, including consumer, tax, e-commerce and data protection laws, and giving their app's users their own privacy notice.
- Their customers: everything between the client and their customers: products, quality, delivery, prices, refunds, warranties, complaints and disputes.
- Safe keeping: keeping their passwords, team members' access and any copy of the signing key they were given safe.
- Paying: paying Yallapp the price above on time.
- {{client_duties}}

## 9. Apple, Google and the other stores
Apple (the App Store), Google (Google Play) and the other stores are not part of this agreement, and Yallapp does not control them. Their fees, rules, review decisions, rejections, removals and terms are between the client and each store. The app is published under the client's own developer account, and the client is its publisher. Yallapp builds the app to meet the stores' published technical rules and helps the client answer a store's review, but cannot promise that a store accepts an app or keeps it. A store's fee or decision is not Yallapp's and is not a reason for a refund from Yallapp.

## 10. Payments from the client's customers
The client's customers pay the client directly, through the client's own payment account. When the app sells through Google Play or the App Store, the store charges the customer and pays the client under the store's terms, after the store's fee. Yallapp is not a party to these sales and never receives that money.

## 11. Responsibility
- Yallapp is responsible only for providing the technical service in section 4 with reasonable care.
- Yallapp is not responsible for the client's content, products, prices, sales, profits or business results, for the decisions of the stores, payment providers or other third parties, or for the client's dealings with their customers.
- Any claim by the client's customers, app users or authorities about the client's business, content, products or sales is for the client to answer.
- Yallapp's total liability is limited to the fees the client paid Yallapp in the 12 months before the claim, except where the law does not allow such a limit.

## 12. Ownership
The client keeps their content, brand and website. Yallapp keeps its platform, dashboard, Studio, plugin and code; the client may use them for the app while the service runs.

## 13. Personal data
Yallapp handles personal data as its privacy policy at yallapp.com.tr/privacy says. For the data of the app's users that Yallapp hosts, the client decides how it is used and Yallapp processes it only to run the app.

## 14. Changes
Any change to this agreement is made as a new version, which the client signs again. A signed version stays as it is and stays valid until the next one is signed.

## 15. Yallapp's terms of service
Yallapp's terms of service at yallapp.com.tr/terms also apply. Where this agreement says something different, this agreement applies.

## 16. Signing
The client signs this agreement electronically. The person who signs confirms that they have read it, agree to it, and may sign for the client.`,
};

const AR: DefaultTemplate = {
  name: "اتفاقية خدمة",
  title: "اتفاقية خدمة تقنية",
  body: `## 1. الطرفان والغرض من الاتفاقية
هذه الاتفاقية بين {{yallapp_name}} («Yallapp»، «نحن») و{{client_company}} («العميل»، «أنتم»). ورقمها {{contract_number}}.
تقدّم Yallapp للعميل خدمة تقنية فقط: التقنية التي يُبنى بها تطبيق العميل ويعمل ويُحدَّث. أما نشاط العميل فيديره العميل بنفسه من خلالها. وتوضّح هذه الاتفاقية بوضوح ما تقوم به Yallapp، وما لا تقوم به، وما يتحمّل العميل مسؤوليته كاملة.

## 2. الخدمة
- الخدمة: {{service}}
- التفاصيل: {{service_details}}
- السعر: {{price}}
- المدة: {{period}}

## 3. Yallapp مزوّد تقني فقط
- Yallapp مزوّد تقني مستقل. وليست موظفًا لدى العميل ولا وكيلًا عنه ولا شريكًا له ولا ممثلًا ولا مديرًا لأعماله، ولا تعمل لدى نشاطه التجاري.
- يقتصر دور Yallapp على الجزء التقني الموضّح في البند 4. وكل ما لم يُذكر فيه ليس من الخدمة.
- لا شيء في هذه الاتفاقية يجعل Yallapp مسؤولة عن تشغيل نشاط العميل أو إدارته أو تنميته.

## 4. ما تقوم به Yallapp (الجزء التقني)
- بناء التطبيق: تبني Yallapp تطبيقات العميل لأندرويد وiOS على منصّة Yallapp. ويعرض التطبيق المحتوى من مصدر يربطه العميل بنفسه: موقعه على ووردبريس من خلال إضافة Yallapp، أو منصّة مدعومة، أو واجهة API الخاصة به، أو محتوى يضيفه في لوحة تحكم Yallapp. ولا يشمل بناء التطبيق ربطه بموقع العميل أو أنظمته (البند 5).
- لوحة التحكم: توفّر Yallapp للعميل لوحة تحكم Yallapp على yallapp.com.tr، وهي الأداة التي يدير بها العميل تطبيقه.
- الاستوديو: حين تشمل الخدمة Yallapp Studio، يستطيع العميل تصميم كل شاشة في التطبيق من خلاله.
- الاستضافة: تستضيف Yallapp بيانات التطبيقات التي ليس لها موقع خاص بها، وملفات بناء التطبيق.
- المساعدة في النشر: تقدّم Yallapp أدلّة النشر، وترفع نسخ التطبيق إلى المتاجر على حسابات العميل الخاصة حين يمنحها العميل الوصول إليها.
- التحديثات: تصدر Yallapp نسخًا جديدة من التطبيق حين يطلبها العميل (أو تلقائيًا حين تشمل الباقة ذلك)، وتحافظ على تحديث منصّة Yallapp وإضافتها.
- الدعم الفني: تردّ Yallapp على واتساب وبالبريد الإلكتروني في طريقة استخدام المنصّة وفي الأعطال التقنية فيها.
- مفتاح التوقيع: تنشئ Yallapp مفتاح توقيع تطبيق أندرويد وتحتفظ به مشفّرًا لتتمكّن من بناء التحديثات. ويمكن للعميل أن يطلب نسخة منه من لوحة التحكم، وتراجع Yallapp كل طلب أولًا.
- {{our_duties}}

## 5. ربط موقع العميل وأنظمته مسؤولية العميل
- ربط التطبيق بموقع العميل أو منصّته أو واجهة API الخاصة به أو بوابات الدفع أو أي نظام آخر (الربط أو الـIntegration) يقوم به العميل بنفسه، باستخدام الإضافة والإعدادات والأدلّة التي توفّرها Yallapp.
- ليس لدى Yallapp أي وصول إلى موقع العميل أو خادمه أو استضافته أو قاعدة بياناته أو حساباته، ولا تطلبه. ولا تقوم Yallapp بتثبيت أو إعداد أو ضبط أو تحديث أو إصلاح أي إضافات أو قوالب أو خوادم أو شيفرة لدى العميل.
- الربط ليس جزءًا من هذه الاتفاقية ولا من سعرها. وإن أراد العميل أن تقوم Yallapp بالربط، فهو خدمة منفصلة بسعر مستقل، يُتّفق عليها كتابةً قبل بدء أي عمل.
- لا تتحمّل Yallapp مسؤولية أي مشكلة سببها موقع العميل أو استضافته أو إضافاته أو قوالبه أو منصّته أو واجهة API الخاصة به، أو تغييرات يجريها العميل أو غيره عليها.

## 6. ما لا تقوم به Yallapp
ما لم يتّفق الطرفان كتابةً على مهمة محدّدة ومنفصلة بسعر مستقل، فإن Yallapp لا تقوم بما يلي:
- الدخول إلى موقع العميل أو خادمه أو استضافته أو العمل عليها، أو القيام بأعمال الربط (البند 5)؛
- إضافة منتجات العميل أو دوراته أو أسعاره أو عروضه أو نصوصه أو صوره أو أي محتوى آخر، ولا كتابتها ولا تعديلها ولا حذفها؛
- إدارة طلبات العميل أو حجوزاته أو عملائه أو التوصيل أو المخزون أو الاسترداد أو الشكاوى؛
- الردّ على عملاء العميل أو مستخدمي تطبيقه أو خدمتهم أو التواصل معهم نيابةً عنه؛
- التسويق أو الإعلان أو البيع أو إدارة وسائل التواصل الاجتماعي للعميل؛
- استلام أي أموال يدفعها عملاء العميل أو الاحتفاظ بها أو تحويلها؛
- تقديم استشارات قانونية أو ضريبية أو محاسبية أو تجارية.
وحين يساعد فريق Yallapp العميل في لوحة التحكم بناءً على طلبه، فإنه يعمل وفق تعليمات العميل، وتبقى النتيجة مسؤولية العميل.

## 7. التحكم الكامل للعميل
- للعميل التحكم الكامل في تطبيقه ولوحة تحكمه: فهو الذي يضيف منتجاته ودوراته وأسعاره وعروضه وصوره وكل محتواه ويعدّلها ويحذفها، وهو الذي يقرّر ما يعرضه التطبيق وما يبيعه.
- يدير العميل طلباته وحجوزاته وعملاءه وإشعاراته وأعضاء فريقه وإعداداته.
- يقرّر العميل متى ينشر وماذا ينشر، باسمه وعلى حساباته الخاصة في المتاجر.
- كل ما يفعله العميل أو فريقه في لوحة التحكم وفي التطبيق هو فعل العميل وقراره ومسؤوليته.

## 8. ما يتحمّل العميل مسؤوليته
- المحتوى: محتوى العميل ودقّته وحق استخدامه (ومنه أسماء الآخرين وعلاماتهم التجارية وصورهم).
- حسابات المتاجر ورسومها: فتح حساباته الخاصة كمطوّر في المتاجر (Google Play وApp Store وغيرهما) والمحافظة عليها ودفع رسومها.
- بوابات الدفع: فتح حساباته الخاصة للدفع (مثل iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal أو صفحة الدفع في موقعه) لمدفوعات عملائه والمحافظة عليها.
- موقعه وأنظمته: إبقاء موقعه واستضافته وإضافاته ومنصّته وواجهة API الخاصة به تعمل، والقيام بربطها بالتطبيق (البند 5).
- التراخيص: امتلاك تراخيص سارية للإضافات والمنصّات والخدمات التي يستخدمها موقعه وتطبيقه.
- القانون: التأكّد من أن نشاطه وتطبيقه ومنتجاته وأسعاره ومحتواه تلتزم بالقوانين التي تنطبق عليه، ومنها قوانين حماية المستهلك والضرائب والتجارة الإلكترونية وحماية البيانات، وتقديم سياسة الخصوصية الخاصة به لمستخدمي تطبيقه.
- عملاؤه: كل ما بين العميل وعملائه: المنتجات وجودتها والتوصيل والأسعار والاسترداد والضمان والشكاوى والنزاعات.
- الحفظ الآمن: حفظ كلمات مروره وصلاحيات أعضاء فريقه وأي نسخة تسلّمها من مفتاح التوقيع في مكان آمن.
- الدفع: دفع السعر المذكور أعلاه لـYallapp في موعده.
- {{client_duties}}

## 9. Apple وGoogle والمتاجر الأخرى
Apple (متجر App Store) وGoogle (متجر Google Play) والمتاجر الأخرى ليست طرفًا في هذه الاتفاقية، ولا تتحكّم Yallapp فيها. ورسومها وقواعدها وقرارات المراجعة فيها ورفضها للتطبيقات وحذفها منها وشروطها هي بين العميل وكل متجر. ويُنشر التطبيق على حساب المطوّر الخاص بالعميل، والعميل هو ناشره. تبني Yallapp التطبيق ليوافق القواعد التقنية المنشورة للمتاجر، وتساعد العميل في الردّ على مراجعة المتجر، لكنها لا تستطيع أن تضمن أن يقبل متجرٌ التطبيقَ أو يبقيه. ورسوم المتجر وقراراته ليست من شأن Yallapp، وليست سببًا لاسترداد أي مبلغ من Yallapp.

## 10. مدفوعات عملاء العميل
يدفع عملاء العميل للعميل مباشرةً من خلال حساب الدفع الخاص به. وحين يبيع التطبيق من خلال Google Play أو App Store، يحصّل المتجر المبلغ من المشتري ويدفع للعميل وفق شروط المتجر بعد خصم رسومه. وYallapp ليست طرفًا في هذه المبيعات ولا تستلم هذه الأموال أبدًا.

## 11. المسؤولية
- تقتصر مسؤولية Yallapp على تقديم الخدمة التقنية الواردة في البند 4 بعناية معقولة.
- لا تتحمّل Yallapp مسؤولية محتوى العميل أو منتجاته أو أسعاره أو مبيعاته أو أرباحه أو نتائج نشاطه، ولا قرارات المتاجر أو مزوّدي الدفع أو أي طرف آخر، ولا تعاملات العميل مع عملائه.
- أي مطالبة من عملاء العميل أو مستخدمي تطبيقه أو من الجهات الرسمية بشأن نشاط العميل أو محتواه أو منتجاته أو مبيعاته يتولّى العميل الردّ عليها.
- تقتصر المسؤولية الكاملة لـYallapp على الرسوم التي دفعها العميل لـYallapp في الأشهر الاثني عشر السابقة للمطالبة، إلا حيث لا يسمح القانون بهذا الحد.

## 12. الملكية
يحتفظ العميل بمحتواه وعلامته التجارية وموقعه. وتحتفظ Yallapp بمنصّتها ولوحة التحكم والاستوديو والإضافة والشيفرة؛ ويحق للعميل استخدامها للتطبيق طوال مدة الخدمة.

## 13. البيانات الشخصية
تتعامل Yallapp مع البيانات الشخصية كما تذكر سياسة الخصوصية على yallapp.com.tr/privacy. وبالنسبة لبيانات مستخدمي التطبيق التي تستضيفها Yallapp، يقرّر العميل كيف تُستخدم، ولا تعالجها Yallapp إلا لتشغيل التطبيق.

## 14. التغييرات
أي تغيير في هذه الاتفاقية يكون بنسخة جديدة يوقّعها العميل من جديد. وتبقى النسخة الموقّعة كما هي وسارية إلى أن تُوقَّع النسخة التالية.

## 15. شروط خدمة Yallapp
تنطبق أيضًا شروط خدمة Yallapp على yallapp.com.tr/terms. وحين تختلف هذه الاتفاقية عنها، تُطبَّق هذه الاتفاقية.

## 16. التوقيع
يوقّع العميل هذه الاتفاقية إلكترونيًا. ويؤكّد الشخص الذي يوقّع أنه قرأها ويوافق عليها، وأنه مخوّل بالتوقيع عن العميل.`,
};

const TR: DefaultTemplate = {
  name: "Hizmet sözleşmesi",
  title: "Teknik hizmet sözleşmesi",
  body: `## 1. Taraflar ve amaç
Bu sözleşme {{yallapp_name}} ("Yallapp", "biz") ile {{client_company}} ("müşteri", "siz") arasındadır. Numarası {{contract_number}}.
Yallapp müşteriye yalnızca teknik bir hizmet verir: müşterinin uygulamasını yapmak, çalıştırmak ve güncellemek için gereken teknolojiyi. Müşteri kendi işini bu teknolojiyle kendisi yürütür. Bu sözleşme Yallapp'in ne yaptığını, ne yapmadığını ve müşterinin neyden tamamen sorumlu olduğunu açıkça belirler.

## 2. Hizmet
- Hizmet: {{service}}
- Ayrıntılar: {{service_details}}
- Fiyat: {{price}}
- Süre: {{period}}

## 3. Yallapp yalnızca teknik hizmet sağlayıcıdır
- Yallapp bağımsız bir teknoloji sağlayıcısıdır. Müşterinin çalışanı, vekili, ortağı, temsilcisi ya da yöneticisi değildir ve müşterinin işi için çalışmaz.
- Yallapp'in rolü 4. maddede yazan teknik kısımla sınırlıdır. Orada yazmayan hiçbir şey hizmete dahil değildir.
- Bu sözleşmedeki hiçbir hüküm Yallapp'i müşterinin işini yürütmekten, yönetmekten ya da büyütmekten sorumlu kılmaz.

## 4. Yallapp'in yaptıkları (teknik kısım)
- Uygulamayı yapmak: Yallapp müşterinin Android ve iOS uygulamalarını Yallapp platformunda yapar. Uygulama, içeriği müşterinin kendisinin bağladığı bir kaynaktan gösterir: Yallapp eklentisiyle müşterinin WordPress sitesi, desteklenen bir platform, müşterinin kendi API'si ya da müşterinin Yallapp paneline eklediği içerik. Uygulamayı yapmak, onu müşterinin sitesine ya da sistemlerine bağlamayı kapsamaz (5. madde).
- Panel: Yallapp müşteriye yallapp.com.tr'deki Yallapp panelini verir; müşteri uygulamasını bu araçla yönetir.
- Studio: Hizmet Yallapp Studio'yu içeriyorsa, müşteri uygulamanın her ekranını orada tasarlayabilir.
- Barındırma: Yallapp kendi sitesi olmayan uygulamaların verilerini ve uygulamanın derleme dosyalarını barındırır.
- Yayın yardımı: Yallapp yayın rehberleri verir; müşteri kendi mağaza hesaplarına erişim verdiğinde uygulamanın derlemelerini bu hesaplara yükler.
- Güncellemeler: Yallapp müşteri istediğinde (planında varsa kendiliğinden) uygulamanın yeni derlemelerini yapar; Yallapp platformunu ve eklentisini güncel tutar.
- Teknik destek: Yallapp platformun nasıl kullanılacağı ve platformdaki teknik arızalar hakkında WhatsApp'tan ve e-postayla yanıt verir.
- İmza anahtarı: Yallapp uygulamanın Android imza anahtarını oluşturur ve güncellemeleri derleyebilmek için şifreli olarak saklar. Müşteri, panelinden bir kopyasını isteyebilir; Yallapp önce her isteği inceler.
- {{our_duties}}

## 5. Müşterinin sitesini ve sistemlerini bağlamak müşterinin işidir
- Uygulamayı müşterinin sitesine, platformuna, API'sine, ödeme altyapılarına ya da başka bir sisteme bağlamayı (entegrasyon) müşteri, Yallapp'in verdiği eklenti, ayarlar ve rehberlerle kendisi yapar.
- Yallapp'in müşterinin sitesine, sunucusuna, barındırmasına, veritabanına ya da hesaplarına erişimi yoktur ve bunu istemez. Yallapp müşteri tarafında eklenti, tema, sunucu ya da kod kurmaz, ayarlamaz, güncellemez, onarmaz.
- Entegrasyon bu sözleşmenin ve fiyatının parçası değildir. Müşteri entegrasyonu Yallapp'in yapmasını isterse, bu, herhangi bir iş başlamadan önce yazılı olarak anlaşılan, kendi fiyatı olan ayrı bir hizmettir.
- Yallapp, müşterinin sitesinden, barındırmasından, eklentilerinden, temalarından, platformundan ya da API'sinden, ya da müşterinin veya başkalarının bunlarda yaptığı değişikliklerden doğan sorunlardan sorumlu değildir.

## 6. Yallapp'in yapmadıkları
İki taraf kendi fiyatı olan belirli ve ayrı bir iş için yazılı olarak anlaşmadıkça Yallapp:
- müşterinin sitesine, sunucusuna ya da barındırmasına erişmez, bunlar üzerinde çalışmaz, entegrasyon işi yapmaz (5. madde);
- müşterinin ürünlerini, kurslarını, fiyatlarını, kampanyalarını, metinlerini, resimlerini ya da başka içeriğini eklemez, yazmaz, değiştirmez, silmez;
- müşterinin siparişlerini, randevularını, müşterilerini, teslimatlarını, stokunu, iadelerini ya da şikâyetlerini yönetmez;
- müşteri adına müşterinin müşterilerine ya da uygulama kullanıcılarına yanıt vermez, hizmet vermez, onlarla iletişim kurmaz;
- müşteri için pazarlama, reklam, satış ya da sosyal medya yönetimi yapmaz;
- müşterinin müşterilerinin ödediği hiçbir parayı almaz, tutmaz, aktarmaz;
- hukuki, vergisel, muhasebe ya da ticari danışmanlık vermez.
Yallapp ekibi müşterinin isteğiyle panelde yardım ettiğinde müşterinin talimatıyla çalışır ve sonuç müşterinin sorumluluğunda kalır.

## 7. Tam kontrol müşteridedir
- Uygulamasının ve panelinin tam kontrolü müşteridedir: ürünlerini, kurslarını, fiyatlarını, kampanyalarını, resimlerini ve tüm içeriğini müşteri ekler, değiştirir ve siler; uygulamanın ne gösterip ne satacağına müşteri karar verir.
- Siparişlerini, randevularını, müşterilerini, bildirimlerini, ekip üyelerini ve ayarlarını müşteri yönetir.
- Ne zaman ve neyi yayımlayacağına, kendi adıyla ve kendi mağaza hesaplarında, müşteri karar verir.
- Müşterinin ya da ekibinin panelde ve uygulamada yaptığı her şey müşterinin işi, kararı ve sorumluluğudur.

## 8. Müşterinin sorumlulukları
- İçerik: müşterinin içeriği, doğruluğu ve onu kullanma hakkı (başkalarının adları, markaları ve resimleri dahil).
- Mağaza hesapları ve ücretleri: mağazalardaki (Google Play, App Store ve diğerleri) kendi geliştirici hesaplarını açmak, sürdürmek ve ücretlerini ödemek.
- Ödeme altyapıları: kendi müşterilerinden gelen ödemeler için kendi ödeme hesaplarını (örneğin iyzico, Kashier, Fawaterk, Stripe, PayPal ya da sitesinin kendi ödeme sayfası) açmak ve sürdürmek.
- Sitesi ve sistemleri: sitesini, barındırmasını, eklentilerini, platformunu ve API'sini çalışır durumda tutmak ve uygulamayla entegrasyonunu yapmak (5. madde).
- Lisanslar: sitesinin ve uygulamasının kullandığı eklentiler, platformlar ve hizmetler için geçerli lisanslara sahip olmak.
- Mevzuat: işinin, uygulamasının, ürünlerinin, fiyatlarının ve içeriğinin kendisine uygulanan yasalara (tüketici, vergi, e-ticaret ve kişisel verilerin korunması yasaları dahil) uygun olmasını sağlamak ve uygulamasının kullanıcılarına kendi gizlilik bildirimini vermek.
- Kendi müşterileri: müşteri ile müşterileri arasındaki her şey: ürünler, kalite, teslimat, fiyatlar, iadeler, garantiler, şikâyetler ve anlaşmazlıklar.
- Güvenli saklama: parolalarını, ekip üyelerinin erişimlerini ve kendisine verildiyse imza anahtarının kopyasını güvenle saklamak.
- Ödeme: yukarıdaki fiyatı Yallapp'e zamanında ödemek.
- {{client_duties}}

## 9. Apple, Google ve diğer mağazalar
Apple (App Store), Google (Google Play) ve diğer mağazalar bu sözleşmenin tarafı değildir ve Yallapp onları yönetmez. Ücretleri, kuralları, inceleme kararları, retleri, kaldırmaları ve koşulları müşteri ile her mağaza arasındadır. Uygulama müşterinin kendi geliştirici hesabında yayımlanır ve yayıncısı müşteridir. Yallapp uygulamayı mağazaların yayımladığı teknik kurallara uygun yapar ve müşterinin bir mağaza incelemesine yanıt vermesine yardım eder, ama bir mağazanın uygulamayı kabul edeceğini ya da yayında tutacağını vaat edemez. Bir mağazanın ücreti ya da kararı Yallapp'e ait değildir ve Yallapp'ten iade için bir sebep değildir.

## 10. Müşterinin müşterilerinden gelen ödemeler
Müşterinin müşterileri, müşterinin kendi ödeme hesabı üzerinden doğrudan müşteriye öder. Uygulama Google Play ya da App Store üzerinden sattığında, mağaza alıcıdan tahsil eder ve kendi ücretini düştükten sonra kendi koşullarına göre müşteriye öder. Yallapp bu satışların tarafı değildir ve bu parayı hiçbir zaman almaz.

## 11. Sorumluluk
- Yallapp yalnızca 4. maddedeki teknik hizmeti makul özenle vermekten sorumludur.
- Yallapp müşterinin içeriğinden, ürünlerinden, fiyatlarından, satışlarından, kârından ya da iş sonuçlarından; mağazaların, ödeme sağlayıcılarının ya da diğer üçüncü kişilerin kararlarından; müşterinin kendi müşterileriyle ilişkilerinden sorumlu değildir.
- Müşterinin müşterilerinden, uygulama kullanıcılarından ya da resmi makamlardan müşterinin işi, içeriği, ürünleri ya da satışları hakkında gelen her talebe müşteri yanıt verir.
- Yallapp'in toplam sorumluluğu, yasanın böyle bir sınıra izin vermediği durumlar dışında, müşterinin talepten önceki 12 ayda Yallapp'e ödediği ücretlerle sınırlıdır.

## 12. Mülkiyet
Müşterinin içeriği, markası ve sitesi kendisinde kalır. Yallapp'in platformu, paneli, Studio'su, eklentisi ve kodu Yallapp'te kalır; müşteri hizmet sürdükçe bunları uygulama için kullanabilir.

## 13. Kişisel veriler
Yallapp kişisel verileri yallapp.com.tr/privacy adresindeki gizlilik politikasında yazdığı gibi işler. Yallapp'in barındırdığı uygulama kullanıcılarının verileri için nasıl kullanılacağına müşteri karar verir; Yallapp bunları yalnızca uygulamayı çalıştırmak için işler.

## 14. Değişiklikler
Bu sözleşmedeki her değişiklik, müşterinin yeniden imzaladığı yeni bir sürümle yapılır. İmzalanmış bir sürüm olduğu gibi kalır ve bir sonraki imzalanana kadar geçerlidir.

## 15. Yallapp'in hizmet koşulları
yallapp.com.tr/terms adresindeki Yallapp hizmet koşulları da geçerlidir. Bu sözleşme farklı bir şey söylüyorsa bu sözleşme geçerlidir.

## 16. İmza
Müşteri bu sözleşmeyi elektronik olarak imzalar. İmzalayan kişi sözleşmeyi okuduğunu, kabul ettiğini ve müşteri adına imzalamaya yetkili olduğunu onaylar.`,
};

export const DEFAULT_TEMPLATES: Record<Lang, DefaultTemplate> = { en: EN, ar: AR, tr: TR };
