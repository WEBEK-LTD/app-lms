import type { CustomerLang } from "../i18n/customer-lang";
import { moreDemoWords } from "../i18n/more/demo";
import { MORE_LANGS, type MoreLang } from "../i18n/more/languages";
import { productWords } from "../catalog/product-langs";
import type { ProductTranslation } from "../data/shop-features-types";
import type { ProductDetails, ProductSpec } from "../data/types";
import { choiceWordsIn } from "./choice-words";
import { factWordsIn } from "./fact-words";
import { FRENCH_PRODUCTS } from "./french";
import { PRODUCT_DESCRIPTIONS } from "./product-descriptions";

/**
 * 224 The demo shops' products named in Arabic and Turkish too (the
 * product's `translations`, 212), by SKU, so a demo app read in Arabic or
 * Turkish shows its products in that language: Ghurza's (crochet),
 * Velours's (cosmetics), 223 Lujain's (clothes) and Toota's (kids' clothes).
 * A kit without names keeps its English names. 304.7 Their French is in
 * ./french.ts.
 */
export type ProductNames = Readonly<Record<string, { ar: string; tr: string }>>;

/**
 * The product's `translations` from its names, and 228.7 its description in
 * Arabic and Turkish too (./product-descriptions.ts) and its choices' words
 * (./choice-words.ts, from `choices`: its variations and option groups);
 * none without names.
 */
export function namedTranslations(names: ProductNames | undefined, sku: string, choices: ChoiceSource = {}): NamedTranslations | null {
  const n = names?.[sku];
  if (!n) return null;
  const d = PRODUCT_DESCRIPTIONS[sku];
  // 228.7 Its choices' names and values too ("Colour" → "اللون", "Sand" → "رملي"), and its facts', lines' and specs' words.
  const words = productWords(choices);
  const facts = factTexts(choices);
  const lang = (l: Exclude<CustomerLang, "en">, name: string, description: string | undefined) => {
    const w = { ...choiceWordsIn(words, l), ...factWordsIn(facts, l) };
    return { name, ...(description ? { description } : {}), ...(Object.keys(w).length ? { words: w } : {}) };
  };
  const fr = FRENCH_PRODUCTS[sku];
  return { ar: lang("ar", n.ar, d?.ar), tr: lang("tr", n.tr, d?.tr), ...(fr ? { fr: lang("fr", fr.name, fr.description) } : {}) };
}

type Named = ProductTranslation & { name: string };
type NamedTranslations = { ar: Named; tr: Named } & { [L in "fr" | MoreLang]?: Named };

/** The same for a demo's product, 307 in the languages after French too; not for an owner's own shop started like it. */
export function demoTranslations(demo: boolean, names: ProductNames | undefined, sku: string, choices: ChoiceSource = {}): NamedTranslations | null {
  const named = namedTranslations(names, sku, choices);
  if (!named || !demo) return named;
  return { ...named, ...moreTranslations(sku, choices) };
}

/** 307 A demo product's words in the languages after French, by its SKU. */
export function moreTranslations(sku: string, choices: ChoiceSource): { [L in MoreLang]?: Named } {
  const [words, facts] = [productWords(choices), factTexts(choices)];
  return Object.fromEntries(
    MORE_LANGS.flatMap((l) => {
      const own = moreDemoWords(l).products[sku];
      if (!own) return [];
      const w = { ...choiceWordsIn(words, l), ...factWordsIn(facts, l) };
      return [[l, { ...own, ...(Object.keys(w).length ? { words: w } : {}) }]];
    }),
  );
}

/** What a product's words are made of: its variations' attributes and its option groups, its details and its specs. */
type ChoiceSource = Parameters<typeof productWords>[0] & { details?: ProductDetails | null; specs?: readonly ProductSpec[] | null };

/** Its facts' names and values (its brand left as it is), its details' lines (not its ingredients: their names are international) and its specs' values. */
function factTexts(p: ChoiceSource): string[] {
  const out: string[] = [];
  for (const f of p.details?.facts ?? []) out.push(f.name, ...(f.name === "Brand" || f.name === "Brands" ? [] : [f.value]));
  for (const i of p.details?.info ?? []) if (i.kind !== "ingredients") out.push(i.text);
  for (const x of p.specs ?? []) out.push(x.value);
  return out;
}

export const CROCHET_PRODUCT_NAMES: ProductNames = {
  "CR-101": { ar: "كارديغان دفا", tr: "Dafa hırka" },
  "CR-102": { ar: "كنزة غابة الإسكندنافية", tr: "Ghaba İskandinav kazak" },
  "CR-103": { ar: "كنزة رمال الوافل", tr: "Rimal waffle kazak" },
  "CR-104": { ar: "كارديغان حكاية السميك", tr: "Hekaya kalın hırka" },
  "CR-111": { ar: "وشاح قرفة المضلّع", tr: "Qirfa fitilli atkı" },
  "CR-112": { ar: "وشاح ليالي بالأهداب", tr: "Layali saçaklı atkı" },
  "CR-121": { ar: "قبعة بُن بكرة الفرو", tr: "Bunn ponponlu bere" },
  "CR-122": { ar: "قبعة ثلج الواسعة", tr: "Talj bol bere" },
  "CR-131": { ar: "جوارب مدفأة المخطّطة", tr: "Mudfi'a çizgili çorap" },
  "CR-132": { ar: "قفازات حضن", tr: "Hodn eldiven" },
  "CR-133": { ar: "خفّ شتاء الإسكندنافي", tr: "Shita İskandinav patik" },
  "CR-201": { ar: "طقم أغطية زيتون", tr: "Zaytoon şal seti" },
  "CR-202": { ar: "بطانية الغرزة السميكة", tr: "Kalın ilmek battaniye" },
  "CR-203": { ar: "بطانية غيم للرضّع", tr: "Ghaim bebek battaniyesi" },
  "CR-301": { ar: "دبدوب بندق", tr: "Bundu oyuncak ayı" },
  "CR-311": { ar: "أرنب جزرة", tr: "Jazara tavşan" },
  "CR-321": { ar: "أقزام الشتاء، طقم من ثلاثة", tr: "Kış cüceleri, üçlü set" },
  "CR-322": { ar: "رجل الثلج ثلج", tr: "Thalj kardan adam" },
  "CR-401": { ar: "قبعة ساحل الرافيا للشمس", tr: "Sahil rafya güneş şapkası" },
  "CR-402": { ar: "قبعة رافيا بلونين", tr: "İki renkli rafya şapka" },
  "CR-411": { ar: "حقيبة سوق السلّة", tr: "Souk sepet çanta" },
  "CR-501": { ar: "غطاءا أكواب، قطعتان", tr: "Kupa kılıfı, ikili" },
  "CR-502": { ar: "غطاء وسادة بغرزة الوافل", tr: "Waffle kırlent kılıfı" },
  "CR-601": { ar: "خيط قطن مصري، 100 غ", tr: "Mısır pamuğu ip, 100 g" },
  "CR-602": { ar: "خيط قطن، خمس كرات", tr: "Pamuk ip, beşli paket" },
  "CR-611": { ar: "صوف ميرينو، 50 غ", tr: "Merinos yünü, 50 g" },
  "CR-612": { ar: "صوف سميك، 200 غ", tr: "Kalın yün, 200 g" },
  "CR-621": { ar: "رافيا طبيعية، 100 غ", tr: "Doğal rafya, 100 g" },
  "CR-631": { ar: "إبر وصنانير خشبية", tr: "Ahşap şiş ve tığlar" },
  "CR-632": { ar: "خيوط خياطة، عشرة ألوان", tr: "Dikiş ipliği, on renk" },
  "CR-633": { ar: "أزرار خشبية، 30 قطعة", tr: "Ahşap düğmeler, 30 adet" },
  "CR-641": { ar: "عُدّة الوشاح للمبتدئات", tr: "Atkı başlangıç kiti" },
  "CR-642": { ar: "عُدّة دبدوب الأميغورومي", tr: "Amigurumi ayı kiti" },
  "CR-701": { ar: "أساسيات الكروشيه للمبتدئات", tr: "Yeni başlayanlara tığ işi" },
  "CR-702": { ar: "دمى الأميغورومي", tr: "Amigurumi oyuncaklar" },
  "CR-703": { ar: "بطانية سميكة في يوم", tr: "Bir günde kalın battaniye" },
  "CR-901": { ar: "تغليف هدية مع بطاقة بخط اليد", tr: "El yazısı kartlı hediye paketi" },
};

