import { moreText } from "../i18n/every-lang";

/**
 * 131 The card messages a new store starts with, by occasion, in English,
 * Arabic (Modern Standard), Turkish and French: copied into the store's own gift
 * messages the first time the owner opens them (and served as they are
 * until then), so a new store isn't empty. They are the owner's from then
 * on: edited, hidden, reordered or deleted on Store › Gift messages.
 */

export const GIFT_OCCASION_KEYS = [
  "love",
  "birthday",
  "anniversary",
  "congratulations",
  "new_baby",
  "get_well",
  "thank_you",
  "sorry",
  "sympathy",
  "eid_ramadan",
  "mothers_day",
] as const;
export type GiftOccasionKey = (typeof GIFT_OCCASION_KEYS)[number];

type Words = { en: string; ar: string; tr: string; fr: string };

/** Each built-in occasion's name and icon (Material Symbols Rounded). */
export const GIFT_OCCASIONS: Record<GiftOccasionKey, { icon: string; name: Words }> = {
  love: { icon: "favorite", name: { en: "Love", ar: "الحب", tr: "Aşk", fr: "Amour" } },
  birthday: { icon: "cake", name: { en: "Birthday", ar: "عيد ميلاد", tr: "Doğum günü", fr: "Anniversaire" } },
  anniversary: { icon: "celebration", name: { en: "Anniversary", ar: "ذكرى سنوية", tr: "Yıl dönümü", fr: "Anniversaire de couple" } },
  congratulations: { icon: "emoji_events", name: { en: "Congratulations", ar: "تهنئة", tr: "Tebrikler", fr: "Félicitations" } },
  new_baby: { icon: "child_care", name: { en: "New baby", ar: "مولود جديد", tr: "Yeni bebek", fr: "Naissance" } },
  get_well: { icon: "healing", name: { en: "Get well", ar: "تمنيات بالشفاء", tr: "Geçmiş olsun", fr: "Bon rétablissement" } },
  thank_you: { icon: "volunteer_activism", name: { en: "Thank you", ar: "شكر", tr: "Teşekkürler", fr: "Merci" } },
  sorry: { icon: "sentiment_dissatisfied", name: { en: "Sorry", ar: "اعتذار", tr: "Özür", fr: "Pardon" } },
  sympathy: { icon: "local_florist", name: { en: "Sympathy", ar: "مواساة", tr: "Başsağlığı", fr: "Condoléances" } },
  eid_ramadan: { icon: "nights_stay", name: { en: "Eid and Ramadan", ar: "العيد ورمضان", tr: "Bayram ve Ramazan", fr: "Aïd et Ramadan" } },
  mothers_day: { icon: "family_restroom", name: { en: "Mother's Day", ar: "عيد الأم", tr: "Anneler Günü", fr: "Fête des Mères" } },
};

/**
 * 169 Yallapp's own beginnings to tap (Delivery & offers › Gifts), in each
 * language: the Leqaa demo's, and the placeholder of each language's field.
 */
export const GIFT_BEGINNINGS: readonly Words[] = [
  { en: "Happy birthday!", ar: "عيد ميلاد سعيد!", tr: "Doğum günün kutlu olsun!", fr: "Joyeux anniversaire !" },
  { en: "With all my love", ar: "مع كلِّ حبّي", tr: "Tüm sevgimle", fr: "Avec tout mon amour" },
  { en: "Congratulations!", ar: "تهانينا!", tr: "Tebrikler!", fr: "Félicitations !" },
  { en: "Get well soon", ar: "أتمنى لك الشفاء العاجل", tr: "Geçmiş olsun, çabuk iyileş", fr: "Bon rétablissement" },
  { en: "Eid Mubarak!", ar: "عيد مبارك!", tr: "Bayramın mübarek olsun!", fr: "Aïd Moubarak !" },
  { en: "Thank you", ar: "شكرًا لك", tr: "Teşekkür ederim", fr: "Merci" },
];

/** 169 Yallapp's beginnings in a language (English for one it doesn't have). */
export function giftBeginningsIn(lang: string): string[] {
  return GIFT_BEGINNINGS.map((w) => giftWord(w, lang) ?? w.en);
}

/** Yallapp's words in a language: one of the four written here, or 307 another of its languages; null for any other. */
export function giftWord(words: Words, lang: string): string | null {
  return (words as Record<string, string>)[lang] ?? moreText(words.en, lang);
}

