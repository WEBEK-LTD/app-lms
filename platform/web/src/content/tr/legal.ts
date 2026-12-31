import type { LegalTranslation } from "../translation-types";

/** 55 The legal pages (src/content/legal.ts) in this language. */
export const TR_LEGAL: Partial<Record<"privacy" | "terms" | "refund", LegalTranslation>> = {
  privacy: {
    title: "Gizlilik politikası",
    updated: "24 Aralık 2026",
    body: `## 1. Biz kimiz

Yallapp, İngiltere ve Galler'de 17652807 şirket numarasıyla kayıtlı YALLAPP LTD tarafından işletilir; şirketin kayıtlı adresi 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. YALLAPP LTD, burada açıklanan kişisel verilerin veri sorumlusudur. Birleşik Krallık Genel Veri Koruma Tüzüğü'ne (UK GDPR) ve 2018 tarihli Veri Koruma Yasası'na (Data Protection Act 2018) uyuyoruz. Pek çok ülkede işletmelerle çalışıyoruz; bu yüzden işlediğimiz verilere uygulanan diğer veri koruma yasalarına da uyuyoruz: örneğin AB Genel Veri Koruma Tüzüğü (GDPR), 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve Mısır Kişisel Verilerin Korunması Kanunu (2020 tarihli 151 sayılı Kanun). İletişim: [{{contact_email}}](mailto:{{contact_email}}).

Uygulama yapımcıları için herkese açık topluluğumuz Yallapp Community'nin (community.yallapp.com.tr) kendi hesapları ve kendi gizlilik politikası vardır: [community.yallapp.com.tr/privacy](https://community.yallapp.com.tr/privacy).

## 2. Müşterilerimizden topladığımız veriler

- **Hesap bilgileri:** ad, e-posta, WhatsApp numarası ve güvenli şekilde özetlenmiş (hash) bir şifre.
- **Web sitesi ve uygulama bilgileri:** web sitenizin adresi, uygulama adı, logo, simgeler, renkler ve mağaza sayfası metni.
- **Yayın kimlik bilgileri:** eklemeyi seçerseniz Google Play, App Store Connect, Samsung Galaxy Store ve Huawei AppGallery anahtarları. Bunlar şifreli olarak saklanır. Uygulama içi satın almayı açtığınızda Google Play ve App Store Connect anahtarlarınız, uygulama içi ürünlerinizi oluşturmak ve uygulamanızın satın almalarını doğrulamak için de kullanılır.
- **Fatura kayıtları:** planınız, tarihleri ve ödeme notları.
- Bize gönderdiğiniz **mesajlar** ve IP adresi, tarayıcı ve giriş zamanları gibi **teknik kayıtlar**.
- **Bizi nasıl buldunuz:** kaydolurken geldiğiniz bağlantının kaynağı, ortamı ve kampanyası, sizi gönderen web sitesinin adı (sayfası değil) ve demo uygulamalarımıza bakıp bakmadığınız. Bunu yalnızca hangi sayfaların ve kampanyaların bize müşteri getirdiğini öğrenmek için kullanırız; bunun için tarayıcınızda hiçbir şey saklanmaz.
- **Studio Market tasarımcılarının bilgileri:** Studio Market'te şablon satıyorsanız, kazançlarınızın ilk ödemesinden önce sizden şunları isteriz: kimliğinizdeki adınız, ülkeniz, kimliğinizin türü, numarası ve bir kopyası, banka hesabı sahibinin adı, IBAN ya da hesap numarası, SWIFT/BIC kodu, bankanın adı ve ülkesi ve adresiniz. Bu bilgileri yalnızca kimliğinizi doğrulamak ve kazançlarınızı ödemek için kullanırız. Kimlik numarası ve hesap numarası şifreli olarak saklanır ve bunları yalnızca ilgili ödeme ekibimiz görebilir.
- **Studio Market tasarımcısının herkese açık sayfası:** Studio Market'e tasarımcı olarak katılırsanız yallapp.com.tr/designers/adresiniz sayfanız herkese açıktır. Sayfada fotoğrafınız, seçtiğiniz ad ve hakkınızdaki satır (ekibimiz bunlara bir kez baktıktan sonra), şablonlarınız ve fiyatları, puanlarınız ve alıcılarınızın sayısı görünür; ülkeniz ve bağlantılarınız yalnızca göstermeyi seçerseniz görünür. Bunları tasarımcı alanından istediğiniz zaman değiştirebilir ya da kaldırabilirsiniz.
- **Studio Market şablonlarının puanları:** aldığınız bir şablona puan verdiğinizde yıldızlarınız, yorumunuz ve adınız (adınız ve soyadınızın ilk harfi) şablonun sayfasında ve tasarımcının sayfasında, tasarımcının yanıtıyla birlikte herkese açıktır. Puanınızı istediğiniz zaman değiştirebilirsiniz. Ekibimiz kurallarımıza uymayan bir puanı gizleyebilir.

## 3. Uygulamanızın kullanıcılarına ait veriler

Uygulama kullanıcılarınızın verilerinin nasıl işlendiği, uygulamanın içeriğini nereden aldığına bağlıdır:

- **WordPress web siteniz (Yallapp eklentisi):** kullanıcılarınızın hesapları, telefon numaraları, ilerlemeleri ve siparişleri web sitenizin veritabanında kalır ve Yallapp bunları almaz. Lisans kontrolleri yalnızca web sitenizin adresini, eklenti sürümünü ve lisans anahtarını gönderir. Yallapp uygulamanızın giriş kodlarını gönderdiğinde, web siteniz o tek mesaj için telefon numarasını veya e-posta adresini ve kodu bize gönderir; bunları WhatsApp veya e-postayla iletiriz ve hiçbirini saklamayız, yalnızca kötüye kullanımı sınırlamak için numaranın veya adresin tek yönlü, anahtarlı bir parmak izini bir gün tutarız.
- **Başka bir platform veya kendi API'niz:** uygulama doğrudan o platformla veya API ile konuşur. Yalnızca bize verdiğiniz bağlantı bilgilerini şifreli olarak saklarız.
- **Web sitesi yok (Yallapp panelinde yönetilen içerik):** kullanıcılarınızın adları, telefon numaraları, girişleri, siparişleri, randevuları ve talepleri gibi uygulamanızın ihtiyaç duyduğu verileri ve eklediğiniz içeriği biz barındırırız. Bu veriler için veri sorumlusu sizsiniz, Yallapp ise veri işleyeninizdir: bunları yalnızca uygulamanızı çalıştırmak için ve talimatlarınız doğrultusunda kullanır, güvende tutar ve hesabınız sona erdiğinde veya siz istediğinizde sileriz.
- **Müşterilerinizden gelen ödemeler:** müşterileriniz size kendi ödeme sağlayıcısı hesabınız üzerinden öder (kendi iyzico, Kashier, Fawaterk, Stripe veya PayPal hesabınız ya da web sitenizin kendi ödeme sayfası). Yallapp bu ödemelerin tarafı değildir: parayı veya kart bilgilerini asla almaz; uygulamanız gösterebilsin diye yalnızca siparişin durumunu ve sağlayıcının referansını saklar. Sağlayıcınız Stripe olduğunda müşterileriniz Stripe'ın formunda Apple Pay veya Google Pay ile de ödeyebilir; Apple ve Google ödemeyi Stripe'a iletir ve Yallapp yine ne parayı ne de kart bilgilerini alır.
- **Kullanım istatistikleri (her uygulama):** uygulamanızın nasıl kullanıldığını görebilmeniz için uygulama, içinde olanları Yallapp'e gönderir: uygulamanın açılışları (ve ilk açılış olup olmadığı), açılan ekranın türü, açılan kurslar, ürünler veya diğer öğeler ve adları, sepete ekleme, kayıt olma, randevu alma, bağış yapma veya ödeme sayfasını açma gibi işlemler (varsa tutarıyla), arama metinleri, açılan bildirimler ve paylaşımlar; bunlarla birlikte uygulamanın oluşturduğu rastgele bir kurulum numarası (kullanıcının hesabıyla bağlantılı değildir ve paylaşımı kapatıp yeniden açtığında yenilenir), platform, uygulama ve sistem sürümleri ve uygulamanın dili. Ülkeyi, veriler geldiğinde bağlantıdan çıkarırız ve IP adresini saklamayız. Hiçbir ad, telefon numarası, e-posta adresi veya reklam kimliği gönderilmez; uygulamalarda üçüncü taraf analiz veya reklam araçları yoktur ve hiçbir şey insanları uygulamalar veya web siteleri arasında izlemek için kullanılmaz. Arama metinleri yalnızca gün başına sayılır, asla kurulum numarasıyla birlikte saklanmaz. Raporlar size yalnızca toplamları gösterir. Uygulama kullanıcılarınız, uygulamanın ayarlarında "Kullanım istatistiklerini paylaş"ı kapatabilir; uygulama bu durumda göndermeyi durdurur ve henüz göndermediklerini siler. Bu istatistikler için veri sorumlusu sizsiniz, Yallapp ise veri işleyeninizdir.
- **Uygulama içi satın alma (Starter dışındaki tüm planlar, açtığınızda):** Biri uygulamanızda Google Play veya App Store üzerinden bir kurs ya da üyelik satın aldığında Yallapp satın almayı mağazayla doğrular ve kaydını saklar: mağazanın satın alma belirteci veya işlem kimliği, ürün, durumu ve tarihleri ile uygulamanızda ait olduğu hesap (WordPress uygulamalarında web sitesi kullanıcısının kimliği). Ödemeyi Google ve Apple alır; Yallapp parayı veya kart bilgilerini asla almaz. Bu kayıtlarda veri sorumlusu sizsiniz, Yallapp ise veri işleyeninizdir; iadeler ve satın almaların geri yüklenmesi çalışsın diye uygulamanız var olduğu sürece saklanır ve onunla birlikte silinir.
- **Sohbet (Pro ve Business planları):** Uygulamanızda sohbet olduğunda Yallapp; mesajlarını ve dosyalarını, yazan herkesin adını ve fotoğrafını (WordPress uygulamalarında web sitesi kullanıcısının kimliğini, adını ve fotoğrafını, kurs grupları için de kurslarını) ve kimin kimi şikâyet ettiğini veya engellediğini saklar. Bu verilerde veri sorumlusu sizsiniz, Yallapp ise veri işleyeninizdir. Mesajlar ve dosyalar, bir sohbeti daha uzun süre saklamadığınız sürece gönderildikten bir yıl sonra; bir kişi hesabını sildiğinde veya siz onu sildiğinizde ise hemen silinir.
- **Canlı konumlar (teslimat şirketleri, yolculuk ve taksi, Yallapp Courier):** Uygulamanız bir teslimat şirketinin ya da bir yolculuk veya taksi uygulamasıysa, kuryelerinizin ve sürücülerinizin uygulamaları (sizin adınızla kendi uygulamanız ya da Yallapp Courier) çalışırken konumlarını gönderir. Teslimat şirketlerinde Yallapp her kuryenin yalnızca son konumunu zamanıyla birlikte saklar ve bunu bir müşteriye yalnızca onun gönderisi yoldayken ve konum yeniyken gösterir. Yolculuk ve taksilerde sürücülerin konumları kendi Firebase projenizin veritabanına gider; yolcular orada yakındaki boş taksileri ve kendi sürücülerini görür. Biniş ve varış yerleri yolculuklar ve siparişlerle birlikte saklanır. Bu verilerde veri sorumlusu sizsiniz, Yallapp ise veri işleyeninizdir.

Her durumda, uygulama kullanıcılarınıza kendi gizlilik bildiriminizi sunmaktan siz sorumlusunuz. Anlık bildirimler kendi Firebase projeniz üzerinden gönderilir. Uygulamanız için “Bildirimleri Yallapp kursun” seçeneğini seçtiğinizde, uygulamanızın cihaz bildirim belirteçleri yalnızca uygulamanızın bildirimlerini iletmek için Yallapp tarafından Google Firebase Cloud Messaging üzerinden işlenir. Giriş kodları waabek.com aracılığıyla WhatsApp'tan (bizim numaramızdan ya da bağlarsanız sizinkinden) veya e-posta sunucumuzdan e-postayla (ya da kurarsanız kendi e-posta sunucunuz üzerinden; şifresini şifreli olarak saklarız) gönderilebilir. Kullanıcılarınızdan biriyle ilgili bir sorunda bizden yardım isterseniz, yalnızca bizimle paylaştığınız verileri ve yalnızca talimatlarınız doğrultusunda kullanırız.

## 4. Verilerinizi neden kullanıyoruz ve hukuki dayanağımız

- Hesabınızı sağlamak, uygulamalarınızı derlemek ve istediğinizde yayınlamak (sözleşmenin ifası).
- Size destek olmak ve hizmeti güvende tutmak (meşru menfaat).
- Muhasebe ve vergi kayıtlarını tutmak (hukuki yükümlülük).
- Hesabınız ve derlemeleriniz hakkında hizmet e-postaları göndermek (sözleşmenin ifası).
- Hesap sahiplerine Yallapp hakkında haberler ve teklifler göndermek; bunları istediğiniz zaman durdurabilirsiniz (meşru menfaat ya da yasanın gerektirdiği durumlarda açık rızanız).
- Web sitemizdeki reklamlarımızı Meta, Google ve TikTok ile ölçmek; yalnızca çerez bandımızda buna izin verirseniz (açık rızanız).

## 5. Yallapp'ten e-postalar

Hesabınızla ilgili e-postaların yanı sıra, Yallapp hesaplarının sahiplerine zaman zaman Yallapp hakkında haberler, ipuçları ve teklifler içeren e-postalar göndeririz. Bir hesapta ekip üyesi olarak çalışan kişiler bunları yalnızca belirli bir e-postaya onları da eklemeyi seçtiğimizde alır.

- **Kaydettiklerimiz:** e-postanın adresinize gönderildiği ve ne zaman gönderildiği. Bir e-posta için kapatmadıkça, e-posta açıldığında bunu bize bildiren küçük bir görsel içerir ve bağlantıları sizi sayfaya götürmeden önce hangisine tıklandığını bize bildiren bir Yallapp adresinden geçer. Zamanı, hangi e-posta olduğunu ve adresinizi saklarız; bunları yalnızca insanların hangi e-postaları yararlı bulduğunu görmek ve çalışmayan adreslere göndermeyi bırakmak için kullanırız.
- **Çalışmayan adresler:** alıcı e-posta sunucusu bir adresi var olmadığı için reddettiğinde, o adrese bu e-postaları artık göndermeyiz.
- **Ne kadar süre:** bu kayıtlar 12 ay saklanır, sonra silinir. Abonelikten çıktığınızda ya da bir adres reddedildiğinde, tercihinize uymaya devam edebilmek için adresi bu e-postaların hiçbirinin gönderilmediği adresler listesinde tutarız.
- **Nasıl durdurulur:** bu e-postaların herhangi birinin sonundaki abonelikten çıkma bağlantısını ya da e-posta uygulamanızın kendi abonelikten çıkma düğmesini kullanın veya Panel › Hesabınız bölümünde "Yallapp'ten e-postalar"ı kapatın. Giriş kodları, makbuzlar ve plan hatırlatmaları gibi hesabınız ve güvenliğiyle ilgili e-postalar hizmetin parçası olduğu için gelmeye devam eder.

## 6. Kimlerle paylaşıyoruz

Verileri yalnızca Yallapp'i çalıştırmamıza yardım eden sağlayıcılarla paylaşırız: web sitesi, veritabanı, web sitesi olmayan uygulamalar ve derleme dosyaları için barındırma (webek.org), giriş kodları için WhatsApp mesajlaşması (waabek.com), Yallapp'e ABD doları olarak yaptığınız ödemeler için Stripe ve PayPal (kartla veya PayPal ile: adınızı, e-postanızı ve tutarı alırlar; kart bilgileriniz bize değil, doğrudan onlara gider), uygulamalarınızı derleyen derleme hizmeti ve sizin adınıza yayınladığımızda ya da uygulamanızın uygulama içi satın almalarını doğruladığımızda Apple veya Google. Yalnızca çerez bandımızda izin verirseniz, Meta, Google ve TikTok reklam araçlarının web sitemizde topladıklarını alır (bölüm 11'e bakın). Yasa gerektirdiğinde verileri profesyonel danışmanlarla veya yetkili makamlarla da paylaşabiliriz. Ödeme bilgilerini bankamıza yalnızca tasarımcıların kazançlarının ödemesini tamamlamak için göndeririz. Studio Market tasarımcısının herkese açık sayfası ile Studio Market'teki puanlar ve yanıtlar herkese açıktır ve herkes görebilir. Kişisel verileri asla satmayız.

## 7. Uluslararası aktarımlar

Şirketimiz Birleşik Krallık'tadır, ekibimiz Mısır'dan çalışır ve müşterilerimiz pek çok ülkededir. Sağlayıcılarımızdan bazıları Amerika Birleşik Devletleri gibi başka ülkelerdedir. Kişisel veriler bir ülkeden diğerine aktarıldığında, uygulanan yasanın gerektirdiği güvenceleri kullanırız; örneğin uygulandıkları durumlarda GDPR kapsamındaki standart sözleşme maddeleri, UK GDPR kapsamındaki Birleşik Krallık aktarım maddeleri ve KVKK'nın 9. maddesindeki aktarım kuralları.

## 8. Ne kadar süre saklıyoruz

Hesap verilerini hesabınız etkin olduğu sürece ve kapandıktan sonra en fazla 12 ay saklarız. Fatura kayıtları, muhasebe ve vergi yasalarının gerektirdiği süre boyunca saklanır. Tasarımcıların kazanç ve ödeme kayıtlarını muhasebe ve vergi yasalarının gerektirdiği süre boyunca saklarız; kimlik kopyasını ve doğrulama bilgilerini hesap kapatıldığında sileriz. İmzalama anahtarları, hesabınız sona erdikten sonra silmemizi isteyene kadar saklanır. Teknik kayıtlar en fazla 12 ay saklanır. Uygulamanızdan gelen tek tek kullanım olayları (her uygulama açılışı, ekran veya arama) 90 gün saklanır. Bunlardan hesaplanan günlük toplamlar, uygulamanızın planının kapsadığı süre boyunca saklanır: varsayılan olarak Starter'da 3 ay, Growth'ta 1 yıl, Pro'da 2 yıl ve Business'ta 3 yıl; uygulamanız silindikten sonra ise asla. Sohbet mesajları ve dosyaları gönderildikten sonra bir yıl ya da sohbetlerini sakladığınız sürece saklanır. Yallapp'in haber ve teklif e-postalarının kayıtları (gönderilme, açılma, tıklama) 12 ay saklanır.

## 9. Güvenlik

Tüm bağlantılar HTTPS kullanır. Yayın kimlik bilgileri ve imzalama anahtarları saklanırken şifrelenir ve yalnızca erişmesi gereken kişiler erişebilir.

## 10. Haklarınız

Verilerinize erişmeyi, bunları düzeltmeyi veya silmeyi, bunları nasıl kullandığımızı kısıtlamayı veya buna itiraz etmeyi ve taşınabilir bir biçimde bir kopyasını almayı talep edebilirsiniz. UK GDPR, GDPR veya KVKK (11. madde) uygulandığında, verilerinizin kimlerle paylaşıldığını öğrenme hakkı dahil bu hakları size tanır. Bir ay içinde yanıt veririz. [{{contact_email}}](mailto:{{contact_email}}) adresine yazın. Yallapp hesabınızı ve uygulamalarının verilerini silmek için giriş yapıp panelinizden isteyin ya da giriş yapamıyorsanız [Yallapp hesabınızı silme](/delete-account) sayfasındaki adımları izleyin. Ayrıca ülkenizin veri koruma makamına, örneğin Birleşik Krallık'taki makama (ico.org.uk), Kişisel Verileri Koruma Kurumu'na (kvkk.gov.tr) veya AB ülkenizdeki makama şikâyette bulunabilirsiniz.

## 11. Çerezler ve reklam ölçümü

Oturumunuzu açık tutmak için gereken çerezleri, seçtiğiniz site dilini hatırlayan bir çerezi ve çerez bandındaki seçiminizi 6 ay boyunca hatırlayan bir çerezi kullanırız.

Web sitemizin herkese açık sayfalarında reklamlarımızı ölçmek için Meta Pixel, Google etiketi (Google Ads) ve TikTok Pixel kullanabiliriz: hangi reklamların insanları Yallapp'e getirdiğini öğrenmek ve reklamlarımızı bizi ziyaret etmiş kişilere göstermek için. Bunlar yalnızca çerez bandında “İzin ver”i seçtikten sonra yüklenir. “Yalnızca gerekli olanlar”ı seçerseniz ya da bir seçim yapmazsanız onlara hiçbir şey gönderilmez. Panelinizde, ödeme sayfalarında ve derlediğimiz uygulamalarda asla yüklenmezler.

Yüklendiklerinde Meta, Google ve TikTok kendi çerezlerini yerleştirir ve web sitemizde açtığınız sayfaları, geldiğiniz sayfayı, tarayıcınızın bilgilerini ve IP adresinizi, bir hesap oluşturduğunuzda da bir hesabın oluşturulduğunu alır. Adınızı, e-posta adresinizi veya telefon numaranızı onlara göndermeyiz. Bu verileri kendi gizlilik politikalarına göre kullanırlar ve bazıları Amerika Birleşik Devletleri gibi başka ülkelerdedir (bölüm 7'ye bakın). Seçiminizi istediğiniz zaman sayfalarımızın altındaki “Çerez ayarları” ile değiştirebilirsiniz.

## 12. Değişiklikler ve iletişim

Değişiklikleri burada yayınlar, önemli olanlar hakkında size e-posta göndeririz. Sorularınız için: [{{contact_email}}](mailto:{{contact_email}}) veya WhatsApp [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (Türkiye'de), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (Mısır'da), [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (diğer ülkeler).
`,
  },
  terms: {
    title: "Hizmet koşulları",
    updated: "31 Aralık 2026",
    body: `## 1. Bu koşullar hakkında

Bu koşullar Yallapp'i kullanımınızı kapsar: yallapp.com.tr'deki web sitesi, müşteri paneli, Yallapp WordPress eklentisi ve sizin için derlediğimiz mobil uygulamalar. Yallapp, İngiltere ve Galler'de 17652807 şirket numarasıyla kayıtlı YALLAPP LTD tarafından işletilir; şirketin kayıtlı adresi 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. Bu koşullarda "biz" ifadesi YALLAPP LTD anlamına gelir. Bir hesap oluşturarak bu koşulları kabul etmiş olursunuz.

## 2. Yallapp kimler için

Yallapp; akademiler, eğitmenler, mağazalar, hizmet sağlayıcılar, emlak işletmeleri ve diğer kuruluşlar için bir işletme hizmetidir. Bir hesap oluşturarak Yallapp'i bir tüketici olarak değil, işiniz, ticaretiniz veya mesleğiniz için kullandığınızı onaylarsınız.

## 3. Yallapp ne sunar

Yallapp, içeriğini WordPress web sitenizden, desteklenen bir platformdan, kendi API'nizden veya Yallapp panelinde yönettiğiniz içerikten alan, markanızı taşıyan Android ve iOS uygulamaları derler. Planınıza bağlı olarak WordPress eklentisini, web sitesi olmayan uygulamalar için barındırmayı, uygulama derleme dosyalarınızı, yayın rehberlerini ve sizin adınıza uygulama mağazalarında yayını sağlarız. Hesabınızdaki her uygulamanın kendi planı vardır.

Uygulamanız satış yaptığında veya bağış aldığında müşterileriniz size kendi ödeme sağlayıcısı hesabınız üzerinden öder (kendi iyzico, Kashier, Fawaterk, Stripe veya PayPal hesabınız ya da web sitenizin kendi ödeme sayfası). Uygulamanız Google Play veya App Store üzerinden kurs ya da üyelik sattığında (uygulama içi satın alma), ödemeyi mağaza müşterilerinizden alır ve komisyonunu düştükten sonra kendi koşullarına göre size öder; Yallapp her satın almayı mağazayla doğrular ve satın alınan erişimi verir. Yallapp bu ödemeleri tahsil etmez, tutmaz veya aktarmaz ve bu satışların tarafı değildir: fiyatlar, teslimat, iadeler, vergiler ve müşterilerinizle anlaşmazlıklar sizinle onlar arasındadır (uygulama içi satın almalarda mağazayla da). Yallapp'e yalnızca planlarınız ve eklentileriniz için ödeme yaparsınız.

Studio Market'te tasarımcılar şablonlarını Yallapp Studio sahiplerine satar; fiyatlar ABD doları cinsindendir. Yallapp her satışın ödemesini alır ve %25'ini tutar; bu pay vergileri, kartla ödeme ücretlerini ve ödeme aktarım ücretlerini kapsar, böylece tasarımcı %75'ini alır. Tasarımcıların kazançları, bir önceki ayın sonuna kadar ödenen satışlar için her ayın 1'inde, bakiyeleri 250 ABD doları veya üzerindeyse ve bilgilerinin incelemesi tamamlandıysa ödenir; aksi takdirde bakiye sonraki aya devreder.

Yallapp Community (community.yallapp.com.tr), uygulama yapımcıları için herkese açık topluluğumuzdur. Hesapları Yallapp hesaplarından ayrıdır ve plan gerektirmez; web sitesinde kendi gizlilik politikası vardır.

## 4. Hesabınız

Kaydolurken doğru bilgiler vermelisiniz. Hesabınız, planınızı onayladıktan sonra etkinleşir. Şifrenizi gizli tutun. Hesabınızdaki etkinliklerden siz sorumlusunuz.

## 5. Planlar, ödeme ve yenileme

Planlar ve fiyatlar fiyatlandırma sayfamızda gösterilir ya da ödeme yapmadan önce ekibimizle kararlaştırılır. Fiyatlar ABD dolarıdır. Günün kuruyla yaklaşık fiyatı görmek için başka bir para birimi seçebilirsiniz, ancak tahsilat ABD doları olarak yapılır. Stripe üzerinden kartla veya PayPal ile ödersiniz; ödeme sayfası ödemeden önce tam tutarı gösterir ve bankanız tutarı kendi kuru ve ücretleriyle çevirebilir. Ödemeyi ekibimizle de ayarlayabilirsiniz. Kartla ödenen bir plan, siz panelinizden aboneliği iptal edene kadar her dönemin sonunda aynı dönem için kendiliğinden yenilenir; PayPal'da aylık ve yıllık planlar bu şekilde yenilenir, diğer dönemler bir kez ödenir. Bir sonraki tahsilatın gününü ve tutarını ödemeden önce size gösteririz: planınızda hâlâ süre olsa bile, ödeme yaptığınız günden bir dönem sonradır. Kalan süre korunur ve planınıza eklenir. Aboneliği istediğiniz zaman iptal edebilirsiniz; planınız ödediğiniz dönemin sonuna kadar devam eder. Kupon ilk dönemin fiyatını düşürür: sonrasında plan, ödemeden önce size gösterdiğimiz tam fiyatıyla yenilenir. Ömür boyu plan bir kez ödenir ve hiç yenilenmez. Ekibimizle kararlaştırılanlar gibi diğer ödemeler tek bir dönemi kapsar: planınız bir sonraki dönem için ödeme yaptığınızda yenilenir. Planınız yenilenmezse lisansınız etkin olmaktan çıkar ve uygulamalarınız eklenti üzerinden içerik yüklemeyi durdurur.

Hesabınız bir plan için Stripe üzerinden kartla ilk kez ödeme yaptığında, plan 7 günlük ücretsiz bir denemeyle başlayabilir. Kart bilgilerinizi verdiğiniz sayfa, siz onaylamadan önce bunu, ilk tahsilatın günü ve tutarıyla birlikte belirtir. Denemeyi başlatmak için kart gerekir ve deneme süresince hiçbir ücret alınmaz. Deneme bittiğinde, daha önce iptal etmediyseniz, seçtiğiniz dönemin tam ücretini (kupon kullandıysanız kuponla düşürülmüş hâliyle) tahsil ederiz ve o dönem başlar. Deneme sırasında iptal ederseniz hiçbir ücret alınmaz ve planınız denemeyle birlikte sona erer. Her hesabın bir denemesi vardır: başka bir uygulama, deneme sırasında yapılan bir yükseltme veya sonraki bir abonelik denemesiz başlar. Ömür boyu planlarda, eklentilerde, depolamada ve diğer ödeme yollarında deneme yoktur.

Deneme süresince uygulamanızı tasarlayabilir ve derleyebilirsiniz; tek dosyası, bir telefonda denemeniz için Android APK'dır. Diğer dosyaları (Android App Bundle, iPhone dosyaları ve TestFlight), uygulamayı herhangi bir uygulama mağazasında yayınlama ve planınızın içerdiği lisans kodları ile indirmeler, biz daha önce açmazsak ilk tahsilatla açılır. İptal ettiğiniz veya kartınız reddedildiği için deneme bittiğinde plan ödenmemişse uygulama çalışmayı durdurur ve bir plan seçilip ödenmesi gerektiğini gösterir. Ödendiğinde aynı uygulama tekrar çalışır ve yeniden yüklenmesi gerekmez. İlk tahsilat gerçekleşirse uygulama durmaz.

## 6. İptal ve iadeler

Bir plan için yaptığınız ilk ödemeden sonraki 3 gün içinde iptal edip tam iade alabilirsiniz. Ücretsiz bir denemeden sonra ilk ödeme, deneme bittiğinde yapılan tahsilattır ve 3 gün ondan itibaren sayılır. Bundan sonra mevcut dönemin ücreti iade edilmez. Tüm ayrıntılar [İade politikamızda](/refund) yer alır.

## 7. Web siteniz, içeriğiniz ve lisanslarınız

Web sitenizin, içeriğinizin ve markanızın sahibi siz olmaya devam edersiniz. Uygulamanızın kullandığı eklentiler, platformlar ve hizmetler için geçerli lisanslara sahip olmaktan siz sorumlusunuz; örneğin LMS veya mağaza eklentiniz, Digits, WooCommerce ve SMS ya da WhatsApp ağ geçidiniz. Adınızı, logonuzu ve içeriğinizi yalnızca uygulamalarınızı derlemek, yayınlamak ve desteklemek için kullanmamıza izin verirsiniz.

## 8. Uygulama mağazası hesapları ve yayın

Uygulamalarınız, seçtiğiniz her mağazadaki kendi geliştirici hesaplarınız altında yayınlanır: Google Play, App Store, Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps. Yayıncı sizsiniz ve mağaza sayfanız ile gizlilik beyanlarınız dahil her mağazanın politikalarına uymaktan siz sorumlusunuz. Bize mağaza API anahtarları verirseniz bunları yalnızca istediğiniz derlemeleri yüklemek ve uygulama içi satın almayı açtığınızda uygulama içi ürünlerinizi oluşturup güncellemek, satın almaları doğrulamak ve iadeleri okumak için kullanırız. Bunları istediğiniz zaman iptal edebilirsiniz.

## 9. İmzalama anahtarları

Android imzalama anahtarınızı oluşturur ve güncellemelerinizi derleyebilmek için şifreli olarak saklarız. Panelinizden bizden bir kopyasını ya da iPhone uygulamanızın dosyasını isteyebilirsiniz. Ekibimiz, uygulamanızı ve hesabınızı korumak için önce her isteği inceler ve onaylanamazsa nedenini size bildirir. Kopyanızı güvende tutun. Kaybolan bir anahtar, uygulamanızın gelecekteki güncellemelerini engelleyebilir.

## 10. Kabul edilebilir kullanım

Yallapp'i yasa dışı içerik, haklarına sahip olmadığınız içerik veya kötü amaçlı yazılım için kullanamaz, yazılı onayımız olmadan hizmeti yeniden satamazsınız.

## 11. Uygulamanızda sohbet

Pro ve Business planlarında uygulamanızda sohbet olabilir: uygulamanızı kullananlar size yazar ve kurs gruplarını açan akademilerde her kursun grubunda birbirleriyle konuşur. Uygulamanızın yayıncısı olarak uygulamanızdaki sohbetten ve orada söylenenlerden siz sorumlusunuz: işletmeniz adına yanıt verir, insanların şikâyet ettiği mesajlarla ilgilenir ve sohbeti kötüye kullananların mesaj göndermesini engellersiniz (Panel › Sohbet veya Yallapp Business). Sohbeti istenmeyen reklam göndermek için kullanamazsınız. Mesajlar ve dosyalar, bir sohbeti daha uzun süre saklamadığınız sürece gönderildikten bir yıl sonra silinir; bir mesajı veya sohbetin tamamını istediğiniz zaman silebilirsiniz. Sohbet dosyaları uygulamanızın depolama alanından sayılır.

## 12. Erişilebilirlik ve destek

Yallapp'i erişilebilir tutmak için çalışırız ancak kesintisiz hizmet sözü veremeyiz. Planlı bakımları mümkün olduğunda önceden duyururuz. Destek, WhatsApp'ta [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (Türkiye'de), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (Mısır'da) ve [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (diğer ülkeler) numaralarından ve e-postayla [{{contact_email}}](mailto:{{contact_email}}) adresinden sağlanır.

## 13. Hesabınızın sona ermesi

Yallapp'i kullanmayı istediğiniz zaman bırakabilirsiniz. Ödeme yapılmaması veya bu koşulların ihlali durumunda bir hesabı askıya alabilir veya kapatabiliriz. Bir hesap sona erdiğinde, daha önce teslim edilen dosyalar ve imzalama anahtarları sizde kalır, ancak eklenti bağlantısı ve yeni derlemeler durur.

## 14. Sorumluluk

Bu koşullardaki hiçbir şey, ihmalden kaynaklanan ölüm veya yaralanma ya da dolandırıcılık sorumluluğu dahil, yasanın sınırlamamıza izin vermediği sorumluluğu sınırlamaz. Buna tabi olarak, uygulama mağazalarının inceleme kararlarından, üçüncü taraf eklenti veya hizmetlerin yaptığı değişikliklerden ya da kâr kaybı gibi dolaylı veya sonuç olarak ortaya çıkan zararlardan sorumlu değiliz. Toplam sorumluluğumuz, talepten önceki 12 ayda ödediğiniz ücretlerle sınırlıdır.

## 15. Kişisel veriler

Kişisel verileri [Gizlilik politikamızda](/privacy) açıklandığı şekilde işleriz. Uygulamanız için “Bildirimleri Yallapp kursun” seçeneğini seçtiğinizde, uygulamanızın cihaz bildirim belirteçleri yalnızca uygulamanızın bildirimlerini iletmek için Yallapp tarafından Google Firebase Cloud Messaging üzerinden işlenir.

## 16. Bu koşullardaki değişiklikler

Bu koşulları güncelleyebiliriz. Önemli değişiklikleri yürürlüğe girmeden en az 14 gün önce size e-postayla bildiririz.

## 17. Anlaşmazlıklar ve haklarınız

Pek çok ülkede işletmelerle çalışıyoruz. Yaptığımız bir şeye itirazınız varsa önce bize [{{contact_email}}](mailto:{{contact_email}}) adresinden bildirin: ikimiz de mesajınızdan sonraki 30 gün içinde iyi niyetle çözmeye çalışırız. Çözülmezse taraflardan her biri konuyu, uygulanan yasaya göre yetkili mahkemelere veya makamlara taşıyabilir. Bu koşullardaki hiçbir şey, ülkenizin yasasının size tanıdığı ve sözleşmeyle vazgeçilemeyen tüketici ve veri koruma hakları dahil hakları ortadan kaldırmaz.

## 18. İletişim

YALLAPP LTD, 167-169 Great Portland Street, Fifth Floor, London, England, W1W 5PF. E-posta: [{{contact_email}}](mailto:{{contact_email}}) · WhatsApp: [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (Türkiye'de), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (Mısır'da), [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (diğer ülkeler)
`,
  },
  refund: {
    title: "İade politikası",
    updated: "31 Aralık 2026",
    body: `## 1. Ödemeler nasıl yapılır

Yallapp planlarının ücretini panelinizde ABD doları olarak, Stripe üzerinden kartla veya PayPal ile, Yallapp'i işleten şirkete (YALLAPP LTD) ödersiniz. Ekibimizle kararlaştırdığınız şekilde de ödeyebilirsiniz. Kartla ödenen bir plan ile PayPal ile ödenen aylık veya yıllık bir plan, siz aboneliği iptal edene kadar her dönemin sonunda kendiliğinden yenilenir; diğer her ödeme tek bir dönemi kapsar, ömür boyu plan ise bir kez ödenir.

Hesabınızın Stripe üzerinden kartla ödediği ilk plan, her hesap için bir kez olmak üzere 7 günlük ücretsiz bir denemeyle başlayabilir. Başlatmak için kart bilgilerinizi verirsiniz ve deneme süresince hiçbir ücret alınmaz. Deneme bittiğinde, daha önce iptal etmediyseniz, seçtiğiniz dönemin tam ücreti tahsil edilir. Deneme sırasında iptal ederseniz hiçbir ücret alınmaz, dolayısıyla iade edilecek bir şey de olmaz.

## 2. 3 gün içinde iptal

Bir plan için yaptığınız ilk ödemeden sonraki 3 gün içinde iptal edebilirsiniz. Ücretsiz bir denemeden sonra 3 gün, deneme bittiğinde yapılan ilk tahsilattan itibaren sayılır. Mevcut dönem için ödediğiniz tutarın tamamını, tahsil edildiği para biriminde iade ederiz. Bankanız ödemeyi çevirdiyse geri aldığınız tutar bankanızın kuruna bağlıdır.

## 3. 3 günden sonra

3 günlük sürenin ardından, uygulama dosyalarının teslim edildiği veya uygulamanızın bir mağazaya gönderildiği durumlar dahil, mevcut dönemin ücreti iade edilmez.

## 4. Yenilemeler

Kendiliğinden yenilenen bir planın ücreti, siz aboneliği iptal edene kadar her dönemin sonunda yeniden tahsil edilir. Bir sonraki tahsilatın gününü ve tutarını ödemeden önce size gösteririz: planınızda hâlâ süre olsa bile, ödeme yaptığınız günden bir dönem sonradır. Kalan süre korunur ve planınıza eklenir. Aboneliği istediğiniz zaman panelinizden iptal edebilirsiniz: başka bir ücret alınmaz ve planınız ödediğiniz dönemin sonuna kadar devam eder. Kuponla ödenen bir dönemden sonra plan tam fiyatıyla yenilenir. Diğer planlar yalnızca bir sonraki dönem için ödeme yaptığınızda yenilenir; yenilememeye karar verirseniz başka bir ücret alınmaz.

12, 24 veya 36 ay için ödenen bir plan ya da eklenti için, yenilenmeden 7 gün önce size e-posta göndeririz. Kupondan sonra tam fiyatla yapılacak ilk yenilemeden önce de aynısını yaparız. Kendiliğinden yenilemeyle alınan bir ücret otomatik olarak iade edilmez: geri istemek için önce bizimle iletişime geçin (bölüm 7'ye bakın) ve açık bir neden belirtin. Her talebi ayrı ayrı değerlendiririz.

## 5. Mağaza ve üçüncü taraf ücretleri

Apple Developer Program, Google Play kaydı, LMS veya Digits lisansları ve SMS ya da WhatsApp ağ geçitleri gibi diğer sağlayıcılara ödediğiniz ücretler o sağlayıcılara ödenir. Bunları iade edemeyiz.

## 6. Bizim tarafımızda bir sorun olursa

Bizim tarafımızdaki bir sorun nedeniyle çalışan bir derleme teslim edemezsek sorunu düzeltiriz. Düzeltemezsek mevcut döneminizin kullanılmayan kısmını iade ederiz.

## 7. İade nasıl istenir

Hesabınızın e-posta adresinden bize WhatsApp'ta [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (Türkiye'de), [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (Mısır'da) veya [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (diğer ülkeler) numarasından yazın veya [{{contact_email}}](mailto:{{contact_email}}) adresine e-posta gönderin. Bir iadeyi onayladığımızda, iadeyi orijinal ödeme yönteminize göndeririz. Bankanıza bağlı olarak size ulaşması 5 ila 14 iş günü sürer.

## 8. Yasal haklarınız

Yallapp bir işletme hizmetidir. Bu politika, size uygulanan yasa kapsamındaki haklarınızı etkilemez.
`,
  },
};