export const BEAUTY_PRODUCT_NAMES: ProductNames = {
  "BT-101": { ar: "سيروم فيتامين C للإشراق", tr: "Aydınlatıcı C vitamini serumu" },
  "BT-102": { ar: "كريم الترطيب العميق", tr: "Yoğun nemlendirici krem" },
  "BT-103": { ar: "سيروم النياسيناميد والزنك", tr: "Niasinamid ve çinko serumu" },
  "BT-104": { ar: "كريم السيراميد لحاجز البشرة", tr: "Seramidli bariyer kremi" },
  "BT-105": { ar: "زيت السكوالان النقي للوجه", tr: "Saf skualan yüz yağı" },
  "BT-106": { ar: "بلسم جوز الهند المنظّف", tr: "Hindistan cevizli temizleme balmı" },
  "BT-107": { ar: "صابونة الشوفان المنظّفة اللطيفة", tr: "Yulaflı nazik temizleme sabunu" },
  "BT-108": { ar: "واقي شمس يومي شفاف SPF 50+", tr: "Şeffaf günlük güneş kremi SPF 50+" },
  "BT-109": { ar: "سيروم حمض الهيالورونيك", tr: "Hyalüronik asit serumu" },
  "BT-110": { ar: "زيت الورد للوجه", tr: "Gül yüz yağı" },
  "BT-111": { ar: "سيروم الريتينول الليلي 0.3%", tr: "%0,3 retinol gece serumu" },
  "BT-112": { ar: "مرطّب جل خفيف", tr: "Hafif jel nemlendirici" },
  "BT-201": { ar: "كريم أساس كوشن مخملي SPF 25", tr: "Kadife kuşon fondöten SPF 25" },
  "BT-202": { ar: "بلسم الورد للشفاه والخدود", tr: "Gül dudak ve yanak balmı" },
  "BT-203": { ar: "بلسم شفاه ملوّن", tr: "Renkli dudak balmı" },
  "BT-204": { ar: "طلاء أظافر جل", tr: "Jel oje" },
  "BT-205": { ar: "أحمر شفاه مخملي مطفي", tr: "Kadife mat ruj" },
  "BT-206": { ar: "باليت ظلال غروب الورد", tr: "Gül gün batımı far paleti" },
  "BT-207": { ar: "باليت الظلال الدخانية", tr: "Dumanlı far paleti" },
  "BT-208": { ar: "باليت الظلال النود", tr: "Nude far paleti" },
  "BT-209": { ar: "فرشاة كابوكي للبودرة", tr: "Kabuki pudra fırçası" },
  "BT-210": { ar: "أحمر خدود مضغوط", tr: "Sıkıştırılmış allık" },
  "BT-211": { ar: "قلم آيلاينر سائل", tr: "Mürekkep eyeliner kalemi" },
  "BT-212": { ar: "بلسم شفاه حريري", tr: "İpeksi dudak balmı stick" },
  "BT-301": { ar: "عطر الوردة المخملية", tr: "Kadife gül eau de parfum" },
  "BT-302": { ar: "عطر البتلات", tr: "Petal eau de parfum" },
  "BT-303": { ar: "أعواد بخور العود", tr: "Ud tütsü çubukları" },
  "BT-304": { ar: "شمعة معطّرة بالعنبر", tr: "Amber kokulu mum" },
  "BT-305": { ar: "شمعة التين والأرز", tr: "İncir ve sedir mumu" },
  "BT-401": { ar: "ثنائي أملاح الاستحمام المعدنية", tr: "Mineralli banyo tuzu ikilisi" },
  "BT-402": { ar: "صابون زيت الزيتون المصنوع يدويًا", tr: "El yapımı zeytinyağlı sabun" },
  "BT-403": { ar: "صابون اللافندر للسبا", tr: "Lavantalı spa sabunu" },
  "BT-404": { ar: "طقم طقوس السبا", tr: "Spa ritüeli seti" },
  "BT-405": { ar: "طقم كرة الاستحمام والمنشفة", tr: "Banyo bombası ve havlu seti" },
  "BT-501": { ar: "زيت الأرغان للشعر", tr: "Argan saç yağı" },
  "BT-502": { ar: "شامبو وبلسم الإصلاح", tr: "Onarıcı şampuan ve saç kremi" },
  "BT-503": { ar: "سيروم مهدّئ لفروة الرأس", tr: "Yatıştırıcı saç derisi serumu" },
  "BT-504": { ar: "زيت اللحية", tr: "Sakal yağı" },
  "BT-505": { ar: "كريم الحلاقة", tr: "Tıraş kremi" },
  "BT-701": { ar: "طقم فرش البشرة", tr: "Ten fırçası seti" },
  "BT-601": { ar: "روتين الصباح للبشرة المختلطة", tr: "Karma cilt için sabah rutini" },
  "BT-602": { ar: "روتين المساء للبشرة الجافة", tr: "Kuru cilt için akşam rutini" },
  "BT-603": { ar: "روتين البشرة الصافية للبشرة الدهنية", tr: "Yağlı cilt için arınma rutini" },
  "BT-604": { ar: "روتين التهدئة للبشرة الحساسة", tr: "Hassas cilt için yatıştırıcı rutin" },
};

