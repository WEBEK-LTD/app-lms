import type { Lang } from "@/i18n/config";
import { companyLine } from "../company";
import type { EmailTemplateKey, TemplateText } from "./templates";

/**
 * 56 Arabic and Turkish defaults of the emails to clients (the people who
 * use the dashboard), sent in the language they chose for the dashboard.
 * They use the same {{placeholders}} as the English default. A template the
 * team edited in the admin is one English text, sent as it is in every
 * language. Emails to the team and to the people using a client's app are
 * left out: they stay in English or in the app's own words.
 */

const SIGNATURE_AR = `\n\nYallapp\nhttps://yallapp.com.tr · WhatsApp {{yallapp_whatsapp}}\n${companyLine("ar")}`;
const SIGNATURE_TR = `\n\nYallapp\nhttps://yallapp.com.tr · WhatsApp {{yallapp_whatsapp}}\n${companyLine("tr")}`;

export type ClientEmailKey = Extract<
  EmailTemplateKey,
  | "password_reset"
  | "password_set"
  | "account_activated"
  | "app_activated"
  | "plan_renewed"
  | "build_ready"
  | "build_failed"
  | "wordpress_ready"
  | "new_order"
  | "new_order_awaiting_payment"
  | "new_appointment"
  | "new_inquiry"
  | "publishing_status"
  | "app_users_80"
  | "app_users_100"
  | "plan_ends_in_7_days"
  | "plan_ends_tomorrow"
  | "plan_ends_today"
  | "storage_pack_added"
  | "storage_pack_ended"
  // 133
  | "addon_added"
  | "addon_ends_soon"
  // 291.6
  | "renewal_failed"
  | "renewal_soon"
  | "subscription_cancelled"
  // 320
  | "trial_started"
  | "trial_ending"
  | "trial_unpaid"
  | "yalla_bought"
  | "yalla_ends_soon"
  | "chat_expiring"
  | "integration_failed"
  | "own_whatsapp_failed"
  | "own_email_failed"
  | "team_invitation"
  | "account_deletion_received"
  | "account_deletion_done"
  // 316
  | "file_request_approved"
  | "file_request_rejected"
  | "two_step_on"
  | "two_step_off"
  | "weekly_summary"
  | "market_template_published"
  | "market_template_changes"
  | "market_template_receipt"
  | "market_template_reminder"
  | "market_template_ended"
  | "market_payout_details_approved"
  | "market_payout_details_changes"
  | "market_payout_sent"
  // 252
  | "contract_sent"
  | "contract_code"
  | "contract_signed"
  | "agency_ended"
>;