/** The starting messages: two or three per occasion. */
export const GIFT_STARTERS: Record<GiftOccasionKey, Words[]> = {
  love: [
    {
      en: "Every day with you is my favourite day. With all my love.",
      ar: "كلُّ يومٍ معكِ هو أجمل أيامي. مع كلِّ حبّي.",
      tr: "Seninle geçen her gün en sevdiğim gün. Tüm sevgimle.",
      fr: "Chaque jour avec toi est mon jour préféré. Avec tout mon amour.",
    },
    {
      en: "Just because I love you, today and always.",
      ar: "لأنني أحبك، اليوم ودائمًا.",
      tr: "Sadece seni sevdiğim için; bugün ve her zaman.",
      fr: "Simplement parce que je t'aime, aujourd'hui et pour toujours.",
    },
    {
      en: "You make my world bloom. Thinking of you.",
      ar: "أنتِ من تجعلين عالمي يزهر. أفكّر فيكِ.",
      tr: "Dünyamı çiçeklendiren sensin. Aklım hep sende.",
      fr: "Tu fais fleurir mon monde. Je pense à toi.",
    },
  ],
  birthday: [
    {
      en: "Happy birthday! May your year be as bright as these flowers.",
      ar: "عيد ميلاد سعيد! عسى أن يكون عامك مشرقًا كهذه الزهور.",
      tr: "Doğum günün kutlu olsun! Yeni yaşın bu çiçekler kadar güzel olsun.",
      fr: "Joyeux anniversaire ! Que cette nouvelle année soit aussi éclatante que ces fleurs.",
    },
    {
      en: "Wishing you a wonderful birthday full of joy and laughter.",
      ar: "أتمنى لك عيد ميلاد رائعًا مليئًا بالفرح والضحك.",
      tr: "Neşe ve kahkaha dolu harika bir doğum günü dilerim.",
      fr: "Je te souhaite un merveilleux anniversaire, plein de joie et de rires.",
    },
    {
      en: "Another year, another reason to celebrate you. Happy birthday!",
      ar: "عامٌ جديد وسببٌ جديد للاحتفاء بك. عيد ميلاد سعيد!",
      tr: "Yeni bir yaş, seni kutlamak için yeni bir sebep. İyi ki doğdun!",
      fr: "Une année de plus, une raison de plus de te fêter. Joyeux anniversaire !",
    },
  ],
  anniversary: [
    {
      en: "Happy anniversary! Here's to many more years together.",
      ar: "ذكرى سعيدة! وإلى سنواتٍ أخرى كثيرة معًا.",
      tr: "Yıl dönümümüz kutlu olsun! Birlikte nice yıllara.",
      fr: "Joyeux anniversaire à nous deux ! Et à toutes les belles années à venir.",
    },
    {
      en: "Thank you for every year by my side. I would choose you again.",
      ar: "شكرًا لكل عامٍ قضيته بجانبي. سأختارك من جديد.",
      tr: "Yanımda geçirdiğin her yıl için teşekkürler. Yine seni seçerdim.",
      fr: "Merci pour chaque année à mes côtés. Je te choisirais encore.",
    },
  ],
  congratulations: [
    {
      en: "Congratulations! You worked for this, and you deserve it.",
      ar: "تهانينا! لقد اجتهدت من أجل هذا وأنت تستحقه.",
      tr: "Tebrikler! Bunun için çok çalıştın ve sonuna kadar hak ettin.",
      fr: "Félicitations ! Tu as travaillé pour y arriver, et tu le mérites.",
    },
    {
      en: "So proud of you. Wishing you every success ahead.",
      ar: "فخورون بك جدًا. نتمنى لك كل النجاح في ما هو آت.",
      tr: "Seninle gurur duyuyoruz. Bundan sonrası için de bol başarılar.",
      fr: "Si fiers de toi. Beaucoup de réussite pour la suite.",
    },
  ],
  new_baby: [
    {
      en: "Welcome to the world, little one! Congratulations to the happy family.",
      ar: "أهلًا بك في الدنيا أيها الصغير! تهانينا للعائلة السعيدة.",
      tr: "Dünyaya hoş geldin minik! Mutlu aileyi tebrik ederiz.",
      fr: "Bienvenue au monde, petit trésor ! Félicitations à toute la famille.",
    },
    {
      en: "Congratulations on your new arrival. May your home be filled with joy.",
      ar: "مبارك المولود الجديد، عسى أن يملأ الفرح بيتكم.",
      tr: "Yeni bebeğiniz hayırlı olsun. Eviniz neşeyle dolsun.",
      fr: "Félicitations pour cette naissance. Que votre maison soit remplie de joie.",
    },
  ],
  get_well: [
    {
      en: "Get well soon. Sending you warm wishes and lots of rest.",
      ar: "سلامتك، مع أطيب الأمنيات بالشفاء العاجل والراحة.",
      tr: "Geçmiş olsun. Sıcak dileklerimle, bol bol dinlen.",
      fr: "Bon rétablissement. Repose-toi bien, toutes mes pensées t'accompagnent.",
    },
    {
      en: "Thinking of you and hoping you feel better every day.",
      ar: "أفكّر فيك وأتمنى أن تكون أفضل في كل يوم.",
      tr: "Aklım sende, her gün daha iyi hissetmeni diliyorum.",
      fr: "Je pense à toi et j'espère que tu te sens mieux chaque jour.",
    },
  ],
  thank_you: [
    {
      en: "Thank you, from the bottom of my heart.",
      ar: "شكرًا لك من أعماق قلبي.",
      tr: "Tüm kalbimle teşekkür ederim.",
      fr: "Merci, du fond du cœur.",
    },
    {
      en: "A small thank you for your big kindness.",
      ar: "شكرٌ صغير على لطفك الكبير.",
      tr: "Büyük iyiliğin için küçük bir teşekkür.",
      fr: "Un petit merci pour ta grande gentillesse.",
    },
  ],
  sorry: [
    {
      en: "I'm sorry. I hope these flowers say what words cannot.",
      ar: "أنا آسف. أرجو أن تقول هذه الزهور ما تعجز عنه الكلمات.",
      tr: "Özür dilerim. Umarım bu çiçekler kelimelerin anlatamadığını anlatır.",
      fr: "Pardon. J'espère que ces fleurs diront ce que les mots ne savent pas dire.",
    },
    {
      en: "Forgive me? You mean the world to me.",
      ar: "هل تسامحني؟ أنت تعني لي الكثير.",
      tr: "Beni affeder misin? Benim için çok değerlisin.",
      fr: "Tu me pardonnes ? Tu comptes tellement pour moi.",
    },
  ],
  sympathy: [
    {
      en: "With deepest sympathy. We are thinking of you and your family.",
      ar: "مع خالص المواساة. نحن نفكّر فيكم وفي عائلتكم.",
      tr: "Başınız sağ olsun. Sizi ve ailenizi düşünüyoruz.",
      fr: "Avec nos sincères condoléances. Nos pensées vous accompagnent, vous et votre famille.",
    },
    {
      en: "May fond memories bring you comfort and peace.",
      ar: "عسى أن تمنحكم الذكريات الطيبة السكينة والسلوى.",
      tr: "Güzel anılar size huzur ve teselli versin.",
      fr: "Que les beaux souvenirs vous apportent réconfort et sérénité.",
    },
  ],
  eid_ramadan: [
    {
      en: "Eid Mubarak! Wishing you and your family joy and blessings.",
      ar: "عيد مبارك! أتمنى لك ولعائلتك الفرح والبركة.",
      tr: "Bayramınız mübarek olsun! Size ve ailenize mutluluk ve bereket dilerim.",
      fr: "Aïd Moubarak ! Joie et bénédictions à vous et à votre famille.",
    },
    {
      en: "Ramadan Kareem. May this month bring you peace and light.",
      ar: "رمضان كريم، عسى أن يحمل لك هذا الشهر السكينة والنور.",
      tr: "Hayırlı Ramazanlar. Bu ay size huzur ve aydınlık getirsin.",
      fr: "Ramadan Karim. Que ce mois vous apporte paix et lumière.",
    },
  ],
  mothers_day: [
    {
      en: "Happy Mother's Day to the one who taught me what love is.",
      ar: "عيد أم سعيد لمن علّمتني معنى الحب.",
      tr: "Bana sevgiyi öğreten kişiye: Anneler Günün kutlu olsun.",
      fr: "Bonne fête à celle qui m'a appris ce qu'est l'amour.",
    },
    {
      en: "For everything you do, every day. Thank you, Mum.",
      ar: "على كل ما تفعلينه في كل يوم، شكرًا يا أمي.",
      tr: "Her gün yaptığın her şey için teşekkürler anneciğim.",
      fr: "Pour tout ce que tu fais, chaque jour. Merci, maman.",
    },
  ],
};
