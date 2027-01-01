/** 326 The admin's menu on the phone, as the website's sidebar has it (lib/admin/menu.ts). */
export const ADMIN_GROUPS = [
  { id: "overview", label: ["Overview", "نظرة عامة", "Genel bakış"] },
  { id: "clients", label: ["Clients and apps", "العملاء والتطبيقات", "Müşteriler ve uygulamalar"] },
  { id: "market", label: ["Studio Market", "سوق الاستوديو", "Studio Market"] },
  { id: "money", label: ["Money", "الأموال", "Para"] },
  { id: "content", label: ["Content", "المحتوى", "İçerik"] },
  { id: "seo", label: ["SEO", "الظهور في محركات البحث", "SEO"] },
  { id: "platform", label: ["Platform", "المنصة", "Platform"] },
  { id: "settings", label: ["Settings", "الإعدادات", "Ayarlar"] },
] as const satisfies readonly { id: string; label: readonly [string, string, string] }[];