// 225 Rukn's (furniture) and Sakan's (home decor) products in Arabic and Turkish.
export const FURNITURE_PRODUCT_NAMES: ProductNames = {
  "FU-101": { ar: "كنبة نجد الجلدية، 3 مقاعد", tr: "Najd deri kanepe, 3 kişilik" },
  "FU-102": { ar: "كرسي نجد بذراعين", tr: "Najd berjer" },
  "FU-103": { ar: "طاولة قهوة نجد", tr: "Najd orta sehpa" },
  "FU-104": { ar: "كنبة سدير، 3 مقاعد", tr: "Sadeer kanepe, 3 kişilik" },
  "FU-105": { ar: "كنبة مدى المعيارية", tr: "Mada modüler kanepe" },
  "FU-106": { ar: "كنبة ليالي المخملية", tr: "Layali kadife kanepe" },
  "FU-107": { ar: "كنبة سكون لشخصين", tr: "Sakoon ikili koltuk" },
  "FU-108": { ar: "كرسي ريم بذراعين", tr: "Reem berjer" },
  "FU-109": { ar: "كرسي هدوء للاسترخاء", tr: "Hudoo dinlenme koltuğu" },
  "FU-110": { ar: "كرسي واحة بظهر عالٍ", tr: "Waha kulaklı berjer" },
  "FU-111": { ar: "طاولة قمر الجانبية", tr: "Qamar yan sehpa" },
  "FU-112": { ar: "وحدة تلفاز أفق المعلّقة", tr: "Ufuq asma TV ünitesi" },
  "FU-201": { ar: "سرير غيم المنجّد", tr: "Ghaim döşemeli yatak" },
  "FU-202": { ar: "سرير دفا من الجوز مع مقعد", tr: "Dafa ceviz yatak ve bank" },
  "FU-203": { ar: "سرير ندى", tr: "Nada yatak" },
  "FU-204": { ar: "سرير سدو بظهر من السنديان", tr: "Sadu meşe başlıklı yatak" },
  "FU-205": { ar: "سرير منصّة من السنديان", tr: "Meşe platform yatak" },
  "FU-211": { ar: "خزانة مرسى بأبواب منزلقة", tr: "Marsa sürgülü gardırop" },
  "FU-212": { ar: "خزانة سنديان، 3 أبواب", tr: "Meşe gardırop, 3 kapaklı" },
  "FU-221": { ar: "طاولة سرير همسة", tr: "Hamsa komodin" },
  "FU-301": { ar: "طاولة طعام ديوان، 8 مقاعد", tr: "Diwan yemek masası, 8 kişilik" },
  "FU-302": { ar: "طاولة بدر الريفية", tr: "Bidr rustik masa" },
  "FU-303": { ar: "طاولة حلقة المستديرة", tr: "Halaqa yuvarlak masa" },
  "FU-304": { ar: "طقم طعام نقطة لشخصين", tr: "Nuqta iki kişilik yemek takımı" },
  "FU-311": { ar: "كرسي طعام نقطة", tr: "Nuqta yemek sandalyesi" },
  "FU-312": { ar: "كرسي ديوان المنجّد", tr: "Diwan döşemeli sandalye" },
  "FU-313": { ar: "كرسي صفّة من الجوز", tr: "Saffa ceviz sandalye" },
  "FU-401": { ar: "مكتب سطر", tr: "Satr çalışma masası" },
  "FU-402": { ar: "مكتب سنديان", tr: "Maktab meşe çalışma masası" },
  "FU-411": { ar: "كرسي مكتب سطر", tr: "Satr çalışma sandalyesi" },
  "FU-501": { ar: "كرسي ظلال من الخوص", tr: "Dhilal hasır berjer" },
  "FU-502": { ar: "جلسة مجلس الخارجية", tr: "Majlis bahçe oturma grubu" },
  "FU-503": { ar: "كرسي واحة من الروطان", tr: "Waha rattan sandalye" },
  "FU-504": { ar: "كرسي أديرونداك", tr: "Adirondack sandalye" },
  "FU-505": { ar: "كرسيّا الشرنقة من الخوص، زوج", tr: "Koza hasır sandalye, çift" },
  "FU-511": { ar: "طقم طعام الشرفة، 6 مقاعد", tr: "Teras yemek takımı, 6 kişilik" },
  "FU-512": { ar: "طقم بيسترو من الروطان", tr: "Rattan bistro takımı" },
  "FU-901": { ar: "تركيب احترافي", tr: "Profesyonel kurulum" },
  "FU-902": { ar: "إزالة الأثاث القديم", tr: "Eski mobilyanın kaldırılması" },
};

