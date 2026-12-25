import type { SampleRow, SampleTone } from "../../studio/screen-sample";
import type { Samples, Say } from "./words";

/** 295.13 A university's screens (110.9), for a student of computer science in their second year. */
const courses = ({ t }: Say) => ({
  structures: t("Data structures", "هياكل البيانات", "Veri yapıları"),
  algebra: t("Linear algebra", "الجبر الخطي", "Doğrusal cebir"),
  writing: t("Technical writing", "الكتابة التقنية", "Teknik yazım"),
  statistics: t("Statistics", "الإحصاء", "İstatistik"),
  databases: t("Databases", "قواعد البيانات", "Veritabanları"),
  systems: t("Operating systems", "نظم التشغيل", "İşletim sistemleri"),
  programming: t("Programming 1", "البرمجة 1", "Programlama 1"),
  calculus: t("Calculus", "التفاضل والتكامل", "Kalkülüs"),
});

const TOTALS = { earned: 48, required: 132 };

export const UNIVERSITY: Samples = {
  uni_registration: (say) => {
    const { w } = say;
    const of = courses(say);
    const credits = (n: number, code: string) => `${code} · ${w("uniCredits", { credits: n })}`;
    return [
      { kind: "text", icon: "fact_check", text: w("uniCreditsRange", { taken: 13, min: 12, max: 18 }) },
      { kind: "bar", value: 13 / 18 },
      { kind: "title", text: w("uniMySections") },
      {
        kind: "rows",
        rows: [
          { icon: "check_circle", title: of.structures, sub: credits(4, "CS 201") },
          { icon: "check_circle", title: of.algebra, sub: credits(3, "MATH 203") },
          { icon: "check_circle", title: of.writing, sub: credits(2, "ENG 210") },
          { icon: "check_circle", title: of.databases, sub: credits(4, "CS 230") },
        ],
      },
      { kind: "title", text: w("uniOffered") },
      {
        kind: "rows",
        rows: [
          { title: of.statistics, sub: credits(3, "STAT 220"), end: w("uniSeatsLeft", { count: 12 }), tone: "good" },
          { title: of.systems, sub: credits(4, "CS 240"), end: w("uniSeatsLeft", { count: 0 }), tone: "warn" },
        ],
      },
      { kind: "buttons", items: [{ text: w("uniSubmit") }] },
    ];
  },

  uni_timetable: (say) => {
    const { w, t, schoolWeek } = say;
    const of = courses(say);
    const salma = t("Dr. Salma Nasser", "د. سلمى ناصر", "Dr. Salma Nasser");
    const omar = t("Dr. Omar Farouk", "د. عمر فاروق", "Dr. Omar Farouk");
    const lecture = (from: string, to: string, title: string, who: string, room: string): SampleRow => ({ hour: [from, to], title, sub: `${who} · ${w("schoolRoom", { room })}` });
    return [
      { kind: "tabs", items: schoolWeek(), look: "chips" },
      { kind: "rows", rows: [lecture("09:00", "10:30", of.structures, salma, "B 204"), lecture("11:00", "12:30", of.algebra, omar, "A 110"), lecture("14:00", "15:00", of.writing, t("Hannah Clarke", "هانا كلارك", "Hannah Clarke"), "C 07"), lecture("15:30", "17:00", of.databases, salma, "Lab 2")] },
    ];
  },

  uni_results: (say) => {
    const { w } = say;
    const of = courses(say);
    const result = (title: string, credits: number, end: string): SampleRow => ({ title, sub: w("uniCredits", { credits }), end });
    return [
      { kind: "figure", label: w("uniCumulative"), value: "3.42", sub: w("uniCreditsOf", TOTALS), bar: TOTALS.earned / TOTALS.required },
      { kind: "title", text: w("uniTermGpa", { gpa: "3.60" }) },
      { kind: "rows", rows: [result(of.programming, 4, "A"), result(of.calculus, 4, "B+"), result(of.statistics, 3, "A−"), result(of.writing, 2, "A")] },
    ];
  },

  uni_transcript: (say) => {
    const { w } = say;
    const of = courses(say);
    const result = (title: string, code: string, end: string): SampleRow => ({ title, sub: code, end });
    return [
      { kind: "figure", label: w("uniCumulative"), value: "3.42", sub: w("uniCreditsOf", TOTALS), button: w("uniOpenPdf") },
      { kind: "title", text: w("uniYear", { year: 1 }), end: w("uniTermGpa", { gpa: "3.31" }) },
      { kind: "rows", rows: [result(of.programming, "CS 101", "A"), result(of.calculus, "MATH 101", "B+")] },
      { kind: "title", text: w("uniYear", { year: 2 }), end: w("uniTermGpa", { gpa: "3.60" }) },
      { kind: "rows", rows: [result(of.structures, "CS 201", "A−"), result(of.algebra, "MATH 203", "A")] },
    ];
  },

  uni_plan: (say) => {
    const { w } = say;
    const of = courses(say);
    const done: [string, SampleTone] = [w("uniPlanDone"), "good"];
    const now: [string, SampleTone] = [w("uniPlanInProgress"), "brand"];
    const course = (title: string, credits: number, state?: [string, SampleTone]): SampleRow => ({ title, sub: w("uniCredits", { credits }), end: state?.[0] ?? w("uniPlanLeft"), ...(state ? { tone: state[1] } : {}) });
    return [
      { kind: "text", icon: "school", text: w("uniPlanCredits", { done: 48, inProgress: 13, left: 71, required: 132 }) },
      { kind: "bar", value: 48 / 132 },
      { kind: "title", text: w("uniYear", { year: 1 }) },
      { kind: "rows", rows: [course(of.programming, 4, done), course(of.calculus, 4, done)] },
      { kind: "title", text: w("uniYear", { year: 2 }) },
      { kind: "rows", rows: [course(of.structures, 4, now), course(of.algebra, 3, now), course(of.systems, 4), { ...course(of.statistics, 3), sub: `${w("uniCredits", { credits: 3 })} · ${w("uniElective")}` }] },
    ];
  },
};
