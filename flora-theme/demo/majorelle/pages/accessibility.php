<?php
/**
 * Majorelle demo page: Accessibility statement.
 *
 * A draft: check it against the live site (and any third-party services you
 * add) before publishing. The shop's contact details come from Flora Admin ›
 * General › Shop details ([yf_store] tags): a detail left empty is left out.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'accessibility',
	'title'    => array(
		'en' => 'Accessibility statement',
		'fr' => 'Déclaration d’accessibilité',
		'ar' => 'بيان إمكانية الوصول',
	),
	'slug'     => array(
		'en' => 'accessibility',
		'fr' => 'accessibilite',
		'ar' => 'إمكانية-الوصول',
	),
	'excerpt'  => array(
		'en' => 'We want everyone to be able to choose and send flowers on this site. What we have in place, what we know is not yet right, and how to tell us.',
		'fr' => 'Nous voulons que chacun puisse choisir et offrir des fleurs sur ce site. Ce qui est en place, ce que nous savons imparfait, et comment nous le signaler.',
		'ar' => 'نريد أن يتمكّن الجميع من اختيار الزهور وإرسالها عبر هذا الموقع. ما وفّرناه، وما نعرف أنه لم يكتمل بعد، وكيف تخبرنا.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Accessibility statement',
			'fr' => 'Déclaration d’accessibilité',
			'ar' => 'بيان إمكانية الوصول',
		),
		'desc'  => array(
			'en' => 'Our aim is WCAG 2.2 level AA. What is in place on this site, its known limits, other ways to order, and how to report a problem.',
			'fr' => 'Notre objectif : le niveau AA des WCAG 2.2. Ce qui est en place, les limites connues, les autres façons de commander et comment signaler un problème.',
			'ar' => 'هدفنا المستوى AA من إرشادات WCAG 2.2. ما هو متوفر في الموقع، وحدوده المعروفة، وطرق أخرى للطلب، وكيف تبلغ عن مشكلة.',
		),
	),
	'sections' => array(

		/* Hero */
		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'eyebrow' => array(
				'en' => 'Accessibility',
				'fr' => 'Accessibilité',
				'ar' => 'إمكانية الوصول',
			),
			'title'   => array(
				'en' => 'A shop {everyone} can use',
				'fr' => 'Une boutique pour {tous}',
				'ar' => 'متجر في متناول {الجميع}',
			),
			'lead'    => array(
				'en' => 'Sending flowers should not depend on how you see, hear, move or read. This statement says what we have done so far, where we know we fall short, and how to reach us if something stops you.',
				'fr' => 'Offrir des fleurs ne devrait pas dépendre de votre façon de voir, d’entendre, de bouger ou de lire. Cette déclaration dit ce que nous avons fait, où nous savons ne pas être à la hauteur, et comment nous joindre si quelque chose vous bloque.',
				'ar' => 'لا ينبغي أن يتوقف إرسال الزهور على طريقة إبصارك أو سمعك أو حركتك أو قراءتك. يوضح هذا البيان ما أنجزناه حتى الآن، وأين نعرف أننا مقصّرون، وكيف تصل إلينا إن أعاقك شيء.',
			),
		),

		/* In short */
		array(
			'type'  => 'features',
			'title' => array(
				'en' => 'In {short}',
				'fr' => 'En {bref}',
				'ar' => 'باختصار',
			),
			'items' => array(
				array(
					'icon'  => 'verified',
					'title' => array(
						'en' => 'WCAG 2.2 AA is our aim',
						'fr' => 'Objectif : WCAG 2.2 AA',
						'ar' => 'هدفنا WCAG 2.2 AA',
					),
					'body'  => array(
						'en' => 'The international standard for accessible websites, at the level most laws refer to.',
						'fr' => 'La norme internationale des sites accessibles, au niveau auquel la plupart des lois se réfèrent.',
						'ar' => 'المعيار الدولي للمواقع الميسّرة، بالمستوى الذي تحيل إليه معظم القوانين.',
					),
				),
				array(
					'icon'  => 'workspace_premium',
					'title' => array(
						'en' => 'Keyboard and screen readers',
						'fr' => 'Clavier et lecteurs d’écran',
						'ar' => 'لوحة المفاتيح وقارئات الشاشة',
					),
					'body'  => array(
						'en' => 'Menus, the cart, filters and checkout work without a mouse.',
						'fr' => 'Menus, panier, filtres et commande fonctionnent sans souris.',
						'ar' => 'القوائم والسلة والمرشّحات وإتمام الطلب تعمل دون فأرة.',
					),
				),
				array(
					'icon'  => 'spa',
					'title' => array(
						'en' => 'Calm by design',
						'fr' => 'Calme par principe',
						'ar' => 'هدوء مقصود',
					),
					'body'  => array(
						'en' => 'Slow motion only, switched off when your device asks for reduced motion.',
						'fr' => 'Des animations lentes, coupées quand votre appareil demande moins de mouvement.',
						'ar' => 'حركات بطيئة فقط، تتوقف حين يطلب جهازك تقليل الحركة.',
					),
				),
				array(
					'icon'  => 'chat',
					'title' => array(
						'en' => 'Another way to order',
						'fr' => 'Une autre façon de commander',
						'ar' => 'طريقة أخرى للطلب',
					),
					'body'  => array(
						'en' => 'If anything gets in your way, a florist can help on WhatsApp, by phone or by email.',
						'fr' => 'Si quelque chose vous gêne, un fleuriste vous aide sur WhatsApp, par téléphone ou par e-mail.',
						'ar' => 'إن أعاقك شيء، يساعدك بائع زهور عبر واتساب أو الهاتف أو البريد الإلكتروني.',
					),
				),
			),
		),

		/* Statement */
		array(
			'type'    => 'legal',
			'updated' => '2026-12-10',
			'toc'     => true,
			'body'    => array(
				'en' => <<<'HTML'
<h3>1. Our commitment</h3>
<p>Kech Flora wants this website to be usable by as many people as possible: people who are blind or have low vision, people who are deaf or hard of hearing, people who use a keyboard, a switch or voice control instead of a mouse, people with cognitive or learning differences, and people reading in a second language. Our aim is to meet the <strong>Web Content Accessibility Guidelines (WCAG) 2.2, level AA</strong>, published by the W3C.</p>
<p>This statement applies to this website in its three languages, English, French and Arabic. It does not cover services run by other companies that the site links to or embeds (see section 4).</p>

<h3>2. Where we are today</h3>
<p>We believe the site <strong>partially meets</strong> WCAG 2.2 level AA. Most pages and the main path (choosing a product, writing the card, choosing a delivery date and paying) have been built and checked with accessibility in mind. Some parts do not yet fully meet the standard; they are listed in section 4. This assessment is our own; the site has not been audited by an independent organisation.</p>

<h3>3. What is in place</h3>
<h4>Structure and language</h4>
<ul>
<li>Every page declares its language, and Arabic pages are laid out right to left, with the reading order, the menus and the arrows mirrored.</li>
<li>Pages use real headings in order, and landmarks (header, navigation, main content, footer), so screen-reader users can move around quickly.</li>
<li>A “skip to content” link is the first thing reached with the keyboard on every page.</li>
</ul>
<h4>Keyboard and focus</h4>
<ul>
<li>Every link, button, menu and form field can be reached and used with the keyboard alone.</li>
<li>The focus is always visible, as a clear outline.</li>
<li>The mini cart, the filters, the mobile menu, the quick view and the sign-in window keep the focus inside while they are open, close with the Escape key, and return the focus where it was.</li>
</ul>
<h4>Seeing and reading</h4>
<ul>
<li>Text and buttons are designed to meet AA contrast on our paper-coloured backgrounds.</li>
<li>Text can be enlarged with the browser’s zoom; the layout reflows on narrow screens rather than requiring sideways scrolling.</li>
<li>Product photographs have a text alternative taken from the product’s name. Decorative drawings, such as the botanical lines and the stem dividers, are hidden from screen readers.</li>
<li>Prices, sale prices and the remaining time of an offer are given in text, not only in colour or graphics.</li>
</ul>
<h4>Movement and time</h4>
<ul>
<li>Animations are slow and short, and are switched off when your device is set to reduce motion. The rotating seal stops turning.</li>
<li>Nothing flashes. Slideshows do not change faster than every six seconds.</li>
<li>Sale countdowns are for information: they show when an offer ends, and do not close your session or empty your cart.</li>
</ul>
<h4>Forms, cart and checkout</h4>
<ul>
<li>Every field has a visible label above it. Errors are explained in words next to the field, not by colour alone.</li>
<li>When you add something to the cart or change a quantity, the change is announced to screen readers.</li>
<li>Buttons and links are large enough to tap easily on a phone (at least 44 by 44 pixels).</li>
<li>The card message field accepts English, French and Arabic, and you can review the whole order before paying.</li>
</ul>

<h3>4. Known limits</h3>
<p>We know that the following parts are not yet fully accessible. We are working on them, and in the meantime we can help you another way (section 5).</p>
<ul>
<li><strong>Photo descriptions.</strong> The text alternative of a product photo is the product’s name. It does not describe the colours or the arrangement in detail; the product description does.</li>
<li><strong>Product texts in some languages.</strong> A few product descriptions exist only in English. On the French and Arabic pages, they are shown in English, and a screen reader may read them with the wrong pronunciation.</li>
<li><strong>The delivery date and time picker</strong> works with the keyboard, but it is the most complex part of checkout. If it gives you trouble, write to us and we will take the date and the slot with you.</li>
<li><strong>Payment.</strong> Card payment takes place on a page provided by [yf_store field="payment_provider" fallback="our payment provider"]. We chose it with care, but we do not control its accessibility.</li>
<li><strong>Embedded and linked services.</strong> The map on the Contact page and WhatsApp are provided by other companies and follow their own accessibility.</li>
<li><strong>Older photographs</strong> in the journal may lack a full description.</li>
</ul>

<h3>5. Other ways to order</h3>
<p>If any part of the site stops you, you do not have to finish the order online. Write to us or call us and a florist will choose the flowers with you, take the card message word for word, and arrange the delivery[yf_store_if field="whatsapp|email|address"]:[/yf_store_if][yf_store_if field="whatsapp|email|address" not="1"].[/yf_store_if]</p>
<ul>
[yf_store_if field="whatsapp"]<li>WhatsApp: [yf_store field="whatsapp" link="1"], every day from 10:00 to 21:00</li>[/yf_store_if]
[yf_store_if field="phone"]<li>Phone: [yf_store field="phone" link="1"], at the same hours</li>[/yf_store_if]
[yf_store_if field="email"]<li>Email: [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li>Address: [yf_store field="address"]</li>[/yf_store_if]
</ul>
<p>The same delivery times, prices and promises apply as on the site.</p>

<h3>6. How to report a problem</h3>
<p>If you find something that does not work for you, please tell us. It helps us to know:</p>
<ul>
<li>the address of the page, or what you were looking at;</li>
<li>what you were trying to do, and what happened;</li>
<li>the device, browser and, if you use one, the assistive technology (for example VoiceOver, TalkBack, NVDA or a screen magnifier).</li>
</ul>
<p>Write to us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] or[/yf_store_if][yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if]. We will answer, tell you what we can fix and when, and help you place your order in the meantime. You can write to us in English, French or Arabic.</p>

<h3>7. How we check</h3>
<p>When we change the site, we check new pages and features with the keyboard alone, with the screen reader built into our phones, at 200% zoom, with reduced motion switched on, and in Arabic, right to left. We also use automated checking tools, knowing that they find only part of the problems.</p>

<h3>8. About this statement</h3>
<p>This statement was prepared on 10 December 2026. We review it whenever the site changes significantly, and at least once a year.</p>
HTML
				,
				'fr' => <<<'HTML'
<h3>1. Notre engagement</h3>
<p>Kech Flora veut que ce site puisse être utilisé par le plus grand nombre : les personnes aveugles ou malvoyantes, sourdes ou malentendantes, celles qui naviguent au clavier, avec un contacteur ou à la voix plutôt qu’à la souris, celles qui ont des troubles cognitifs ou d’apprentissage, et celles qui lisent dans une langue qui n’est pas la leur. Notre objectif est de respecter les <strong>Règles pour l’accessibilité des contenus web (WCAG) 2.2, niveau AA</strong>, publiées par le W3C.</p>
<p>Cette déclaration s’applique à ce site dans ses trois langues, français, anglais et arabe. Elle ne couvre pas les services d’autres sociétés vers lesquels le site renvoie ou qu’il intègre (voir l’article 4).</p>

<h3>2. Où nous en sommes</h3>
<p>Nous estimons que le site est <strong>partiellement conforme</strong> au niveau AA des WCAG 2.2. La plupart des pages et le parcours principal (choisir un produit, rédiger la carte, choisir une date de livraison et payer) ont été conçus et vérifiés en pensant à l’accessibilité. Certaines parties ne sont pas encore pleinement conformes ; elles sont listées à l’article 4. Cette évaluation est la nôtre : le site n’a pas été audité par un organisme indépendant.</p>

<h3>3. Ce qui est en place</h3>
<h4>Structure et langue</h4>
<ul>
<li>Chaque page déclare sa langue, et les pages en arabe se lisent de droite à gauche, avec l’ordre de lecture, les menus et les flèches inversés.</li>
<li>Les pages utilisent de vrais titres, dans l’ordre, et des zones (en-tête, navigation, contenu principal, pied de page), pour que les utilisateurs de lecteurs d’écran s’y déplacent rapidement.</li>
<li>Un lien « Aller au contenu » est le premier élément atteint au clavier sur chaque page.</li>
</ul>
<h4>Clavier et focus</h4>
<ul>
<li>Chaque lien, bouton, menu et champ de formulaire peut être atteint et utilisé au clavier seul.</li>
<li>Le focus est toujours visible, sous la forme d’un contour net.</li>
<li>Le mini-panier, les filtres, le menu mobile, l’aperçu rapide et la fenêtre de connexion gardent le focus à l’intérieur tant qu’ils sont ouverts, se ferment avec la touche Échap et rendent le focus là où il était.</li>
</ul>
<h4>Voir et lire</h4>
<ul>
<li>Les textes et les boutons sont conçus pour atteindre le contraste AA sur nos fonds couleur papier.</li>
<li>Le texte peut être agrandi avec le zoom du navigateur ; la mise en page se réorganise sur les écrans étroits au lieu d’imposer un défilement horizontal.</li>
<li>Les photographies des produits ont une alternative textuelle tirée du nom du produit. Les dessins décoratifs, comme les traits botaniques et les tiges séparatrices, sont masqués aux lecteurs d’écran.</li>
<li>Les prix, les prix soldés et le temps restant d’une offre sont donnés en texte, pas seulement par la couleur ou le graphisme.</li>
</ul>
<h4>Mouvement et temps</h4>
<ul>
<li>Les animations sont lentes et courtes, et s’arrêtent quand votre appareil est réglé pour réduire les mouvements. Le sceau tournant s’immobilise.</li>
<li>Rien ne clignote. Les diaporamas ne changent pas plus vite que toutes les six secondes.</li>
<li>Les comptes à rebours des offres sont informatifs : ils indiquent quand une offre se termine, sans fermer votre session ni vider votre panier.</li>
</ul>
<h4>Formulaires, panier et commande</h4>
<ul>
<li>Chaque champ a une étiquette visible au-dessus. Les erreurs sont expliquées par écrit à côté du champ, pas uniquement par la couleur.</li>
<li>Quand vous ajoutez un article au panier ou changez une quantité, le changement est annoncé aux lecteurs d’écran.</li>
<li>Les boutons et les liens sont assez grands pour être touchés facilement sur un téléphone (au moins 44 × 44 pixels).</li>
<li>Le champ du message de la carte accepte le français, l’anglais et l’arabe, et vous pouvez relire toute la commande avant de payer.</li>
</ul>

<h3>4. Limites connues</h3>
<p>Nous savons que les éléments suivants ne sont pas encore pleinement accessibles. Nous y travaillons, et en attendant nous pouvons vous aider autrement (article 5).</p>
<ul>
<li><strong>La description des photos.</strong> L’alternative textuelle d’une photo de produit est le nom du produit. Elle ne décrit pas en détail les couleurs ni la composition ; la description du produit le fait.</li>
<li><strong>Les textes de produits dans certaines langues.</strong> Quelques descriptions de produits n’existent qu’en anglais. Sur les pages en français et en arabe, elles s’affichent en anglais, et un lecteur d’écran peut les prononcer de travers.</li>
<li><strong>Le choix de la date et du créneau de livraison</strong> fonctionne au clavier, mais c’est la partie la plus complexe de la commande. S’il vous pose problème, écrivez-nous : nous prendrons la date et le créneau avec vous.</li>
<li><strong>Le paiement.</strong> Le paiement par carte se fait sur une page fournie par [yf_store field="payment_provider" fallback="notre prestataire de paiement"]. Nous l’avons choisi avec soin, mais nous ne maîtrisons pas son accessibilité.</li>
<li><strong>Les services intégrés et liés.</strong> La carte de la page Contact et WhatsApp sont fournis par d’autres sociétés et relèvent de leur propre accessibilité.</li>
<li><strong>Les photographies plus anciennes</strong> du journal peuvent manquer d’une description complète.</li>
</ul>

<h3>5. D’autres façons de commander</h3>
<p>Si une partie du site vous bloque, vous n’êtes pas obligé de terminer la commande en ligne. Écrivez-nous ou appelez-nous : un fleuriste choisira les fleurs avec vous, notera le message de la carte mot pour mot et organisera la livraison.</p>
<ul>
[yf_store_if field="whatsapp"]<li>WhatsApp : [yf_store field="whatsapp" link="1"], tous les jours de 10 h à 21 h</li>[/yf_store_if]
[yf_store_if field="phone"]<li>Téléphone : [yf_store field="phone" link="1"], aux mêmes heures</li>[/yf_store_if]
[yf_store_if field="email"]<li>E-mail : [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li>Adresse : [yf_store field="address"]</li>[/yf_store_if]
</ul>
<p>Les délais, les prix et les engagements sont les mêmes que sur le site.</p>

<h3>6. Signaler un problème</h3>
<p>Si quelque chose ne fonctionne pas pour vous, dites-le-nous. Il nous est utile de connaître :</p>
<ul>
<li>l’adresse de la page, ou ce que vous regardiez ;</li>
<li>ce que vous essayiez de faire, et ce qui s’est passé ;</li>
<li>l’appareil, le navigateur et, le cas échéant, la technologie d’assistance (par exemple VoiceOver, TalkBack, NVDA ou une loupe d’écran).</li>
</ul>
<p>Écrivez-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] ou[/yf_store_if][yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if]. Nous vous répondrons, vous dirons ce que nous pouvons corriger et quand, et vous aiderons à passer votre commande en attendant. Vous pouvez nous écrire en français, en anglais ou en arabe.</p>

<h3>7. Comment nous vérifions</h3>
<p>Quand nous modifions le site, nous vérifions les nouvelles pages et fonctions au clavier seul, avec le lecteur d’écran intégré à nos téléphones, avec un zoom à 200 %, avec la réduction des mouvements activée, et en arabe, de droite à gauche. Nous utilisons aussi des outils de vérification automatique, en sachant qu’ils ne trouvent qu’une partie des problèmes.</p>

<h3>8. À propos de cette déclaration</h3>
<p>Cette déclaration a été établie le 10 décembre 2026. Nous la revoyons chaque fois que le site change de façon importante, et au moins une fois par an.</p>
HTML
				,
				'ar' => <<<'HTML'
<h3>1. التزامنا</h3>
<p>تريد Kech Flora أن يكون هذا الموقع في متناول أكبر عدد ممكن من الناس: المكفوفين وضعاف البصر، والصمّ وضعاف السمع، ومن يستعملون لوحة المفاتيح أو المفاتيح المساعدة أو الأوامر الصوتية بدل الفأرة، ومن لديهم صعوبات إدراكية أو تعلّمية، ومن يقرؤون بلغة غير لغتهم الأم. هدفنا هو الالتزام <strong>بإرشادات إتاحة محتوى الويب (WCAG) 2.2، المستوى AA</strong>، الصادرة عن اتحاد W3C.</p>
<p>ينطبق هذا البيان على هذا الموقع بلغاته الثلاث: العربية والفرنسية والإنجليزية. ولا يشمل خدمات الشركات الأخرى التي يحيل إليها الموقع أو يدمجها (انظر البند 4).</p>

<h3>2. أين نحن اليوم</h3>
<p>نرى أن الموقع <strong>متوافق جزئياً</strong> مع المستوى AA من WCAG 2.2. فقد صُمّمت معظم الصفحات والمسار الرئيسي (اختيار المنتج، وكتابة البطاقة، واختيار موعد التوصيل، والدفع) وروجعت مع مراعاة إمكانية الوصول. وبعض الأجزاء لم تبلغ المعيار كاملاً بعد، وهي مذكورة في البند 4. هذا التقييم من إعدادنا، ولم تدقّق الموقعَ جهةٌ مستقلة.</p>

<h3>3. ما هو متوفر</h3>
<h4>البنية واللغة</h4>
<ul>
<li>تعلن كل صفحة لغتها، وتُعرض الصفحات العربية من اليمين إلى اليسار، مع عكس ترتيب القراءة والقوائم والأسهم.</li>
<li>تستعمل الصفحات عناوين حقيقية مرتّبة، ومناطق واضحة (الترويسة، والتنقل، والمحتوى الرئيسي، والتذييل)، ليتنقّل مستخدمو قارئات الشاشة بسرعة.</li>
<li>رابط «انتقل إلى المحتوى» هو أول ما تصل إليه بلوحة المفاتيح في كل صفحة.</li>
</ul>
<h4>لوحة المفاتيح والتركيز</h4>
<ul>
<li>يمكن الوصول إلى كل رابط وزرّ وقائمة وحقل واستعماله بلوحة المفاتيح وحدها.</li>
<li>موضع التركيز ظاهر دائماً بإطار واضح.</li>
<li>السلة المصغّرة والمرشّحات وقائمة الهاتف والعرض السريع ونافذة تسجيل الدخول تُبقي التركيز داخلها ما دامت مفتوحة، وتُغلق بمفتاح Escape، وتعيد التركيز إلى حيث كان.</li>
</ul>
<h4>الرؤية والقراءة</h4>
<ul>
<li>صُمّمت النصوص والأزرار لتحقق تباين المستوى AA على خلفياتنا بلون الورق.</li>
<li>يمكن تكبير النص بتكبير المتصفح، ويُعاد ترتيب الصفحة على الشاشات الضيقة بدل فرض التمرير الأفقي.</li>
<li>لصور المنتجات بديل نصي مأخوذ من اسم المنتج، أما الرسوم الزخرفية، كالخطوط النباتية وفواصل السيقان، فمخفية عن قارئات الشاشة.</li>
<li>الأسعار وأسعار التخفيض والوقت المتبقي للعرض مكتوبة نصاً، لا بالألوان أو الرسوم وحدها.</li>
</ul>
<h4>الحركة والوقت</h4>
<ul>
<li>الحركات بطيئة وقصيرة، وتتوقف حين يُضبط جهازك على تقليل الحركة، ويكفّ الختم الدوّار عن الدوران.</li>
<li>لا شيء يومض. ولا تتبدّل عروض الشرائح أسرع من مرة كل ست ثوانٍ.</li>
<li>عدّادات العروض للإعلام فقط: تبيّن موعد انتهاء العرض، ولا تُغلق جلستك ولا تُفرغ سلتك.</li>
</ul>
<h4>النماذج والسلة وإتمام الطلب</h4>
<ul>
<li>لكل حقل تسمية ظاهرة فوقه، وتُشرح الأخطاء كتابةً بجانب الحقل، لا باللون وحده.</li>
<li>حين تضيف شيئاً إلى السلة أو تغيّر كمية، يُعلَن التغيير لقارئات الشاشة.</li>
<li>الأزرار والروابط كبيرة بما يكفي للمس بسهولة على الهاتف (44 × 44 بكسل على الأقل).</li>
<li>يقبل حقل رسالة البطاقة العربية والفرنسية والإنجليزية، ويمكنك مراجعة الطلب كاملاً قبل الدفع.</li>
</ul>

<h3>4. الحدود المعروفة</h3>
<p>نعلم أن الأجزاء التالية لم تصبح ميسّرة بالكامل بعد. نعمل عليها، وإلى ذلك الحين يمكننا مساعدتك بطريقة أخرى (البند 5).</p>
<ul>
<li><strong>وصف الصور.</strong> البديل النصي لصورة المنتج هو اسمه، ولا يصف الألوان أو التنسيق بالتفصيل، أما وصف المنتج فيفعل ذلك.</li>
<li><strong>نصوص المنتجات في بعض اللغات.</strong> بعض أوصاف المنتجات متوفرة بالإنجليزية فقط، وتظهر بالإنجليزية في الصفحات العربية والفرنسية، وقد يقرؤها قارئ الشاشة بنطق غير صحيح.</li>
<li><strong>اختيار تاريخ التوصيل وموعده</strong> يعمل بلوحة المفاتيح، لكنه أعقد جزء في إتمام الطلب. إن واجهتك فيه صعوبة، فراسلنا ونحدّد معك التاريخ والموعد.</li>
<li><strong>الدفع.</strong> يتمّ الدفع بالبطاقة في صفحة يوفّرها [yf_store field="payment_provider" fallback="مزوّد الدفع لدينا"]. اخترناه بعناية، لكننا لا نتحكم في مدى إتاحته.</li>
<li><strong>الخدمات المدمجة والمرتبطة.</strong> الخريطة في صفحة التواصل وواتساب تقدّمهما شركات أخرى، وتخضعان لمستوى الإتاحة الخاص بها.</li>
<li><strong>الصور الأقدم</strong> في المدوّنة قد ينقصها وصف كامل.</li>
</ul>

<h3>5. طرق أخرى للطلب</h3>
<p>إن أعاقك أي جزء من الموقع، فلست مضطراً إلى إتمام الطلب عبر الإنترنت. راسلنا أو اتصل بنا، فيختار بائع زهور الزهورَ معك، ويدوّن رسالة البطاقة كلمةً كلمة، وينظّم التوصيل[yf_store_if field="whatsapp|email|address"]:[/yf_store_if][yf_store_if field="whatsapp|email|address" not="1"].[/yf_store_if]</p>
<ul>
[yf_store_if field="whatsapp"]<li>واتساب: [yf_store field="whatsapp" link="1"]، كل يوم من 10:00 إلى 21:00</li>[/yf_store_if]
[yf_store_if field="phone"]<li>الهاتف: [yf_store field="phone" link="1"]، في المواعيد نفسها</li>[/yf_store_if]
[yf_store_if field="email"]<li>البريد الإلكتروني: [yf_store field="email" link="1"]</li>[/yf_store_if]
[yf_store_if field="address"]<li>العنوان: [yf_store field="address"]</li>[/yf_store_if]
</ul>
<p>وتنطبق المواعيد والأسعار والالتزامات نفسها المعمول بها في الموقع.</p>

<h3>6. كيف تبلغ عن مشكلة</h3>
<p>إن وجدت شيئاً لا يعمل معك، فأخبرنا من فضلك. ويفيدنا أن نعرف:</p>
<ul>
<li>عنوان الصفحة، أو ما كنت تتصفّحه؛</li>
<li>ما كنت تحاول فعله، وما الذي حدث؛</li>
<li>الجهاز والمتصفح، والتقنية المساعدة إن كنت تستعمل واحدة (مثل VoiceOver أو TalkBack أو NVDA أو مكبّر الشاشة).</li>
</ul>
<p>راسلنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] أو[/yf_store_if][yf_store_if field="whatsapp"] على واتساب على [yf_store field="whatsapp" link="1"][/yf_store_if]. سنجيبك، ونخبرك بما يمكننا إصلاحه ومتى، ونساعدك على إتمام طلبك في الأثناء. ويمكنك مراسلتنا بالعربية أو الفرنسية أو الإنجليزية.</p>

<h3>7. كيف نتحقق</h3>
<p>حين نغيّر الموقع، نتحقق من الصفحات والوظائف الجديدة بلوحة المفاتيح وحدها، وبقارئ الشاشة المدمج في هواتفنا، وبتكبير 200%، ومع تفعيل تقليل الحركة، وبالعربية من اليمين إلى اليسار. ونستعمل أيضاً أدوات فحص آلية، مع علمنا أنها لا تكشف إلا جزءاً من المشكلات.</p>

<h3>8. عن هذا البيان</h3>
<p>أُعدّ هذا البيان في 10 ديسمبر 2026، ونراجعه كلما تغيّر الموقع تغييراً مهماً، ومرة في السنة على الأقل.</p>
HTML
				,
			),
		),

		/* Contact CTA */
		array(
			'type'  => 'cta',
			'tone'  => 'blush',
			'title' => array(
				'en' => 'Something in your {way}?',
				'fr' => 'Quelque chose vous {gêne} ?',
				'ar' => 'هل {يعيقك} شيء؟',
			),
			'body'  => array(
				'en' => '<p>Tell us[yf_store_if field="email"] at [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] or[/yf_store_if][yf_store_if field="whatsapp"] on WhatsApp at [yf_store field="whatsapp" link="1"][/yf_store_if]. We will help you order, and fix what we can.</p>',
				'fr' => '<p>Dites-le-nous[yf_store_if field="email"] à [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] ou[/yf_store_if][yf_store_if field="whatsapp"] sur WhatsApp au [yf_store field="whatsapp" link="1"][/yf_store_if]. Nous vous aiderons à commander, et corrigerons ce que nous pouvons.</p>',
				'ar' => '<p>أخبرنا[yf_store_if field="email"] على [yf_store field="email" link="1"][/yf_store_if][yf_store_if field="email,whatsapp"] أو[/yf_store_if][yf_store_if field="whatsapp"] على واتساب على [yf_store field="whatsapp" link="1"][/yf_store_if]، وسنساعدك على الطلب ونصلح ما نستطيع.</p>',
			),
			'cta'   => array(
				array(
					'label' => array(
						'en' => 'Write on WhatsApp',
						'fr' => 'Écrire sur WhatsApp',
						'ar' => 'راسلنا على واتساب',
					),
					'link'  => 'wa',
				),
				array(
					'label' => array(
						'en' => 'Send an email',
						'fr' => 'Envoyer un e-mail',
						'ar' => 'أرسل بريداً إلكترونياً',
					),
					'link'  => 'mail',
				),
			),
		),
	),
);