export const DECOR_PRODUCT_NAMES: ProductNames = {
  "DC-101": { ar: "أوركيد في أصيص خزفي أبيض", tr: "Beyaz seramik saksıda orkide" },
  "DC-102": { ar: "طاولة طعام بلان", tr: "Blanc yemek masası" },
  "DC-103": { ar: "كرسي طعام نورد", tr: "Nord yemek sandalyesi" },
  "DC-201": { ar: "كرسي ريم بذراعين", tr: "Reem berjer" },
  "DC-202": { ar: "كرسي هدوء للاسترخاء", tr: "Hudoo dinlenme koltuğu" },
  "DC-203": { ar: "كرسي مخملي مُبطَّن بالأزرار", tr: "Kapitone kadife berjer" },
  "DC-210": { ar: "مزهرية خزفية مضلّعة", tr: "Fitilli seramik vazo" },
  "DC-211": { ar: "مزهرية وردية مع عشب البامباس", tr: "Pampaslı pudra vazo" },
  "DC-212": { ar: "مزهريتان على صينية سنديان", tr: "Meşe tepside ikiz vazo" },
  "DC-214": { ar: "مزهرية زهرة مطفأة", tr: "Mat tek çiçek vazosu" },
  "DC-215": { ar: "إبريق من البورسلين الأبيض", tr: "Beyaz porselen sürahi" },
  "DC-216": { ar: "قوارير خضراء مزجّجة", tr: "Adaçayı sırlı şişe vazolar" },
  "DC-217": { ar: "مزهرية زهرة وردية", tr: "Gül rengi tek çiçek vazosu" },
  "DC-220": { ar: "غطاءا وسادة بنقش الموج، زوج", tr: "Dalga desenli kırlent kılıfı, çift" },
  "DC-221": { ar: "غطاءا وسادة بالمربعات، زوج", tr: "Kareli kırlent kılıfı, çift" },
  "DC-301": { ar: "طقم مفارش سرير من الكتّان المغسول", tr: "Yıkanmış keten nevresim takımı" },
  "DC-302": { ar: "مصباح مكتب نوّار", tr: "Nawwar masa lambası" },
  "DC-303": { ar: "مرآة باروك ذهبية", tr: "Barok altın ayna" },
  "DC-304": { ar: "مرآة مستديرة بحزام جلدي", tr: "Deri askılı yuvarlak ayna" },
  "DC-401": { ar: "أوعية خزفية منقوشة، طقم من ثلاثة", tr: "Desenli seramik kâseler, üçlü set" },
  "DC-403": { ar: "أطباق بيضاء بحواف مموّجة، طقم من أربعة", tr: "Dalgalı kenarlı beyaz tabaklar, dörtlü set" },
  "DC-404": { ar: "مصباح قمر المعلّق بالمكرمية", tr: "Qamar makrome sarkıt lamba" },
  "DC-405": { ar: "مصباح معلّق مكعّب من الكتّان", tr: "Küp keten sarkıt lamba" },
  "DC-406": { ar: "كرسي فيورد من السنديان", tr: "Fjord meşe sandalye" },
  "DC-501": { ar: "مصباح أرضي ضحى", tr: "Duha lambader" },
  "DC-502": { ar: "طاولة جانبية من جذع خشبي", tr: "Kütük yan sehpa" },
  "DC-503": { ar: "طاولة قهوة لامعة", tr: "Parlak orta sehpa" },
  "DC-504": { ar: "خزانة مسك بستة أدراج", tr: "Misk altı çekmeceli şifonyer" },
  "DC-601": { ar: "صبّار في سلّة منسوجة", tr: "Örgü sepette aloe" },
  "DC-602": { ar: "مزهرية زجاجية لإكثار النبات", tr: "Cam çoğaltma vazosu" },
  "DC-603": { ar: "حديقة زجاجية معلّقة", tr: "Asma cam teraryum" },
  "DC-604": { ar: "أغصان صفصاف مجففة في زجاج", tr: "Camda kuru söğüt dalları" },
  "DC-701": { ar: "فانوس نحاسي هندسي", tr: "Geometrik pirinç fener" },
  "DC-702": { ar: "طقم عشاء الحصاد من الخزف الحجري", tr: "Hasat taş seramik yemek takımı" },
  "DC-801": { ar: "ثلاث مزهريات زهرة في علبة هدية", tr: "Hediye kutusunda üçlü tek çiçek vazosu" },
  "DC-901": { ar: "تغليف هدية مع بطاقة", tr: "Kartlı hediye paketi" },
};

/** 227 Madar's (electronics): the brand and model as they are, what the device is in Arabic and Turkish. */
export const ELECTRONICS_PRODUCT_NAMES: ProductNames = {
  "EL-101": { ar: "جوال ZENRA X1 Pro", tr: "ZENRA X1 Pro telefon" },
  "EL-102": { ar: "جوال ZENRA X1", tr: "ZENRA X1 telefon" },
  "EL-103": { ar: "جوال VELLO Edge", tr: "VELLO Edge telefon" },
  "EL-104": { ar: "جوال VELLO Lite 5G", tr: "VELLO Lite 5G telefon" },
  "EL-201": { ar: "حاسوب محمول ARCLINE Air 14", tr: "ARCLINE Air 14 dizüstü" },
  "EL-202": { ar: "حاسوب محمول ARCLINE Pro 16", tr: "ARCLINE Pro 16 dizüstü" },
  "EL-203": { ar: "حاسوب محمول ARCLINE Pro 14", tr: "ARCLINE Pro 14 dizüstü" },
  "EL-204": { ar: "حاسوب محمول ARCLINE Night 15", tr: "ARCLINE Night 15 dizüstü" },
  "EL-205": { ar: "حاسوب محمول ARCLINE Slate 13", tr: "ARCLINE Slate 13 dizüstü" },
  "EL-301": { ar: "جهاز لوحي VELLO Tab 11 Pro", tr: "VELLO Tab 11 Pro tablet" },
  "EL-302": { ar: "جهاز لوحي VELLO Tab Air", tr: "VELLO Tab Air tablet" },
  "EL-311": { ar: "ساعة KOVA S3 مقاس 45 مم", tr: "KOVA S3 saat, 45 mm" },
  "EL-312": { ar: "ساعة KOVA S3 مقاس 41 مم", tr: "KOVA S3 saat, 41 mm" },
  "EL-313": { ar: "ساعة KOVA S3 الخلوية", tr: "KOVA S3 Cellular saat" },
  "EL-401": { ar: "شاشة LUMORA OLED C5", tr: "LUMORA OLED C5 televizyon" },
  "EL-501": { ar: "سماعة AUREL Studio بعزل الضوضاء", tr: "AUREL Studio ANC kulaklık" },
  "EL-502": { ar: "سماعة AUREL Heritage", tr: "AUREL Heritage kulaklık" },
  "EL-503": { ar: "سماعة AUREL One", tr: "AUREL One kulaklık" },
  "EL-504": { ar: "سماعة AUREL Studio Pro", tr: "AUREL Studio Pro kulaklık" },
  "EL-511": { ar: "سماعات أذن AUREL Buds Pro", tr: "AUREL Buds Pro kulak içi kulaklık" },
  "EL-512": { ar: "سماعات أذن AUREL Buds Air", tr: "AUREL Buds Air kulak içi kulaklık" },
  "EL-601": { ar: "كاميرا RYOKU R7 بدون مرآة", tr: "RYOKU R7 aynasız fotoğraf makinesi" },
  "EL-602": { ar: "عدسة RYOKU مقاس 35 مم f/1.4", tr: "RYOKU 35 mm f/1.4 objektif" },
  "EL-603": { ar: "عدسة RYOKU مقاس 24–70 مم f/2.8", tr: "RYOKU 24–70 mm f/2.8 objektif" },
  "EL-604": { ar: "عدسة RYOKU مقاس 50 مم f/1.8", tr: "RYOKU 50 mm f/1.8 objektif" },
  "EL-611": { ar: "طائرة تصوير RYOKU Mini 4", tr: "RYOKU Mini 4 drone" },
  "EL-612": { ar: "طائرة تصوير RYOKU Air 3", tr: "RYOKU Air 3 drone" },
  "EL-701": { ar: "ذراع تحكم KOVA Pulse", tr: "KOVA Pulse oyun kumandası" },
  "EL-702": { ar: "ذراع تحكم KOVA Pulse Edge", tr: "KOVA Pulse Edge oyun kumandası" },
  "EL-711": { ar: "نظارة واقع افتراضي VELLO Vision", tr: "VELLO Vision VR gözlük" },
  "EL-801": { ar: "آلة إسبريسو أوتوماتيكية HAUSEN Barista", tr: "HAUSEN Barista otomatik espresso makinesi" },
  "EL-802": { ar: "غسالة HAUSEN بالبخار سعة 10 كغ", tr: "HAUSEN 10 kg buharlı çamaşır makinesi" },
  "EL-803": { ar: "ميكروويف HAUSEN متعدد الوظائف", tr: "HAUSEN kombi mikrodalga" },
  "EL-804": { ar: "فرن HAUSEN مدمج", tr: "HAUSEN ankastre fırın" },
  "EL-811": { ar: "كاميرا منزلية KOVA Home Cam 360", tr: "KOVA Home Cam 360 ev kamerası" },
  "EL-901": { ar: "لوحة مفاتيح ARCLINE لاسلكية نحيفة", tr: "ARCLINE ince kablosuz klavye" },
  "EL-902": { ar: "لوحة مفاتيح KOVA Glow بإضاءة RGB", tr: "KOVA Glow RGB klavye" },
  "EL-911": { ar: "قرص ARCLINE SSD محمول", tr: "ARCLINE taşınabilir SSD" },
};

