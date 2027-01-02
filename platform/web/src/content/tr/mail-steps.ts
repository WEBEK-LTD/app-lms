/** 322.12 The steps of each email service in Turkish, in the dashboard's own words (i18n/dashboard/signin.ts; tests/unit/phase322-mail-steps.test.ts holds the two together). */
export const TR_MAIL_PRESET_STEPS = `**Google** (Gmail veya Google Workspace: smtp.gmail.com, SSL/TLS ile 465 veya STARTTLS ile 587)

1. E-postaları gönderecek Google hesabı için 2 Adımlı Doğrulama'yı açın: Google Hesabınızda Güvenlik bölümünü açın.
2. Bir Uygulama şifresi oluşturun: Google Hesabınızda "Uygulama şifreleri"ni arayın, uygulamanızın adı gibi bir ad yazın ve Google'ın gösterdiği 16 harfli şifreyi kopyalayın. Google bunu yalnızca bir kez gösterir.
3. Burada kullanıcı adı olarak Gmail veya Google Workspace adresinizin tamamını yazın ve şifre olarak Uygulama şifresini yapıştırın.
4. Aynı adresten veya Gmail'de "Farklı adresten posta gönder" altında eklediğiniz bir adresten gönderin. Google diğer Gönderen adreslerini sizin adresinizle değiştirir.
5. Gmail günde yaklaşık 500, Google Workspace yaklaşık 2.000 e-posta gönderir.

**Microsoft** (Outlook.com veya Microsoft 365: smtp.office365.com, STARTTLS ile 587)

1. Kullanıcı adı olarak Outlook.com veya Microsoft 365 adresinizin tamamını yazın.
2. Microsoft 365 (iş veya okul hesabı): yöneticiniz bu posta kutusu için Authenticated SMTP'yi Microsoft 365 yönetim merkezinde açmalıdır: Users, Active users, posta kutusu, Mail, Manage email apps.
3. Hesap iki adımlı doğrulama (MFA) kullanıyorsa, Microsoft hesabınızın güvenlik ayarlarında bir uygulama şifresi oluşturun ve burada kullanın.
4. Microsoft, e-posta programları için şifreyle girişi daha fazla hesapta kapatıyor. Şifre doğru olduğu hâlde test girişin başarısız olduğunu söylemeye devam ederse yöneticinize sorun veya başka bir e-posta hizmeti kullanın.
5. Posta kutusunun kendi adresinden gönderin. Posta kutusunun onlar adına gönderme izni yoksa Microsoft diğer Gönderen adreslerini reddeder.

**Zoho Mail** (zoho.com hesapları: smtp.zoho.com, SSL/TLS ile 465 veya STARTTLS ile 587)

1. Kullanıcı adı olarak Zoho Mail adresinizin tamamını kullanın.
2. Zoho hesabınızda iki faktörlü kimlik doğrulama açıksa bir uygulama şifresi oluşturun: Zoho Accounts'ta Security'yi, ardından App Passwords'ü açın ve bu uygulama için bir tane oluşturun. Burada olağan şifreniz yerine onu kullanın.
3. Kendi alan adınız için ücretli bir Zoho paketiyle Zoho sizden bunun yerine smtppro.zoho.com kullanmanızı isteyebilir: sunucuyu "Sunucu ayarları" altında değiştirin.
4. Zoho adresinizden veya Zoho Mail'de kurulu bir takma addan gönderin. Zoho diğer Gönderen adreslerini reddeder.

**Zoho Mail (EU)** (zoho.eu hesapları: smtp.zoho.eu, SSL/TLS ile 465 veya STARTTLS ile 587)

1. Kullanıcı adı olarak Zoho Mail adresinizin tamamını kullanın.
2. Zoho hesabınızda iki faktörlü kimlik doğrulama açıksa bir uygulama şifresi oluşturun: Zoho Accounts'ta Security'yi, ardından App Passwords'ü açın ve bu uygulama için bir tane oluşturun. Burada olağan şifreniz yerine onu kullanın.
3. Kendi alan adınız için ücretli bir Zoho paketiyle Zoho sizden bunun yerine smtppro.zoho.eu kullanmanızı isteyebilir: sunucuyu "Sunucu ayarları" altında değiştirin.
4. Zoho adresinizden veya Zoho Mail'de kurulu bir takma addan gönderin. Zoho diğer Gönderen adreslerini reddeder.

**Yandex** (Yandex Mail veya Yandex 360: smtp.yandex.com, SSL/TLS ile 465)

1. Yandex Mail'de Ayarlar'ı, ardından "E-posta istemcileri"ni açın ve uygulama şifreleriyle e-posta istemcilerinden posta kutusuna erişime izin verin.
2. Bir uygulama şifresi oluşturun: Yandex ID'nizde Güvenlik'i, ardından Uygulama şifreleri'ni açın, Mail'i seçin ve şifreyi kopyalayın.
3. Burada kullanıcı adı olarak Yandex adresinizin tamamını yazın ve şifre olarak uygulama şifresini yapıştırın.
4. Yandex adresinizden gönderin. Yandex diğer Gönderen adreslerini reddeder.

**Diğer** (Web barındırıcınız veya başka bir e-posta hizmeti)

1. E-postanızı yöneten kişiden veya kuruluştan (web barındırıcınız, e-posta hizmetiniz veya BT sorumlunuz) SMTP ayarlarını isteyin: sunucu, port, güvenlik, kullanıcı adı ve şifre.
2. 465 numaralı port genellikle SSL/TLS ile, 587 numaralı port STARTTLS ile kullanılır.
3. O posta kutusuna ait bir adresten gönderin. Çoğu e-posta hizmeti diğer Gönderen adreslerini reddeder.`;
