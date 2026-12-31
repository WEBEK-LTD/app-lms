import type { SiteContentTranslation } from "../translation-types";

/**
 * 55 The Turkish defaults of the texts the team edits in the admin (Website
 * content), by page key. {kinds}, {steps}, {plugins} and {platforms} are the
 * counts from the registries (lib/content/site.ts fills them in).
 */
export const TR_SITE: SiteContentTranslation = {
  home: {
    badge: "{allKinds} farklı işletme türü için Android ve iOS uygulamaları",
    title: "İşletmeniz, kendi mobil uygulamanız olarak.",
    titleWords: "mağazanız, okulunuz, restoranınız, taksi şirketiniz, teslimatlarınız, akademiniz",
    intro:
      "Yallapp, zaten işlettiğiniz web sitesinden, Shopify ve diğer platformlardan ya da hiç web sitesi olmadan markanızı taşıyan Android ve iOS uygulamaları oluşturur. Adınız, renkleriniz, sayfalarınız; kendi mağaza hesaplarınızla yayınlanır.",
    primaryCta: "WhatsApp'tan başlayın",
    secondaryCta: "Nasıl çalıştığını görün",
    solutionsTitle: "Tek platform, {studioKinds} Studio uygulama türü",
    solutionsText: "Yallapp Studio'da yapıldı: mağazalar, teslimat, yolculuklar, okullar ve daha fazlası; her biri açık ve koyu modda kendi premium ekranlarıyla.",
    featuresTitle: "Uygulamanızın ihtiyacı olan her şey",
    featuresText: "Markanız, sayfalarınız ve dilleriniz; mağaza kurallarına uyan giriş, bildirimler ve ödemelerle.",
    integrationsTitle: "Zaten kullandıklarınızla çalışır",
    integrationsText: "İçeriğiniz olduğu yerde kalır. Uygulama onu web sitenizden, platformunuzdan ya da Yallapp panelinden canlı okur.",
    dashboardTitle: "Uygulamanızı tek bir panelden yönetin",
    dashboardText: "Uygulamanızı adım adım kurun, sayfalarını sürükle-bırakla oluşturun ve her derlemeyi indirin. Kod yok, her değişiklik için yeni mağaza sürümü yok.",
    compareTitle: "Sıradan bir uygulama oluşturucu ve Yallapp",
    compareText: "Başka yerlerde genellikle sunulanlar ile her Yallapp uygulamasının yaptıkları yan yana.",
    stepsTitle: "Kayıttan uygulama mağazalarına {steps} adımda",
    plansTitle: "Her uygulama için bir paket",
    plansText: "Android ile başlayın, hazır olduğunuzda iOS ekleyin. Her pakette uygulamanızı kendi adınızla, sizin için biz yayınlarız.",
  },
  "contact-band": {
    title: "İşletmenizi müşterilerinizin cebine taşımaya hazır mısınız?",
    text: "İşletmenizi WhatsApp'tan bize anlatın ya da hesabınızı oluşturup kuruluma bugün başlayın.",
  },
  solutions: {
    eyebrow: "Çözümler",
    title: "İşletmenizin çalışma şekline uygun bir uygulama",
    intro: "Akademiler, mağazalar, restoranlar, klinikler, spor salonları, etkinlikler, yardım kuruluşları ve daha fazlası; web siteli ya da web sitesiz, aynı platformda kendi ekranlarıyla.",
  },
  "solution-food": {
    eyebrow: "Yemek teslimatı uygulamaları",
    title: "Teslimat yaptığınız tüm restoranlar, tek uygulamada",
    intro: "Müşteriler restoranlarınızdan sipariş verir ve kuryeyi haritada takip eder; her restoran siparişlerini kendi sekmesinden yönetir, hepsi Yallapp Studio'dan.",
  },
  "solution-multi-vendor": {
    eyebrow: "Çok satıcılı uygulamalar",
    title: "Restoranlar, süpermarketler ve dükkânlar, tek bir uygulamanızda",
    intro: "Müşteriler her işletmeden sipariş verir ve siparişini canlı takip eder; her işletme siparişlerini, menüsünü ve stokunu kendi panelinden yönetir, destek sizde kalır, hepsi Yallapp Studio'dan.",
  },
  "solution-rides": {
    eyebrow: "Yolculuk ve taksi uygulamaları",
    title: "Firmanızın adını taşıyan taksi çağırma uygulaması",
    intro: "Yolculuklarınız ve taksileriniz, yolcularınızın haritasında: yolcular yolculuk ister ve sürücüyü canlı takip eder; sürücüleriniz kendi uygulamalarında yolculuk alır, hepsi Yallapp Studio'dan yönetilir.",
  },
  "solution-school": {
    eyebrow: "Okul uygulamaları",
    title: "Okulunuzun adını taşıyan veli ve öğrenci uygulaması",
    intro: "Okulunuzun günü, her ailenin cebinde: öğrenciler ve veliler okulunuzun uygulamasında, öğretmenler ve personel personel uygulamasında; ders programı, ödevler, kapıda giriş, servis, kütüphane ve veli alanı, hepsi Yallapp Studio'dan yönetilir.",
  },
  "solution-university": {
    eyebrow: "Üniversite uygulamaları",
    title: "Üniversiteniz, kayıttan sonuçlara",
    intro: "Fakülteler ve programlar, danışmanlarla ders kaydı, dersler ve yoklama, not ortalaması ve transkriptle dönem sonuçları, hepsi Yallapp Studio'dan yönetilir.",
  },
  "solution-instructors": {
    eyebrow: "Çok öğretmenli akademi uygulamaları",
    title: "Birçok öğretmen, tek akademi uygulaması",
    intro: "Her öğretmen sayfası, kursları ve öğrencileriyle; öğretmenler kursları uygulamada oluşturur ve siz incelersiniz, paylar ve hesap dökümleriyle, hepsi Yallapp Studio'dan.",
  },
  "solution-car-showroom": {
    eyebrow: "Otomobil galerisi uygulamaları",
    title: "Galeriniz, her müşterinin telefonunda açık",
    intro: "Satılık sıfır ve ikinci el araçlar, uygulamada ödenen kiralık araçlar, test sürüşleri ve size teklif edilen araçlar; hepsi Yallapp Studio'dan yönetilir.",
  },
  "solution-real-estate-company": {
    eyebrow: "Gayrimenkul şirketi uygulamaları",
    title: "Projeleriniz insanların elinde, her müşteri sözleşmeye kadar takipte",
    intro: "Kat kat projeler, 360° fotoğraflarla evler, taksitler, ziyaretler ve sözleşmeler kendi uygulamanızda; satış ekibiniz için bir CRM ile, hepsi Yallapp Studio'da yönetilir.",
  },
  "solution-delivery": {
    eyebrow: "Teslimat uygulamaları",
    title: "Kurye firmaları için kurye ve teslimat uygulaması",
    intro: "Teslimat şirketiniz, müşterilerinizin cebinde: müşteriler paket gönderir ve haritada canlı takip eder; kuryeleriniz Yallapp Courier'da ya da adınızı taşıyan bir uygulamada iş alır ve nakit tahsil eder, hepsi Yallapp Studio'dan yönetilir.",
  },
  "solution-academy": {
    eyebrow: "Akademi uygulamaları",
    title: "Akademiniz ve online kurslarınız için mobil uygulama",
    intro: "Akademiniz, öğrencilerinizin cebinde: kurslar, korumalı dersler, sınavlar ve ilerleme kendi uygulamanızda; WordPress LMS'inizden, Teachable, Thinkific, kendi API'nizden ya da panelden eklediğiniz kurslardan.",
  },
  "solution-store": {
    eyebrow: "Mağaza uygulamaları",
    title: "E-ticaret siteniz için mobil uygulama",
    intro:
      "Mağazanız bir dokunuş uzağınızda: markanızı taşıyan bir mobil uygulamada ürünler, sepet ve kendi ödeme sayfanız; WooCommerce, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, kendi API'nizden ya da panelden kartla ödemeyle eklediğiniz ürünlerden.",
  },
  "solution-restaurant": {
    eyebrow: "Restoran ve kafe uygulamaları",
    title: "Restoranınızın kendi sipariş uygulaması",
    intro: "Menünüz, müşterilerinizin telefonlarından sipariş ediliyor: seçenekleriyle yemekler, gel-al veya teslimat, şimdi ya da sonra, kartla ödeme ve müşterilere siparişlerinin nerede olduğunu söyleyen bir mutfak ekranı; restoranınızın adını taşıyan bir uygulamada.",
  },
  "solution-bookings": {
    eyebrow: "Randevu uygulamaları",
    title: "Randevular, kendi uygulamanızdan alınıyor",
    intro: "Hizmetler, ekibiniz ve gerçek boş saatler; Amelia, BookingPress, LatePoint, SimplyBook.me, kendi API'niz ya da paneldeki kurulumdan. Müşteriler saniyeler içinde randevu alır ve işletmenizde öder.",
  },
  "solution-clinic": {
    eyebrow: "Klinik uygulamaları",
    title: "Kliniğiniz, hastalarınızın telefonlarından randevu alıyor",
    intro: "Hastalar bir doktor ve boş bir saat seçer, ön bilgi sorularınızı yanıtlar ve muayenelerini görür; kliniğinizin adını taşıyan bir uygulamada. Yanıtları yalnızca kliniğiniz görür.",
  },
  "solution-fitness": {
    eyebrow: "Spor salonu ve fitness uygulamaları",
    title: "Dersleriniz, üyelerinizin telefonlarından ayırtılıyor",
    intro: "Üyeler haftalık programınızı görür, ders dolana kadar yer ayırtır ve üyeliklerini kartla satın alır; salonunuzun adını taşıyan bir uygulamada.",
  },
  "solution-services": {
    eyebrow: "Hizmet ve şirket uygulamaları",
    title: "Şirketiniz, müşterilerinizin telefonundan randevuyla",
    intro: "Hizmetleriniz, ekibiniz ve kampanyalarınız adınızı taşıyan bir uygulamada: müşteriler sizi tanır, kampanyaları görür ve randevu alır; randevu sisteminizden ya da paneldeki bir kurulumdan.",
  },
  "solution-real-estate": {
    eyebrow: "Emlak uygulamaları",
    title: "İlanlarınız; arama, favoriler ve mesajlarla",
    intro: "Mülklerinizi panelden ekleyin. İnsanlar filtrelerle arar, favorilerini kaydeder ve ofisinize mesaj gönderir; adınızı taşıyan bir uygulamada.",
  },
  "solution-news": {
    eyebrow: "Haber ve blog uygulamaları",
    title: "Haberleriniz, okurlarınızın ana ekranında",
    intro: "Kendi uygulamanızda haberler, bölümler ve son dakika uyarıları; WordPress sitenizden, RSS akışı olan herhangi bir siteden, kendi API'nizden ya da panelde yazdığınız haberlerden.",
  },
  "solution-events": {
    eyebrow: "Etkinlik ve bilet uygulamaları",
    title: "Etkinlikleriniz ve biletleri her cepte",
    intro: "Programınızı kendi uygulamanızda yayınlayın. İnsanlar ücretsiz bilet alır ya da ücretli bilet satın alır, biletlerini QR koduyla telefonlarında saklar; siz de kapıda kontrol edersiniz.",
  },
  "solution-charity": {
    eyebrow: "Yardım ve bağış uygulamaları",
    title: "Kampanyalarınız, bağışa bir dokunuş uzaklıkta",
    intro: "Hikâyesi ve ilerlemesiyle kampanyalar, kendi iyzico, Kashier, Fawaterk, Stripe veya PayPal hesabınıza ödenen bağışlar ve her bağışçıya bir makbuz; adınızı taşıyan bir uygulamada.",
  },
  features: {
    eyebrow: "Özellikler",
    title: "Uygulamanızın ihtiyacı olan her şey, hazır",
    intro: "Markanız ve sayfalarınız, müşterilerinizin dilleri, kodla giriş, anlık bildirimler, ödemeler ve yayın. Android ve iOS için tek uygulama; yeni sürüm olmadan panelinizden değişir.",
  },
  integrations: {
    eyebrow: "Entegrasyonlar",
    title: "WordPress, Ticimax veya Shopify sitenizi uygulamaya çevirin",
    intro: "İçeriğiniz, nerede olursa olsun: {plugins} desteklenen eklentiyle WordPress, {platforms} çevrimiçi platform, RSS akışları, kendi API'niz ya da hiç web sitesi olmadan. İçeriğiniz olduğu yerde kalır, uygulamanız onu canlı okur.",
  },
  "how-it-works": {
    eyebrow: "Nasıl çalışır",
    title: "Kayıttan uygulama mağazalarına {steps} adımda",
    intro: "İşletmenizi bugün nasıl yönetiyorsanız öyle yönetmeye devam edersiniz. Yallapp onu kendi Android ve iOS uygulamalarınıza dönüştürür.",
  },
  pricing: {
    eyebrow: "Fiyatlar",
    title: "Mobil uygulama fiyatları, paket paket",
    intro: "Android ile başlayın, iOS'a geçin; her pakette yayını sizin için biz yaparız. Her uygulamanın kendi paketi vardır. Panelinizden kartla ödeyin ya da WhatsApp'tan ekibimizle ayarlayın.",
  },
  faq: {
    eyebrow: "SSS",
    title: "Sorular ve yanıtları",
    intro: "Aradığınızı bulamadınız mı? Belgeleri okuyun ya da WhatsApp'tan bize yazın, size doğrudan yanıt verelim.",
  },
  contact: {
    eyebrow: "İletişim",
    title: "Bizimle konuşun",
    intro: "Yallapp hakkında sorular, işletmeniz için bir paket ya da uygulamalarınızla ilgili yardım: buradayız.",
  },
  docs: {
    eyebrow: "Belgeler",
    title: "Yallapp belgeleri",
    intro: "Uygulamanızı kurmak, yayınlamak ve yönetmek için ihtiyacınız olan her şey; adım adım ve sade bir dille.",
  },
  developers: {
    eyebrow: "Geliştiriciler için",
    title: "Yallapp API referansı",
    intro: "Kendi web sitelerinden Yallapp API'sini sunan geliştiriciler için uygulamanızın çağırdığı her uç nokta. Adım adım rehberle başlayın, ardından bu referansı kullanın.",
  },
};
