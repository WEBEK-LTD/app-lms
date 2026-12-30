import type { DocTranslation } from "../translation-types";

/** 55 The documentation in Turkish, part 4: publishing. */
export const TR_DOCS_4: Record<string, DocTranslation> = {
  "developer-accounts": {
    title: "Geliştirici hesapları",
    description: "Google Play ve Apple geliştirici hesaplarınızı açın ve bir şirket hesabı için D-U-N-S numarası alın.",
    body: `Uygulamalarınız kendi adınızla yayınlanır; bu yüzden mağaza hesapları sizindir. Onları erkenden açın: Google ve Apple'ın kontrolleri bir günden birkaç haftaya kadar sürebilir.

## Başlamadan önce

- Her mağaza için kullanmaya devam edeceğiniz bir e-posta adresi
- Doğrudan Google'a ve Apple'a ödenen ücretler için bir ödeme kartı
- Şirketler için: yasal adı, adresi, web sitesi ve bir D-U-N-S numarası

## Bir D-U-N-S numarası alın (şirketler)

D-U-N-S numarası, Dun & Bradstreet'in şirketlere verdiği ücretsiz 9 haneli bir kimliktir. Apple kurum hesapları için ister, Google da sorar. Şirketinizi Apple'ın D-U-N-S arama sayfasında arayın, numarası yoksa oradan talep edin. Gelmesi birkaç gün sürebilir.

## Bir Google Play geliştirici hesabı açın

Bir Google hesabıyla **Google Play Console**'a kaydolun, kişisel veya kurum hesabı seçin, tek seferlik kayıt ücretini ödeyin ve kimliğinizi doğrulayın. 13 Kasım 2023'ten sonra açılmış kişisel bir hesapta Google önce en az 12 kişiyle, kesintisiz 14 gün süren kapalı bir test ister; şirket hesabında bu gerekmez ([Google Play'de yayınlayın](/docs/google-play) rehberine bakın).

## Apple Developer Program'a katılın

İki adımlı doğrulaması açık bir Apple Hesabıyla developer.apple.com'da kaydolun. **Individual** veya **Organization**'ı (D-U-N-S numaranızla) seçin ve yıllık ücreti ödeyin. Ardından aynı Apple Hesabıyla **App Store Connect**'e giriş yapın.

## Her pakette bize erişim verin

Her pakette uygulamanızı Google Play'de, paketiniz iPhone uygulamasını içeriyorsa App Store'da da sizin için biz yayınlarız: yayın e-postamızı Play Console'a ve App Store Connect'e admin olarak davet edin (**Yayın** sayfası e-postayı ve adımları gösterir) ya da Google Play hizmet hesabı anahtarını ve App Store Connect API anahtarını **Yayın** adımına ekleyin: [Kurulum adımları](/docs/setup-steps) rehberine bakın. Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps'te kendiniz yayınlarsınız: onları **Yayın › Diğer Android mağazaları**'nda bağlayın, her yeni sürüm oraya kendiliğinden gitsin.

## Samsung, Huawei ve Xiaomi

Android uygulamanız her pakette Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps'te de olabilir. Geliştirici hesapları ücretsizdir. [Samsung Galaxy Store'da yayınlayın](/docs/galaxy-store) ve [Huawei AppGallery'de yayınlayın](/docs/huawei-appgallery) rehberlerine bakın.
`,
  },
  "google-play": {
    title: "Google Play'de yayınlayın",
    description: "Uygulamanızı kendi Google Play geliştirici hesabınızla yayınlamak için panelinizdeki dosyaları kullanın.",
    body: `Uygulamanızı kendi Google Play geliştirici hesabınızla yayınlamak için panelinizdeki dosyaları kullanın. Her pakette her yeni sürümü sizin için biz yükleriz; Derlemeler sayfasında başka bir seçim yapmadıkça üretimde herkese.

## Başlamadan önce

- Bir Google Play geliştirici hesabı ([Geliştirici hesapları](/docs/developer-accounts) rehberine bakın)
- [Derlemeler ve indirmeler](/dashboard/builds) sayfasından Android App Bundle dosyanız (.aab)
- Mağaza görselleriniz: simge, öne çıkan görsel ve ekran görüntüleri
- Web sitenizde ya da herkese açık herhangi bir yerde bir gizlilik politikası sayfası

## Play Console'da uygulamayı oluşturun

Google Play Console'u açın, **Create app**'i seçin, uygulama adınızı ve varsayılan dilinizi girin ve **App** ile **Free**'yi seçin.

## Mağaza sayfasını doldurun

Kısa ve tam açıklamayı ekleyin, ardından mağaza görsellerinizden simgeyi (512 × 512), öne çıkan görseli (1024 × 500) ve telefon ekran görüntülerini yükleyin.

## Uygulama içeriği bölümünü tamamlayın

Gizlilik politikası bağlantınızı, içerik derecelendirmesini, hedef kitleyi ve veri güvenliği yanıtlarını ekleyin. Veri güvenliğinde uygulamanızın giriş için telefon numarası topladığını ve uygulamanızın istediği diğer her şeyi (ad, e-posta, şehir, siparişler) beyan edin.

Uygulamanız Yallapp'e kullanım istatistikleri de gönderir ([Analiz](/docs/analytics) rehberine bakın). Veri güvenliği formunda **App activity** altında **App interactions**, **In-app search history** ve **Other actions**'ı; **Device or other IDs** altında rastgele kurulum kimliğini beyan edin. Her biri için: **Collected**, paylaşılmaz (Yallapp sizin için işler), **processed ephemerally: no**, **optional** (insanlar uygulamanın Ayarlar'ından kapatabilir) ve amaç **Analytics**. Veriler aktarım sırasında şifrelenir ve insanlar silinmesini sizin aracılığınızla isteyebilir.

Bildirimler için Yallapp'in barındırılan API'sindeki uygulamalar, oturum açmış her telefonun bildirim jetonunu, uygulamanın orada gösterdiği dili ve oturum açtığı ülkeyi (bağlantıdan çıkarılır, IP adresinin kendisi saklanmaz) tutar; böylece bir dili okuyan ya da bir ülkede yaşayan kişilere kampanya gönderebilirsiniz. Mağazalar ayrıca oturum açmış her kişinin sepetindeki ürün sayısını (ürünleri değil) sepette kalan ürün hatırlatması için alır. **Location** altında **Approximate location**'ı, **Device or other IDs** altında bildirim jetonunu beyan edin. Her biri için: **Collected**, paylaşılmaz, zorunlu, amaç **App functionality**.

Veri güvenliği, kullanıcıların hesaplarını nasıl sildiğini de sorar. Bunu uygulamada yaparlar (**Hesap › Ayarlar › Hesabı sil**); Google'ın istediği web bağlantısı için uygulamanızın, uygulama olmadan silme isteyebilecekleri kendi sayfasını verin: [Yayın](/dashboard/publishing) sayfasındaki **Göndermeye hazır mı?** bölümü adresini (yallapp.com.tr'de \`/a/<app ID>/delete-account\`) gösterir ve uygulamayı göndermeden önce mağazaların istediği diğer her şeyi kontrol eder.

> **App access** altında inceleyicilere inceleme telefon numaranızı ve sabit kodunuzu verin: panelin **Uygulamaya giriş** sayfasından ya da WordPress veya kendi API'si olan uygulamalarda **Yayınlama** sayfasındaki **Mağaza inceleme hesabı**ndan (derlemeden önce zorunlu). Bu olmadan inceleyiciler giriş yapamaz ve uygulama reddedilebilir.

## Kapalı bir test yürütün

Google Play hesabınız 13 Kasım 2023'ten sonra açılmış kişisel bir hesapsa Google, üretime yayınlamadan önce kapalı bir test ister: en az 12 kişi, kesintisiz 14 gün boyunca testte kalmalıdır. Şirket hesabında bu gerekmez. Bir kapalı test sürümü oluşturun, .aab dosyanızı yükleyin ve test kullanıcılarınızı davet edin. Güncel gereksinimi Play Console gösterir.

## Üretime yayınlayın

Aynı .aab ile bir üretim sürümü oluşturun, sürüm notlarını ekleyin ve incelemeye gönderin. Gelecekteki her güncelleme aynı anahtarla imzalanmalıdır: anahtarınızı biz saklar ve her derlemeyi onunla imzalarız.

## Her güncellemeyi bize yükletin {#let-us-upload-every-update}

Google, bir uygulamanın ilk sürümünün elle gönderilmesini ister. Bundan sonra her yeni derleme kendiliğinden yüklenip Google'ın incelemesine gönderilebilir.

**“Benim için yayınlayın” seçtiyseniz** e-postamızı Play Console'a bir kez admin olarak ekleyin (panelinizdeki **Yayınlama** sayfasında, Kopyala düğmesiyle birlikte görünür). Gerisi bizde: ekibimiz ilk sürümü gönderir, ardından Google Play'i yalnızca sizin uygulamanız için oluşturulmuş bir anahtarla bir kez bağlar. Bağlanana kadar güncellemelerinizi ekibimiz yükler.

**Uygulamayı kendiniz yayınlıyorsanız** ilk sürümü Play Console'dan gönderin, ardından Google Play'i bir anahtarla bir kez bağlayın: uygulamanızı yayınlayabilen bir Google Cloud hizmet hesabının JSON anahtarı. Bu anahtar olmadan derlemeleriniz yine yapılır ama Google Play'e kendiliğinden ulaşmaz; **Derlemeler ve indirmeler** bunu belirtir.

1. **Google Cloud console**'da üstten projenizi seçin ya da yeni bir proje oluşturun. **APIs & Services › Library**'yi açın, **Google Play Android Developer API**'yi arayın ve **Enable**'a basın.
2. **IAM & Admin › Service accounts**'u açın ve **Create service account**'a basın. Herhangi bir ad olur ve rol gerekmez: **Done**'a basın.
3. Yeni hizmet hesabını açın, ardından **Keys › Add key › Create new key**. **JSON**'u seçip **Create**'e basın: bilgisayarınıza bir .json dosyası iner.
4. **Play Console**'da **Users and permissions**'ı açın ve **Invite new users**'a basın. Hizmet hesabının e-posta adresini yapıştırın (.iam.gserviceaccount.com ile biter). **App permissions** altında uygulamanızı ekleyin ve **Release to production, exclude devices, and use Play App Signing**, **Release apps to testing tracks** ve **Manage store presence** izinlerini verin. Ardından **Invite user**'a basın.
5. **Yayınlama** sayfasında, **Google Play'de otomatik güncellemeler** altında .json dosyasını yükleyin ve **Google Play'i bağla**'a basın. Dosyayı hemen Google ile kontrol eder, eksik bir adım varsa söyleriz. Aynı adımlar orada da gösterilir.

Bundan sonra her derleme, **Derlemeler ve indirmeler**'de bir ilk pay ya da dahili test seçmedikçe üretimde herkese gider. Google, bir uygulamanın ilk sürümünün Play Console'dan elle gönderilmesini ister: gönderilene kadar her derleme orada taslak olarak bekler ve ekibimize haber verilir.
`,
  },
  "app-store": {
    title: "App Store'da yayınlayın",
    description: "iOS uygulamanızı kendi Apple Developer hesabınızla yayınlayın.",
    body: `iOS uygulamanızı kendi Apple Developer hesabınızla yayınlayın. iOS uygulaması Growth ve üzeri paketlerle gelir; her derlemeyi sizin için TestFlight'a yükler ve App Review'a göndeririz.

## Başlamadan önce

- Bir Apple Developer Program üyeliği ([Geliştirici hesapları](/docs/developer-accounts) rehberine bakın)
- **Yayın** adımında App Store Connect API anahtarınız: iOS derlemenizi imzalamak için buna ihtiyacımız var
- Sizin için yaptığımız TestFlight yüklemesi ya da [bizden istediğiniz](/docs/builds) iOS derlemesi (.ipa)
- Mağaza görselleriniz ve iPhone ekran görüntüleriniz ile bir gizlilik politikası sayfası

## App Store Connect'te uygulamayı oluşturun

App Store Connect'te **Apps**'i açın, **+ › New App**'i seçin, iOS'u işaretleyin ve uygulama adınızı, ana dilinizi, bundle ID'yi ve bir SKU girin. Bundle ID, Mağaza sayfası adımınızdakiyle aynı olmalıdır.

## Derlemeyi yükleyin

App Store Connect anahtarınızla derlemeyi sizin için TestFlight'a biz yükleriz. Kendiniz yüklemek isterseniz .ipa dosyasını **Derlemeler ve indirmeler** sayfasından isteyin ve bir Mac'te Apple'ın **Transporter** uygulamasıyla gönderin. Derleme, Apple işledikten sonra App Store Connect'te görünür.

## App Store sayfasını doldurun

Mağaza görsellerinizden alt başlığı, açıklamayı, anahtar kelimeleri, destek adresini ve iPhone ekran görüntülerini ekleyin.

## App Privacy ve inceleme bilgilerini tamamlayın

App Privacy sorularını yanıtlayın (uygulamanız giriş için telefon numarası ve istediğiniz diğer her şeyi toplar) ve gizlilik politikası bağlantınızı ekleyin.

App Store Connect ayrıca AB hukukuna göre satıcı (trader) olup olmadığınızı sorar. Satıcının adresi, telefon numarası ve e-postası AB'de uygulamanın App Store sayfasında gösterilir.

Uygulamanız Yallapp'e kullanım istatistikleri de gönderir ([Analiz](/docs/analytics) rehberine bakın). App Privacy'de **Usage Data › Product Interaction** ve **Search History**'yi, rastgele kurulum kimliği için de **Identifiers › Device ID**'yi ekleyin. Her biri için amaç olarak **Analytics**'i seçin, "linked to the user's identity" sorusuna **No**, "used for tracking" sorusuna **No** yanıtı verin. Uygulama takip izni istemez ve App Tracking Transparency penceresine ihtiyaç duymaz: reklam kimliği kullanmaz ve veri simsarlarıyla hiçbir şey paylaşmaz.

> İnceleyicilerin giriş yapabilmesi için **App Review Information** altına inceleme telefon numaranızı ve sabit kodunuzu ekleyin: panelin **Uygulamaya giriş** sayfasından ya da WordPress veya kendi API'si olan uygulamalarda **Yayınlama** sayfasındaki **Mağaza inceleme hesabı**ndan (derlemeden önce zorunlu).

## İncelemeye gönderin

App Store Connect anahtarınızla bunu sizin için biz yaparız: Apple derlemeyi işledikten sonra sürümü kendiliğinden App Review'a gider ve onaylanınca yayınlanır (**Derlemeler ve indirmeler**'de Apple'ın aşamalı yayınını seçtiyseniz yedi gün boyunca). **Derlemeler ve indirmeler** ne zaman gönderildiğini ya da App Store Connect'in hâlâ neye ihtiyaç duyduğunu söyler; örneğin uygulamanın ilk sürümünün App Privacy yanıtları, Apple'ın API'si bunları dolduramaz. Kendiniz yayınladığınızda derlemeyi seçin, **Add for Review**'u seçin ve gönderin. iOS uygulamanız, Apple'ın kurallarının gerektirdiği gibi dijital ürünler için, [uygulama içi satın almayı](/docs/in-app-purchases) açmadığınız sürece ücretli kurslar için de satın alma düğmesi göstermez; bu yüzden iOS açıklamasında fiyatlardan ya da bunları satın almaktan söz etmeyin.

## İncelemedeyken

Uygulamanızı ekibimiz yayınladığında **Yayın** sayfası App Store'un inceleme durumunu anahtarınızla App Store Connect'ten okur: gönderildi, incelemede, yayında ya da reddedildi; her yarım saatte kontrol edilir ve değiştiğinde size e-posta gelir. Apple ya da Google uygulamayı reddettiğinde sayfa nedenini sade bir dille, yapılacakları ve nerede düzeltileceğini (örneğin inceleyenler giriş yapamadıysa **Uygulamada giriş**) ekibimizin notuyla birlikte söyler.
`,
  },
  "galaxy-store": {
    title: "Samsung Galaxy Store'da yayınlayın",
    description: "Android uygulamanızı kendi satıcı hesabınızla her Samsung telefondaki uygulama mağazası Galaxy Store'a koyun.",
    body: `Android uygulamanızı kendi satıcı hesabınızla her Samsung Galaxy telefon ve tablette bulunan uygulama mağazası Galaxy Store'a koyun. Google Play'deki Android uygulamasının aynısıdır. İlk sürümü kendiniz yüklersiniz; sonrasında her pakette hesabınızı bağlayın, her yeni sürüm oraya kendiliğinden gitsin.

## Başlamadan önce

- Bir Samsung hesabı ve Galaxy Store Seller Portal'da bir satıcı hesabı
- [Derlemeler ve indirmeler](/dashboard/builds) sayfasından Android uygulamanız (.apk)
- Mağaza görselleriniz: simge, ekran görüntüleri ve sayfa metinleri
- Web sitenizde ya da herkese açık herhangi bir yerde bir gizlilik politikası sayfası

## Satıcı hesabınızı oluşturun

Samsung hesabınızla Galaxy Store Seller Portal'a (seller.samsungapps.com) giriş yapın ve profilinizi tamamlayın. Samsung kayıt ücreti almaz; ancak ücretsiz bir uygulama için bile şirket olarak ticari satıcı statüsü gerekir: Seller Portal'da D-U-N-S numaranızla, numaranız yoksa şirket belgelerinizle başvurun. Yalnızca numaranın kontrolü 10 iş gününe kadar sürebilir; bu yüzden erken başvurun.

## Uygulamanızı ekleyin ve ilk sürümü yükleyin

Seller Portal'da **Add New Application**'ı seçin, **Android**'i işaretleyin ve uygulamanızın varsayılan dilini ve adını girin. **Binary** altında Derlemeler ve indirmeler'deki .apk dosyasını yükleyin. Samsung hiçbir aracın yeni bir uygulama kaydetmesine izin vermez; bu yüzden bu ilk yükleme her zaman elle yapılır.

> App Bundle'ı değil, .apk'yı yükleyin. .apk, uygulamanızın yükleme anahtarıyla, yani sonraki her sürümün kullandığı aynı anahtarla imzalanmıştır.

## Sayfayı doldurun ve gönderin

Mağaza görsellerinizden açıklamayı, simgeyi (512 × 512) ve ekran görüntülerini, gizlilik politikası bağlantınızı ve yaş derecelendirmesini ekleyin. **Country/Region** altında nerede satılacağını seçin. Ardından **Submit**'i seçin. Samsung uygulamayı genellikle birkaç gün içinde inceler.

> İnceleme notlarında inceleyicilere inceleme telefon numaranızı ve sabit kodunuzu verin: panelin **Uygulamaya giriş** sayfasından ya da WordPress veya kendi API'si olan uygulamalarda **Yayınlama** sayfasındaki **Mağaza inceleme hesabı**ndan (derlemeden önce zorunlu).

## Her pakette her güncelleme kendiliğinden

Uygulamanız satışa çıktığında Seller Portal'da **Assistance › API Service**'i açın ve **Publishing** kapsamıyla **Create Service Account**'u seçin. Hizmet hesabı kimliğini ve özel anahtarını kopyalayın. Ardından panelinizde **Yayın › Diğer Android mağazaları**'nı açın ve bunları uygulamanızın **content ID**'siyle (Seller Portal'ın uygulamanız için gösterdiği numara) girin. Bundan sonra başlattığınız her derleme Galaxy Store'a yüklenir ve incelemeye gönderilir.
`,
  },
  "huawei-appgallery": {
    title: "Huawei AppGallery'de yayınlayın",
    description: "Android uygulamanızı Huawei Push Kit üzerinden anlık bildirimlerle Huawei telefonlar için AppGallery'ye koyun.",
    body: `Son yıllarda satılan Huawei telefonlar Google Play olmadan gelir; bu yüzden sahipleri uygulamaları AppGallery'den kurar. Android uygulamanızı orada kendi geliştirici hesabınızla yayınlayın ve bu telefonlara da bildirimleriniz ulaşsın diye Huawei Push Kit'i ekleyin. İlk sürümü kendiniz gönderirsiniz; sonrasında her pakette hesabınızı bağlayın, her yeni sürüm oraya kendiliğinden gitsin.

## Başlamadan önce

- Bir HUAWEI ID ve HUAWEI Developers'ta doğrulanmış bir geliştirici hesabı
- [Derlemeler ve indirmeler](/dashboard/builds) sayfasından Android uygulamanız (.apk)
- Mağaza görselleriniz ve bir gizlilik politikası sayfası

## Geliştirici hesabınızı oluşturun

HUAWEI ID'nizle HUAWEI Developers'a kaydolun ve şirket ya da birey olarak kimlik doğrulamasını tamamlayın. Huawei kayıt ücreti almaz; kontrol birkaç gün sürebilir.

## Uygulamanızı AppGallery Connect'e ekleyin

AppGallery Connect'te **My projects**'i açın, bir proje oluşturun ve uygulamanızın paket adıyla (Mağaza sayfası adımınızdan) bir Android uygulaması ekleyin. Paket adı sonradan değiştirilemez.

## Huawei telefonlar için bildirimleri açın

Projede **Grow › Push Kit**'i açın ve etkinleştirin. Ardından **Project settings › App information**'ı açın: **agconnect-services.json**'ı indirin ve **App secret**'ı kopyalayın. Panelinizde **Yayın › Diğer Android mağazaları**'nı açın ve ikisini Huawei AppGallery altına ekleyin. Bir sonraki derlemeniz Huawei bildirimlerini içerir: Google Play olmayan Huawei telefonlarda uygulama Huawei Push Kit'e kaydolur ve bildirimleriniz onlara diğer telefonlar gibi ulaşır.

> Google Play olan telefonlar eskisi gibi Firebase'i kullanmaya devam eder. Huawei bildirimleri yalnızca bunu yapamayan telefonları ekler.

## İlk sürümü yükleyin ve gönderin

AppGallery Connect'te **My apps**'i açın, uygulamanızı ve **Version information**'ı seçin. Derlemeler ve indirmeler'deki .apk dosyasını yükleyin, açıklamayı, simgeyi, ekran görüntülerini, gizlilik politikası bağlantısını ve yaş derecelendirmesini doldurun ve **Submit**'i seçin. Huawei uygulamayı genellikle birkaç gün içinde inceler.

> İnceleyicilerin giriş yapabilmesi için inceleme notlarına inceleme telefon numaranızı ve sabit kodunuzu ekleyin.

## Her pakette her güncelleme kendiliğinden

AppGallery Connect'te **Users and permissions › API key › Connect API**'yi açın ve **App administrator** rolüyle bir API istemcisi oluşturun. İstemci kimliğini ve anahtarını **Yayın › Diğer Android mağazaları**'na kopyalayın. Bundan sonra başlattığınız her derleme AppGallery'ye yüklenir ve incelemeye gönderilir.
`,
  },
  "xiaomi-getapps": {
    title: "Xiaomi GetApps'te yayınlayın",
    description: "Android uygulamanızı kendi geliştirici hesabınızla Xiaomi, Redmi ve POCO telefonlardaki uygulama mağazası GetApps'e koyun.",
    body: `Xiaomi, Redmi ve POCO telefonlar Xiaomi'nin kendi uygulama mağazası GetApps ile gelir. Android uygulamanızı orada kendi geliştirici hesabınızla yayınlayın: Google Play'deki Android uygulamasının aynısıdır. İlk sürümü kendiniz gönderirsiniz; sonrasında her pakette hesabınızı bağlayın, her yeni sürüm oraya kendiliğinden gitsin.

## Başlamadan önce

- Bir Xiaomi hesabı ve Xiaomi geliştirici platformunda bir geliştirici hesabı
- [Derlemeler ve indirmeler](/dashboard/builds) sayfasından Android uygulamanız (.apk)
- Mağaza görselleriniz: simge (512 × 512), ekran görüntüleri ve sayfa metinleri
- Web sitenizde ya da herkese açık herhangi bir yerde bir gizlilik politikası sayfası

## Geliştirici hesabınızı oluşturun

Xiaomi hesabınızla Xiaomi geliştirici platformunda (dev.mi.com) şirket ya da birey olarak geliştirici olarak kaydolun ve Xiaomi'nin kimlik kontrolünü tamamlayın. Xiaomi'nin GetApps için uluslararası bir geliştirici sitesi de vardır (global.developer.mi.com).

## Uygulamanızı ekleyin ve ilk sürümü gönderin

Uygulamanızı paket adıyla (Mağaza sayfası adımınızdan) oluşturun ve Derlemeler ve indirmeler'deki .apk dosyasını yükleyin. Xiaomi uygulamanın size ait olduğunu göstermenizi isteyebilir: verdiği adımları izleyin ve uygulamanızın anahtarıyla imzalanmış bir dosya isterse bize ulaşın.

> App Bundle'ı değil, .apk'yı yükleyin. .apk, uygulamanızın yükleme anahtarıyla, yani sonraki her sürümün kullandığı aynı anahtarla imzalanmıştır.

## Sayfayı doldurun ve gönderin

Açıklamayı, simgeyi, ekran görüntülerini, gizlilik politikası bağlantınızı ve yaş derecelendirmesini ekleyip gönderin. Xiaomi uygulamayı genellikle birkaç iş günü içinde inceler.

> İnceleme notlarında inceleyicilere inceleme telefon numaranızı ve sabit kodunuzu verin: panelin **Uygulamaya giriş** sayfasından ya da WordPress veya kendi API'si olan uygulamalarda **Yayınlama** sayfasındaki **Mağaza inceleme hesabı**ndan (derlemeden önce zorunlu).

## Her pakette her güncelleme kendiliğinden

Uygulamanız GetApps'te yer aldığında, geliştirici platformunun uygulama yönetiminden otomatik yayın API sayfasını açın. Gösterilen **özel anahtarı** kopyalayın ve Xiaomi'nin **genel sertifikasını** indirin. Ardından panelinizde **Yayın › Diğer Android mağazaları**'nı açın ve bunları giriş yaptığınız e-postayla girin. Yenilikleri de yazabilirsiniz; Xiaomi onu güncellemeyle birlikte gösterir. Bundan sonra başlattığınız her derleme Xiaomi GetApps'e yüklenir ve incelemeye gönderilir.

> Xiaomi her yüklemeyi uygulamanızın simgesiyle doğrudan incelemeye gönderir. Xiaomi konsolunda özel anahtarı sıfırlamak eskisini geçersiz kılar: yenisini panelinize girin.

Geliştirici hesabınızda otomatik yayın sayfası yoksa yüklemeler elle kalır: Derlemeler ve indirmeler'den .apk'yı indirin ve yeni bir sürüm olarak gönderin.
`,
  },
  builds: {
    title: "Derlemeler ve indirmeler",
    description: "Derlemelerinizi izleyin ve APK, App Bundle ve mağaza görsellerinizi indirin; yükleme anahtarınızı veya iPhone dosyanızı isteyin.",
    body: `Panelinizdeki **Derlemeler ve indirmeler** sayfası, uygulamanızın her derlemesini sürümü ve durumuyla birlikte ve indirilecek dosyalarla listeler.

## Derlemeler ne zaman başlar

İlk derlemeniz kurulum adımlarını bitirdiğinizde başlar. Bundan sonra yeni bir sürüme ihtiyaç duyduğunuzda **Yeni derleme başlat** ile yenisini başlatın ([Bir güncelleme yayınlayın](/docs/updates) rehberine bakın). Sayfa, bir derleme çalışırken her adımı gösterir. Uygulamanızda hem Android hem iPhone uygulaması olduğunda, düğmenin altındaki **Yalnızca Android** ve **Yalnızca iPhone** bunlardan birini aynı sürümle tek başına derler; **Yeni derleme başlat** her zaman ikisini de yapar.


## Bir derleme başlamadan önce

Bir derleme başlamadan önce kullanacaklarını kontrol ediyoruz: simgeniz, Firebase dosyalarınızın uygulamanızın paket adı ve paket kimliğiyle eşleşmesi, App Store Connect anahtarınız ve imzalama anahtarlarınız. Derlemeyi başarısız kılacak her şey **Bir sonraki derlemeden önce** altında ne yapılacağı ve düzeltme bağlantısıyla görünür; derleme düzelene kadar bekler. Onu durdurmayan şeyler (örneğin henüz Firebase dosyası olmaması) bilginiz olsun diye görünür.

## Bir derleme bitmediğinde

Sayfa nedenini sade sözcüklerle ve ne yapılacağını söyler; örneğin başka bir paket adı için Firebase dosyası, kabul bekleyen bir Apple sözleşmesi ya da mağazada zaten olan bir sürüm. **Derlemenin yazdıkları** derleme çıktısının sonunu, anahtarlarınız ve parolalarınız olmadan gösterir. Sorun derleme makinemizdeyse derlemeyi yeniden başlatın.

## Bir derlemeyi olduğu gibi yeniden derleyin

Hazır bir derlemenin yanındaki **Olduğu gibi yeniden derle**, onu aynı uygulama koduyla, ayarlarla ve mağaza sayfasıyla, yeni bir sürüm numarasıyla yeniden yapar. En yeni derlemede bir sorun olduğunda ve önceki uygulamayı mağazalara geri getirmek istediğinizde kullanın.

## Aşamalı yayın

Sizin için yayınladığımızda **Aşamalı yayın** yeni bir sürümü önce bazı kişilere gönderir. Google Play'de önce kimin alacağını seçin (Android kullanıcılarının %1'i ile %50'si arası): sürüm bu oran için üretime gider ve sayfa, herkese ulaşana kadar **Devam et**, **Durdur** ve **Herkese yayınla** seçeneklerini gösterir. App Store'da **aşamalı yayın**, Apple'ın sürümü yedi gün boyunca her gün daha fazla iPhone kullanıcısına göndermesini sağlar; **Duraklat**, **Sürdür** ya da **Herkese yayınla** diyebilirsiniz. Google Play hizmet hesabınızın üretime yayınlama izni olmalı.

## Kullanılabilecek sürümler

**Kullanılabilecek sürümler** bölümünde bir **en düşük sürüm** belirleyin: uygulamanızın daha eski sürümleri, yüklendikleri mağazaya (Google Play, Galaxy Store, AppGallery ya da App Store'daki sayfanız) giden bir düğmeyle **Güncelleme gerekli** ekranında durur. **Önerilen sürüm** ise daha eski sürümlerden bir kez güncellemelerini ister; kullanıcılar **Şimdi değil** ile devam edebilir. İçeriği nereden gelirse gelsin, uygulamanızın her kopyası açıldığında sorar. Her sürüme izin vermek için kutuyu boş bırakın.

## Önceki bir derlemeye geri dönün

Hazır bir önceki derlemenin yanındaki **Bu derlemeye geri dön**, o derlemedekileri geri getirir: uygulamanızın adı, renkleri, şablonu, yazı tipi, simgesi ve logosu ile mağaza sayfası. O zaman yayında olan sayfalar **Sayfalar ve görünüm**'deki taslağınıza döner; kontrol edip yayınlayın. Ardından derleme aynı uygulama koduyla, mağazalar için yeni bir sürüm numarasıyla yeniden yapılır. **Kullanılabilecek sürümler** altındaki **Kullanılan sürümler**, son 7 günde açılan sürümleri ve hangilerinin en düşük sürümün altında olduğunu gösterir.

## Otomatik derlemeler

Otomatik derlemeli paketlerde, uygulamanın kendisini (adını, simgesini, renklerini, Firebase dosyalarını, bağlantılarını), sizin için yayınladığımızda mağaza sayfasını ya da gittiği mağazaları değiştiren bir kayıt, son kaydınızdan on dakika sonra yeni bir derleme başlatır; böylece birkaç değişiklik tek derlemeye girer. Sayfalar, metinler, fiyatlar ve ayarlar uygulamaya derleme olmadan ulaşır. Sayfa bekleyen derlemenin ne zaman başlayacağını söyler; **Yeni derleme başlat** onu hemen başlatır.

## Dosyalarınız

- **APK**: denemek için doğrudan bir Android telefona kurun.
- **App Bundle (.aab)**: Google Play'e yüklediğiniz dosya.
- **Mağaza görselleri**: mağaza simgeleri, öne çıkan görsel, ekran görüntüleriniz ve sayfa metniniz.
- WordPress sitelerinde **WordPress eklentisi** (.zip).

İndirme bağlantıları sayfa her açıldığında yeniden oluşturulur ve birkaç dakika sonra geçersiz olur. Yenileri için sayfayı yenileyin.

iPhone uygulaması Growth ve üzeri paketlerle gelir ve Yayın adımında App Store Connect API anahtarı gerektirir. Onu sizin için TestFlight'a yükler ve App Review'a göndeririz.

## Yükleme anahtarınızı veya iPhone dosyanızı isteyin

Uygulamanızı korumak için iki dosya istek üzerine verilir: **Android yükleme anahtarı** (anahtar deposu ve şifreleri) ve **iOS derlemesi (.ipa)**. **Derlemeler ve indirmeler** sayfasında **Dosya isteyin**'i açın, dosyayı seçin, ne için gerektiğini yazın ve gönderin. Ekibimiz her isteği inceler ve size orada ve e-postayla yanıt verir. Onaylandıktan sonra **İndir** 7 gün açık kalır; sonra yeniden isteyin. Dosyayı güvenli bir yerde saklayın: ona sahip olan kişi uygulamanızın güncellemelerini imzalayabilir.

## Derleme geçmişi

**Derleme geçmişi**, Android ve iPhone için son başarılı derlemeyi ve tamamlanmayan son derlemeyi gösterir. Geri dönebileceğiniz eski sürümler **Geri dönebileceğiniz önceki sürümler** altındadır.

## İmzalama anahtarınız güvende

Android imzalama anahtarınız ilk derlemenizle oluşturulur, şifreli saklanır ve asla değiştirilmez; böylece uygulamanızı Google Play'de her zaman güncelleyebilirsiniz.

## Yayınlamadan önce deneyin

APK'yı bir Android telefona kurun (telefon sorduğunda tarayıcınızdan veya dosyalar uygulamasından kuruluma izin verin). iOS derlemesini TestFlight ile deneyin.
`,
  },
  updates: {
    title: "Bir güncelleme yayınlayın",
    description: "Yeni sürüm olmadan neyin değiştiği ve gerektiğinde bir sürümü nasıl derleyip yayınlayacağınız.",
    body: `Çoğu değişiklik yeni bir uygulama sürümü gerektirmez: içerik, fiyatlar, sayfalar, görünüm, diller ve giriş ayarları web sitenizden veya panelinizden gelir ve uygulama bir sonraki açılışta bunları gösterir. Uygulama adınızı, simgenizi veya logonuzu değiştirdiğinizde ya da yeni uygulama özellikleri yayınladığımızda yeni bir sürüm derleyin.

## Yeni bir derleme başlatın

[Derlemeler ve indirmeler](/dashboard/builds) sayfasını açın, **Yeni derleme başlat**'ı seçin ve yeni uygulama sürümünü girin, örneğin 1.0.1. Her derleme otomatik olarak daha yüksek bir sürüm kodu alır.

## Yeni sürümü yayınlayın

Kendiniz yayınladığınızda yeni .aab'yi indirin (.ipa'yı bizden isteyin), ardından Google Play Console'da yeni bir sürüm (ve App Store Connect'te yeni bir versiyon) oluşturun. Her pakette yeni sürümü sizin için Google Play'de üretime, iPhone uygulaması için de App Review'a biz yükleriz ve her adımı Derlemeler ve indirmeler sayfasında izleyebilirsiniz. Yallapp'in kendi uygulaması iyileştiğinde uygulamanız da kendiliğinden yeni bir derleme alır. Growth ve üzerinde uygulamanızın ayarlarını değiştirdiğinizde yeni bir derleme kendiliğinden başlar.

> Her zaman aynı Android imzalama anahtarını kullanın. Google Play farklı bir anahtarla imzalanmış güncellemeleri reddeder.

## İnsanlardan güncellemelerini isteyin

İnsanların yeni sürüme güncellemesini sağlamak için en düşük uygulama sürümünü belirleyin: WordPress'te Yallapp eklentisinin **Updates & maintenance** ayarlarında. Uygulama o zaman eski sürümlerden güncellemelerini ister.
`,
  },
  "store-rejections": {
    title: "Mağaza uygulamanızı reddederse",
    description: "Google ve Apple'ın bir uygulamayı reddetmesinin en yaygın nedenleri ve her birinin nasıl düzeltileceği.",
    body: `Apple ve Google her reddi mesajlarında açıklar. En yaygın nedenler ve nasıl düzeltilecekleri şunlardır.

## İnceleyiciler giriş yapamadı

Bir inceleme telefon numarası ve sabit bir kod belirleyin (panelin **Uygulamaya giriş** sayfasında ya da WordPress eklentisindeki **Store review access**'te) ve ikisini de inceleyicilere verin: Google Play Console'da **App access** altında, App Store Connect'te **App Review Information** altında.

## Eksik gizlilik bilgileri

Bir gizlilik politikası sayfası ekleyin, iki mağazada ve Mağaza sayfası adımında bağlantısını verin ve veri güvenliği (Google) ile App Privacy (Apple) yanıtlarını tamamlayın.

## Yetersiz içerik

İnceleme hesabının gerçek içerik görebildiğinden emin olun: dersli kurslar, ürünler, hizmetler veya ilanlar. Boş bir uygulama sınırlı işlevsellik nedeniyle reddedilebilir.

## iOS'ta satın almalar

iOS uygulamanız dijital ürün satmaz; ücretli kursları da yalnızca App Store üzerinden, [uygulama içi satın almayla](/docs/in-app-purchases) satar. Fiyatları ve bunları başka yerden satın alma bağlantılarını App Store açıklamanızdan ve ekran görüntülerinizden kaldırın.

## Hesap silme

Apple, insanların hesaplarını uygulama içinde silebilmesini şart koşar. Yallapp uygulamalarında bu, hesap ayarlarındadır; sorarlarsa inceleyiciyi oraya yönlendirin.

## Web sitesine benzeyen içerik

Apple, bir çerçevedeki web sayfasına benzeyen uygulamaları reddedebilir. Ana sayfanızı [Sayfalar ve görünüm](/docs/pages-and-look) bölümünde bloklarla oluşturun ve tek bir web sayfası yerine içeriğinizin yerel listelerini kullanın.

---

Hâlâ takıldınız mı? Ret mesajını WhatsApp'tan bize gönderin, yanıt vermenize yardım edelim.
`,
  },
};