/** 227 Nawah's (computers and gaming): the brand and model as they are, what the part is in Arabic and Turkish. */
export const COMPUTERS_PRODUCT_NAMES: ProductNames = {
  "PC-101": { ar: "حاسوب محمول Ofuq 16 Pro", tr: "Ofuq 16 Pro dizüstü" },
  "PC-102": { ar: "حاسوب ألعاب محمول Vanta Blade 15", tr: "Vanta Blade 15 oyun dizüstüsü" },
  "PC-103": { ar: "حاسوب ألعاب محمول Kestrel GX 17", tr: "Kestrel GX 17 oyun dizüstüsü" },
  "PC-111": { ar: "حاسوب محمول Ofuq 14 Air", tr: "Ofuq 14 Air dizüstü" },
  "PC-112": { ar: "حاسوب محمول Lumen Slate 13", tr: "Lumen Slate 13 dizüstü" },
  "PC-113": { ar: "حاسوب محمول Orbit Book 14", tr: "Orbit Book 14 dizüstü" },
  "PC-121": { ar: "حاسوب Nawah Studio 16 للمبدعين", tr: "Nawah Studio 16 dizüstü" },
  "PC-122": { ar: "حاسوب Lumen Pro 15 Creator للمبدعين", tr: "Lumen Pro 15 Creator dizüstü" },
  "PC-123": { ar: "حاسوب Orbit Canvas 14 بشاشة لمس", tr: "Orbit Canvas 14 dizüstü" },
  "PC-201": { ar: "تجميعة Nawah Arena بدقة 1440p", tr: "Nawah Arena 1440p sistem" },
  "PC-202": { ar: "تجميعة Nawah Core بدقة 1080p", tr: "Nawah Core 1080p sistem" },
  "PC-203": { ar: "تجميعة Nawah Apex بدقة 4K", tr: "Nawah Apex 4K sistem" },
  "PC-211": { ar: "محطة عمل Nawah Studio", tr: "Nawah Studio iş istasyonu" },
  "PC-301": { ar: "شاشة Lumen Studio مقاس 27″ بدقة 5K", tr: "Lumen 27″ 5K Studio monitör" },
  "PC-302": { ar: "شاشة Vanta منحنية مقاس 32″ بتردد 165 هرتز", tr: "Vanta 32″ kavisli 165 Hz monitör" },
  "PC-303": { ar: "شاشة Orbit مقاس 27″ بدقة QHD وتردد 240 هرتز", tr: "Orbit 27″ QHD 240 Hz monitör" },
  "PC-401": { ar: "معالج Nawah N7 بـ12 نواة", tr: "Nawah N7 12 çekirdekli işlemci" },
  "PC-402": { ar: "معالج Nawah N5 بـ8 أنوية", tr: "Nawah N5 8 çekirdekli işlemci" },
  "PC-403": { ar: "معالج Kestrel K9 بـ16 نواة", tr: "Kestrel K9 16 çekirdekli işlemci" },
  "PC-411": { ar: "لوحة أم Orbit X-Arc بمقاس ATX", tr: "Orbit X-Arc ATX anakart" },
  "PC-412": { ar: "لوحة أم Orbit B-Lite بمقاس Micro-ATX", tr: "Orbit B-Lite Micro-ATX anakart" },
  "PC-413": { ar: "لوحة أم Vanta Z18 Pro بمقاس ATX", tr: "Vanta Z18 Pro ATX anakart" },
  "PC-421": { ar: "طقم ذاكرة Nawah Swift سعة 32 غيغابايت DDR5-6000", tr: "Nawah Swift 32 GB DDR5-6000 bellek kiti" },
  "PC-422": { ar: "طقم ذاكرة Kestrel سعة 32 غيغابايت DDR4-3600", tr: "Kestrel 32 GB DDR4-3600 bellek kiti" },
  "PC-423": { ar: "ذاكرة Flux للحواسيب المحمولة سعة 16 غيغابايت DDR5-5600", tr: "Flux 16 GB DDR5-5600 dizüstü belleği" },
  "PC-431": { ar: "بطاقة رسوميات GX 470 سعة 12 غيغابايت", tr: "GX 470 12 GB ekran kartı" },
  "PC-432": { ar: "بطاقة رسوميات GX 490 سعة 16 غيغابايت", tr: "GX 490 16 GB ekran kartı" },
  "PC-441": { ar: "قرص Archive SSD محمول سعة 2 تيرابايت", tr: "Archive 2 TB taşınabilir SSD" },
  "PC-442": { ar: "قرص Nawah NVMe Gen4 سعة 2 تيرابايت", tr: "Nawah 2 TB NVMe Gen4 SSD" },
  "PC-443": { ar: "طقم وحدات تخزين Orbit للجيب", tr: "Orbit cep sürücü seti" },
  "PC-451": { ar: "مبرّد هواء Tayyar Pro", tr: "Tayyar Pro hava soğutucu" },
  "PC-461": { ar: "مزوّد طاقة Nawah بقدرة 550 واط Bronze", tr: "Nawah 550 W Bronze güç kaynağı" },
  "PC-462": { ar: "مزوّد طاقة Nawah بقدرة 750 واط Gold", tr: "Nawah 750 W Gold güç kaynağı" },
  "PC-463": { ar: "مزوّد طاقة Nawah بقدرة 1000 واط Platinum", tr: "Nawah 1000 W Platinum güç kaynağı" },
  "PC-471": { ar: "صندوق Orbit Air بمقاس ATX", tr: "Orbit Air ATX kasa" },
  "PC-472": { ar: "صندوق Orbit Mini بمقاس Micro-ATX", tr: "Orbit Mini Micro-ATX kasa" },
  "PC-501": { ar: "لوحة مفاتيح Vanta ميكانيكية بإضاءة RGB", tr: "Vanta mekanik RGB klavye" },
  "PC-502": { ar: "لوحة مفاتيح Vanta Low لاسلكية", tr: "Vanta Low kablosuz klavye" },
  "PC-503": { ar: "لوحة مفاتيح Kestrel TKL للمحترفين", tr: "Kestrel TKL profesyonel klavye" },
  "PC-504": { ar: "لوحة مفاتيح Kestrel بإضاءة خلفية", tr: "Kestrel arkadan aydınlatmalı klavye" },
  "PC-511": { ar: "فأرة Orbit Ergo", tr: "Orbit Ergo fare" },
  "PC-601": { ar: "سماعة رأس Orbit Studio", tr: "Orbit Studio kulaklık" },
  "PC-602": { ar: "سماعة Orbit لاسلكية بعزل الضوضاء", tr: "Orbit ANC kablosuz kulaklık" },
  "PC-603": { ar: "سماعة ألعاب Kestrel للمحترفين", tr: "Kestrel profesyonel oyun kulaklığı" },
  "PC-611": { ar: "ميكروفون بث Echo", tr: "Echo yayın mikrofonu" },
  "PC-701": { ar: "ذراع تحكم Madar للمحترفين", tr: "Madar profesyonel oyun kumandası" },
  "PC-702": { ar: "طقم ذراعي تحكم Madar Duo", tr: "Madar Duo ikili kumanda paketi" },
  "PC-711": { ar: "عصا ألعاب قتال Arcade", tr: "Arcade dövüş çubuğu" },
};

