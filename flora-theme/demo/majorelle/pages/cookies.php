<?php
/**
 * Majorelle demo page: Cookie policy.
 *
 * Lists the cookies and browser storage the theme and WooCommerce really
 * set (checked against assets/js/{shop,theme,marketing}.js and
 * inc/modules/{i18n,currency,shop}): yf_lang, yf_cur, yf_wishlist, yf_rv,
 * the WooCommerce and WordPress cookies, and the yfTopbar, yf_visitor,
 * yf_pop_*, yf_frag storage keys. Add any tool you install yourself
 * (analytics, advertising, chat, maps) to the tables before publishing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'cookies',
	'title'    => array(
		'en' => 'Cookie policy',
		'fr' => 'Politique cookies',
		'ar' => 'سياسة ملفات تعريف الارتباط',
	),
	'slug'     => array(
		'en' => 'cookies',
		'fr' => 'politique-cookies',
		'ar' => 'ملفات-تعريف-الارتباط',
	),
	'excerpt'  => array(
		'en' => 'Every cookie and browser storage item this website uses, by name, with its purpose and how long it lasts, and how to refuse or delete them.',
		'fr' => 'Chaque cookie et chaque élément de stockage du navigateur utilisé par ce site, par nom, avec sa finalité et sa durée, et la façon de les refuser ou de les supprimer.',
		'ar' => 'كل ملفات تعريف الارتباط وعناصر التخزين في المتصفح التي يستعملها هذا الموقع، بأسمائها وغرضها ومدتها، وطريقة رفضها أو حذفها.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Cookie policy | Kech Flora',
			'fr' => 'Politique cookies | Kech Flora',
			'ar' => 'سياسة ملفات تعريف الارتباط | Kech Flora',
		),
		'desc'  => array(
			'en' => 'The cookies and browser storage the Kech Flora website uses, by name, purpose and duration. No advertising or tracking cookies by default.',
			'fr' => 'Les cookies et le stockage du navigateur utilisés par le site Kech Flora, par nom, finalité et durée. Aucun cookie publicitaire par défaut.',
			'ar' => 'ملفات تعريف الارتباط والتخزين في المتصفح التي يستعملها موقع Kech Flora، بالاسم والغرض والمدة. لا ملفات إعلانية بشكل افتراضي.',
		),
	),
	'sections' => array(

		/* ------------------------------------------------------------ hero */
		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'Policies',
				'fr' => 'Informations légales',
				'ar' => 'السياسات',
			),
			'title'   => array(
				'en' => 'Cookies, {named one by one}',
				'fr' => 'Les cookies, {un par un}',
				'ar' => 'ملفات تعريف الارتباط {واحداً واحداً}',
			),
			'lead'    => array(
				'en' => 'This website keeps a few small notes in your browser: your basket, your language, the bouquets you saved. No advertising, no tracking across other sites. Here is each one, by name.',
				'fr' => 'Ce site garde quelques petites notes dans votre navigateur : votre panier, votre langue, les bouquets mis de côté. Pas de publicité, pas de suivi sur d’autres sites. Les voici, un par un.',
				'ar' => 'يحتفظ هذا الموقع ببضع ملاحظات صغيرة في متصفحك: سلتك، ولغتك، والباقات التي حفظتها. لا إشهار ولا تتبّع عبر مواقع أخرى. وهذه هي، واحدة واحدة.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Privacy policy', 'fr' => 'Politique de confidentialité', 'ar' => 'سياسة الخصوصية' ),
					'link'  => 'page:privacy',
				),
			),
		),

		/* ----------------------------------------------------------- legal */
		array(
			'type'    => 'legal',
			'id'      => 'policy',
			'toc'     => true,
			'updated' => '2026-12-10',
			'body'    => array(
				'en' => <<<'HTML'
<p>A cookie is a small file a website stores in your browser. Similar technologies, such as local storage and session storage, work in the same way. This page lists those we use, why, and for how long. It completes our Privacy policy.</p>

<h3>1. Our approach</h3>
<ul>
<li>By default, this website sets only its own cookies, for this website. It uses no advertising cookies and no audience measurement cookies.</li>
<li>Cookies that are strictly necessary for the website to work, or for a feature you ask for (your basket, your language, your wishlist), do not require your consent, as provided by Law No. 09-08 and the rules applicable in the European Union.</li>
<li>Any other cookie (audience measurement, advertising, social networks) would only be set after you have given your consent, and would be listed on this page first.</li>
</ul>

<h3>2. Cookies needed for the website to work</h3>
<p>These cookies are needed for the basket, the checkout, your account and your preferences.</p>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash, woocommerce_items_in_cart</td><td>Remember the contents of your basket</td><td>Session</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>Keep your basket and checkout details between pages</td><td>2 days (longer while you are signed in)</td></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>Keep you signed in to your account</td><td>Session, or 14 days if you choose to stay signed in (always the case when you sign in with a one-time code)</td></tr>
<tr><td>wordpress_test_cookie</td><td>Check that your browser accepts cookies</td><td>Session</td></tr>
<tr><td>yf_lang</td><td>Remember the language you chose (English, French or Arabic)</td><td>1 year</td></tr>
<tr><td>yf_cur</td><td>Remember the currency you chose to display prices; payment is always in MAD</td><td>1 year</td></tr>
</tbody>
</table>

<h3>3. Preferences and convenience</h3>
<p>These help you shop more easily. They stay in your browser, are read only by this website and are not used to track you on other websites.</p>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>Remember the products you saved to your wishlist before signing in (once you sign in, the list moves to your account and the cookie is cleared)</td><td>1 year</td></tr>
<tr><td>yf_rv</td><td>Show the products you viewed recently, when this feature is turned on</td><td>60 days</td></tr>
<tr><td>comment_author_*, comment_author_email_*</td><td>Pre-fill your name and email in the review form, only if you tick the box to save them</td><td>About 1 year</td></tr>
</tbody>
</table>

<h3>4. Local storage and session storage</h3>
<p>These items are kept in your browser and are never sent to us automatically. Local storage stays until you clear your browser data; session storage is erased when you close the tab.</p>
<table>
<thead><tr><th>Name</th><th>Purpose</th><th>Duration</th></tr></thead>
<tbody>
<tr><td>yfTopbar (local storage)</td><td>Remember that you closed the announcement bar, so that it stays closed until its message changes</td><td>Until you clear your browser data</td></tr>
<tr><td>yf_visitor (local storage)</td><td>Note the date of your first visit, so that a welcome message is shown to new visitors only</td><td>Until you clear your browser data</td></tr>
<tr><td>yf_pop_* (local storage)</td><td>Remember that you closed a popup or already signed up, so that it is not shown to you too often</td><td>Until you clear your browser data, or the period set for each popup</td></tr>
<tr><td>yf_pop_s_* (session storage)</td><td>Show a popup at most once during a visit</td><td>Until you close the tab</td></tr>
<tr><td>yf_pop_clicked (session storage)</td><td>Remember which popup you clicked during the visit, to count anonymously whether it led to a basket addition</td><td>Until you close the tab</td></tr>
<tr><td>yf_frag (session storage)</td><td>Update the basket icon without reloading the page</td><td>Until you close the tab</td></tr>
</tbody>
</table>

<h3>5. Popup statistics without cookies</h3>
<p>To know whether our messages are useful, the website counts how many times a popup is shown, clicked or followed by a basket addition. Each count sends only the popup’s number and the type of event: no cookie, no identifier, nothing that names you. Your IP address is used only for a short time, to stop abuse of these counters.</p>

<h3>6. Payment</h3>
<p>When you pay by card, our payment provider[yf_store_if field="payment_provider"], [yf_store field="payment_provider"],[/yf_store_if] may set its own cookies on its secure page to process the payment and prevent fraud. They are governed by its own policy.</p>

<h3>7. Content from other services</h3>
<p>A page may contain a link to WhatsApp, Instagram or another service. A simple link sets no cookie; that service’s cookies apply only once you open it. If we ever embed content from another service in a page (a map or a video, for example), we will list its cookies here and, where required, load it only after your consent.</p>

<h3>8. Audience measurement and advertising</h3>
<p>By default, this website uses no audience measurement or advertising cookies. If we add such tools, we will list them here and ask for your consent before setting them. You will be able to withdraw your consent at any time, as easily as you gave it.</p>

<h3>9. For shop staff only</h3>
<p>People who manage the shop also receive WordPress administration cookies (wp-settings-*, wp-settings-time-*, 1 year) and keep a few display preferences in local storage. Customers never receive them.</p>

<h3>10. How to control cookies</h3>
<p>You can delete cookies and site data, and block them, in your browser settings. Chrome, Firefox, Safari and Edge each explain how to manage cookies and site data in their help pages. Clearing the data of this website also clears its local storage.</p>
<p>If you block the necessary cookies, the basket, the checkout and signing in will not work. If you delete the preference cookies, the website forgets your language, currency, wishlist (unless you are signed in) and recently viewed products.</p>

<h3>11. Changes</h3>
<p>We update this page when the website starts or stops using a cookie. The date at the top shows the latest version.</p>

<h3>12. Contact</h3>
<p>For any question about cookies or your data, write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Un cookie est un petit fichier qu’un site enregistre dans votre navigateur. Des technologies similaires, comme le stockage local et le stockage de session, fonctionnent de la même manière. Cette page présente ceux que nous utilisons, pourquoi et pour combien de temps. Elle complète notre Politique de confidentialité.</p>

<h3>1. Notre approche</h3>
<ul>
<li>Par défaut, ce site ne dépose que ses propres cookies, pour ce site. Il n’utilise aucun cookie publicitaire ni aucun cookie de mesure d’audience.</li>
<li>Les cookies strictement nécessaires au fonctionnement du site, ou à une fonction que vous demandez (votre panier, votre langue, votre liste d’envies), ne requièrent pas votre consentement, comme le prévoient la loi n° 09-08 et les règles applicables dans l’Union européenne.</li>
<li>Tout autre cookie (mesure d’audience, publicité, réseaux sociaux) ne serait déposé qu’après votre consentement, et serait d’abord présenté sur cette page.</li>
</ul>

<h3>2. Cookies nécessaires au fonctionnement du site</h3>
<p>Ces cookies sont indispensables au panier, à la commande, à votre compte et à vos préférences.</p>
<table>
<thead><tr><th>Nom</th><th>Finalité</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash, woocommerce_items_in_cart</td><td>Mémoriser le contenu de votre panier</td><td>Session</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>Conserver votre panier et vos informations de commande d’une page à l’autre</td><td>2 jours (plus longtemps lorsque vous êtes connecté)</td></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>Vous garder connecté à votre compte</td><td>Session, ou 14 jours si vous choisissez de rester connecté (toujours le cas avec un code à usage unique)</td></tr>
<tr><td>wordpress_test_cookie</td><td>Vérifier que votre navigateur accepte les cookies</td><td>Session</td></tr>
<tr><td>yf_lang</td><td>Mémoriser la langue choisie (français, anglais ou arabe)</td><td>1 an</td></tr>
<tr><td>yf_cur</td><td>Mémoriser la devise choisie pour afficher les prix ; le paiement reste en MAD</td><td>1 an</td></tr>
</tbody>
</table>

<h3>3. Préférences et confort</h3>
<p>Ces cookies vous facilitent les achats. Ils restent dans votre navigateur, ne sont lus que par ce site et ne servent pas à vous suivre sur d’autres sites.</p>
<table>
<thead><tr><th>Nom</th><th>Finalité</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>Mémoriser les produits ajoutés à votre liste d’envies avant connexion (une fois connecté, la liste rejoint votre compte et le cookie est effacé)</td><td>1 an</td></tr>
<tr><td>yf_rv</td><td>Afficher les produits consultés récemment, lorsque cette fonction est activée</td><td>60 jours</td></tr>
<tr><td>comment_author_*, comment_author_email_*</td><td>Préremplir votre nom et votre e-mail dans le formulaire d’avis, uniquement si vous cochez la case pour les enregistrer</td><td>Environ 1 an</td></tr>
</tbody>
</table>

<h3>4. Stockage local et stockage de session</h3>
<p>Ces éléments sont conservés dans votre navigateur et ne nous sont jamais envoyés automatiquement. Le stockage local demeure jusqu’à ce que vous effaciez les données de navigation ; le stockage de session s’efface à la fermeture de l’onglet.</p>
<table>
<thead><tr><th>Nom</th><th>Finalité</th><th>Durée</th></tr></thead>
<tbody>
<tr><td>yfTopbar (stockage local)</td><td>Mémoriser que vous avez fermé la barre d’annonce, pour qu’elle reste fermée jusqu’à ce que son message change</td><td>Jusqu’à l’effacement des données de navigation</td></tr>
<tr><td>yf_visitor (stockage local)</td><td>Noter la date de votre première visite, pour ne montrer un message de bienvenue qu’aux nouveaux visiteurs</td><td>Jusqu’à l’effacement des données de navigation</td></tr>
<tr><td>yf_pop_* (stockage local)</td><td>Mémoriser que vous avez fermé une fenêtre ou que vous êtes déjà inscrit, pour ne pas vous la montrer trop souvent</td><td>Jusqu’à l’effacement des données de navigation, ou la période définie pour chaque fenêtre</td></tr>
<tr><td>yf_pop_s_* (stockage de session)</td><td>N’afficher une fenêtre qu’une fois par visite au plus</td><td>Jusqu’à la fermeture de l’onglet</td></tr>
<tr><td>yf_pop_clicked (stockage de session)</td><td>Mémoriser la fenêtre sur laquelle vous avez cliqué pendant la visite, pour compter anonymement si elle a mené à un ajout au panier</td><td>Jusqu’à la fermeture de l’onglet</td></tr>
<tr><td>yf_frag (stockage de session)</td><td>Mettre à jour l’icône du panier sans recharger la page</td><td>Jusqu’à la fermeture de l’onglet</td></tr>
</tbody>
</table>

<h3>5. Statistiques des fenêtres, sans cookie</h3>
<p>Pour savoir si nos messages sont utiles, le site compte combien de fois une fenêtre est affichée, cliquée ou suivie d’un ajout au panier. Chaque comptage n’envoie que le numéro de la fenêtre et le type d’événement : aucun cookie, aucun identifiant, rien qui vous désigne. Votre adresse IP n’est utilisée que brièvement, pour empêcher les abus de ces compteurs.</p>

<h3>6. Paiement</h3>
<p>Lorsque vous payez par carte, notre prestataire de paiement[yf_store_if field="payment_provider"], [yf_store field="payment_provider"],[/yf_store_if] peut déposer ses propres cookies sur sa page sécurisée pour traiter le paiement et prévenir la fraude. Ils relèvent de sa propre politique.</p>

<h3>7. Contenus d’autres services</h3>
<p>Une page peut contenir un lien vers WhatsApp, Instagram ou un autre service. Un simple lien ne dépose aucun cookie ; les cookies de ce service ne s’appliquent qu’une fois que vous l’ouvrez. Si nous intégrons un jour dans une page un contenu d’un autre service (une carte ou une vidéo, par exemple), nous présenterons ses cookies ici et, lorsque c’est requis, ne le chargerons qu’après votre consentement.</p>

<h3>8. Mesure d’audience et publicité</h3>
<p>Par défaut, ce site n’utilise aucun cookie de mesure d’audience ni de publicité. Si nous ajoutons de tels outils, nous les présenterons ici et vous demanderons votre consentement avant de les déposer. Vous pourrez retirer ce consentement à tout moment, aussi simplement que vous l’avez donné.</p>

<h3>9. Réservé à l’équipe de la boutique</h3>
<p>Les personnes qui gèrent la boutique reçoivent aussi des cookies d’administration WordPress (wp-settings-*, wp-settings-time-*, 1 an) et conservent quelques préférences d’affichage dans le stockage local. Les clients ne les reçoivent jamais.</p>

<h3>10. Contrôler les cookies</h3>
<p>Vous pouvez supprimer les cookies et les données de site, et les bloquer, dans les réglages de votre navigateur. Chrome, Firefox, Safari et Edge expliquent chacun dans leurs pages d’aide comment gérer les cookies et les données de site. Effacer les données de ce site efface aussi son stockage local.</p>
<p>Si vous bloquez les cookies nécessaires, le panier, la commande et la connexion ne fonctionneront pas. Si vous supprimez les cookies de préférences, le site oublie votre langue, votre devise, votre liste d’envies (sauf si vous êtes connecté) et les produits consultés récemment.</p>

<h3>11. Modifications</h3>
<p>Nous mettons cette page à jour lorsque le site commence ou cesse d’utiliser un cookie. La date en haut de page indique la dernière version.</p>

<h3>12. Contact</h3>
<p>Pour toute question sur les cookies ou vos données, écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
				,
				'ar' => <<<'HTML'
<p>ملف تعريف الارتباط (cookie) ملف صغير يحفظه الموقع في متصفحك. وتعمل تقنيات مشابهة، كالتخزين المحلي وتخزين الجلسة، بالطريقة نفسها. تعرض هذه الصفحة ما نستعمله منها، ولماذا، ولأي مدة، وهي مكمّلة لسياسة الخصوصية.</p>

<h3>1. نهجنا</h3>
<ul>
<li>لا يضع هذا الموقع بشكل افتراضي إلا ملفاته الخاصة به ولأجله، ولا يستعمل أي ملفات إعلانية أو ملفات لقياس عدد الزوار.</li>
<li>الملفات الضرورية حصراً لعمل الموقع، أو لخاصية تطلبها بنفسك (سلتك، ولغتك، وقائمة أمنياتك)، لا تحتاج إلى موافقتك، كما ينص القانون رقم 09-08 والقواعد المعمول بها في الاتحاد الأوروبي.</li>
<li>أما أي ملف آخر (قياس عدد الزوار، أو الإشهار، أو الشبكات الاجتماعية)، فلن يوضع إلا بعد موافقتك، وسيُعرض في هذه الصفحة أولاً.</li>
</ul>

<h3>2. الملفات الضرورية لعمل الموقع</h3>
<p>هذه الملفات ضرورية للسلة وإتمام الطلب وحسابك وتفضيلاتك.</p>
<table>
<thead><tr><th>الاسم</th><th>الغرض</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>woocommerce_cart_hash، woocommerce_items_in_cart</td><td>تذكّر محتوى سلتك</td><td>الجلسة</td></tr>
<tr><td>wp_woocommerce_session_*</td><td>الاحتفاظ بسلتك وبيانات الطلب بين الصفحات</td><td>يومان (مدة أطول حين تكون متصلاً بحسابك)</td></tr>
<tr><td>wordpress_logged_in_*، wordpress_sec_*</td><td>إبقاؤك متصلاً بحسابك</td><td>الجلسة، أو 14 يوماً إن اخترت البقاء متصلاً (وهو الحال دائماً عند الدخول برمز لمرة واحدة)</td></tr>
<tr><td>wordpress_test_cookie</td><td>التحقق من أن متصفحك يقبل ملفات تعريف الارتباط</td><td>الجلسة</td></tr>
<tr><td>yf_lang</td><td>تذكّر اللغة التي اخترتها (العربية أو الفرنسية أو الإنجليزية)</td><td>سنة واحدة</td></tr>
<tr><td>yf_cur</td><td>تذكّر العملة التي اخترتها لعرض الأسعار، مع بقاء الدفع بالدرهم</td><td>سنة واحدة</td></tr>
</tbody>
</table>

<h3>3. التفضيلات وسهولة الاستعمال</h3>
<p>تسهّل هذه الملفات تسوّقك. تبقى في متصفحك، ولا يقرؤها إلا هذا الموقع، ولا تُستعمل لتتبّعك في مواقع أخرى.</p>
<table>
<thead><tr><th>الاسم</th><th>الغرض</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>yf_wishlist</td><td>تذكّر المنتجات التي أضفتها إلى قائمة أمنياتك قبل الدخول إلى حسابك (عند الدخول تنتقل القائمة إلى حسابك ويُحذف الملف)</td><td>سنة واحدة</td></tr>
<tr><td>yf_rv</td><td>عرض المنتجات التي شاهدتها مؤخراً، حين تكون هذه الخاصية مفعّلة</td><td>60 يوماً</td></tr>
<tr><td>comment_author_*، comment_author_email_*</td><td>ملء اسمك وبريدك الإلكتروني تلقائياً في استمارة التقييم، فقط إن أشّرت على خانة حفظهما</td><td>سنة تقريباً</td></tr>
</tbody>
</table>

<h3>4. التخزين المحلي وتخزين الجلسة</h3>
<p>تُحفظ هذه العناصر في متصفحك ولا تُرسل إلينا تلقائياً أبداً. يبقى التخزين المحلي إلى أن تمسح بيانات التصفح، ويُمحى تخزين الجلسة عند إغلاق علامة التبويب.</p>
<table>
<thead><tr><th>الاسم</th><th>الغرض</th><th>المدة</th></tr></thead>
<tbody>
<tr><td>yfTopbar (تخزين محلي)</td><td>تذكّر أنك أغلقت شريط الإعلانات، ليبقى مغلقاً إلى أن تتغير رسالته</td><td>إلى أن تمسح بيانات التصفح</td></tr>
<tr><td>yf_visitor (تخزين محلي)</td><td>تسجيل تاريخ زيارتك الأولى، حتى لا تُعرض رسالة الترحيب إلا على الزوار الجدد</td><td>إلى أن تمسح بيانات التصفح</td></tr>
<tr><td>yf_pop_* (تخزين محلي)</td><td>تذكّر أنك أغلقت نافذة منبثقة أو اشتركت فيها، حتى لا تظهر لك كثيراً</td><td>إلى أن تمسح بيانات التصفح، أو المدة المحددة لكل نافذة</td></tr>
<tr><td>yf_pop_s_* (تخزين الجلسة)</td><td>عرض النافذة مرة واحدة على الأكثر في كل زيارة</td><td>إلى أن تغلق علامة التبويب</td></tr>
<tr><td>yf_pop_clicked (تخزين الجلسة)</td><td>تذكّر النافذة التي نقرت عليها خلال الزيارة، لنحسب دون معرفة هويتك ما إذا أدت إلى إضافة منتج إلى السلة</td><td>إلى أن تغلق علامة التبويب</td></tr>
<tr><td>yf_frag (تخزين الجلسة)</td><td>تحديث أيقونة السلة دون إعادة تحميل الصفحة</td><td>إلى أن تغلق علامة التبويب</td></tr>
</tbody>
</table>

<h3>5. إحصاءات النوافذ المنبثقة دون ملفات تعريف الارتباط</h3>
<p>لنعرف إن كانت رسائلنا مفيدة، يحسب الموقع عدد مرات ظهور النافذة المنبثقة، والنقر عليها، وما إذا تلتها إضافة إلى السلة. ولا يُرسل في كل عملية عدّ إلا رقم النافذة ونوع الحدث: لا ملف تعريف ارتباط، ولا معرّف، ولا شيء يدل عليك. ولا يُستعمل عنوان IP إلا لمدة قصيرة لمنع التلاعب بهذه العدادات.</p>

<h3>6. الدفع</h3>
<p>حين تدفع بالبطاقة، قد يضع مزوّد خدمة الدفع لدينا[yf_store_if field="payment_provider"]، [yf_store field="payment_provider"]،[/yf_store_if] ملفاته الخاصة في صفحته الآمنة لمعالجة الدفع ومنع الاحتيال، وتخضع لسياسته الخاصة.</p>

<h3>7. محتوى من خدمات أخرى</h3>
<p>قد تتضمن صفحة ما رابطاً إلى WhatsApp أو Instagram أو خدمة أخرى. الرابط البسيط لا يضع أي ملف، ولا تسري ملفات تلك الخدمة إلا حين تفتحها. وإذا أدرجنا يوماً في إحدى الصفحات محتوى من خدمة أخرى (خريطة أو فيديو مثلاً)، فسنعرض ملفاته هنا، ولن نحمّله إلا بعد موافقتك حين يكون ذلك مطلوباً.</p>

<h3>8. قياس عدد الزوار والإشهار</h3>
<p>لا يستعمل هذا الموقع بشكل افتراضي أي ملفات لقياس عدد الزوار أو للإشهار. وإذا أضفنا أدوات من هذا النوع، فسنعرضها هنا ونطلب موافقتك قبل وضعها، ويمكنك سحب موافقتك في أي وقت بالسهولة نفسها التي أعطيتها بها.</p>

<h3>9. خاص بفريق المتجر</h3>
<p>يتلقى من يديرون المتجر أيضاً ملفات إدارة WordPress (wp-settings-*، وwp-settings-time-*، لمدة سنة)، ويحفظون بعض تفضيلات العرض في التخزين المحلي. ولا يتلقاها الزبناء أبداً.</p>

<h3>10. التحكم في ملفات تعريف الارتباط</h3>
<p>يمكنك حذف ملفات تعريف الارتباط وبيانات المواقع وحظرها من إعدادات متصفحك. وتشرح صفحات المساعدة في Chrome وFirefox وSafari وEdge كيفية إدارتها. ومسح بيانات هذا الموقع يمسح أيضاً تخزينه المحلي.</p>
<p>إذا حظرت الملفات الضرورية، فلن تعمل السلة ولا إتمام الطلب ولا الدخول إلى الحساب. وإذا حذفت ملفات التفضيلات، ينسى الموقع لغتك وعملتك وقائمة أمنياتك (ما لم تكن متصلاً بحسابك) والمنتجات التي شاهدتها مؤخراً.</p>

<h3>11. التعديلات</h3>
<p>نحدّث هذه الصفحة حين يبدأ الموقع أو يتوقف عن استعمال أي ملف. ويشير التاريخ أعلى الصفحة إلى آخر نسخة.</p>

<h3>12. التواصل</h3>
<p>لأي سؤال عن ملفات تعريف الارتباط أو عن بياناتك، راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if].</p>
HTML
				,
			),
		),

		/* ------------------------------------------------------------- faq */
		array(
			'type'  => 'faq',
			'tone'  => 'paper',
			'title' => array(
				'en' => 'Cookies, {quickly}',
				'fr' => 'Les cookies, {rapidement}',
				'ar' => 'ملفات تعريف الارتباط {بسرعة}',
			),
			'lead'  => array(
				'en' => 'Short answers to the usual questions. The tables above list every item by name.',
				'fr' => 'Des réponses courtes aux questions habituelles. Les tableaux ci-dessus présentent chaque élément par son nom.',
				'ar' => 'أجوبة قصيرة عن الأسئلة المعتادة. وتعرض الجداول أعلاه كل عنصر باسمه.',
			),
			'items' => array(
				array(
					'q' => array(
						'en' => 'Why is there no cookie banner?',
						'fr' => 'Pourquoi n’y a-t-il pas de bandeau cookies ?',
						'ar' => 'لماذا لا توجد نافذة للموافقة على ملفات تعريف الارتباط؟',
					),
					'a' => array(
						'en' => '<p>Because, by default, the website only sets the cookies it needs to work and those for features you use yourself. If we ever add analytics or advertising, we will ask first.</p>',
						'fr' => '<p>Parce que, par défaut, le site ne dépose que les cookies nécessaires à son fonctionnement et ceux des fonctions que vous utilisez vous-même. Si nous ajoutons un jour de la mesure d’audience ou de la publicité, nous vous le demanderons d’abord.</p>',
						'ar' => '<p>لأن الموقع لا يضع بشكل افتراضي إلا الملفات الضرورية لعمله وتلك الخاصة بالخصائص التي تستعملها بنفسك. وإن أضفنا يوماً أدوات لقياس الزوار أو للإشهار، فسنطلب موافقتك أولاً.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you track me on other websites?',
						'fr' => 'Me suivez-vous sur d’autres sites ?',
						'ar' => 'هل تتبّعونني في مواقع أخرى؟',
					),
					'a' => array(
						'en' => '<p>No. Our cookies are read only by this website, and we use no advertising network.</p>',
						'fr' => '<p>Non. Nos cookies ne sont lus que par ce site, et nous n’utilisons aucune régie publicitaire.</p>',
						'ar' => '<p>لا. ملفاتنا لا يقرؤها إلا هذا الموقع، ولا نستعمل أي شبكة إعلانية.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if I block all cookies?',
						'fr' => 'Que se passe-t-il si je bloque tous les cookies ?',
						'ar' => 'ماذا يحدث إن حظرت كل ملفات تعريف الارتباط؟',
					),
					'a' => array(
						'en' => '<p>You can still browse, but the basket, the checkout and signing in will not work. You can always order on WhatsApp instead.</p>',
						'fr' => '<p>Vous pouvez toujours naviguer, mais le panier, la commande et la connexion ne fonctionneront pas. Vous pouvez toujours commander par WhatsApp.</p>',
						'ar' => '<p>يمكنك التصفح، لكن السلة وإتمام الطلب والدخول إلى الحساب لن تعمل. ويمكنك دائماً الطلب عبر WhatsApp.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'The website opened in French. How does it know?',
						'fr' => 'Le site s’est ouvert en français. Comment le sait-il ?',
						'ar' => 'فُتح الموقع بالعربية، فكيف عرف ذلك؟',
					),
					'a' => array(
						'en' => '<p>On your first visit it uses the language of the address you opened or, where the shop has turned this on, your browser’s language. It then remembers your choice in the yf_lang cookie. Change the language in the menu at any time.</p>',
						'fr' => '<p>À la première visite, il utilise la langue de l’adresse ouverte ou, si la boutique a activé cette option, celle de votre navigateur. Il mémorise ensuite votre choix dans le cookie yf_lang. Vous pouvez changer de langue à tout moment dans le menu.</p>',
						'ar' => '<p>في زيارتك الأولى يستعمل لغة الرابط الذي فتحته، أو لغة متصفحك إن فعّل المتجر هذا الخيار، ثم يحفظ اختيارك في الملف yf_lang. ويمكنك تغيير اللغة في أي وقت من القائمة.</p>',
					),
				),
				array(
					'q' => array(
						'en' => 'I cleared my browser and my wishlist is gone. Can I get it back?',
						'fr' => 'J’ai vidé mon navigateur et ma liste d’envies a disparu. Puis-je la retrouver ?',
						'ar' => 'مسحت بيانات متصفحي واختفت قائمة أمنياتي، فهل يمكن استرجاعها؟',
					),
					'a' => array(
						'en' => '<p>Only if you had signed in: the list is then kept in your account. Without an account, it lived only in the yf_wishlist cookie.</p>',
						'fr' => '<p>Seulement si vous étiez connecté : la liste est alors conservée dans votre compte. Sans compte, elle n’existait que dans le cookie yf_wishlist.</p>',
						'ar' => '<p>فقط إن كنت قد دخلت إلى حسابك، إذ تُحفظ القائمة حينها في الحساب. أما دون حساب، فقد كانت محفوظة في الملف yf_wishlist وحده.</p>',
					),
				),
			),
		),

		/* ------------------------------------------------------------- cta */
		array(
			'type'  => 'cta',
			'tone'  => 'moss',
			'title' => array(
				'en' => 'A question about {cookies}?',
				'fr' => 'Une question sur les {cookies} ?',
				'ar' => 'سؤال عن {ملفات تعريف الارتباط}؟',
			),
			'body'  => array(
				'en' => '<p>Write to us and we will tell you what your browser holds from this website and how to clear it. For your personal data, see our Privacy policy.</p>',
				'fr' => '<p>Écrivez-nous et nous vous dirons ce que votre navigateur conserve de ce site et comment l’effacer. Pour vos données personnelles, consultez notre Politique de confidentialité.</p>',
				'ar' => '<p>راسلنا ونخبرك بما يحتفظ به متصفحك من هذا الموقع وكيف تمسحه. أما بياناتك الشخصية، فراجع سياسة الخصوصية.</p>',
			),
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Email us', 'fr' => 'Nous écrire', 'ar' => 'راسلنا' ),
					'link'  => 'mail',
				),
				array(
					'label' => array( 'en' => 'Privacy policy', 'fr' => 'Politique de confidentialité', 'ar' => 'سياسة الخصوصية' ),
					'link'  => 'page:privacy',
				),
			),
			'image' => 'product:chocobloom-bouquet',
		),
	),
);
