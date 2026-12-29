/**
 * 307 One English word of Studio's in two senses ("Home", the tab and the
 * house) has two Arabic words: a translation by its English alone would be
 * wrong for one of them. By the English and the Arabic beside it; every
 * other word is found by its English (./index.ts).
 */
export const SENSES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "Home|المنزل": { fr: "Domicile", de: "Zuhause", es: "Casa", hi: "घर", ur: "گھر", ru: "Дом", uk: "Дім", zh: "家", ko: "집", ja: "自宅" },
  "Office|المكتب المنزلي": { fr: "Bureau", de: "Arbeitszimmer", es: "Despacho", hi: "होम ऑफ़िस", ur: "ہوم آفس", ru: "Кабинет", uk: "Кабінет", zh: "书房", ko: "서재", ja: "書斎" },
  "Pickup|الاستلام": { fr: "Retrait", de: "Abholung", es: "Recogida", hi: "पिकअप", ur: "پک اپ", ru: "Получение", uk: "Отримання", zh: "取件", ko: "픽업", ja: "受け取り" },
  "Pickup|نقطة الركوب": { fr: "Départ", de: "Abholort", es: "Recogida", hi: "पिकअप", ur: "پک اپ", ru: "Посадка", uk: "Посадка", zh: "上车点", ko: "승차 위치", ja: "乗車地" },
  "Pickup|نقطة الانطلاق": { fr: "Départ", de: "Abholort", es: "Recogida", hi: "पिकअप", ur: "پک اپ", ru: "Посадка", uk: "Посадка", zh: "上车点", ko: "승차 위치", ja: "乗車地" },
  "Evening|سهرة": { fr: "Soirée", de: "Abendmode", es: "Fiesta", hi: "पार्टी वियर", ur: "پارٹی وئیر", ru: "Вечернее", uk: "Вечірнє", zh: "晚装", ko: "이브닝", ja: "イブニング" },
  "Evening|السهرة": { fr: "Soirée", de: "Abendmode", es: "Fiesta", hi: "पार्टी वियर", ur: "پارٹی وئیر", ru: "Вечернее", uk: "Вечірнє", zh: "晚装", ko: "이브닝", ja: "イブニング" },
  "Evening|المساء": { fr: "Soir", de: "Abend", es: "Noche", hi: "शाम", ur: "شام", ru: "Вечер", uk: "Вечір", zh: "晚间", ko: "저녁", ja: "夜" },
  "Bag|حقيبة": { fr: "Sac", de: "Tasche", es: "Bolso", hi: "बैग", ur: "بیگ", ru: "Сумка", uk: "Сумка", zh: "包", ko: "가방", ja: "バッグ" },
  "Apply|طبّقي": { fr: "Appliquer", de: "Auftragen", es: "Aplicar", hi: "लगाएँ", ur: "لگائیں", ru: "Нанесите", uk: "Нанесіть", zh: "涂抹", ko: "바르기", ja: "塗る" },
  "Apply|قدّم الطلب": { fr: "Postuler", de: "Bewerben", es: "Solicitar plaza", hi: "आवेदन करें", ur: "درخواست دیں", ru: "Подать заявку", uk: "Подати заявку", zh: "申请", ko: "지원하기", ja: "応募する" },
};

/** The word in `lang` for this sense of the English; null when the English has only one. */
export function senseOf(english: string, arabic: string | null | undefined, lang: string): string | null {
  return (arabic ? SENSES[`${english.trim()}|${arabic.trim()}`]?.[lang] : undefined) ?? null;
}