/** 223 Lujain's (clothes) products. */
export const CLOTHES_PRODUCT_NAMES: ProductNames = {
  "CL-101": { ar: "فستان قميص مخطّط", tr: "Çizgili gömlek elbise" },
  "CL-107": { ar: "فستان منقّط بقصّة A", tr: "Puantiyeli A kesim elbise" },
  "CL-104": { ar: "فستان ماكسي كريمي بطبقات", tr: "Krem katlı maksi elbise" },
  "CL-110": { ar: "الفستان الأسود القصير", tr: "Küçük siyah elbise" },
  "CL-102": { ar: "فستان ميدي أحمر بفتحة أمامية", tr: "Önden yırtmaçlı kırmızı midi elbise" },
  "CL-103": { ar: "فستان ميدي جملي ملفوف", tr: "Deve tüyü kruvaze midi elbise" },
  "CL-108": { ar: "فستان كنزة أسود محبوك", tr: "Siyah triko kazak elbise" },
  "CL-109": { ar: "أفرول قصير بنقشة الزهور", tr: "Çiçek desenli tulum şort" },
  "CL-111": { ar: "فستان محبوك رملي", tr: "Kum rengi triko elbise" },
  "CL-106": { ar: "فستان بأعلى مخملي عنابي", tr: "Bordo kadife üstlü elbise" },
  "CL-201": { ar: "عباءة الغروب السوداء", tr: "Gün batımı siyah abaya" },
  "CL-202": { ar: "عباءة سوداء مفتوحة من الأمام", tr: "Önü açık siyah abaya" },
  "CL-203": { ar: "عباءة كيمونو مزهّرة", tr: "Çiçekli kimono abaya" },
  "CL-301": { ar: "جاكيت زيتي بأزرار", tr: "Düğmeli zeytin yeşili ceket" },
  "CL-302": { ar: "ترنش وردي بحزام", tr: "Kemerli pembe trençkot" },
  "CL-303": { ar: "معطف صوف بني", tr: "Kahverengi yün kaban" },
  "CL-304": { ar: "جاكيت جملي بفرو صناعي", tr: "Deve tüyü suni kürk ceket" },
  "CL-305": { ar: "معطف تيدي برتقالي", tr: "Turuncu peluş kaban" },
  "CL-306": { ar: "معطف صوف أسود", tr: "Siyah yün kaban" },
  "CL-307": { ar: "معطف طويل داكن", tr: "Uzun koyu palto" },
  "CL-308": { ar: "جاكيت بومبر مطبوع", tr: "Desenli bomber ceket" },
  "CL-401": { ar: "توب أسود برقبة هالتر", tr: "Siyah halter bluz" },
  "CL-402": { ar: "توب برقبة دانتيل", tr: "Dantel yakalı bluz" },
  "CL-403": { ar: "بلوزة كريمية بكشكش", tr: "Fırfırlı krem bluz" },
  "CL-404": { ar: "توب أسود مضلّع", tr: "Siyah fitilli bluz" },
  "CL-405": { ar: "كنزة فليس كريمية", tr: "Krem polar kazak" },
  "CL-406": { ar: "قميص فانيلا كاروهات", tr: "Ekose flanel gömlek" },
  "CL-407": { ar: "توب بلا أكمام مضلّع بسحّاب", tr: "Fermuarlı fitilli atlet" },
  "CL-501": { ar: "جينز واسع الساق", tr: "Bol paça kot pantolon" },
  "CL-502": { ar: "جينز أزرق كلاسيكي", tr: "Klasik mavi kot pantolon" },
  "CL-601": { ar: "صندل نود بحزام الكاحل", tr: "Bilekten bantlı nude sandalet" },
  "CL-602": { ar: "كعب أسود بأحزمة", tr: "Siyah bantlı topuklu" },
  "CL-603": { ar: "حذاء أحمر لامع بكعب", tr: "Kırmızı rugan stiletto" },
  "CL-604": { ar: "حذاء رياضي جلد أبيض", tr: "Beyaz deri spor ayakkabı" },
  "CL-605": { ar: "حذاء رياضي قماشي منخفض", tr: "Kanvas alçak spor ayakkabı" },
  "CL-701": { ar: "حقيبة يد جلد سوداء", tr: "Siyah deri el çantası" },
  "CL-702": { ar: "حقيبة كتف مزهّرة", tr: "Çiçekli omuz çantası" },
  "CL-703": { ar: "حقيبة سهرة لامعة", tr: "Rugan portföy çanta" },
  "CL-704": { ar: "حقيبة جلد بنية", tr: "Kahverengi deri postacı çanta" },
  "CL-705": { ar: "حقيبة ظهر صغيرة كريمية", tr: "Krem mini sırt çantası" },
  "CL-801": { ar: "نظارة شمسية سوداء مستديرة", tr: "Yuvarlak siyah güneş gözlüğü" },
  "CL-802": { ar: "نظارة شمسية بإطار صدفي", tr: "Kaplumbağa desenli güneş gözlüğü" },
  "CL-803": { ar: "خاتم ذهب وردي", tr: "Rose gold yüzük" },
  "CL-804": { ar: "قلادة بسلسلة رفيعة", tr: "İnce zincir kolye" },
  "CL-805": { ar: "أساور متراكبة", tr: "Kat kat bilezikler" },
  "CL-806": { ar: "سلسلة يد ذهبية", tr: "Altın el zinciri" },
};