const AR: Record<ClientEmailKey, TemplateText> = {
  password_reset: {
    subject: "إعادة تعيين كلمة مرور Yallapp",
    body:
      "مرحبًا {{name}}،\n\nتلقّينا طلبًا لإعادة تعيين كلمة مرور حسابك في Yallapp. استخدم هذا الرابط لاختيار كلمة مرور جديدة:\n\n{{link}}\n\n" +
      "يعمل الرابط مرة واحدة وتنتهي صلاحيته خلال ساعة. إن لم تطلب ذلك، فيمكنك تجاهل هذه الرسالة." +
      SIGNATURE_AR,
  },
  password_set: {
    subject: "عيّن كلمة مرور Yallapp",
    body:
      "مرحبًا {{name}}،\n\nاستخدم هذا الرابط لتعيين كلمة المرور لحسابك في Yallapp:\n\n{{link}}\n\n" +
      "يعمل الرابط مرة واحدة وتنتهي صلاحيته خلال ساعة. إن لم تطلب ذلك، فيمكنك تجاهل هذه الرسالة." +
      SIGNATURE_AR,
  },
  account_activated: {
    subject: "حسابك في Yallapp مفعّل",
    body:
      "مرحبًا {{name}}،\n\nحسابك في Yallapp مفعّل.\n\nالتطبيق: {{app_name}}\nالخطة: {{plan}}\nمفعّل حتى: {{active_until}}\nمفتاح الترخيص: {{license_key}}\n\n{{payment_line}}" +
      "الخطوات التالية:\n1. ثبّت إضافة Yallapp على موقع WordPress الخاص بك والصق مفتاح الترخيص.\n" +
      "2. أعدّ تطبيقك من لوحة التحكم: {{dashboard_url}}\n\n" +
      "تجد مفتاح الترخيص دائمًا في صفحة «الترخيص والباقة»." +
      SIGNATURE_AR,
  },
  app_activated: {
    subject: "تطبيقك في Yallapp مفعّل",
    body:
      "مرحبًا {{name}}،\n\n{{app_name}} مفعّل.\n\nالخطة: {{plan}}\nمفعّل حتى: {{active_until}}\n\n{{payment_line}}" +
      "الخطوة التالية: أعدّ تطبيقك وابنِه من لوحة التحكم: {{dashboard_url}}\n\n" +
      "تجد باقتك ومدفوعاتك دائمًا في صفحة «الباقة»." +
      SIGNATURE_AR,
  },
  plan_renewed: {
    subject: "تم تجديد خطتك في Yallapp",
    body: "مرحبًا {{name}}،\n\nخطة {{plan}} لتطبيق {{app_name}} مفعّلة الآن حتى {{active_until}}.\n\n{{payment_line}}لوحة التحكم: {{dashboard_url}}" + SIGNATURE_AR,
  },
  build_ready: {
    subject: "{{app_name}}: الإصدار رقم {{build_number}} جاهز",
    body:
      "مرحبًا {{name}}،\n\nالإصدار رقم {{build_number}} من {{app_name}} (النسخة {{version}}) جاهز.\n\n{{note_line}}نزّل ملفاتك من صفحة «الإصدارات والتنزيلات»:\n{{builds_url}}" +
      SIGNATURE_AR,
  },
  build_failed: {
    subject: "{{app_name}}: لم يكتمل الإصدار رقم {{build_number}}",
    body:
      "مرحبًا {{name}}،\n\nلم يكتمل الإصدار رقم {{build_number}} من {{app_name}} (النسخة {{version}})، لذا لم يُنشر شيء.\n\n{{reason}}\n\n" +
      "أُبلغ فريقنا وسيتابع الأمر. يمكنك أيضًا بدء الإصدار من جديد بزر «المحاولة مرة أخرى» في صفحة «الإصدارات والتنزيلات»:\n{{builds_url}}" +
      SIGNATURE_AR,
  },
  wordpress_ready: {
    subject: "{{app_name}}: موقع WordPress الخاص بك جاهز",
    body:
      "مرحبًا {{name}}،\n\nموقع WordPress الخاص بك جاهز: {{website}}\n\nيحصل {{app_name}} الآن على محتواه منه عبر إضافة Yallapp. " +
      "أكمل خطوات الإعداد المتبقية ليبدأ إصدارك الأول:\n\n{{setup_url}}" +
      SIGNATURE_AR,
  },
  new_order_awaiting_payment: {
    subject: "طلب جديد {{order_number}} · بانتظار الدفع",
    body:
      "قدّم أحد العملاء طلبًا في {{app_name}} وسيدفع {{total}} عبر {{method}}.\n\n{{order_lines}}\nالإجمالي: {{total}}\n\n{{customer}}" +
      "عند وصول المبلغ، علّم الطلب مدفوعًا في صفحة «الطلبات»، فيصل إلى العميل إيصاله: {{orders_url}}",
  },
  new_order: {
    subject: "طلب جديد {{order_number}} · {{total}}",
    body: "دفع أحد العملاء ثمن طلب في {{app_name}}.\n\n{{order_lines}}\nالإجمالي: {{total}}\n\n{{customer}}اطّلع على طلباتك: {{orders_url}}",
  },
  new_appointment: {
    subject: "موعد جديد: {{service}}، {{date}} {{time}}",
    body:
      "حجز {{customer_name}} خدمة {{service}} مع {{staff}} في {{app_name}}.\n\nالموعد: {{date}} الساعة {{time}} ({{timezone}})\nالسعر: {{price}}\n{{contact_label}}: {{phone}}\n" +
      "{{note_line}}{{intake_line}}{{approval_line}}\nمواعيدك: {{appointments_url}}",
  },
  new_inquiry: {
    subject: "رسالة جديدة بخصوص {{listing_title}}",
    body: "كتب {{customer_name}} بخصوص {{listing}} في {{app_name}}:\n\n{{message}}\n\nالهاتف: {{phone}}\n{{email_line}}\nردّ من لوحة التحكم: {{conversation_url}}",
  },
  publishing_status: {
    subject: "{{app_name}} على {{store}}: {{status}}",
    body:
      "مرحبًا {{name}}،\n\nنشر {{app_name}} على {{store}}: {{status}}.\n{{status_text}}\n\n{{note_line}}{{store_link_line}}" +
      "تابع كل خطوة في صفحة «النشر على المتاجر»:\n{{publishing_url}}" +
      SIGNATURE_AR,
  },
  app_users_80: {
    subject: "استخدم {{app_name}} ‏80% من مستخدمي التطبيق المسموح بهم",
    body:
      "مرحبًا {{name}}،\n\nلدى {{app_name}} الآن {{app_users}} من أصل {{app_user_limit}} مستخدم تشملهم خطة {{plan}}. " +
      "عند بلوغ {{app_user_limit}}، لن يتمكن أشخاص جدد من التسجيل في التطبيق؛ ويواصل كل من لديه حساب استخدامه.\n\n" +
      "رقِّ خطتك لمزيد من المستخدمين: {{upgrade_url}}" +
      SIGNATURE_AR,
  },
  app_users_100: {
    subject: "بلغ {{app_name}} الحد الأقصى لمستخدمي التطبيق",
    body:
      "مرحبًا {{name}}،\n\nلدى {{app_name}} الآن {{app_users}} مستخدم، وهو أقصى ما تشمله خطة {{plan}}. " +
      "لا يمكن لأشخاص جدد التسجيل في التطبيق الآن؛ ويواصل كل من لديه حساب استخدامه.\n\n" +
      "رقِّ خطتك لاستقبال أعضاء جدد مرة أخرى: {{upgrade_url}}" +
      SIGNATURE_AR,
  },
  plan_ends_in_7_days: {
    subject: "{{app_name}}: تنتهي خطتك في {{end_date}}",
    body:
      "مرحبًا {{name}}،\n\nتنتهي خطة {{plan}} لتطبيق {{app_name}} في {{end_date}}. عند انتهائها، يتوقف التطبيق مؤقتًا حتى تُجدَّد الخطة.\n\n" +
      "جدّد بالبطاقة: {{renew_url}}" +
      SIGNATURE_AR,
  },
  plan_ends_tomorrow: {
    subject: "{{app_name}}: تنتهي خطتك غدًا",
    body:
      "مرحبًا {{name}}،\n\nتنتهي خطة {{plan}} لتطبيق {{app_name}} غدًا، {{end_date}}. جدّدها اليوم ليستمر تطبيقك في العمل.\n\n" +
      "جدّد بالبطاقة: {{renew_url}}" +
      SIGNATURE_AR,
  },
  plan_ends_today: {
    subject: "{{app_name}}: تنتهي خطتك اليوم",
    body:
      "مرحبًا {{name}}،\n\nتنتهي خطة {{plan}} لتطبيق {{app_name}} اليوم، {{end_date}}. يتوقف التطبيق مؤقتًا عند انتهائها ويعود فور التجديد.\n\n" +
      "جدّد بالبطاقة: {{renew_url}}" +
      SIGNATURE_AR,
  },
  // 133 Add-ons
  addon_added: {
    subject: "{{app_name}}: أُضيف {{addon}}",
    body: "مرحبًا {{name}}،\n\nشكرًا على الدفع. أصبح لدى {{app_name}} الآن {{addon}} ({{period}}).\n\n{{until_line}}{{payment_line}}إضافاتك: {{addons_url}}" + SIGNATURE_AR,
  },
  yalla_bought: {
    subject: "{{item}}: شكرًا على الدفع",
    body: "مرحبًا {{name}}،\n\nشكرًا على الدفع. أصبح لديك {{item}} لمدة سنة.\n\n{{until_line}}{{payment_line}}الكود والموقع المرتبط به والتنزيلات: {{page_url}}" + SIGNATURE_AR,
  },
  yalla_ends_soon: {
    subject: "ينتهي {{item}} في {{end_date}}",
    body: "مرحبًا {{name}}،\n\nينتهي {{item}} في {{end_date}}. للإبقاء على التحديثات والترخيص، جدّده لسنة أخرى:\n{{page_url}}" + SIGNATURE_AR,
  },
  renewal_failed: {
    subject: "{{app_name}}: لم يتم التجديد",
    body:
      "مرحبًا {{name}}،\n\nتعذّر علينا تحصيل مبلغ {{amount}} لتجديد {{item}} الخاص بتطبيق {{app_name}}. ربما انتهت صلاحية بطاقتك أو رُفضت. " +
      "سنحاول مرة أخرى خلال الأيام القادمة؛ وللدفع الآن، أو ببطاقة أخرى، افتح:\n{{pay_url}}\n\nباقتك وتجديداتها: {{plan_url}}" +
      SIGNATURE_AR,
  },
  renewal_soon: {
    subject: "{{app_name}}: يتجدد {{item}} في {{renew_date}}",
    body:
      "مرحبًا {{name}}،\n\nيتجدد {{item}} الخاص بتطبيق {{app_name}} تلقائيًا في {{renew_date}}، وسيُخصم مبلغ {{amount}} عبر {{provider}}. لا يلزمك فعل شيء للإبقاء عليه.\n\n" +
      "لإلغاء الاشتراك أو تغيير البطاقة قبل ذلك اليوم: {{plan_url}}" +
      SIGNATURE_AR,
  },
  subscription_cancelled: {
    subject: "{{app_name}}: أُلغي الاشتراك",
    body:
      "مرحبًا {{name}}،\n\nلن يتجدد {{item}} الخاص بتطبيق {{app_name}} بعد الآن، ولن يُخصم أي مبلغ آخر مقابله عبر {{provider}}.\n\n{{until_line}}" +
      "إن غيّرت رأيك: {{plan_url}}" +
      SIGNATURE_AR,
  },
  trial_started: {
    subject: "{{app_name}}: بدأت الفترة التجريبية المجانية",
    body:
      "مرحبًا {{name}}،\n\nباقة {{plan}} لتطبيق {{app_name}} مفعّلة الآن مجانًا حتى {{end_date}}، ولم يُخصم أي مبلغ اليوم.\n\n" +
      "في {{end_date}} سيُخصم {{amount}} مقابل {{period}} عبر Stripe وتستمر الباقة. وحتى لا تدفع شيئًا، ألغِ الاشتراك قبل ذلك اليوم: {{plan_url}}\n\nوعند انتهاء الفترة التجريبية يتوقف التطبيق حتى تُدفع الباقة.\n\n" +
      "{{hold_line}}{{key_line}}أعدّ تطبيقك وابنِه من لوحة التحكم: {{dashboard_url}}" +
      SIGNATURE_AR,
  },
  trial_ending: {
    subject: "{{app_name}}: تنتهي الفترة التجريبية في {{end_date}}",
    body:
      "مرحبًا {{name}}،\n\nتنتهي الفترة التجريبية المجانية لباقة {{plan}} لتطبيق {{app_name}} في {{end_date}}، وسيُخصم في ذلك اليوم {{amount}} مقابل {{period}} عبر Stripe وتستمر الباقة. لا يلزمك فعل شيء للإبقاء عليها.\n\n" +
      "للإلغاء دون دفع أي مبلغ، أو لتغيير البطاقة، قبل ذلك اليوم: {{plan_url}}\n\nوعند انتهاء الفترة التجريبية يتوقف التطبيق حتى تُدفع الباقة." +
      SIGNATURE_AR,
  },
  trial_unpaid: {
    subject: "توقف {{app_name}}: لم تتم عملية الدفع",
    body:
      "مرحبًا {{name}}،\n\nانتهت الفترة التجريبية المجانية لتطبيق {{app_name}}، وتعذّر علينا تحصيل مبلغ {{amount}} مقابل {{item}}. ربما انتهت صلاحية بطاقتك أو رُفضت. وقد توقف التطبيق حتى تُدفع الباقة.\n\n" +
      "ادفع الآن، بهذه البطاقة أو بغيرها، ليعود التطبيق فورًا:\n{{pay_url}}\n\nوسنحاول تحصيل المبلغ من البطاقة مرة أخرى خلال الأيام القادمة. باقتك: {{plan_url}}" +
      SIGNATURE_AR,
  },
  addon_ends_soon: {
    subject: "{{app_name}}: ينتهي {{addon}} في {{end_date}}",
    body: "مرحبًا {{name}}،\n\nينتهي {{addon}} الخاص بتطبيق {{app_name}} في {{end_date}}. للإبقاء عليه، جدّده من صفحة «زوّد باقتك»:\n{{addons_url}}" + SIGNATURE_AR,
  },
  storage_pack_added: {
    subject: "{{app_name}}: أُضيفت مساحة تخزين {{pack}}",
    body:
      "مرحبًا {{name}}،\n\nشكرًا على الدفع. لدى {{app_name}} الآن مساحة إضافية قدرها {{pack}} لمقاطع الفيديو والصور وملفات PDF حتى {{end_date}}. " +
      "تشغل ملفاته {{used}} من {{storage}}.\n\nعند تجديد خطتك بالبطاقة، يمكنك تجديد الحزمة معها.\n\nمكتبة الوسائط: {{media_url}}" +
      SIGNATURE_AR,
  },
  storage_pack_ended: {
    subject: "{{app_name}}: انتهت حزمة التخزين",
    body:
      "مرحبًا {{name}}،\n\nانتهت حزمة التخزين {{pack}} لتطبيق {{app_name}}. تشغل ملفاته {{used}}، وهذا أكثر من مساحة التخزين المتاحة له الآن ({{storage}}).\n\n" +
      "لم يُحذف شيء وتستمر مقاطع الفيديو في العمل داخل التطبيق، لكن الرفع الجديد متوقف حتى تشتري مساحة إضافية أو تحذف ملفات لا تحتاجها.\n\n" +
      "مكتبة الوسائط: {{media_url}}" +
      SIGNATURE_AR,
  },
  chat_expiring: {
    subject: "{{app_name}}: ستُحذف رسائل المحادثات في {{date}}",
    body:
      "مرحبًا {{name}}،\n\nتُحفظ رسائل المحادثات لمدة سنة. في {{conversations}} من محادثات {{app_name}}، ستُحذف الرسائل المرسلة منذ أكثر من سنة في {{date}} مع صورها وفيديوهاتها ورسائلها الصوتية وملفاتها.\n\n" +
      "للاحتفاظ بها سنة أخرى، افتح المحادثات واختر «الاحتفاظ بالرسائل». ويمكنك أيضًا من هناك حذف محادثة كاملة أو رسائل محددة متى شئت.\n\n" +
      "المحادثات: {{chat_url}}" +
      SIGNATURE_AR,
  },
  integration_failed: {
    subject: "{{title}}",
    body:
      "مرحبًا {{name}}،\n\nوجد فحصنا اليومي لاتصالات {{app_name}} مشكلة.\n\n{{problem}}\n\n{{details}}\n\n" +
      "تعرض صفحة «التكاملات» كل اتصال وآخر اختبار له. اختبره هناك من جديد بعد إصلاحه:\n{{integrations_url}}" +
      SIGNATURE_AR,
  },
  own_whatsapp_failed: {
    subject: "{{app_name}}: تعذّر على رقم WhatsApp الخاص بك إرسال رموز تسجيل الدخول",
    body:
      "مرحبًا {{name}}،\n\nفي {{date}}، تعذّر على رقم WhatsApp الخاص بك إرسال رمز تسجيل دخول لتطبيق {{app_name}}. " +
      "ولكي تصل الرموز إلى عملائك رغم ذلك، أرسلناها من رقم WhatsApp الخاص بـ Yallapp متى كان متاحًا.\n\n" +
      "تحقّق من رقمك ومفتاح API في حسابك على WABEK، ثم أرسل رمزًا تجريبيًا من صفحة «تسجيل الدخول في التطبيق»:\n{{sign_in_url}}" +
      SIGNATURE_AR,
  },
  own_email_failed: {
    subject: "{{app_name}}: تعذّر على خادم البريد الخاص بك إرسال رسالة",
    body:
      "مرحبًا {{name}}،\n\nفي {{date}}، تعذّر على خادم البريد الخاص بك إرسال رسالة إلى أحد مستخدمي {{app_name}}:\n{{reason}}\n\n" +
      "ولكي تصلهم الرسالة رغم ذلك، أرسلناها من عنوان البريد الخاص بـ Yallapp باسم تطبيقك.\n\n" +
      "تحقّق من إعدادات خادم البريد، ثم أرسل رسالة تجريبية من صفحة «تسجيل الدخول في التطبيق»:\n{{sign_in_url}}" +
      SIGNATURE_AR,
  },
  team_invitation: {
    subject: "دعاك {{inviter}} إلى {{business}} على Yallapp",
    body:
      "مرحبًا {{name}}،\n\nدعاك {{inviter}} للعمل معه على {{business}} في Yallapp بدور {{role}}.\n\n" +
      "افتح هذا الرابط للانضمام. يمكنك تعيين كلمة المرور هناك، أو تسجيل الدخول إن كنت تستخدم Yallapp من قبل:\n\n{{link}}\n\n" +
      "يعمل الرابط مرة واحدة حتى {{expires}}. إن لم تكن تتوقع هذه الدعوة، فيمكنك تجاهل هذه الرسالة." +
      SIGNATURE_AR,
  },
  account_deletion_received: {
    subject: "تلقّينا طلبك لحذف حسابك في Yallapp",
    body:
      "مرحبًا {{name}}،\n\nتلقّينا طلبك لحذف حسابك في Yallapp. سنحذفه مع تطبيقاته وبياناتها خلال {{days}} يومًا، وسنراسلك عند الانتهاء.\n\n" +
      "وحتى ذلك الحين يمكنك إلغاء الطلب من لوحة التحكم:\n{{dashboard_url}}\n\n" +
      "إن لم تطلب ذلك، فألغِ الطلب وغيّر كلمة المرور وراسلنا على {{yallapp_email}}." +
      SIGNATURE_AR,
  },
  account_deletion_done: {
    subject: "حُذف حسابك في Yallapp",
    body:
      "مرحبًا {{name}}،\n\nحُذف حسابك في Yallapp مع تطبيقاته وبياناتها كما طلبت. ولا نحتفظ إلا بسجلات الفوترة التي تشترطها قوانين المحاسبة والضرائب، وبسجلّ لطلبك.\n\n" +
      "وتبقى التطبيقات التي نشرتها بحساباتك الخاصة في المتاجر هناك إلى أن تزيلها. شكرًا لاستخدامك Yallapp." +
      SIGNATURE_AR,
  },
  // 70 Two-step sign-in
  file_request_approved: {
    subject: "{{app_name}}: الملف الذي طلبته جاهز للتنزيل",
    body:
      "مرحبًا {{name}}،\n\nوافقنا على طلبك لهذا الملف من {{app_name}}: {{file}}.\n\n{{answer_line}}يمكنك تنزيله حتى {{open_until}} من صفحة «الإصدارات والتنزيلات»:\n{{builds_url}}\n\n" +
      "احتفظ به في مكان آمن ولا تشاركه مع أحد: فمن يملكه يستطيع توقيع تحديثات تطبيقك." +
      SIGNATURE_AR,
  },
  file_request_rejected: {
    subject: "{{app_name}}: بخصوص الملف الذي طلبته",
    body:
      "مرحبًا {{name}}،\n\nراجعنا طلبك لهذا الملف من {{app_name}} ولم نتمكن من الموافقة عليه: {{file}}.\n\n{{answer_line}}يستمر تطبيقك وتحديثاته كما هي. إن كنت لا تزال تحتاج إليه، فردّ على هذه الرسالة أو اطلبه مرة أخرى من صفحة «الإصدارات والتنزيلات»:\n{{builds_url}}" +
      SIGNATURE_AR,
  },
  two_step_on: {
    subject: "تسجيل الدخول بخطوتين مفعّل لحسابك في Yallapp",
    body:
      "مرحبًا {{name}}،\n\nفُعّل تسجيل الدخول بخطوتين لحسابك في Yallapp في {{date}}. من الآن، يطلب تسجيل الدخول إلى yallapp.com.tr وYallapp Business رمزًا من تطبيق المصادقة بعد كلمة المرور.\n\n" +
      "احتفظ برموز الاسترداد في مكان آمن: كل رمز منها يتيح لك تسجيل الدخول مرة واحدة إن فقدت هاتفك. يمكنك إدارته من هنا:\n{{account_url}}\n\n" +
      "إن لم تفعل ذلك بنفسك، فأعد تعيين كلمة المرور فورًا وراسلنا على {{yallapp_email}}." +
      SIGNATURE_AR,
  },
  weekly_summary: {
    subject: "{{app_name}}: أسبوعك، {{week}}",
    body:
      "مرحبًا {{name}}،\n\nهكذا كان أداء {{app_name}} في أسبوع {{week}}، وبجانبه الأسبوع الذي قبله:\n\n{{summary}}\n\n" +
      "كل الأرقام، يومًا بيوم، في صفحة «التحليلات»:\n{{analytics_url}}\n\n" +
      "تصلك هذه الرسالة كل يوم اثنين. لإيقافها، أوقف «ملخص أسبوعي بالبريد» في الصفحة نفسها." +
      SIGNATURE_AR,
  },
  two_step_off: {
    subject: "تسجيل الدخول بخطوتين متوقف لحسابك في Yallapp",
    body:
      "مرحبًا {{name}}،\n\nأُوقف تسجيل الدخول بخطوتين لحسابك في Yallapp في {{date}}. أصبح تسجيل الدخول يحتاج إلى كلمة المرور فقط.\n\n" +
      "يمكنك تفعيله مرة أخرى من هنا:\n{{account_url}}\n\n" +
      "إن لم تفعل ذلك ولم تطلبه، فأعد تعيين كلمة المرور فورًا وفعّل تسجيل الدخول بخطوتين مرة أخرى وراسلنا على {{yallapp_email}}." +
      SIGNATURE_AR,
  },
  market_template_published: {
    subject: "{{template_name}} على ماركت Studio",
    body:
      "مرحبًا {{name}}،\n\nوافق فريقنا على {{template_name}}: أصبح الآن على ماركت Studio، ويمكن للمشترين تطبيقه على تطبيقاتهم.\n\n{{notes_line}}" +
      "تحديثاتك عليه تُنشر فورًا، دون مراجعة جديدة. تمبلتاتك:\n{{templates_url}}" +
      SIGNATURE_AR,
  },
  market_template_changes: {
    subject: "{{template_name}}: تعديلات قليلة قبل نشره",
    body:
      "مرحبًا {{name}}،\n\nراجع فريقنا {{template_name}}. هناك أشياء تحتاج إلى تعديل قبل نشره على ماركت Studio:\n\n{{notes}}\n\n" +
      "عدّلها في Studio، ثم أرسله مرة أخرى من تمبلتاتك:\n{{templates_url}}" +
      SIGNATURE_AR,
  },
  market_template_receipt: {
    subject: "إيصال: {{template_name}} على ماركت Studio",
    body:
      "مرحبًا {{name}}،\n\nشكرًا لك. استلمنا دفعتك مقابل {{template_name}} من تصميم {{designer_name}}.\n\n" +
      "الخطة: {{plan}}\nالمدفوع: {{amount_line}}\nالمرجع: {{order_id}}\n\n{{ends_line}}\n{{app_line}}\n\n" +
      "هذا محتوى رقمي يُطبَّق فورًا: وكما وافقت عند الدفع، لا يمكن استرداد ثمنه.\n\nتمبلتاتك:\n{{templates_url}}" +
      SIGNATURE_AR,
  },
  market_template_reminder: {
    subject: "{{template_name}}: تنتهي خطتك في {{end_date}}",
    body: "مرحبًا {{name}}،\n\n{{intro_line}} لا تتجدد التمبلتات تلقائيًا.\n\n{{after_line}}\n\nجدّدها من هنا:\n{{renew_url}}" + SIGNATURE_AR,
  },
  market_template_ended: {
    subject: "{{template_name}}: انتهت خطتك",
    body: "مرحبًا {{name}}،\n\n{{intro_line}}\n\n{{after_line}}\n\nيمكنك شراؤه مرة أخرى في أي وقت:\n{{renew_url}}" + SIGNATURE_AR,
  },
  market_payout_details_approved: {
    subject: "تمت الموافقة على بيانات الدفع",
    body:
      "مرحبًا {{name}}،\n\nراجع فريقنا هويتك وبياناتك البنكية لماركت Studio: تمت الموافقة عليها.\n\n" +
      "تُرسل مدفوعاتك كل شهر بتحويل SWIFT متى بلغ رصيدك 250 دولارًا؛ وما دون ذلك يُرحَّل إلى الشهر التالي. أرباحك:\n{{money_url}}" +
      SIGNATURE_AR,
  },
  market_payout_details_changes: {
    subject: "بيانات الدفع: شيء يحتاج إلى تصحيح",
    body:
      "مرحبًا {{name}}،\n\nراجع فريقنا هويتك وبياناتك البنكية لمدفوعات ماركت Studio. يُرجى تصحيح ما يلي:\n\n{{notes}}\n\n" +
      "عدّلها من هنا؛ وتنتظر مدفوعاتك حتى تتم الموافقة عليها:\n{{details_url}}" +
      SIGNATURE_AR,
  },
  market_payout_sent: {
    subject: "دفعتك من ماركت Studio: {{amount}}",
    body:
      "مرحبًا {{name}}،\n\nأرسلنا دفعتك من ماركت Studio عن {{month}} بتحويل SWIFT في {{sent_on}}.\n\n" +
      "المبلغ: {{amount}}\nإلى: {{bank_name}}، {{account_hint}}\nمرجع البنك: {{bank_reference}}\nالدفعة: {{payout_id}}\n\n" +
      "هذا 75% بالضبط من مبيعاتك: تغطي حصة Yallapp البالغة 25% الضرائب ورسوم بوابة الدفع ورسوم البنوك، ومنها البنوك الوسيطة. " +
      "قد يستغرق وصولها إلى حسابك بضعة أيام عمل. الإيصال مرفق، وتجده أيضًا في منطقة المصمم:\n{{money_url}}" +
      SIGNATURE_AR,
  },
  // 252 Contracts
  contract_sent: {
    subject: "عقد رقم {{number}} من Yallapp للتوقيع",
    body:
      "مرحبًا {{company}}،\n\nأرسلت لك Yallapp عقدًا لتقرأه وتوقّعه: {{title}}، رقم {{number}}، النسخة {{version}}.\n\n" +
      "اقرأه ووقّعه من هنا:\n{{link}}\n\n" +
      "قبل أن توقّع، نرسل رمزًا من 6 أرقام إلى هذا البريد لنتأكّد أنه لك. وبعد التوقيع تصلك نسخة من ملف PDF الموقّع.\n\n" +
      "لأي سؤال، راسلنا على {{yallapp_email}}." +
      SIGNATURE_AR,
  },
  contract_code: {
    subject: "رمزك لتوقيع العقد رقم {{number}}: {{code}}",
    body: "رمزك لتوقيع العقد رقم {{number}}: {{code}}\n\nيعمل لمدة 10 دقائق. إن لم تطلبه، فيمكنك تجاهل هذه الرسالة: لا يُوقَّع شيء دون الرمز." + SIGNATURE_AR,
  },
  contract_signed: {
    subject: "تم التوقيع: العقد رقم {{number}} مع Yallapp",
    body:
      "مرحبًا {{company}}،\n\nوقّع {{signer}} العقد رقم {{number}}، النسخة {{version}}، في {{date}}. ملف PDF الموقّع مرفق.\n\n" +
      "يمكنك تنزيله مرة أخرى من هنا:\n{{link}}\n\n" +
      "Yallapp وحدها تستطيع تغيير العقد، وكل تغيير نسخة جديدة توقّعها من جديد." +
      SIGNATURE_AR,
  },
  agency_ended: {
    subject: "تطبيقاتك الآن مع Yallapp مباشرة",
    body:
      "مرحبًا {{name}}،\n\nلم تعد {{agency}} تدير تطبيقات على Yallapp، لذا أصبح حسابك الآن مع Yallapp مباشرة. تستمر تطبيقاتك في العمل كما هي حتى تنتهي باقاتها: لا يتغير فيها شيء.\n\n" +
      "من تجديدك القادم، تجدد باقاتك مع Yallapp من لوحة التحكم:\n{{dashboard_url}}\n\n" +
      "إن كان لديك سؤال، فردّ على هذه الرسالة أو راسلنا على واتساب." +
      SIGNATURE_AR,
  },
};

