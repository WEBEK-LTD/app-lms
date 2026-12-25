import type { SampleRow } from "../../studio/screen-sample";
import type { Samples, Say } from "./words";

/**
 * 295.13 A school's screens, with the demo school's own people, lessons,
 * books and bus (lib/demo/school.ts, school-life.ts, school-bus-library.ts):
 * Lina's day, as she and her parents have it in the app.
 */
const people = ({ t }: Say) => ({
  lina: t("Lina Haddad", "لينا حداد", "Lina Haddad"),
  adam: t("Adam Haddad", "آدم حداد", "Adam Haddad"),
  rania: t("Rania Haddad", "رانيا حداد", "Rania Haddad"),
  mona: t("Mona Saleh", "منى صالح", "Mona Saleh"),
  youssef: t("Youssef Kamal", "يوسف كمال", "Youssef Kamal"),
  daniel: t("Daniel Brooks", "دانيال بروكس", "Daniel Brooks"),
  tarek: t("Tarek Adel", "طارق عادل", "Tarek Adel"),
  heba: t("Heba Mansour", "هبة منصور", "Heba Mansour"),
});
const subjects = ({ t }: Say) => ({
  maths: t("Maths", "الرياضيات", "Matematik"),
  english: t("English", "الإنجليزية", "İngilizce"),
  science: t("Science", "العلوم", "Fen Bilimleri"),
  arabic: t("Arabic", "العربية", "Arapça"),
  art: t("Art", "الفنون", "Resim"),
});
const museum = ({ t }: Say) => t("Science museum trip", "رحلة إلى متحف العلوم", "Bilim müzesi gezisi");
const books = ({ t }: Say) => ({
  prince: { title: t("The Little Prince", "الأمير الصغير", "Küçük Prens"), sub: t("Antoine de Saint-Exupéry", "أنطوان دو سانت إكزوبيري", "Antoine de Saint-Exupéry"), cover: 0 },
  kalila: { title: t("Kalila wa Dimna", "كليلة ودمنة", "Kelile ve Dimne"), sub: t("Ibn al-Muqaffa", "ابن المقفع", "İbnü'l-Mukaffa"), cover: 1 },
  atlas: { title: t("Atlas of Egypt", "أطلس مصر", "Mısır Atlası"), sub: t("Nakhla School", "مدرسة نخلة", "Nakhla Okulu"), cover: 2 },
  alice: { title: t("Alice in Wonderland", "أليس في بلاد العجائب", "Alice Harikalar Diyarında"), sub: t("Lewis Carroll", "لويس كارول", "Lewis Carroll"), cover: 3 },
  young: { title: t("Science for Young Minds", "علوم للعقول الصغيرة", "Genç Zihinler için Bilim"), sub: t("Nakhla School", "مدرسة نخلة", "Nakhla Okulu"), cover: 1 },
});

