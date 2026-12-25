/**
 * 130.20–130.29 The app's own words on the premium system screens Studio's
 * canvas draws (components/studio/premium-chrome.tsx), as the app says them
 * (mobile/lib/l10n/app_*.arb: Arabic in Modern Standard Arabic), in the
 * language being edited, with the sample person and entries the drawings
 * show (the editor has no one signed in).
 */
export interface ChromeWords {
  account: string;
  settings: string;
  notifications: string;
  editProfile: string;
  search: string;
  sampleName: string;
  samplePhone: string;
  edit: string;
  /** 295.10 The settings' groups, and the three choices of the appearance. */
  display: string;
  appearance: string;
  modes: [system: string, light: string, dark: string];
  security: string;
  /** The registered devices, `{device}` and `{date}` filled in, and the page that changes the password. */
  devicesNote: string;
  thisDevice: string;
  lastUsed: string;
  passwordIntro: string;
  passwordFields: [current: string, next: string, again: string];
  /** The account's first group: the person's own entries. */
  accountAndApp: string;
  rows: Record<"notifications" | "language" | "settings" | "help" | "privacy" | "terms" | "devices" | "password" | "deleteAccount" | "logOut", string>;
  languageName: string;
  fullName: string;
  phone: string;
  email: string;
  save: string;
  today: string;
  /** 258 C Settings' cards and the notifications' groups. */
  cards: { language: string; appearance: string; notifications: string; light: string; dark: string; auto: string; version: string; newer: string; earlier: string; english: string; arabic: string; alerts: Record<"new_lessons" | "announcements" | "daily_reminder", string> };
  earlier: string;
  emptyTitle: string;
  emptyText: string;
}

const EN: ChromeWords = {
  account: "Account",
  settings: "Settings",
  notifications: "Notifications",
  editProfile: "Edit profile",
  search: "Search",
  sampleName: "Sara Demir",
  samplePhone: "+90 532 123 45 67",
  edit: "Edit",
  display: "Display",
  appearance: "Appearance",
  modes: ["System", "Light", "Dark"],
  security: "Security",
  devicesNote: "You can use this account on as many devices as you like.",
  thisDevice: "{device} (this device)",
  lastUsed: "Last used {date}",
  passwordIntro: "Use at least 8 characters. Your other phones will be signed out.",
  passwordFields: ["Current password", "New password", "Type the password again"],
  accountAndApp: "Account & app",
  rows: { notifications: "Notifications", language: "Language", settings: "Settings", help: "Help & support", privacy: "Privacy Policy", terms: "Terms & Conditions", devices: "Registered devices", password: "Change password", deleteAccount: "Delete account", logOut: "Log out" },
  languageName: "English",
  fullName: "Full name",
  phone: "Phone number",
  email: "Email",
  save: "Save",
  cards: { language: "Language", appearance: "Appearance", notifications: "Notifications", light: "Light", dark: "Dark", auto: "Auto", version: "Version 1.0.0", newer: "New", earlier: "Earlier", english: "English", arabic: "العربية", alerts: { new_lessons: "New lessons", announcements: "Announcements", daily_reminder: "Daily reminder" } },
  today: "Today",
  earlier: "Earlier",
  emptyTitle: "Nothing here yet",
  emptyText: "What you add shows here.",
};

const AR: ChromeWords = {
  account: "الحساب",
  settings: "الإعدادات",
  notifications: "الإشعارات",
  editProfile: "تعديل الملف الشخصي",
  search: "بحث",
  sampleName: "سارة دمير",
  samplePhone: "+90 532 123 45 67",
  edit: "تعديل",
  display: "العرض",
  appearance: "المظهر",
  modes: ["النظام", "فاتح", "داكن"],
  security: "الأمان",
  devicesNote: "يمكنك استخدام هذا الحساب على أي عدد من الأجهزة.",
  thisDevice: "{device} (هذا الجهاز)",
  lastUsed: "آخر استخدام {date}",
  passwordIntro: "استخدم 8 أحرف على الأقل. سيُسجَّل الخروج من هواتفك الأخرى.",
  passwordFields: ["كلمة المرور الحالية", "كلمة المرور الجديدة", "أعد كتابة كلمة المرور"],
  accountAndApp: "الحساب والتطبيق",
  rows: { notifications: "الإشعارات", language: "اللغة", settings: "الإعدادات", help: "المساعدة والدعم", privacy: "سياسة الخصوصية", terms: "الشروط والأحكام", devices: "الأجهزة المسجّلة", password: "تغيير كلمة المرور", deleteAccount: "حذف الحساب", logOut: "تسجيل الخروج" },
  languageName: "العربية",
  fullName: "الاسم الكامل",
  phone: "رقم الهاتف",
  email: "البريد الإلكتروني",
  save: "حفظ",
  cards: { language: "اللغة", appearance: "المظهر", notifications: "الإشعارات", light: "فاتح", dark: "داكن", auto: "تلقائي", version: "الإصدار 1.0.0", newer: "جديد", earlier: "سابقًا", english: "English", arabic: "العربية", alerts: { new_lessons: "دروس جديدة", announcements: "الإعلانات", daily_reminder: "التذكير اليومي" } },
  today: "اليوم",
  earlier: "سابقًا",
  emptyTitle: "لا يوجد شيء هنا بعد",
  emptyText: "ما تضيفه يظهر هنا.",
};

const TR: ChromeWords = {
  account: "Hesap",
  settings: "Ayarlar",
  notifications: "Bildirimler",
  editProfile: "Profili düzenle",
  search: "Ara",
  sampleName: "Sara Demir",
  samplePhone: "+90 532 123 45 67",
  edit: "Düzenle",
  display: "Görünüm",
  appearance: "Tema",
  modes: ["Sistem", "Açık", "Koyu"],
  security: "Güvenlik",
  devicesNote: "Bu hesabı istediğiniz kadar cihazda kullanabilirsiniz.",
  thisDevice: "{device} (bu cihaz)",
  lastUsed: "Son kullanım {date}",
  passwordIntro: "En az 8 karakter kullanın. Diğer telefonlarınızda oturum kapatılacak.",
  passwordFields: ["Mevcut şifre", "Yeni şifre", "Şifreyi tekrar yazın"],
  accountAndApp: "Hesap ve uygulama",
  rows: { notifications: "Bildirimler", language: "Dil", settings: "Ayarlar", help: "Yardım ve destek", privacy: "Gizlilik Politikası", terms: "Şartlar ve Koşullar", devices: "Kayıtlı cihazlar", password: "Şifreyi değiştir", deleteAccount: "Hesabı sil", logOut: "Çıkış yap" },
  languageName: "Türkçe",
  fullName: "Ad soyad",
  phone: "Telefon numarası",
  email: "E-posta",
  save: "Kaydet",
  cards: { language: "Dil", appearance: "Görünüm", notifications: "Bildirimler", light: "Açık", dark: "Koyu", auto: "Otomatik", version: "Sürüm 1.0.0", newer: "Yeni", earlier: "Daha önce", english: "English", arabic: "العربية", alerts: { new_lessons: "Yeni dersler", announcements: "Duyurular", daily_reminder: "Günlük hatırlatma" } },
  today: "Bugün",
  earlier: "Daha önce",
  emptyTitle: "Burada henüz bir şey yok",
  emptyText: "Eklediğiniz her şey burada görünür.",
};

/** The words in `lang` (another language: English). */
export function chromeWords(lang: string): ChromeWords {
  return lang === "ar" ? AR : lang === "tr" ? TR : EN;
}