/** 223 Toota's (kids' clothes) products. */
export const KIDS_PRODUCT_NAMES: ProductNames = {
  "KD-306": { ar: "كنزة ميرينو بأزرار خشبية", tr: "Ahşap düğmeli merinos kazak" },
  "KD-201": { ar: "فستان قطني بطبقات", tr: "Katlı pamuklu elbise" },
  "KD-307": { ar: "معطف مطر بقبعة", tr: "Kapüşonlu yağmurluk" },
  "KD-101": { ar: "طقم مواليد عضوي، 3 قطع", tr: "Organik yenidoğan seti, 3 parça" },
  "KD-302": { ar: "جاكيت كاروهات مبطّن", tr: "Ekose şişme ceket" },
  "KD-205": { ar: "كارديغان كريمي بضفائر", tr: "Krem saç örgülü hırka" },
  "KD-208": { ar: "روب حمّام قطني بقبعة", tr: "Kapüşonlu havlu bornoz" },
  "KD-203": { ar: "بيجامة وردية مخطّطة", tr: "Pembe çizgili pijama" },
  "KD-103": { ar: "بودي مطبوع وقبعة شمس", tr: "Desenli body ve güneş şapkası" },
  "KD-204": { ar: "معطف شتوي مخملي", tr: "Kadife kışlık kaban" },
  "KD-301": { ar: "هودي فليس رمادي", tr: "Gri polar kapüşonlu" },
  "KD-207": { ar: "فستان لعب صيفي", tr: "Yazlık oyun elbisesi" },
  "KD-104": { ar: "لباس نوم مخطّط", tr: "Çizgili uyku tulumu" },
  "KD-303": { ar: "جاكيت جينز", tr: "Kot ceket" },
  "KD-304": { ar: "قميص فانيلا كاروهات", tr: "Ekose flanel gömlek" },
  "KD-305": { ar: "أفرول جينز ناعم", tr: "Yumuşak kot salopet" },
  "KD-105": { ar: "بطانية أطفال محبوكة", tr: "Örgü bebek battaniyesi" },
  "KD-106": { ar: "أقمطة موسلين، قطعتان", tr: "Müslin kundak, ikili paket" },
  "KD-107": { ar: "بنطال محبوك بقدمين", tr: "Patikli örgü tayt" },
  "KD-108": { ar: "رومبر ناعم للرضّع", tr: "Yumuşak bebek tulumu" },
  "KD-202": { ar: "فستان حفلات أبيض", tr: "Beyaz parti elbisesi" },
  "KD-401": { ar: "حذاء رياضي لامع", tr: "Simli spor ayakkabı" },
  "KD-402": { ar: "حذاء قماشي للخطوات الأولى", tr: "İlk adım kanvas ayakkabı" },
  "KD-403": { ar: "خفّ منزلي بشكل أرنب", tr: "Tavşanlı ev terliği" },
  "KD-501": { ar: "قبعة صوف بكرة", tr: "Ponponlu yün bere" },
  "KD-502": { ar: "قبعة محبوكة خضراء", tr: "Yeşil örgü bere" },
  "KD-503": { ar: "قبعة شمس من القش", tr: "Hasır güneş şapkası" },
  "KD-504": { ar: "جوارب صوف مخطّطة، 3 أزواج", tr: "Çizgili yün çorap, üçlü paket" },
  "KD-505": { ar: "جوارب طويلة مخطّطة، زوجان", tr: "Çizgili külotlu çorap, ikili paket" },
  "KD-506": { ar: "قفازات محبوكة", tr: "Örgü eldiven" },
  "KD-601": { ar: "صندوق هدية المولود الأول", tr: "İlk yenidoğan hediye kutusu" },
  "KD-602": { ar: "صندوق الترحيب الوردي بالمولود", tr: "Pembe hoş geldin bebek kutusu" },
  "KD-603": { ar: "صندوق هدية الشتاء الدافئ", tr: "Sıcacık kış hediye kutusu" },
  "KD-604": { ar: "دبدوب بكنزة محبوكة", tr: "Örgü kazaklı oyuncak ayı" },
  "KD-701": { ar: "طقم العطلة: جاكيت كاروهات وقبعة وأفرول", tr: "Hafta sonu seti: ekose ceket, bere ve salopet" },
  "KD-702": { ar: "طقم الحفلة: فستان بطبقات وجوارب طويلة", tr: "Parti seti: katlı elbise ve külotlu çorap" },
  "KD-703": { ar: "طقم العيد: فستان أبيض وفيونكة شعر", tr: "Bayram seti: beyaz elbise ve saç fiyonku" },
  "KD-704": { ar: "طقم العودة إلى البيت، 5 قطع", tr: "Eve dönüş seti, 5 parça" },
  "KD-705": { ar: "طقم المدرسة: كنزة وقميص", tr: "Okul günü seti: kazak ve gömlek" },
  "KD-901": { ar: "تغليف الهدية", tr: "Hediye paketi" },
  "KD-902": { ar: "بطاقة تهنئة", tr: "Tebrik kartı" },
};