const TR: Record<ClientEmailKey, TemplateText> = {
  password_reset: {
    subject: "Yallapp parolanızı sıfırlayın",
    body:
      "Merhaba {{name}},\n\nYallapp parolanızı sıfırlamak için bir istek aldık. Yeni bir parola seçmek için bu bağlantıyı kullanın:\n\n{{link}}\n\n" +
      "Bağlantı bir kez çalışır ve 1 saat içinde geçerliliğini yitirir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz." +
      SIGNATURE_TR,
  },
  password_set: {
    subject: "Yallapp parolanızı belirleyin",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınızın parolasını belirlemek için bu bağlantıyı kullanın:\n\n{{link}}\n\n" +
      "Bağlantı bir kez çalışır ve 1 saat içinde geçerliliğini yitirir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz." +
      SIGNATURE_TR,
  },
  account_activated: {
    subject: "Yallapp hesabınız etkin",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınız etkin.\n\nUygulama: {{app_name}}\nPlan: {{plan}}\nBitiş tarihi: {{active_until}}\nLisans anahtarı: {{license_key}}\n\n{{payment_line}}" +
      "Sonraki adımlar:\n1. Yallapp eklentisini WordPress sitenize kurun ve lisans anahtarınızı yapıştırın.\n" +
      "2. Uygulamanızı panelinizden ayarlayın: {{dashboard_url}}\n\n" +
      "Lisans anahtarınızı her zaman Lisans ve paket sayfasında bulabilirsiniz." +
      SIGNATURE_TR,
  },
  app_activated: {
    subject: "Yallapp uygulamanız etkin",
    body:
      "Merhaba {{name}},\n\n{{app_name}} etkin.\n\nPlan: {{plan}}\nBitiş tarihi: {{active_until}}\n\n{{payment_line}}" +
      "Sonraki adım: uygulamanızı panelinizden ayarlayın ve derleyin: {{dashboard_url}}\n\n" +
      "Paketinizi ve ödemelerinizi her zaman Paket sayfasında görebilirsiniz." +
      SIGNATURE_TR,
  },
  plan_renewed: {
    subject: "Yallapp planınız yenilendi",
    body: "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} planı artık şu tarihe kadar etkin: {{active_until}}.\n\n{{payment_line}}Panel: {{dashboard_url}}" + SIGNATURE_TR,
  },
  build_ready: {
    subject: "{{app_name}}: #{{build_number}} numaralı derleme hazır",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının #{{build_number}} numaralı derlemesi (sürüm {{version}}) hazır.\n\n{{note_line}}Dosyalarınızı Derlemeler ve indirmeler sayfasından indirin:\n{{builds_url}}" +
      SIGNATURE_TR,
  },
  build_failed: {
    subject: "{{app_name}}: #{{build_number}} numaralı derleme tamamlanmadı",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının #{{build_number}} numaralı derlemesi (sürüm {{version}}) tamamlanmadı, bu yüzden hiçbir şey yayınlanmadı.\n\n{{reason}}\n\n" +
      "Ekibimiz bilgilendirildi ve inceleyecek. Derlemeyi Derlemeler ve indirmeler sayfasındaki Tekrar dene ile de yeniden başlatabilirsiniz:\n{{builds_url}}" +
      SIGNATURE_TR,
  },
  wordpress_ready: {
    subject: "{{app_name}}: WordPress siteniz hazır",
    body:
      "Merhaba {{name}},\n\nWordPress siteniz hazır: {{website}}\n\n{{app_name}} artık içeriğini Yallapp eklentisi aracılığıyla bu siteden alıyor. " +
      "Kalan kurulum adımlarını tamamlayın, ilk derlemeniz başlasın:\n\n{{setup_url}}" +
      SIGNATURE_TR,
  },
  new_order_awaiting_payment: {
    subject: "Yeni sipariş {{order_number}} · ödeme bekleniyor",
    body:
      "Bir müşteri {{app_name}} uygulamasında sipariş verdi ve {{total}} tutarını {{method}} ile ödeyecek.\n\n{{order_lines}}\nToplam: {{total}}\n\n{{customer}}" +
      "Para ulaştığında siparişi Siparişler sayfanızda ödendi olarak işaretleyin; müşteri makbuzunu alır: {{orders_url}}",
  },
  new_order: {
    subject: "Yeni sipariş {{order_number}} · {{total}}",
    body: "Bir müşteri {{app_name}} uygulamasında bir siparişin ödemesini yaptı.\n\n{{order_lines}}\nToplam: {{total}}\n\n{{customer}}Siparişlerinizi görün: {{orders_url}}",
  },
  new_appointment: {
    subject: "Yeni randevu: {{service}}, {{date}} {{time}}",
    body:
      "{{customer_name}}, {{app_name}} uygulamasında {{staff}} ile {{service}} randevusu aldı.\n\nZaman: {{date}}, saat {{time}} ({{timezone}})\nFiyat: {{price}}\n{{contact_label}}: {{phone}}\n" +
      "{{note_line}}{{intake_line}}{{approval_line}}\nRandevularınız: {{appointments_url}}",
  },
  new_inquiry: {
    subject: "Yeni mesaj: {{listing_title}}",
    body: "{{customer_name}}, {{app_name}} uygulamasında {{listing}} hakkında yazdı:\n\n{{message}}\n\nTelefon: {{phone}}\n{{email_line}}\nPanelinizden yanıtlayın: {{conversation_url}}",
  },
  publishing_status: {
    subject: "{{app_name}} · {{store}}: {{status}}",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{store}} yayını: {{status}}.\n{{status_text}}\n\n{{note_line}}{{store_link_line}}" +
      "Her adımı Yayınlama sayfanızdan takip edin:\n{{publishing_url}}" +
      SIGNATURE_TR,
  },
  app_users_80: {
    subject: "{{app_name}}, uygulama kullanıcı sınırının %80'ine ulaştı",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasında şu anda {{plan}} planının içerdiği {{app_user_limit}} uygulama kullanıcısından {{app_users}} tanesi var. " +
      "Sınıra ({{app_user_limit}}) ulaşıldığında yeni kişiler uygulamaya kaydolamaz; hesabı olan herkes kullanmaya devam eder.\n\n" +
      "Daha fazla uygulama kullanıcısı için planınızı yükseltin: {{upgrade_url}}" +
      SIGNATURE_TR,
  },
  app_users_100: {
    subject: "{{app_name}}, uygulama kullanıcı sınırına ulaştı",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasında {{app_users}} uygulama kullanıcısı var; bu, {{plan}} planının içerdiği en yüksek sayı. " +
      "Yeni kişiler şu anda uygulamaya kaydolamıyor; hesabı olan herkes kullanmaya devam ediyor.\n\n" +
      "Yeniden yeni üye almak için planınızı yükseltin: {{upgrade_url}}" +
      SIGNATURE_TR,
  },
  plan_ends_in_7_days: {
    subject: "{{app_name}}: planınızın bitiş tarihi {{end_date}}",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} planının bitiş tarihi: {{end_date}}. Plan bittiğinde, yenilenene kadar uygulama duraklatılır.\n\n" +
      "Kartla yenileyin: {{renew_url}}" +
      SIGNATURE_TR,
  },
  plan_ends_tomorrow: {
    subject: "{{app_name}}: planınız yarın bitiyor",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} planı yarın ({{end_date}}) bitiyor. Uygulamanızın çalışmaya devam etmesi için planı bugün yenileyin.\n\n" +
      "Kartla yenileyin: {{renew_url}}" +
      SIGNATURE_TR,
  },
  plan_ends_today: {
    subject: "{{app_name}}: planınız bugün bitiyor",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} planı bugün ({{end_date}}) bitiyor. Plan bittiğinde uygulama duraklatılır ve yenilediğiniz anda geri gelir.\n\n" +
      "Kartla yenileyin: {{renew_url}}" +
      SIGNATURE_TR,
  },
  // 133 Add-ons
  addon_added: {
    subject: "{{app_name}}: {{addon}} eklendi",
    body: "Merhaba {{name}},\n\nÖdemeniz için teşekkürler. {{app_name}} artık {{addon}} ({{period}}) içeriyor.\n\n{{until_line}}{{payment_line}}Eklentileriniz: {{addons_url}}" + SIGNATURE_TR,
  },
  yalla_bought: {
    subject: "{{item}}: ödemeniz için teşekkürler",
    body: "Merhaba {{name}},\n\nÖdemeniz için teşekkürler. Artık bir yıl boyunca {{item}} sizde.\n\n{{until_line}}{{payment_line}}Kodunuz, bağlı olduğu site ve indirmeleriniz: {{page_url}}" + SIGNATURE_TR,
  },
  yalla_ends_soon: {
    subject: "{{item}} {{end_date}} tarihinde bitiyor",
    body: "Merhaba {{name}},\n\n{{item}} {{end_date}} tarihinde bitiyor. Güncellemeleri ve lisansı korumak için bir yıl daha yenileyin:\n{{page_url}}" + SIGNATURE_TR,
  },
  renewal_failed: {
    subject: "{{app_name}}: yenileme gerçekleşmedi",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{item}} yenilemesi için {{amount}} tutarındaki ödemeyi alamadık. Kartınızın süresi dolmuş ya da kartınız reddedilmiş olabilir. " +
      "Önümüzdeki günlerde yeniden deneyeceğiz; şimdi ya da başka bir kartla ödemek için açın:\n{{pay_url}}\n\nPlanınız ve yenilemeleri: {{plan_url}}" +
      SIGNATURE_TR,
  },
  renewal_soon: {
    subject: "{{app_name}}: {{item}} {{renew_date}} tarihinde yenileniyor",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{item}} {{renew_date}} tarihinde kendiliğinden yenilenir: {{provider}} üzerinden {{amount}} tahsil edilecek. Devam etmesi için bir şey yapmanıza gerek yok.\n\n" +
      "Aboneliği iptal etmek ya da kartı değiştirmek için, o günden önce: {{plan_url}}" +
      SIGNATURE_TR,
  },
  subscription_cancelled: {
    subject: "{{app_name}}: abonelik iptal edildi",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{item}} artık yenilenmeyecek: {{provider}} üzerinden bunun için başka ücret alınmaz.\n\n{{until_line}}" +
      "Fikrinizi değiştirirseniz: {{plan_url}}" +
      SIGNATURE_TR,
  },
  trial_started: {
    subject: "{{app_name}}: ücretsiz deneme süreniz başladı",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} paketi açık ve {{end_date}} tarihine kadar ücretsiz. Bugün hiçbir ücret alınmadı.\n\n" +
      "{{end_date}} tarihinde Stripe üzerinden {{period}} için {{amount}} tahsil edilecek ve paket devam edecek. Hiçbir ücret ödememek için o günden önce iptal edin: {{plan_url}}\n\nÜcretsiz deneme bittiğinde, paket ödenene kadar uygulama durur.\n\n" +
      "{{hold_line}}{{key_line}}Uygulamanızı kontrol panelinizde hazırlayıp derleyin: {{dashboard_url}}" +
      SIGNATURE_TR,
  },
  trial_ending: {
    subject: "{{app_name}}: ücretsiz deneme süreniz {{end_date}} tarihinde bitiyor",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{plan}} paketinin ücretsiz deneme süresi {{end_date}} tarihinde bitiyor. O gün Stripe üzerinden {{period}} için {{amount}} tahsil edilecek ve paket devam edecek. Devam etmesi için bir şey yapmanıza gerek yok.\n\n" +
      "Hiçbir ücret ödemeden iptal etmek ya da kartı değiştirmek için, o günden önce: {{plan_url}}\n\nÜcretsiz deneme bittiğinde, paket ödenene kadar uygulama durur." +
      SIGNATURE_TR,
  },
  trial_unpaid: {
    subject: "{{app_name}} durdu: ödeme gerçekleşmedi",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının ücretsiz denemesi bitti ve {{item}} için {{amount}} tutarındaki ödemeyi alamadık. Kartınızın süresi dolmuş ya da kartınız reddedilmiş olabilir. Paket ödenene kadar uygulama durdu.\n\n" +
      "Bu kartla ya da başka bir kartla şimdi ödeyin, uygulama hemen geri gelsin:\n{{pay_url}}\n\nÖnümüzdeki günlerde kartı yeniden de deneyeceğiz. Paketiniz: {{plan_url}}" +
      SIGNATURE_TR,
  },
  addon_ends_soon: {
    subject: "{{app_name}}: {{addon}} {{end_date}} tarihinde bitiyor",
    body: "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{addon}} eklentisi {{end_date}} tarihinde bitiyor. Devam etmesi için Paket ekleri sayfanızdan yenileyin:\n{{addons_url}}" + SIGNATURE_TR,
  },
  storage_pack_added: {
    subject: "{{app_name}}: {{pack}} depolama alanı eklendi",
    body:
      "Merhaba {{name}},\n\nÖdemeniz için teşekkürler. {{app_name}} uygulamasının videoları, resimleri ve PDF'leri için {{end_date}} tarihine kadar {{pack}} ek depolama alanı var. " +
      "Dosyaları {{storage}} alanın {{used}} kadarını kullanıyor.\n\nPlanınızı kartla yenilediğinizde paketi de birlikte yenileyebilirsiniz.\n\nMedya kitaplığınız: {{media_url}}" +
      SIGNATURE_TR,
  },
  storage_pack_ended: {
    subject: "{{app_name}}: depolama paketiniz sona erdi",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{pack}} depolama paketi sona erdi. Dosyaları {{used}} yer kaplıyor; bu, şu anki {{storage}} depolama alanından fazla.\n\n" +
      "Hiçbir şey silinmedi ve videolarınız uygulamada oynamaya devam ediyor, ancak siz daha fazla alan alana veya gerekmeyen dosyaları silene kadar yeni yüklemeler duraklatıldı.\n\n" +
      "Medya kitaplığınız: {{media_url}}" +
      SIGNATURE_TR,
  },
  chat_expiring: {
    subject: "{{app_name}}: sohbet mesajları {{date}} tarihinde silinecek",
    body:
      "Merhaba {{name}},\n\nSohbet mesajları bir yıl saklanır. {{app_name}} uygulamasının {{conversations}} sohbetinde bir yıldan önce gönderilen mesajlar, fotoğrafları, videoları, sesli mesajları ve dosyalarıyla birlikte {{date}} tarihinde silinecek.\n\n" +
      "Onları bir yıl daha saklamak için Sohbet sayfasını açıp Mesajları sakla'yı seçin. Orada istediğiniz zaman bir sohbetin tamamını ya da tek tek mesajları da silebilirsiniz.\n\n" +
      "Sohbet: {{chat_url}}" +
      SIGNATURE_TR,
  },
  integration_failed: {
    subject: "{{title}}",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının bağlantılarını her gün kontrol ediyoruz ve bir sorun bulduk.\n\n{{problem}}\n\n{{details}}\n\n" +
      "Entegrasyonlar sayfası her bağlantıyı ve son testini gösterir. Düzelttikten sonra orada yeniden test edin:\n{{integrations_url}}" +
      SIGNATURE_TR,
  },
  own_whatsapp_failed: {
    subject: "{{app_name}}: WhatsApp numaranız giriş kodlarını gönderemedi",
    body:
      "Merhaba {{name}},\n\n{{date}} tarihinde kendi WhatsApp numaranız {{app_name}} için bir giriş kodu gönderemedi. " +
      "Müşterileriniz kodlarını yine de alabilsin diye kodları, uygun olduğunda Yallapp'in WhatsApp numarasından gönderdik.\n\n" +
      "WABEK hesabınızda numaranızı ve API anahtarınızı kontrol edin, ardından Uygulamada giriş sayfasından bir test kodu gönderin:\n{{sign_in_url}}" +
      SIGNATURE_TR,
  },
  own_email_failed: {
    subject: "{{app_name}}: e-posta sunucunuz bir e-posta gönderemedi",
    body:
      "Merhaba {{name}},\n\n{{date}} tarihinde kendi e-posta sunucunuz {{app_name}} kullanan birine e-posta gönderemedi:\n{{reason}}\n\n" +
      "E-posta yine de ulaşsın diye onu uygulamanızın adıyla Yallapp'in e-posta adresinden gönderdik.\n\n" +
      "E-posta sunucunuzun ayarlarını kontrol edin, ardından Uygulamada giriş sayfasından bir test e-postası gönderin:\n{{sign_in_url}}" +
      SIGNATURE_TR,
  },
  team_invitation: {
    subject: "{{inviter}} sizi Yallapp'te {{business}} ekibine davet etti",
    body:
      "Merhaba {{name}},\n\n{{inviter}} sizi Yallapp'te {{business}} üzerinde {{role}} olarak birlikte çalışmaya davet etti.\n\n" +
      "Katılmak için bu bağlantıyı açın. Orada parolanızı belirleyebilir ya da Yallapp'i zaten kullanıyorsanız giriş yapabilirsiniz:\n\n{{link}}\n\n" +
      "Bağlantı bir kez ve {{expires}} tarihine kadar çalışır. Bu daveti beklemiyorsanız bu e-postayı yok sayabilirsiniz." +
      SIGNATURE_TR,
  },
  account_deletion_received: {
    subject: "Yallapp hesabınızı silme isteğinizi aldık",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınızı silme isteğinizi aldık. Hesabınızı, uygulamaları ve onların verileriyle birlikte {{days}} gün içinde sileceğiz ve bittiğinde size e-posta göndereceğiz.\n\n" +
      "O zamana kadar isteği panelinizden iptal edebilirsiniz:\n{{dashboard_url}}\n\n" +
      "Bunu siz istemediyseniz isteği iptal edin, parolanızı değiştirin ve bize {{yallapp_email}} adresinden yazın." +
      SIGNATURE_TR,
  },
  account_deletion_done: {
    subject: "Yallapp hesabınız silindi",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınız, istediğiniz gibi uygulamaları ve onların verileriyle birlikte silindi. Yalnızca muhasebe ve vergi yasalarının gerektirdiği fatura kayıtlarını ve isteğinizin bir kaydını saklıyoruz.\n\n" +
      "Kendi mağaza hesaplarınızla yayınladığınız uygulamalar, siz kaldırana kadar orada kalır. Yallapp'i kullandığınız için teşekkür ederiz." +
      SIGNATURE_TR,
  },
  // 70 Two-step sign-in
  file_request_approved: {
    subject: "{{app_name}}: istediğiniz dosya indirilmeye hazır",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının şu dosyası için isteğiniz onaylandı: {{file}}.\n\n{{answer_line}}Dosyayı {{open_until}} tarihine kadar Derlemeler ve indirmeler sayfasından indirebilirsiniz:\n{{builds_url}}\n\n" +
      "Güvenli bir yerde saklayın ve kimseyle paylaşmayın: bu dosyaya sahip olan kişi uygulamanızın güncellemelerini imzalayabilir." +
      SIGNATURE_TR,
  },
  file_request_rejected: {
    subject: "{{app_name}}: istediğiniz dosya hakkında",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının şu dosyası için isteğinizi inceledik ve onaylayamadık: {{file}}.\n\n{{answer_line}}Uygulamanız ve güncellemeleri eskisi gibi devam eder. Dosyaya hâlâ ihtiyacınız varsa bu e-postayı yanıtlayın ya da Derlemeler ve indirmeler sayfasından yeniden isteyin:\n{{builds_url}}" +
      SIGNATURE_TR,
  },
  two_step_on: {
    subject: "Yallapp hesabınızda iki adımlı giriş açık",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınızda iki adımlı giriş {{date}} tarihinde açıldı. Artık yallapp.com.tr'ye ve Yallapp Business'a girişte parolanızdan sonra doğrulama uygulamanızdan bir kod istenir.\n\n" +
      "Kurtarma kodlarınızı güvenli bir yerde saklayın: telefonunuzu kaybederseniz her biri bir kez giriş yapmanızı sağlar. Buradan yönetebilirsiniz:\n{{account_url}}\n\n" +
      "Bunu siz yapmadıysanız hemen parolanızı sıfırlayın ve bize {{yallapp_email}} adresinden yazın." +
      SIGNATURE_TR,
  },
  weekly_summary: {
    subject: "{{app_name}}: haftanız, {{week}}",
    body:
      "Merhaba {{name}},\n\n{{app_name}} uygulamasının {{week}} haftası, bir önceki haftanın yanında:\n\n{{summary}}\n\n" +
      "Tüm sayılar, gün gün, Analiz sayfanızda:\n{{analytics_url}}\n\n" +
      "Bu e-postayı her pazartesi alırsınız. Durdurmak için aynı sayfada \"E-postayla haftalık özet\" seçeneğini kapatın." +
      SIGNATURE_TR,
  },
  two_step_off: {
    subject: "Yallapp hesabınızda iki adımlı giriş kapalı",
    body:
      "Merhaba {{name}},\n\nYallapp hesabınızda iki adımlı giriş {{date}} tarihinde kapatıldı. Giriş artık yalnızca parolanızla yapılıyor.\n\n" +
      "Buradan yeniden açabilirsiniz:\n{{account_url}}\n\n" +
      "Bunu siz yapmadıysanız ve istemediyseniz hemen parolanızı sıfırlayın, iki adımlı girişi yeniden açın ve bize {{yallapp_email}} adresinden yazın." +
      SIGNATURE_TR,
  },
  market_template_published: {
    subject: "{{template_name}} Studio Market’te",
    body:
      "Merhaba {{name}},\n\nEkibimiz {{template_name}} şablonunu onayladı: artık Studio Market’te ve alıcılar onu uygulamalarına uygulayabilir.\n\n{{notes_line}}" +
      "Ona yaptığınız güncellemeler yeniden incelenmeden hemen yayına girer. Şablonlarınız:\n{{templates_url}}" +
      SIGNATURE_TR,
  },
  market_template_changes: {
    subject: "{{template_name}}: yayınlanmadan önce birkaç değişiklik",
    body:
      "Merhaba {{name}},\n\nEkibimiz {{template_name}} şablonuna baktı. Studio Market’te yayınlanmadan önce değişmesi gereken birkaç şey var:\n\n{{notes}}\n\n" +
      "Bunları Studio’da düzeltin, sonra şablonlarınızdan yeniden gönderin:\n{{templates_url}}" +
      SIGNATURE_TR,
  },
  market_template_receipt: {
    subject: "Makbuz: Studio Market’te {{template_name}}",
    body:
      "Merhaba {{name}},\n\nTeşekkürler. {{designer_name}} tasarımı {{template_name}} için ödemenizi aldık.\n\n" +
      "Plan: {{plan}}\nÖdenen: {{amount_line}}\nReferans: {{order_id}}\n\n{{ends_line}}\n{{app_line}}\n\n" +
      "Bu, hemen uygulanan dijital içeriktir: ödeme sırasında kabul ettiğiniz gibi iadesi yapılamaz.\n\nŞablonlarınız:\n{{templates_url}}" +
      SIGNATURE_TR,
  },
  market_template_reminder: {
    subject: "{{template_name}}: planınız {{end_date}} tarihinde bitiyor",
    body: "Merhaba {{name}},\n\n{{intro_line}} Şablonlar kendiliğinden yenilenmez.\n\n{{after_line}}\n\nBuradan yenileyin:\n{{renew_url}}" + SIGNATURE_TR,
  },
  market_template_ended: {
    subject: "{{template_name}}: planınız bitti",
    body: "Merhaba {{name}},\n\n{{intro_line}}\n\n{{after_line}}\n\nİstediğiniz zaman yeniden satın alabilirsiniz:\n{{renew_url}}" + SIGNATURE_TR,
  },
  market_payout_details_approved: {
    subject: "Ödeme bilgileriniz onaylandı",
    body:
      "Merhaba {{name}},\n\nEkibimiz Studio Market için kimlik ve banka bilgilerinizi kontrol etti: onaylandılar.\n\n" +
      "Ödemeleriniz, bakiyeniz 250 $’a ulaştığında her ay SWIFT ile gönderilir; altında kalan bakiye sonraki aya devreder. Kazançlarınız:\n{{money_url}}" +
      SIGNATURE_TR,
  },
  market_payout_details_changes: {
    subject: "Ödeme bilgileriniz: düzeltilecek bir şey var",
    body:
      "Merhaba {{name}},\n\nEkibimiz Studio Market ödemeleri için kimlik ve banka bilgilerinize baktı. Lütfen şunu düzeltin:\n\n{{notes}}\n\n" +
      "Buradan değiştirin; ödemeleriniz bilgiler onaylanana kadar bekler:\n{{details_url}}" +
      SIGNATURE_TR,
  },
  market_payout_sent: {
    subject: "Studio Market ödemeniz: {{amount}}",
    body:
      "Merhaba {{name}},\n\n{{month}} dönemine ait Studio Market ödemenizi {{sent_on}} tarihinde SWIFT ile gönderdik.\n\n" +
      "Tutar: {{amount}}\nAlıcı: {{bank_name}}, {{account_hint}}\nBanka referansı: {{bank_reference}}\nÖdeme: {{payout_id}}\n\n" +
      "Bu, satışlarınızın tam %75’idir: Yallapp’in %25’lik payı vergileri, ödeme altyapısının ücretlerini ve aracı bankalarınki dahil banka ücretlerini karşılar. " +
      "Hesabınıza ulaşması birkaç iş günü sürebilir. Makbuz ektedir; tasarımcı alanınızda da bulunur:\n{{money_url}}" +
      SIGNATURE_TR,
  },
  // 252 Contracts
  contract_sent: {
    subject: "İmzalamanız için Yallapp'ten {{number}} numaralı sözleşme",
    body:
      "Merhaba {{company}},\n\nYallapp size okuyup imzalamanız için bir sözleşme gönderdi: {{title}}, no. {{number}}, sürüm {{version}}.\n\n" +
      "Buradan okuyup imzalayın:\n{{link}}\n\n" +
      "İmzalamadan önce, bu adresin size ait olduğunu doğrulamak için 6 haneli bir kod göndeririz. İmzaladıktan sonra imzalı PDF'in bir kopyası size gelir.\n\n" +
      "Sorularınız için {{yallapp_email}} adresine yazın." +
      SIGNATURE_TR,
  },
  contract_code: {
    subject: "{{number}} numaralı sözleşme için kodunuz: {{code}}",
    body: "{{number}} numaralı sözleşmeyi imzalamak için kodunuz: {{code}}\n\n10 dakika geçerlidir. Siz istemediyseniz bu e-postayı yok sayabilirsiniz: kod olmadan hiçbir şey imzalanmaz." + SIGNATURE_TR,
  },
  contract_signed: {
    subject: "İmzalandı: Yallapp ile {{number}} numaralı sözleşme",
    body:
      "Merhaba {{company}},\n\n{{signer}}, {{number}} numaralı sözleşmenin {{version}}. sürümünü {{date}} tarihinde imzaladı. İmzalı PDF ektedir.\n\n" +
      "Buradan yeniden indirebilirsiniz:\n{{link}}\n\n" +
      "Sözleşmeyi yalnızca Yallapp değiştirebilir ve her değişiklik yeniden imzaladığınız yeni bir sürümdür." +
      SIGNATURE_TR,
  },
  agency_ended: {
    subject: "Uygulamalarınız artık doğrudan Yallapp'te",
    body:
      "Merhaba {{name}},\n\n{{agency}} artık Yallapp'te uygulama yönetmiyor; bu yüzden hesabınız artık doğrudan Yallapp'te. Uygulamalarınız paketleri bitene kadar olduğu gibi çalışmaya devam eder: hiçbir şey değişmez.\n\n" +
      "Bir sonraki yenilemenizden itibaren paketlerinizi panelinizden Yallapp ile yenilersiniz:\n{{dashboard_url}}\n\n" +
      "Sorunuz varsa bu e-postayı yanıtlayın veya bize WhatsApp'tan yazın." +
      SIGNATURE_TR,
  },
};

const DEFAULTS: Record<Exclude<Lang, "en">, Record<ClientEmailKey, TemplateText>> = { ar: AR, tr: TR };

/** The built-in default of an email to a client in their language; null for English and for emails that stay English. */
export function localizedDefault(key: EmailTemplateKey, lang: Lang): TemplateText | null {
  if (lang === "en") return null;
  return (DEFAULTS[lang] as Partial<Record<EmailTemplateKey, TemplateText>>)[key] ?? null;
}

/** Every localized default, for the tests. */
export const LOCALIZED_DEFAULTS = DEFAULTS;