export const SCHOOL: Samples = {
  parent_slips: (say) => {
    const { w, t, schoolDate } = say;
    const { lina, adam, rania } = people(say);
    const signed = w("slipSignedYes", { name: rania });
    return [
      {
        kind: "card",
        title: museum(say),
        sub: `${lina} · ${w("slipDue", { date: schoolDate(3) })}`,
        text: t("Grade 5 A goes with Ms. Mona and Mr. Youssef. Back by 13:00.", "يذهب الصف 5 أ مع المعلمة منى والمعلم يوسف، والعودة قبل الساعة 13:00.", "5-A sınıfı, Mona ve Youssef öğretmenlerle gidiyor. Dönüş en geç 13:00."),
        facts: [["payments", w("slipFee", { note: "E£350" })]],
        buttons: [w("slipYes"), w("slipNo")],
      },
      { kind: "card", title: t("Zoo trip", "رحلة إلى حديقة الحيوان", "Hayvanat bahçesi gezisi"), sub: `${adam} · ${schoolDate(2)}`, label: [signed, "good"] },
      { kind: "card", title: t("Photos in the school magazine", "صور في مجلة المدرسة", "Okul dergisinde fotoğraflar"), sub: lina, label: [signed, "good"] },
    ];
  },

  parent_excuses: (say) => {
    const { w, t, schoolDate } = say;
    const { lina, adam } = people(say);
    return [
      { kind: "card", title: t("Dentist appointment", "موعد لدى طبيب الأسنان", "Diş hekimi randevusu"), sub: `${adam} · ${schoolDate(3)}`, label: [w("excusePending"), "warn"] },
      {
        kind: "card",
        title: t("Flu, with a doctor's note", "إنفلونزا، مع تقرير طبي", "Grip, doktor raporu var"),
        sub: `${lina} · ${w("leaveDates", { from: schoolDate(-8), to: schoolDate(-6) })} · ${w("leaveDays", { count: 3 })}`,
        text: w("excuseSchoolNote", { note: t("Get well soon, Lina.", "نتمنى لكِ الشفاء العاجل يا لينا.", "Geçmiş olsun Lina.") }),
        label: [w("excuseAccepted"), "good"],
      },
      { kind: "card", title: t("A family wedding", "زفاف في العائلة", "Ailede düğün"), sub: `${adam} · ${schoolDate(-21)}`, label: [w("excuseAccepted"), "good"] },
      { kind: "buttons", items: [{ text: w("excuseNew"), icon: "add" }] },
    ];
  },

  parent_excuse_new: (say) => {
    const { w, t, schoolDate } = say;
    return [
      { kind: "rows", rows: [{ person: true, title: people(say).lina, sub: t("Grade 5 A", "الصف 5 أ", "5-A") }] },
      { kind: "field", label: w("excuseFirstDay"), value: schoolDate(3), icon: "calendar_month" },
      { kind: "field", label: w("excuseLastDay"), value: schoolDate(3), icon: "calendar_month" },
      { kind: "field", label: w("excuseReason"), value: t("Dentist appointment at 10:00.", "موعد لدى طبيب الأسنان الساعة 10:00.", "Saat 10:00'da diş hekimi randevusu."), tall: true },
      { kind: "buttons", items: [{ text: w("excuseAddPhoto"), icon: "photo_camera", quiet: true }, { text: w("excuseAddFile"), icon: "picture_as_pdf", quiet: true }] },
      { kind: "buttons", items: [{ text: w("excuseSend") }] },
    ];
  },

  parent_pickup: (say) => {
    const { w, t, schoolDate } = say;
    const { lina, rania } = people(say);
    return [
      { kind: "text", text: w("pickupIntro", { name: lina }) },
      {
        kind: "rows",
        rows: [
          { person: true, title: rania, sub: t("Mother", "الأم", "Anne") },
          { person: true, title: t("Khaled Haddad", "خالد حداد", "Khaled Haddad"), sub: t("Father", "الأب", "Baba") },
          { person: true, title: t("Samira Haddad", "سميرة حداد", "Samira Haddad"), sub: t("Grandmother", "الجدة", "Büyükanne") },
        ],
      },
      { kind: "buttons", items: [{ text: w("pickupAdd"), icon: "person_add", quiet: true }] },
      { kind: "title", text: w("pickupOneDay") },
      { kind: "rows", rows: [{ icon: "event", title: w("pickupNoteLine", { date: schoolDate(1), name: t("Hany Adel", "هاني عادل", "Hany Adel") }), sub: t("Uncle", "العم", "Amca") }] },
      { kind: "buttons", items: [{ text: w("pickupTell") }] },
    ];
  },

  school_checkin: ({ w, schoolDate }) => [
    { kind: "card", title: w("checkinCardTitle"), sub: w("checkinTimes", { starts: "08:00", ends: "14:00", late: "08:10" }), label: [w("checkinDoneOnTime", { time: "07:52" }), "good"], buttons: [w("checkoutButton")] },
    { kind: "title", text: w("checkinMonth") },
    {
      kind: "stats",
      items: [
        { value: "14", label: w("checkinCountPresent"), tone: "good" },
        { value: "1", label: w("checkinLate"), tone: "warn" },
        { value: "0", label: w("checkinLeftEarly") },
        { value: "0", label: w("checkinCountAbsent") },
      ],
    },
    {
      kind: "rows",
      rows: [
        { title: schoolDate(-1), end: "07:49 – 14:03" },
        { title: schoolDate(-2), end: "07:55 – 14:01" },
        { title: schoolDate(-3), sub: w("checkinLate"), end: "08:14 – 14:02" },
        { title: schoolDate(-4), end: "07:51 – 14:05" },
      ],
    },
  ],

  school_timetable: (say) => {
    const { w, schoolWeek } = say;
    const who = people(say);
    const of = subjects(say);
    const lesson = (from: string, to: string, title: string, teacher: string, room: string): SampleRow => ({ hour: [from, to], title, sub: `${teacher} · ${w("schoolRoom", { room })}` });
    return [
      { kind: "tabs", items: schoolWeek(), look: "chips" },
      {
        kind: "rows",
        rows: [
          lesson("08:00", "08:45", of.maths, who.mona, "12"),
          lesson("08:50", "09:35", of.english, who.daniel, "12"),
          lesson("09:50", "10:35", of.science, who.youssef, "21"),
          lesson("10:40", "11:25", of.arabic, who.tarek, "12"),
          lesson("11:45", "12:30", of.art, who.heba, "23"),
        ],
      },
    ];
  },

  school_homework: (say) => {
    const { w, t, schoolDate } = say;
    const of = subjects(say);
    const due = (days: number) => w("homeworkDueOn", { date: schoolDate(days) });
    return [
      { kind: "tabs", items: [w("homeworkDue"), w("homeworkDone")] },
      {
        kind: "card",
        title: t("Plant cells worksheet", "ورقة عمل: الخلية النباتية", "Çalışma kâğıdı: bitki hücresi"),
        sub: `${of.science} · ${due(1)}`,
        text: t("Label the parts of the plant cell and write one line about each.", "اكتب أسماء أجزاء الخلية النباتية وسطرًا عن كل جزء.", "Bitki hücresinin bölümlerini adlandır ve her biri için bir satır yaz."),
        buttons: [w("homeworkSend")],
      },
      {
        kind: "rows",
        rows: [
          { icon: "edit_note", title: t("My weekend in five sentences", "عطلتي في خمس جمل", "Beş cümleyle hafta sonum"), sub: `${of.english} · ${due(2)}` },
          { icon: "auto_stories", title: t("Read the story on pages 30 to 34", "قراءة القصة من صفحة 30 إلى 34", "30–34. sayfalardaki hikâyeyi oku"), sub: `${of.arabic} · ${due(3)}` },
          { icon: "calculate", title: t("Fractions: exercises 1 to 10", "الكسور: التمارين من 1 إلى 10", "Kesirler: 1–10. alıştırmalar"), sub: `${of.maths} · ${due(4)}` },
        ],
      },
    ];
  },

  school_grades: (say) => {
    const { w, t, schoolDate, schoolDay } = say;
    const of = subjects(say);
    return [
      { kind: "rows", rows: [{ icon: "description", title: w("reportCard"), sub: t("Term 1", "الفصل الأول", "1. dönem"), end: "88%" }] },
      {
        kind: "rows",
        rows: [
          { title: t("Fractions quiz", "اختبار الكسور", "Kesirler sınavı"), sub: `${of.maths} · ${schoolDate(-4)}`, end: "17/20", bar: 0.85 },
          { title: t("Unit 1 test", "اختبار الوحدة الأولى", "1. ünite sınavı"), sub: `${of.science} · ${schoolDate(-9)}`, end: "43/50", bar: 0.86 },
          { title: t("Spelling quiz", "اختبار الإملاء", "Yazım sınavı"), sub: `${of.english} · ${schoolDate(-6)}`, end: "9/10", bar: 0.9 },
          { title: t("Reading aloud", "القراءة الجهرية", "Sesli okuma"), sub: `${of.arabic} · ${schoolDate(-3)}`, end: "8/10", bar: 0.8 },
        ],
      },
      { kind: "title", text: w("gradesComing") },
      { kind: "rows", rows: [{ day: schoolDay(8), title: `${of.maths} · ${w("calendarExam")}`, sub: w("examTime", { starts: "08:30", ends: "10:00", minutes: 90 }) }] },
    ];
  },

  school_attendance: ({ w, t, schoolDate, schoolDay }) => [
    {
      kind: "stats",
      items: [
        { value: "41", label: w("attendancePresent"), tone: "good" },
        { value: "1", label: w("attendanceLate"), tone: "warn" },
        { value: "1", label: w("attendanceExcused") },
        { value: "0", label: w("attendanceAbsent") },
      ],
    },
    { kind: "bar", value: 0.95 },
    { kind: "text", text: w("attendanceSince", { date: schoolDate(-43) }) },
    {
      kind: "rows",
      rows: [
        { day: schoolDay(-5), title: w("attendanceLate"), sub: t("The bus was late.", "تأخرت الحافلة.", "Servis gecikti.") },
        { day: schoolDay(-18), title: w("attendanceExcused"), sub: t("Dentist appointment.", "موعد لدى طبيب الأسنان.", "Diş hekimi randevusu.") },
      ],
    },
  ],

  school_fees: (say) => {
    const { w, t, schoolDate } = say;
    const paid = (days: number) => w("feePaidOn", { date: schoolDate(days) });
    return [
      { kind: "figure", label: w("feesStillDue"), value: "E£350", sub: `${museum(say)} · ${w("feeDueOn", { date: schoolDate(3) })}`, button: w("feePay", { amount: "E£350" }) },
      { kind: "title", text: w("feePaid") },
      {
        kind: "rows",
        rows: [
          { icon: "receipt_long", title: t("Term 1 fees", "رسوم الفصل الأول", "1. dönem ücreti"), sub: paid(-40), end: "E£45,000" },
          { icon: "receipt_long", title: t("School bus, term 1", "حافلة المدرسة، الفصل الأول", "Okul servisi, 1. dönem"), sub: paid(-40), end: "E£6,500" },
          { icon: "receipt_long", title: t("Books and uniform", "الكتب والزي المدرسي", "Kitaplar ve üniforma"), sub: paid(-52), end: "E£3,200" },
        ],
      },
    ];
  },

  school_report_card: (say) => {
    const { w, t, schoolDate } = say;
    const of = subjects(say);
    const row = (title: string, percent: number): SampleRow => ({ title, end: `${percent}%`, bar: percent / 100 });
    return [
      { kind: "figure", label: w("reportOverall"), value: "88%", sub: `${t("Term 1", "الفصل الأول", "1. dönem")} · ${w("reportPeriod", { from: schoolDate(-60), to: schoolDate(-2) })}`, bar: 0.88 },
      { kind: "rows", rows: [row(of.maths, 85), row(of.science, 86), row(of.english, 90), row(of.arabic, 88), row(of.art, 95)] },
      { kind: "text", icon: "how_to_reg", text: w("reportAttendance", { present: 41, absent: 0, late: 1, excused: 1 }) },
    ];
  },

  school_messages: (say) => {
    const { w } = say;
    const who = people(say);
    const of = subjects(say);
    return [
      { kind: "rows", rows: [{ icon: "school", title: w("schoolMessagesOffice"), sub: w("schoolMessagesOfficeHint") }] },
      { kind: "title", text: w("schoolMessagesTeachers") },
      {
        kind: "rows",
        rows: [
          { person: true, title: who.mona, sub: `${w("schoolMessagesClassTeacher")} · ${of.maths}`, unread: 2 },
          { person: true, title: who.youssef, sub: of.science },
          { person: true, title: who.daniel, sub: of.english },
          { person: true, title: who.tarek, sub: of.arabic },
          { person: true, title: who.heba, sub: of.art },
        ],
      },
    ];
  },

  school_bus: ({ w, t }) => {
    const stop = t("Road 9, Maadi", "الطريق 9، المعادي", "Road 9, Maadi");
    return [
      { kind: "map", icon: "directions_bus" },
      { kind: "card", title: w("busEtaMinutes", { minutes: 12, stop }), sub: w("busRouteLine", { route: t("Route 1, Maadi", "الخط 1، المعادي", "1. hat, Maadi"), plate: "\u2068ن ق ص 2741\u2069" }), label: [w("busOnTheWay"), "good"] },
      { kind: "title", text: w("busStops") },
      {
        kind: "steps",
        steps: [
          { title: t("Corniche, Dar El Salam", "كورنيش دار السلام", "Korniş, Dar El Salam"), sub: "07:00", state: "done" },
          { title: t("Victoria Square", "ميدان فيكتوريا", "Victoria Meydanı"), sub: "07:10", state: "now" },
          { title: stop, sub: "07:20" },
          { title: t("Nakhla School", "مدرسة نخلة", "Nakhla Okulu"), sub: "07:45" },
        ],
      },
    ];
  },

  school_library: (say) => {
    const { w, t } = say;
    const { prince, kalila, atlas, alice, young } = books(say);
    const left = (count: number) => ({ end: w("libraryAvailable", { count }), tone: "good" as const });
    return [
      { kind: "search", text: w("librarySearchHint") },
      { kind: "tabs", look: "chips", items: [w("libraryAll"), t("Stories", "قصص", "Hikâyeler"), t("Science", "علوم", "Bilim"), t("Geography", "جغرافيا", "Coğrafya")] },
      { kind: "rows", rows: [{ ...prince, ...left(1) }, { ...kalila, ...left(3) }, { ...atlas, end: w("libraryAllOut"), tone: "warn" }, { ...alice, ...left(1) }, { ...young, end: w("libraryEbook"), tone: "brand" }] },
    ];
  },

  school_library_loans: (say) => {
    const { w, schoolDate } = say;
    const { prince, atlas, alice, kalila } = books(say);
    return [
      { kind: "title", text: w("libraryOutNow") },
      { kind: "rows", rows: [{ ...prince, sub: w("libraryDue", { date: schoolDate(6) }) }] },
      { kind: "title", text: w("libraryReservedSection") },
      { kind: "rows", rows: [{ ...atlas, sub: w("libraryHoldReady", { name: people(say).lina, date: schoolDate(3) }) }] },
      { kind: "title", text: w("libraryReturned") },
      {
        kind: "rows",
        rows: [
          { ...alice, sub: w("libraryReturnedOn", { date: schoolDate(-12) }) },
          { ...kalila, sub: w("libraryReturnedOn", { date: schoolDate(-26) }) },
        ],
      },
      { kind: "text", icon: "info", text: w("libraryLoanDays", { days: 14 }) },
    ];
  },

  school_library_book: (say) => {
    const { w, t } = say;
    const { prince } = books(say);
    return [
      { kind: "book", ...prince, facts: [w("libraryShelf", { shelf: "A3" }), w("libraryCopies", { available: 1, copies: 2 })] },
      { kind: "title", text: w("libraryAbout") },
      {
        kind: "text",
        text: t(
          "A pilot lands in the desert and meets a boy from a very small planet. A story about friendship, and about seeing with the heart.",
          "طيار يهبط في الصحراء فيلتقي فتى جاء من كوكب صغير جدًا. قصة عن الصداقة وعن الرؤية بالقلب.",
          "Bir pilot çöle iner ve çok küçük bir gezegenden gelen bir çocukla tanışır. Dostluk ve kalple görmek üzerine bir hikâye.",
        ),
      },
      { kind: "buttons", items: [{ text: w("libraryReserve") }] },
    ];
  },

  school_calendar: (say) => {
    const { w, t, month, schoolDay } = say;
    const events: [days: number, title: string, sub: string][] = [
      [2, t("Parents' evening, Grade 5", "لقاء أولياء أمور الصف الخامس", "5. sınıf veli toplantısı"), `17:00 – 19:00 · ${t("Main hall", "القاعة الرئيسية", "Ana salon")}`],
      [4, museum(say), `09:00 – 13:00 · ${t("Grade 5 A", "الصف 5 أ", "5-A")}`],
      [6, t("Sports day", "اليوم الرياضي", "Spor günü"), "08:00 – 13:00"],
    ];
    return [
      { kind: "tabs", items: [w("calendarMonth"), w("calendarList")] },
      { kind: "month", ...month(), marks: [3, 9, 14, 17, 22, 28] },
      { kind: "rows", rows: events.map(([days, title, sub]) => ({ day: schoolDay(days), title, sub })) },
    ];
  },

  school_exams: (say) => {
    const { w, schoolDay } = say;
    const of = subjects(say);
    const exam = (days: number, title: string, ends: string, minutes: number, room: string): SampleRow => ({ day: schoolDay(days), title, sub: w("examTime", { starts: "08:30", ends, minutes }), end: w("schoolRoom", { room }) });
    return [
      { kind: "tabs", items: [w("examsComing"), w("examsDone")] },
      { kind: "rows", rows: [exam(8, of.maths, "10:00", 90, "4"), exam(9, of.arabic, "10:00", 90, "4"), exam(10, of.english, "09:30", 60, "4"), exam(11, of.science, "10:00", 90, "6"), exam(12, of.art, "09:15", 45, "23")] },
    ];
  },

  school_behaviour: (say) => {
    const { w, t, schoolDate } = say;
    const { mona, daniel, heba } = people(say);
    return [
      {
        kind: "stats",
        items: [
          { value: "4", label: w("behaviourPoints") },
          { value: "3", label: w("behaviourMerits"), tone: "good" },
          { value: "1", label: w("behaviourNotes"), tone: "warn" },
        ],
      },
      {
        kind: "rows",
        rows: [
          { icon: "volunteer_activism", title: t("Helping others", "مساعدة الآخرين", "Başkalarına yardım"), sub: `${mona} · ${schoolDate(-1)}`, end: "+2", tone: "good" },
          { icon: "waving_hand", title: t("Great participation", "مشاركة ممتازة", "Derse etkin katılım"), sub: `${daniel} · ${schoolDate(-3)}`, end: "+1", tone: "good" },
          { icon: "flag", title: t("Forgot equipment", "نسيان الأدوات", "Malzeme unutma"), sub: `${mona} · ${schoolDate(-6)}`, end: "−1", tone: "warn" },
          { icon: "favorite", title: t("Kindness", "اللطف", "Nezaket"), sub: `${heba} · ${schoolDate(-8)}`, end: "+2", tone: "good" },
        ],
      },
    ];
  },

  school_reports: (say) => {
    const { w, t, schoolDate } = say;
    const { mona, lina } = people(say);
    return [
      { kind: "heading", text: t("Progress report", "تقرير التقدم", "Gelişim raporu"), sub: `${lina} · ${w("schoolReportsBy", { name: mona })} · ${w("reportsPeriod", { from: schoolDate(-12), to: schoolDate(-3) })}` },
      {
        kind: "rows",
        rows: [
          { title: t("Effort", "الاجتهاد", "Çaba"), end: w("reportsRatingOf", { value: 5 }), tone: "good" },
          { title: t("Homework", "الواجبات", "Ödevler"), sub: t("Always on time", "في موعدها دائمًا", "Her zaman zamanında") },
          { title: t("Strengths", "نقاط القوة", "Güçlü yönler"), sub: t("Explains her steps clearly and helps her classmates.", "تشرح خطواتها بوضوح وتساعد زملاءها.", "Adımlarını net anlatıyor, arkadaşlarına yardım ediyor.") },
          { title: t("Next steps", "الخطوات التالية", "Sıradaki adımlar"), sub: t("More practice with word problems.", "مزيد من التدريب على المسائل الكلامية.", "Sözlü problemlerle daha çok alıştırma.") },
        ],
      },
      { kind: "text", icon: "lock", text: w("schoolReportsParentsOnly") },
    ];
  },
};