/** 226 Toot's toys and add-ons (lib/demo/toys.ts), their names in Arabic and Turkish. */
export const TOYS_PRODUCT_NAMES: ProductNames = {
  "TY-301": { ar: "أرنب زهر من الكتان", tr: "Zahr keten tavşan" },
  "TY-302": { ar: "دبدوب لولو الكلاسيكي، 40 سم", tr: "Lulu klasik ayı, 40 cm" },
  "TY-305": { ar: "دبدوب بكنزة زرقاء", tr: "Mavi kazaklı ayıcık" },
  "TY-303": { ar: "دبدوب بندق بفيونكة، 30 سم", tr: "Fiyonklu fındık ayı, 30 cm" },
  "TY-306": { ar: "دبدوب العناق الكبير، رفيق النوم", tr: "Büyük sarılma ayısı, uyku arkadaşı" },
  "TY-304": { ar: "رجل الثلج ثلوج المحبوك", tr: "Thalouj örgü kardan adam" },
  "TY-101": { ar: "عائلة الغابة، شخصيات خشبية", tr: "Orman ailesi ahşap figürler" },
  "TY-102": { ar: "مكعبات قوس قزح الخشبية، 48 قطعة", tr: "Gökkuşağı ahşap bloklar, 48 parça" },
  "TY-103": { ar: "مجموعة فرز أرنوب", tr: "Arnoub tavşan ayırma seti" },
  "TY-104": { ar: "طائرة سِرب الخشبية", tr: "Sirb ahşap uçak" },
  "TY-105": { ar: "برج المهندس الصغير، 36 قطعة", tr: "Küçük mimar kulesi, 36 parça" },
  "TY-201": { ar: "مجموعة بناء موج، 620 قطعة", tr: "Mawj yapı seti, 620 parça" },
  "TY-202": { ar: "علبة مكعبات كبيرة، 1,000 قطعة", tr: "Büyük yapı kutusu, 1.000 parça" },
  "TY-401": { ar: "طاولة زهر عائلية من خشب الجوز", tr: "Aile tavlası, ceviz" },
  "TY-402": { ar: "شطرنج الفرسان", tr: "Şövalyeler satranç takımı" },
  "TY-106": { ar: "أختام حروف خشبية، 56 حرفًا", tr: "Ahşap harf damgaları, 56 harf" },
  "TY-403": { ar: "علبة ألعاب النرد", tr: "Zar oyunları kutusu" },
  "TY-501": { ar: "تلسكوب مدار للمبتدئين", tr: "Madar başlangıç teleskobu" },
  "TY-502": { ar: "مجسّم الكرة الأرضية أطلس", tr: "Atlas küre" },
  "TY-503": { ar: "بوصلة المستكشف النحاسية", tr: "Pirinç kâşif pusulası" },
  "TY-504": { ar: "عُدّة المستكشف", tr: "Kâşif seti" },
  "TY-601": { ar: "أقلام تلوين طيف، 24 لونًا", tr: "Tayf boya kalemleri, 24 renk" },
  "TY-602": { ar: "عُدّة فن الخرز", tr: "Boncuk sanatı seti" },
  "TY-603": { ar: "يوكوليلي نغم للمبتدئين", tr: "Nagham başlangıç ukulelesi" },
  "TY-701": { ar: "طائرة ورقية بألوان قوس قزح", tr: "Gökkuşağı uçurtma" },
  "TY-702": { ar: "مجموعة عصا الفقاعات العملاقة", tr: "Dev köpük çubuğu seti" },
  "TY-703": { ar: "كرة قدم جلدية كلاسيكية، مقاس 3", tr: "Klasik deri futbol topu, 3 numara" },
  "TY-704": { ar: "درّاجة حمراء بثلاث عجلات", tr: "Kırmızı üç tekerlekli bisiklet" },
  "TY-705": { ar: "خيمة لعب قطنية", tr: "Pamuklu oyun çadırı" },
  "TY-801": { ar: "معلّقة المهد غيمة، محبوكة يدويًا", tr: "Ghaima beşik dönencesi, el örgüsü" },
  "TY-802": { ar: "متاهة الخرز الدوّارة", tr: "Boncuklu labirent" },
  "TY-901": { ar: "صندوق هدية المولود، 4 قطع", tr: "Yenidoğan hediye kutusu, 4 parça" },
  "TY-902": { ar: "صندوق عيد ميلاد المستكشف الصغير", tr: "Küçük kâşif doğum günü kutusu" },
  "TY-903": { ar: "صندوق عيد ميلاد البنّاء", tr: "İnşaatçı doğum günü kutusu" },
  "TY-951": { ar: "تغليف هدية كرافت ووردي", tr: "Kraft ve pembe hediye paketi" },
  "TY-952": { ar: "تغليف هدية أسود وذهبي", tr: "Siyah ve altın hediye paketi" },
  "TY-953": { ar: "تغليف احتفالي أبيض", tr: "Beyaz kutlama paketi" },
  "TY-954": { ar: "بطاقة عيد ميلاد بكلماتك", tr: "Kendi sözlerinizle doğum günü kartı" },
};

/** 226 Nova's devices and accessories (lib/demo/mobiles.ts): the models keep their names, their kind in Arabic and Turkish. */
export const MOBILES_PRODUCT_NAMES: ProductNames = {
  "MB-101": { ar: "Veyra X3 Pro", tr: "Veyra X3 Pro" },
  "MB-102": { ar: "Orbit Nine 5G", tr: "Orbit Nine 5G" },
  "MB-103": { ar: "Lumen 12 Pro", tr: "Lumen 12 Pro" },
  "MB-104": { ar: "Veyra X3", tr: "Veyra X3" },
  "MB-105": { ar: "Orbit Eight Pro", tr: "Orbit Eight Pro" },
  "MB-106": { ar: "Lumen 12", tr: "Lumen 12" },
  "MB-107": { ar: "Kaira A5", tr: "Kaira A5" },
  "MB-108": { ar: "Zenta Note 7", tr: "Zenta Note 7" },
  "MB-109": { ar: "Orbit Nine Lite", tr: "Orbit Nine Lite" },
  "MB-201": { ar: "Orbit Eight Pro، مستعمل مضمون", tr: "Orbit Eight Pro, garantili ikinci el" },
  "MB-202": { ar: "Lumen 11، مستعمل مضمون", tr: "Lumen 11, garantili ikinci el" },
  "MB-203": { ar: "Veyra X2 Pro، مستعمل مضمون", tr: "Veyra X2 Pro, garantili ikinci el" },
  "MB-204": { ar: "Orbit Seven، مستعمل مضمون", tr: "Orbit Seven, garantili ikinci el" },
  "MB-205": { ar: "تابلت Veyra Tab 10، مستعمل مضمون", tr: "Veyra Tab 10 tablet, garantili ikinci el" },
  "MB-301": { ar: "تابلت Veyra Tab 11", tr: "Veyra Tab 11 tablet" },
  "MB-302": { ar: "تابلت Orbit Pad Air", tr: "Orbit Pad Air tablet" },
  "MB-303": { ar: "تابلت Lumen Tab Mini", tr: "Lumen Tab Mini tablet" },
  "MB-401": { ar: "ساعة Orbit Watch 4 الذكية", tr: "Orbit Watch 4 akıllı saat" },
  "MB-402": { ar: "ساعة Veyra Watch S الذكية", tr: "Veyra Watch S akıllı saat" },
  "MB-403": { ar: "ساعة Lumen Trail Pro للمغامرات", tr: "Lumen Trail Pro outdoor saat" },
  "MB-404": { ar: "ساعة Orbit Watch 4 Sport", tr: "Orbit Watch 4 Sport saat" },
  "MB-405": { ar: "سوار Kaira Band 3 الرياضي", tr: "Kaira Band 3 fitness bandı" },
  "MB-501": { ar: "سماعات Lumen Buds Pro اللاسلكية", tr: "Lumen Buds Pro kablosuz kulaklık" },
  "MB-502": { ar: "سماعات Veyra Buds 2 اللاسلكية", tr: "Veyra Buds 2 kablosuz kulaklık" },
  "MB-503": { ar: "سماعات رأس Orbit Studio", tr: "Orbit Studio kafa üstü kulaklık" },
  "MB-504": { ar: "سماعات رأس Lumen Air", tr: "Lumen Air kafa üstü kulaklık" },
  "MB-601": { ar: "قاعدة شحن لاسلكي من Lumen", tr: "Lumen kablosuz şarj pedi" },
  "MB-602": { ar: "جراب Veyra الجلدي المطوي", tr: "Veyra deri kapaklı kılıf" },
  "MB-603": { ar: "سماعات Veyra السلكية بمنفذ USB-C", tr: "Veyra USB-C kablolu kulaklık" },
  "MB-604": { ar: "شاحن Orbit بقوة 65 واط مع الكابل", tr: "Orbit 65 W şarj cihazı ve kablosu" },
};
