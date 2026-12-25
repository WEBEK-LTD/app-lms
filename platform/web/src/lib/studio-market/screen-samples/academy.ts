import type { SampleRow } from "../../studio/screen-sample";
import type { Samples, Say } from "./words";

/** 295.13 An academy's screens, for a student of the demo's "UX Design Fundamentals" (demo-contents/instructors.json). */
const course = ({ t }: Say) => t("UX Design Fundamentals", "أساسيات تصميم تجربة المستخدم", "Kullanıcı Deneyimi Tasarımının Temelleri");
const deniz = ({ t }: Say) => t("Deniz Kaya", "دنيز كايا", "Deniz Kaya");
const nour = ({ t }: Say) => t("Nour Adel", "نور عادل", "Nour Adel");
const kerem = ({ t }: Say) => t("Kerem Aslan", "كرم أصلان", "Kerem Aslan");
const review = ({ t }: Say) => t("Portfolio review, live", "مراجعة مباشرة لأعمال الطلاب", "Canlı portfolyo değerlendirmesi");

export const ACADEMY: Samples = {
  quiz: ({ w, t }) => [
    { kind: "title", text: w("questionPosition", { index: 3, total: 10 }), end: w("timeLeft", { time: "08:24" }) },
    { kind: "bar", value: 0.3 },
    { kind: "heading", text: t("What is a wireframe for?", "ما فائدة المخطط الهيكلي؟", "Tel kafes (wireframe) ne işe yarar?"), sub: w("chooseOne") },
    {
      kind: "rows",
      rows: [
        { choice: false, title: t("Choosing the brand's colours", "اختيار ألوان العلامة", "Markanın renklerini seçmeye") },
        { choice: true, title: t("Deciding what goes where, before how it looks", "تحديد مكان كل عنصر قبل تصميم شكله", "Görünümden önce neyin nerede olacağına karar vermeye") },
        { choice: false, title: t("Writing the app's code", "كتابة شيفرة التطبيق", "Uygulamanın kodunu yazmaya") },
        { choice: false, title: t("Measuring how fast a page opens", "قياس سرعة فتح الصفحة", "Sayfanın ne kadar hızlı açıldığını ölçmeye") },
      ],
    },
    { kind: "buttons", items: [{ text: w("previous"), quiet: true }, { text: w("nextQuestion") }] },
  ],

  assignment: ({ w, t, date }) => [
    {
      kind: "heading",
      text: t("Redesign a sign-up form", "إعادة تصميم نموذج التسجيل", "Bir kayıt formunu yeniden tasarla"),
      sub: `${w("homeworkDueOn", { date: date(3) })} · ${w("assignmentOutOf", { points: 20 })}`,
    },
    { kind: "text", text: t("Keep only the fields people need, and explain each change in one line.", "أبقِ الحقول الضرورية فقط، واشرح كل تغيير في سطر واحد.", "Yalnızca gerekli alanları bırak, her değişikliği tek satırda açıkla.") },
    { kind: "title", text: w("attachments") },
    { kind: "rows", rows: [{ icon: "picture_as_pdf", title: "sign-up-form.pdf", sub: "PDF · 240 KB" }] },
    { kind: "field", label: w("homeworkAnswer"), value: t("I removed the second name and the phone: neither is used after signing up.", "حذفت الاسم الثاني والهاتف: لا يُستخدمان بعد التسجيل.", "İkinci adı ve telefonu kaldırdım: kayıttan sonra kullanılmıyorlar."), tall: true },
    { kind: "buttons", items: [{ text: w("homeworkAddFile"), icon: "attach_file", quiet: true }] },
    { kind: "buttons", items: [{ text: w("homeworkSend") }] },
  ],

  live: (say) => {
    const { w, t } = say;
    return [
      { kind: "stage", label: [w("liveNow"), "bad"] },
      { kind: "heading", text: review(say), sub: `${deniz(say)} · 19:00 – 20:00` },
      { kind: "text", text: t("Bring one screen you are unsure about: we look at it together.", "أحضر شاشة واحدة لست متأكدًا منها: نراجعها معًا.", "Emin olmadığın bir ekranı getir: birlikte bakalım.") },
      { kind: "buttons", items: [{ text: w("liveJoin"), icon: "videocam" }] },
    ];
  },

  live_classes: (say) => {
    const { w, t, schoolDay } = say;
    const live = (days: number, title: string, sub: string): SampleRow => ({ day: schoolDay(days), title, sub });
    return [
      { kind: "tabs", items: [w("liveUpcoming"), w("livePast"), w("liveCalendar")] },
      {
        kind: "rows",
        rows: [
          { ...live(0, review(say), `${deniz(say)} · 19:00`), end: w("liveNow"), tone: "bad" },
          live(1, t("Shooting near a window", "التصوير بجوار النافذة", "Pencere ışığında çekim"), `${t("Emre Aydın", "إمره آيدن", "Emre Aydın")} · 18:00`),
          live(2, t("English speaking club", "نادي المحادثة الإنجليزية", "İngilizce konuşma kulübü"), `${t("Hannah Clarke", "هانا كلارك", "Hannah Clarke")} · 20:00`),
          live(4, t("Excel: your first dashboard", "إكسل: أول لوحة بيانات لك", "Excel: ilk gösterge panelin"), `${t("Omar Farouk", "عمر فاروق", "Omar Farouk")} · 17:30`),
        ],
      },
    ];
  },

  question: (say) => {
    const { w, t } = say;
    return [
      { kind: "card", person: true, title: nour(say), sub: course(say), text: t("When is a prototype worth making?", "متى يستحق الأمر عمل نموذج أولي؟", "Ne zaman prototip yapmaya değer?") },
      { kind: "title", text: w("answerCount", { count: 2 }) },
      {
        kind: "card",
        person: true,
        title: deniz(say),
        label: [w("tabTeacher"), "brand"],
        text: t("When paper can't answer: a path with many steps, or a gesture people have to discover.", "عندما لا يكفي الورق للإجابة: مسار بخطوات كثيرة، أو حركة على المستخدم أن يكتشفها.", "Kâğıt yetmediğinde: çok adımlı bir akış ya da insanların keşfetmesi gereken bir hareket."),
      },
      { kind: "card", person: true, title: kerem(say), text: t("I tried mine with five people and found three problems.", "جرّبت نموذجي مع خمسة أشخاص واكتشفت ثلاث مشكلات.", "Benimkini beş kişiyle denedim, üç sorun buldum.") },
      { kind: "field", label: "", value: w("writeReply"), icon: "send", hint: true },
    ];
  },

  lesson_discussion: (say) => {
    const { w, t } = say;
    const answers = (count: number) => (count ? w("answerCount", { count }) : w("noAnswersYet"));
    return [
      { kind: "title", text: w("discussionCount", { count: 3 }) },
      { kind: "card", person: true, title: deniz(say), label: [w("pinnedLabel"), "brand"], text: t("Share your first sketch here before the next lesson.", "شاركوا رسمكم الأول هنا قبل الدرس القادم.", "İlk çiziminizi bir sonraki dersten önce burada paylaşın."), facts: [["forum", answers(12)]] },
      { kind: "card", person: true, title: kerem(say), text: t("Can I use the grid from lesson 3 again?", "هل يمكنني استخدام شبكة الدرس 3 مرة أخرى؟", "3. dersteki ızgarayı yeniden kullanabilir miyim?"), facts: [["forum", answers(1)]] },
      { kind: "card", person: true, title: nour(say), text: t("Which tool is used in the video?", "ما الأداة المستخدمة في الفيديو؟", "Videoda hangi araç kullanılıyor?"), facts: [["forum", answers(0)]] },
      { kind: "buttons", items: [{ text: w("askAboutLesson") }] },
    ];
  },

  leaderboard: ({ w, t }) => {
    const row = (place: number, title: string, count: number): SampleRow => ({ place, title, end: w("pointsCount", { count }) });
    return [
      { kind: "tabs", items: [w("leaderboardCourse"), w("leaderboardCohort")] },
      { kind: "heading", text: w("leaderboardRank", { rank: 4, total: 28 }) },
      {
        kind: "rows",
        rows: [
          row(1, t("Layla M.", "ليلى م.", "Layla M."), 940),
          row(2, t("Kerem A.", "كرم أ.", "Kerem A."), 885),
          row(3, t("Elif D.", "إليف د.", "Elif D."), 810),
          { ...row(4, w("leaderboardYou"), 760), mine: true },
          row(5, t("Omar S.", "عمر س.", "Omar S."), 715),
          row(6, t("Zeynep K.", "زينب ك.", "Zeynep K."), 690),
        ],
      },
      { kind: "text", icon: "info", text: w("leaderboardPrivacy") },
    ];
  },

  course_notes: ({ w, t }) => [
    { kind: "tabs", items: [w("notesTitle"), w("bookmarksTitle")] },
    { kind: "text", icon: "lock", text: w("notesPrivate") },
    { kind: "card", title: t("Lesson 2 · Asking people", "الدرس 2 · سؤال الناس", "Ders 2 · İnsanlara sormak"), end: "02:14", text: t("Five people are enough to find most problems.", "خمسة أشخاص يكفون لاكتشاف معظم المشكلات.", "Sorunların çoğunu bulmak için beş kişi yeter.") },
    { kind: "card", title: t("Lesson 4 · Wireframes", "الدرس 4 · المخططات الهيكلية", "Ders 4 · Tel kafesler"), end: "06:40", text: t("Start from the task, not from the screen.", "ابدأ من المهمة لا من الشاشة.", "Ekrandan değil, görevden başla.") },
    { kind: "card", title: t("Lesson 7 · Colour", "الدرس 7 · اللون", "Ders 7 · Renk"), end: "03:05", text: t("Small text needs a contrast of 4.5 to 1.", "تحتاج النصوص الصغيرة إلى تباين 4.5 إلى 1.", "Küçük metinler 4,5'e 1 kontrast ister.") },
  ],

  teach_apply: ({ w, t }) => [
    { kind: "text", text: w("teachIntro") },
    { kind: "field", label: w("teachName"), value: t("Salma Nasser", "سلمى ناصر", "Salma Nasser") },
    { kind: "field", label: w("teachBio"), value: t("Ten years teaching Arabic to beginners, in class and online.", "عشر سنوات في تعليم العربية للمبتدئين، في الفصل وعبر الإنترنت.", "On yıldır yeni başlayanlara sınıfta ve çevrim içi Arapça öğretiyorum."), tall: true },
    { kind: "field", label: w("teachSubjects"), value: t("Arabic, reading, writing", "العربية، القراءة، الكتابة", "Arapça, okuma, yazma") },
    { kind: "buttons", items: [{ text: w("teachSend") }] },
  ],

  certificates: (say) => {
    const { w, t, date } = say;
    return [
      { kind: "certificate", name: nour(say), title: t("Certificate of completion", "شهادة إتمام", "Tamamlama sertifikası"), of: course(say), sub: `${deniz(say)} · ${date(-6)}` },
      { kind: "buttons", items: [{ text: w("certificatePdf"), icon: "download" }] },
      { kind: "buttons", items: [{ text: w("certificateShare"), icon: "share", quiet: true }] },
      { kind: "rows", rows: [{ icon: "workspace_premium", title: t("Everyday English Conversation", "محادثة إنجليزية يومية", "Günlük İngilizce Konuşma"), sub: date(-74) }] },
    ];
  },

  quiz_results: (say) => {
    const { t, date } = say;
    const row = (title: string, sub: string, percent: number): SampleRow => ({ title, sub, end: `${percent}%`, tone: percent >= 60 ? "good" : "warn", bar: percent / 100 });
    return [
      {
        kind: "rows",
        rows: [
          row(t("Wireframes", "المخططات الهيكلية", "Tel kafesler"), `${course(say)} · ${date(-2)}`, 90),
          row(t("Asking people", "سؤال الناس", "İnsanlara sormak"), `${course(say)} · ${date(-9)}`, 80),
          row(t("Light and shadow", "الضوء والظل", "Işık ve gölge"), `${t("Product Photography with Your Phone", "تصوير المنتجات بهاتفك", "Telefonla Ürün Fotoğrafçılığı")} · ${date(-15)}`, 55),
          row(t("Small talk", "أحاديث يومية قصيرة", "Kısa sohbetler"), `${t("Everyday English Conversation", "محادثة إنجليزية يومية", "Günlük İngilizce Konuşma")} · ${date(-80)}`, 100),
        ],
      },
    ];
  },

  achievements: ({ w }) => [
    {
      kind: "rows",
      rows: [
        { icon: "star", title: w("pointsCount", { count: 760 }) },
        { icon: "local_fire_department", title: w("streakDays", { count: 5 }), sub: w("bestStreak", { count: 12 }) },
      ],
    },
    { kind: "title", text: w("badgesTitle") },
    {
      kind: "badges",
      items: [
        { icon: "play_lesson", title: w("badgeFirstLesson") },
        { icon: "quiz", title: w("badgeFirstQuiz") },
        { icon: "workspace_premium", title: w("badgePerfectQuiz") },
        { icon: "local_fire_department", title: w("badgeStreak7") },
        { icon: "assignment", title: w("badgeFirstAssignment") },
        { icon: "star", title: w("badgePoints500") },
        { icon: "school", title: w("badgeCourseCompleted"), sub: w("badgeNotYet") },
        { icon: "route", title: w("badgePathCompleted"), sub: w("badgeNotYet") },
      ],
    },
    { kind: "rows", rows: [{ icon: "leaderboard", title: w("leaderboardTitle") }] },
  ],
};
