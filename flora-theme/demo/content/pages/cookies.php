<?php
/**
 * Demo page: Cookie policy.
 *
 * Lists the cookies and browser storage the theme and WooCommerce set by
 * default. Add any tool you install yourself (analytics, advertising,
 * chat) to the table before publishing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'en' => array(
		'title'   => 'Cookie policy',
		'slug'    => 'cookies',
		'excerpt' => 'The cookies and browser storage this website uses, why, and how to control them.',
		'desc'    => 'Which cookies the Kech Flora website uses, how long they last and how to refuse or delete them.',
		'content' => <<<'HTML'
<p><em>Last updated: 10 December 2026</em></p>

<p>A cookie is a small file a website stores in your browser. Similar technologies, such as local storage, work in the same way. This page lists those we use and why. It completes our Privacy policy.</p>

<h2>1. Cookies needed for the website to work</h2>
<p>These cookies are needed for the basket, the checkout, your account and your preferences. They do not require your consent, as provided by Law No. 09-08 and the rules applicable in the European Union for strictly necessary cookies.</p>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash, woocommerce_items_in_cart</td><td>Remember the contents of your basket</td><td>Session</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>Keep your basket and checkout details between pages</td><td>2 days</td></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>Keep you signed in to your account</td><td>Session, or 14 days if you choose “Remember me”</td></tr>
<tr><td>wordpress_test_cookie</td><td>Check that your browser accepts cookies</td><td>Session</td></tr>
<tr><td>yf_lang</td><td>Remember the language you chose</td><td>1 year</td></tr>
<tr><td>yf_cur</td><td>Remember the currency you chose to display prices</td><td>1 year</td></tr>
</tbody>
</table>

<h2>2. Preferences and convenience</h2>
<p>These help you shop more easily. They stay in your browser and are not used to track you on other websites.</p>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>Remember the products you saved to your wishlist</td><td>1 year</td></tr>
<tr><td>yf_rv</td><td>Show the products you viewed recently</td><td>60 days</td></tr>
<tr><td>Local storage: yfTopbar</td><td>Remember that you closed the announcement bar</td><td>Until you clear your browser data</td></tr>
<tr><td>Local and session storage: popup display</td><td>Avoid showing you the same popup too often</td><td>Up to the period set for each popup</td></tr>
<tr><td>Session storage: basket fragments</td><td>Update the basket icon without reloading the page</td><td>Until you close the tab</td></tr>
</tbody>
</table>

<h2>3. Payment</h2>
<p>When you pay by card, our payment provider[yf_store_if field="payment_provider"], [yf_store field="payment_provider"],[/yf_store_if] may set its own cookies on its secure page to process the payment and prevent fraud. They are governed by its own policy.</p>

<h2>4. Audience measurement and advertising</h2>
<p>By default, this website uses no audience measurement or advertising cookies. If we add such tools, we will list them here and ask for your consent before setting them.</p>

<h2>5. How to control cookies</h2>
<p>You can delete cookies and block them in your browser settings. If you block the necessary cookies, the basket and checkout will not work. Help pages: Chrome, Firefox, Safari and Edge each explain how to manage cookies in their settings.</p>

<h2>6. Contact</h2>
<p>For any question about cookies or your data, write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
		,
	),
	'fr' => array(
		'title'   => 'Politique cookies',
		'slug'    => 'politique-cookies',
		'excerpt' => 'Les cookies et le stockage navigateur utilisés par ce site, pourquoi, et comment les contrôler.',
		'desc'    => 'Les cookies utilisés par le site Kech Flora, leur durée et comment les refuser ou les supprimer.',
		'content' => <<<'HTML'
<p><em>Dernière mise à jour : 10 décembre 2026</em></p>

<p>Un cookie est un petit fichier qu’un site enregistre dans votre navigateur. Des technologies similaires, comme le stockage local, fonctionnent de la même manière. Cette page présente ceux que nous utilisons et pourquoi. Elle complète notre politique de confidentialité.</p>

<h2>1. Cookies nécessaires au fonctionnement du site</h2>
<p>Ces cookies sont indispensables au panier, à la commande, à votre compte et à vos préférences. Ils ne nécessitent pas votre consentement, conformément à la loi n° 09-08 et aux règles applicables dans l’Union européenne aux cookies strictement nécessaires.</p>
<table>
<thead><tr><th>Nom</th><th>Finalité</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash, woocommerce_items_in_cart</td><td>Mémoriser le contenu de votre panier</td><td>Session</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>Conserver votre panier et vos informations de commande d’une page à l’autre</td><td>2 jours</td></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>Vous garder connecté à votre compte</td><td>Session, ou 14 jours si vous cochez « Se souvenir de moi »</td></tr>
<tr><td>wordpress_test_cookie</td><td>Vérifier que votre navigateur accepte les cookies</td><td>Session</td></tr>
<tr><td>yf_lang</td><td>Mémoriser la langue choisie</td><td>1 an</td></tr>
<tr><td>yf_cur</td><td>Mémoriser la devise choisie pour l’affichage des prix</td><td>1 an</td></tr>
</tbody>
</table>

<h2>2. Préférences et confort</h2>
<p>Ils facilitent vos achats. Ils restent dans votre navigateur et ne servent pas à vous suivre sur d’autres sites.</p>
<table>
<thead><tr><th>Nom</th><th>Finalité</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>Mémoriser les produits ajoutés à vos favoris</td><td>1 an</td></tr>
<tr><td>yf_rv</td><td>Afficher les produits consultés récemment</td><td>60 jours</td></tr>
<tr><td>Stockage local : yfTopbar</td><td>Mémoriser que vous avez fermé la barre d’annonce</td><td>Jusqu’à l’effacement des données du navigateur</td></tr>
<tr><td>Stockage local et de session : affichage des fenêtres</td><td>Éviter de vous montrer trop souvent la même fenêtre</td><td>Selon la période définie pour chaque fenêtre</td></tr>
<tr><td>Stockage de session : fragments du panier</td><td>Mettre à jour l’icône du panier sans recharger la page</td><td>Jusqu’à la fermeture de l’onglet</td></tr>
</tbody>
</table>

<h2>3. Paiement</h2>
<p>Lorsque vous payez par carte, notre prestataire de paiement[yf_store_if field="payment_provider"], [yf_store field="payment_provider"],[/yf_store_if] peut déposer ses propres cookies sur sa page sécurisée pour traiter le paiement et prévenir la fraude. Ils relèvent de sa propre politique.</p>

<h2>4. Mesure d’audience et publicité</h2>
<p>Par défaut, ce site n’utilise aucun cookie de mesure d’audience ni de publicité. Si nous ajoutons de tels outils, nous les indiquerons ici et vous demanderons votre consentement avant de les déposer.</p>

<h2>5. Contrôler les cookies</h2>
<p>Vous pouvez supprimer et bloquer les cookies dans les réglages de votre navigateur. Si vous bloquez les cookies nécessaires, le panier et la commande ne fonctionneront pas. Chrome, Firefox, Safari et Edge expliquent chacun dans leur aide comment gérer les cookies.</p>

<h2>6. Contact</h2>
<p>Pour toute question sur les cookies ou vos données, écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
		,
	),
	'ar' => array(
		'title'   => 'سياسة ملفات تعريف الارتباط',
		'slug'    => 'ملفات-تعريف-الارتباط',
		'excerpt' => 'ملفات تعريف الارتباط والتخزين في المتصفح التي يستعملها هذا الموقع، ولماذا، وكيف تتحكم فيها.',
		'desc'    => 'ملفات تعريف الارتباط التي يستعملها موقع Kech Flora، ومدة بقائها، وكيف ترفضها أو تحذفها.',
		'content' => <<<'HTML'
<p><em>آخر تحديث: 10 ديسمبر 2026</em></p>

<p>ملف تعريف الارتباط ملف صغير يحفظه الموقع في متصفحك، وتعمل تقنيات مشابهة مثل التخزين المحلي بالطريقة نفسها. تعرض هذه الصفحة ما نستعمله منها ولماذا، وهي مكمّلة لسياسة الخصوصية.</p>

<h2>1. ملفات ضرورية لعمل الموقع</h2>
<p>هذه الملفات ضرورية للسلة وإتمام الطلب وحسابك وتفضيلاتك، ولا تتطلب موافقتك، وفقاً للقانون رقم 09-08 وللقواعد المطبقة في الاتحاد الأوروبي على الملفات الضرورية تماماً.</p>
<table>
<thead><tr><th>الاسم</th><th>الغرض</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash, woocommerce_items_in_cart</td><td>تذكّر محتوى سلتك</td><td>مدة الجلسة</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>الاحتفاظ بسلتك وبيانات الطلب بين الصفحات</td><td>يومان</td></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>إبقاؤك متصلاً بحسابك</td><td>مدة الجلسة، أو 14 يوماً إن اخترت «تذكرني»</td></tr>
<tr><td>wordpress_test_cookie</td><td>التحقق من أن متصفحك يقبل ملفات تعريف الارتباط</td><td>مدة الجلسة</td></tr>
<tr><td>yf_lang</td><td>تذكّر اللغة التي اخترتها</td><td>سنة واحدة</td></tr>
<tr><td>yf_cur</td><td>تذكّر العملة التي اخترتها لعرض الأسعار</td><td>سنة واحدة</td></tr>
</tbody>
</table>

<h2>2. التفضيلات وسهولة الاستعمال</h2>
<p>تسهّل عليك التسوق، وتبقى في متصفحك، ولا تُستعمل لتتبعك في مواقع أخرى.</p>
<table>
<thead><tr><th>الاسم</th><th>الغرض</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>تذكّر المنتجات التي أضفتها إلى المفضلة</td><td>سنة واحدة</td></tr>
<tr><td>yf_rv</td><td>عرض المنتجات التي شاهدتها مؤخراً</td><td>60 يوماً</td></tr>
<tr><td>التخزين المحلي: yfTopbar</td><td>تذكّر أنك أغلقت شريط الإعلانات</td><td>إلى أن تمسح بيانات المتصفح</td></tr>
<tr><td>التخزين المحلي وتخزين الجلسة: عرض النوافذ المنبثقة</td><td>تجنّب عرض النافذة نفسها عليك كثيراً</td><td>حسب المدة المحددة لكل نافذة</td></tr>
<tr><td>تخزين الجلسة: أجزاء السلة</td><td>تحديث أيقونة السلة دون إعادة تحميل الصفحة</td><td>إلى أن تغلق علامة التبويب</td></tr>
</tbody>
</table>

<h2>3. الدفع</h2>
<p>حين تدفع بالبطاقة، قد يضع مزوّد خدمة الدفع لدينا[yf_store_if field="payment_provider"]، [yf_store field="payment_provider"]،[/yf_store_if] ملفاته الخاصة في صفحته الآمنة لمعالجة الدفع ومنع الاحتيال، وتخضع لسياسته الخاصة.</p>

<h2>4. قياس عدد الزوار والإعلانات</h2>
<p>لا يستعمل هذا الموقع افتراضياً أي ملفات لقياس عدد الزوار أو للإعلانات. وإن أضفنا أدوات من هذا النوع، فسنذكرها هنا ونطلب موافقتك قبل وضعها.</p>

<h2>5. كيف تتحكم في ملفات تعريف الارتباط</h2>
<p>يمكنك حذف ملفات تعريف الارتباط وحظرها من إعدادات متصفحك. وإن حظرت الملفات الضرورية فلن تعمل السلة ولا إتمام الطلب. تشرح صفحات المساعدة في Chrome وFirefox وSafari وEdge كيفية إدارتها.</p>

<h2>6. التواصل</h2>
<p>لأي سؤال بشأن ملفات تعريف الارتباط أو بياناتك، راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
		,
	),
);
