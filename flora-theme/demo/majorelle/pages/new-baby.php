<?php
/**
 * Majorelle demo page: New baby gifts (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'new-baby',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'New baby gifts',
		'fr' => 'Cadeaux de naissance',
		'ar' => 'هدايا المولود الجديد',
	),
	'slug'     => array(
		'en' => 'new-baby-gifts',
		'fr' => 'cadeaux-naissance',
		'ar' => 'هدايا-المولود-الجديد',
	),
	'excerpt'  => array(
		'en' => 'Soft pastel roses in a blue or pink box, a bear for the cot and something sweet for the parents, delivered to the clinic or the home in Marrakech.',
		'fr' => 'Des roses pastel dans une boîte bleue ou rose, un ourson pour le berceau et une douceur pour les parents, livrés à la clinique ou à la maison à Marrakech.',
		'ar' => 'ورود بألوان هادئة في علبة زرقاء أو وردية، ودبدوب للمهد، وشيء حلو للوالدين، تصل إلى المصحة أو إلى البيت في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'New baby flowers & gifts delivered in Marrakech',
			'fr' => 'Fleurs et cadeaux de naissance livrés à Marrakech',
			'ar' => 'زهور وهدايا المولود الجديد مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Pastel roses, teddy bears and sweets to welcome a newborn, delivered to the clinic or home in Marrakech, same day before 15:00, card written by hand.',
			'fr' => 'Roses pastel, oursons et douceurs pour une naissance, livrés à la clinique ou à la maison à Marrakech, le jour même avant 15 h, carte écrite à la main.',
			'ar' => 'ورود هادئة الألوان ودباديب وحلويات لاستقبال المولود، تُوصَل إلى المصحة أو البيت في مراكش في اليوم نفسه قبل 15:00، مع بطاقة بخط اليد.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'Occasions — New baby', 'fr' => 'Occasions — Naissance', 'ar' => 'المناسبات — مولود جديد' ),
			'title'   => array(
				'en' => 'Welcome, {little} one',
				'fr' => 'Bienvenue, {petit} trésor',
				'ar' => 'أهلاً بك يا {صغيري}',
			),
			'lead'    => array(
				'en' => 'Pastel roses in a blue or pink box, a soft bear for the cot, chocolates for the visitors. Delivered gently to the clinic or the home, with a card written by hand.',
				'fr' => 'Des roses pastel dans une boîte bleue ou rose, un ourson tout doux pour le berceau, des chocolats pour les visites. Livrés en douceur à la clinique ou à la maison, avec une carte écrite à la main.',
				'ar' => 'ورود بألوان هادئة في علبة زرقاء أو وردية، ودبدوب ناعم للمهد، وشوكولاتة للزوار. تصل بهدوء إلى المصحة أو البيت، مع بطاقة مكتوبة باليد.',
			),
			'image'   => 'product:welcome-a-new-life',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop new baby gifts', 'fr' => 'Voir les cadeaux de naissance', 'ar' => 'تسوّق هدايا المولود' ), 'link' => 'cat:baby-new-arrival-gifts' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — First days', 'fr' => 'N° 01 — Les premiers jours', 'ar' => 'رقم 01 — الأيام الأولى' ),
			'title'   => array(
				'en' => 'A gift for the {whole} family',
				'fr' => 'Un cadeau pour {toute} la famille',
				'ar' => 'هدية {للعائلة} كلها',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The first days after a birth are full: of visitors, of tea, of aunts who arrive with a tray, of a mother who has barely slept. A good gift fits into that without asking for anything. It does not need a vase hunted down in a hurry, it does not fill the room with scent, and it says congratulations to the parents as much as welcome to the baby.</p>
<p>That is why our <strong>New Baby arrival</strong> box is a soft pastel bouquet set in a blue or a pink box: no water to change, nothing to arrange, just open the lid. The <strong>Elegant Whisper Box</strong>, <strong>Cherish Dearly</strong> and the <strong>13 pink roses in a vase</strong> are gentle in colour and light in scent. For the cot, our bears go from 30 to 120 cm, and the <strong>Sweet Hugs</strong> set pairs a small bear with Lindt and Toblerone for the parents.</p>
<p>In Morocco the family often gathers again on the seventh day, for the naming. If you cannot be there, flowers and a tray of nuts or chocolates arriving that morning are a way of being at the table. Tell us the date and the slot; we deliver from 10:00 to 21:00.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Les premiers jours après une naissance sont pleins : de visites, de thé, de tantes qui arrivent avec un plateau, d’une maman qui a à peine dormi. Un bon cadeau s’y glisse sans rien demander. Il n’exige pas qu’on cherche un vase en urgence, il n’emplit pas la chambre de parfum, et il félicite les parents autant qu’il souhaite la bienvenue au bébé.</p>
<p>C’est pourquoi notre boîte <strong>New Baby arrival</strong> est un bouquet pastel posé dans une boîte bleue ou rose : pas d’eau à changer, rien à arranger, il suffit d’ouvrir le couvercle. L’<strong>Elegant Whisper Box</strong>, <strong>Cherish Dearly</strong> et les <strong>13 roses roses en vase</strong> sont douces de couleur et légères de parfum. Pour le berceau, nos oursons vont de 30 à 120 cm, et le coffret <strong>Sweet Hugs</strong> associe un petit ourson à du Lindt et du Toblerone pour les parents.</p>
<p>Au Maroc, la famille se retrouve souvent le septième jour, pour le baptême. Si vous ne pouvez pas y être, des fleurs et un plateau de fruits secs ou de chocolats arrivés le matin même sont une façon d’être à table. Donnez-nous la date et le créneau ; nous livrons de 10 h à 21 h.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>الأيام الأولى بعد الولادة مزدحمة: بالزوار، وبالشاي، وبالخالات والعمات اللواتي يأتين بالصواني، وبأمٍّ لم تنم إلا قليلاً. والهدية الجيدة تجد مكانها وسط ذلك دون أن تطلب شيئاً. لا تحتاج إلى البحث عن مزهرية على عجل، ولا تملأ الغرفة بعطر قوي، وتهنّئ الوالدين بقدر ما ترحّب بالمولود.</p>
<p>لذلك فإن علبة <strong>New Baby arrival</strong> باقة بألوان هادئة في علبة زرقاء أو وردية: لا ماء يُغيَّر ولا شيء يُرتَّب، يكفي أن يُرفع الغطاء. و<strong>Elegant Whisper Box</strong> و<strong>Cherish Dearly</strong> و<strong>13 وردة وردية في مزهرية</strong> ناعمة اللون خفيفة العطر. وللمهد، دباديبنا من 30 إلى 120 سم، ومجموعة <strong>Sweet Hugs</strong> تجمع دبدوباً صغيراً مع شوكولاتة Lindt وToblerone للوالدين.</p>
<p>وفي المغرب تجتمع العائلة غالباً من جديد في اليوم السابع، يوم السبوع والتسمية. وإن لم تستطع الحضور، فالزهور وصينية من الفواكه الجافة أو الشوكولاتة تصل صباح ذلك اليوم طريقةٌ لتكون على المائدة. أخبرنا بالتاريخ والموعد، فنحن نوصل من 10:00 إلى 21:00.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 02 — Gifts', 'fr' => 'N° 02 — Cadeaux', 'ar' => 'رقم 02 — الهدايا' ),
			'title'   => array(
				'en' => 'Soft colours, {gentle} scent',
				'fr' => 'Couleurs douces, parfum {léger}',
				'ar' => 'ألوان ناعمة وعطر {خفيف}',
			),
			'lead'    => array(
				'en' => 'Pastel roses, bears and sweets chosen for a room with a newborn in it.',
				'fr' => 'Roses pastel, oursons et douceurs choisis pour une chambre où dort un nouveau-né.',
				'ar' => 'ورود هادئة ودباديب وحلويات اخترناها لغرفة فيها مولود جديد.',
			),
			'source'  => array( 'cat' => 'baby-new-arrival-gifts' ),
			'limit'   => 8,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'No. 03 — The card', 'fr' => 'N° 03 — La carte', 'ar' => 'رقم 03 — البطاقة' ),
			'title'   => array(
				'en' => 'A few {words} for the cradle',
				'fr' => 'Quelques {mots} pour le berceau',
				'ar' => '{كلمات} قليلة للمهد',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Write to the parents, to the baby, or to both. If you know the name, use it: it may be the first time they see it written by someone else. We copy your words by hand, in ink.</p>
<ul>
<li>Welcome to the world, little Adam. You chose a wonderful family.</li>
<li>Congratulations to the three of you. Sleep when she sleeps.</li>
<li>Ten fingers, ten toes, and already the centre of everything.</li>
<li>To the new parents: the best adventure starts now.</li>
<li>For Mama, who did all the hard work. The flowers are for you.</li>
<li>We can’t wait to meet her. Until then, a hug from far away.</li>
<li>A big brother now. Look after them both, Yanis.</li>
</ul>
<p>For the seventh-day gathering, a simple “Mabrouk” and the baby’s new name says everything.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Écrivez aux parents, au bébé, ou aux deux. Si vous connaissez le prénom, écrivez-le : c’est peut-être la première fois qu’ils le verront écrit par quelqu’un d’autre. Nous recopions vos mots à la main, à l’encre.</p>
<ul>
<li>Bienvenue parmi nous, petite Lina. Tu as choisi une famille formidable.</li>
<li>Félicitations à vous trois. Dormez quand elle dort.</li>
<li>Dix doigts, dix orteils, et déjà le centre du monde.</li>
<li>Aux jeunes parents : la plus belle aventure commence.</li>
<li>Pour la maman, qui a fait le plus dur. Les fleurs sont pour toi.</li>
<li>Nous avons hâte de le rencontrer. En attendant, un câlin de loin.</li>
<li>Grand frère, maintenant. Prends soin d’eux, Yanis.</li>
</ul>
<p>Pour la fête du septième jour, un simple « Mabrouk » suivi du prénom du bébé suffit.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>اكتب للوالدين، أو للمولود، أو لهما معاً. وإن كنت تعرف الاسم فاكتبه، فقد تكون المرة الأولى التي يرونه فيها مكتوباً بيد غيرهم. ننسخ كلماتك نحن باليد وبالحبر.</p>
<ul>
<li>مبروك ما جاءكم، جعله الله من مواليد السعادة.</li>
<li>بارك الله لكم في الموهوب، وشكرتم الواهب، وبلغ أشدّه ورُزقتم برّه.</li>
<li>أهلاً بك يا آدم في هذه الدنيا، اخترت عائلة رائعة.</li>
<li>حمداً لله على سلامة الأم، والورد كله لها.</li>
<li>تربى في عزّكم، ويكبر في حضنكم.</li>
<li>نشتاق لرؤيتها، وإلى ذلك الحين حضن من بعيد.</li>
<li>صرت أخاً كبيراً يا يانيس، اعتنِ بهما.</li>
</ul>
<p>وليوم السبوع، تكفي «مبروك» واسم المولود الجديد.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 04 — Blue or pink', 'fr' => 'N° 04 — Bleu ou rose', 'ar' => 'رقم 04 — أزرق أم وردي' ),
			'title'   => array(
				'en' => 'One box, {two} colours',
				'fr' => 'Une boîte, {deux} couleurs',
				'ar' => 'علبة واحدة، {بلونين}',
			),
			'body'    => array(
				'en' => '<p><strong>New Baby arrival</strong> (599 MAD) is a pastel bouquet set in a box you choose in blue or pink. It needs no vase, which matters in a clinic room or a busy house, and the box travels well from the car to the bedside.</p><p>Don’t know yet, or prefer not to choose? Pick the Elegant Whisper Box, creamy white roses and chrysanthemums, or a vase of soft pink roses, and leave the colour code to the family.</p>',
				'fr' => '<p><strong>New Baby arrival</strong> (599 MAD) est un bouquet pastel posé dans une boîte que vous choisissez bleue ou rose. Pas besoin de vase, ce qui compte dans une chambre de clinique ou une maison pleine, et la boîte voyage bien de la voiture au chevet.</p><p>Vous ne savez pas encore, ou préférez ne pas choisir ? Prenez l’Elegant Whisper Box, roses crème et chrysanthèmes, ou un vase de roses rose tendre, et laissez le code couleur à la famille.</p>',
				'ar' => '<p><strong>New Baby arrival</strong> (599 MAD) باقة بألوان هادئة في علبة تختارها زرقاء أو وردية. لا تحتاج إلى مزهرية، وهذا مهم في غرفة المصحة أو في بيت مزدحم، وتنتقل العلبة بسهولة من السيارة إلى جانب السرير.</p><p>لا تعرف بعد، أو تفضّل ألا تختار؟ خذ Elegant Whisper Box بورودها الكريمية وأقحوانها، أو مزهرية من الورود الوردية الفاتحة، واترك رمز اللون للعائلة.</p>',
			),
			'image'   => 'product:elegant-whisper-box',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See New Baby arrival', 'fr' => 'Voir New Baby arrival', 'ar' => 'شاهد New Baby arrival' ), 'link' => 'product:welcome-a-new-life' ),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 05 — Clinic or home', 'fr' => 'N° 05 — Clinique ou maison', 'ar' => 'رقم 05 — المصحة أو البيت' ),
			'title'   => array(
				'en' => 'Delivering to a {new} mother',
				'fr' => 'Livrer une jeune {maman}',
				'ar' => 'التوصيل إلى أمٍّ {جديدة}',
			),
			'items'   => array(
				array(
					'icon'  => 'apartment',
					'title' => array( 'en' => 'At the clinic', 'fr' => 'À la clinique', 'ar' => 'في المصحة' ),
					'body'  => array( 'en' => 'Give us the clinic, the mother’s full name and the room if you know it. Some maternity wards refuse flowers: we check with reception and tell you.', 'fr' => 'Indiquez la clinique, le nom complet de la maman et la chambre si vous la connaissez. Certaines maternités refusent les fleurs : nous vérifions à l’accueil et vous prévenons.', 'ar' => 'أعطنا اسم المصحة والاسم الكامل للأم ورقم الغرفة إن كنت تعرفه. بعض أقسام الولادة لا تقبل الزهور: نتحقق من الاستقبال ونخبرك.' ),
				),
				array(
					'icon'  => 'spa',
					'title' => array( 'en' => 'Light scent', 'fr' => 'Parfum léger', 'ar' => 'عطر خفيف' ),
					'body'  => array( 'en' => 'Roses and chrysanthemums rather than lilies, whose strong scent and pollen are best kept away from a newborn.', 'fr' => 'Des roses et des chrysanthèmes plutôt que des lys, dont le parfum puissant et le pollen sont à tenir loin d’un nouveau-né.', 'ar' => 'ورود وأقحوان بدل الزنابق، فعطرها القوي وغبار طلعها يُستحسن إبعادهما عن المولود.' ),
				),
				array(
					'icon'  => 'child_care',
					'title' => array( 'en' => 'A bear for later', 'fr' => 'Un ourson pour plus tard', 'ar' => 'دبدوب للأيام القادمة' ),
					'body'  => array( 'en' => 'Soft plush bears from 30 to 120 cm. Keep big ones out of the cot until the baby is older.', 'fr' => 'Des peluches douces de 30 à 120 cm. Les grandes restent hors du berceau jusqu’à ce que bébé grandisse.', 'ar' => 'دباديب ناعمة من 30 إلى 120 سم. ويُستحسن إبقاء الكبيرة منها خارج المهد حتى يكبر الطفل.' ),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Quiet hours', 'fr' => 'Heures calmes', 'ar' => 'ساعات هادئة' ),
					'body'  => array( 'en' => 'At home, the 10:00–13:00 or 16:00–19:00 slots usually disturb least. Our driver calls before ringing.', 'fr' => 'À la maison, les créneaux 10 h–13 h ou 16 h–19 h dérangent en général le moins. Notre livreur appelle avant de sonner.', 'ar' => 'في البيت، موعدا 10:00–13:00 أو 16:00–19:00 هما الأقل إزعاجاً عادةً. ويتصل سائقنا قبل أن يطرق الباب.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 06 — Questions', 'fr' => 'N° 06 — Questions', 'ar' => 'رقم 06 — أسئلة' ),
			'title'   => array(
				'en' => 'New baby {questions}',
				'fr' => 'Vos {questions} naissance',
				'ar' => '{أسئلة} عن هدايا المولود',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Can you deliver to a maternity clinic in Marrakech?', 'fr' => 'Livrez-vous dans une maternité à Marrakech ?', 'ar' => 'هل توصلون إلى مصحة ولادة في مراكش؟' ),
					'a' => array(
						'en' => 'Yes. Give us the clinic, the mother’s name and a phone number. If the ward does not accept flowers, we tell you and can deliver to the home instead.',
						'fr' => 'Oui. Indiquez la clinique, le nom de la maman et un numéro de téléphone. Si le service n’accepte pas les fleurs, nous vous prévenons et pouvons livrer à la maison.',
						'ar' => 'نعم. أعطنا اسم المصحة واسم الأم ورقم هاتف. وإن كان القسم لا يقبل الزهور، نخبرك ويمكننا التوصيل إلى البيت بدلاً من ذلك.',
					),
				),
				array(
					'q' => array( 'en' => 'Which flowers are best near a newborn?', 'fr' => 'Quelles fleurs près d’un nouveau-né ?', 'ar' => 'ما أنسب الزهور قرب المولود؟' ),
					'a' => array(
						'en' => 'Roses and chrysanthemums, with little scent and no loose pollen. Boxed flowers are easiest: no water to spill. Satin roses are another good choice: they need no care at all.',
						'fr' => 'Les roses et les chrysanthèmes, peu parfumés et sans pollen qui s’échappe. Les fleurs en boîte sont les plus simples : pas d’eau à renverser. Les roses en satin sont un autre bon choix : elles ne demandent aucun soin.',
						'ar' => 'الورود والأقحوان، فعطرها خفيف ولا يتطاير طلعها. والزهور في العلب أسهل: لا ماء ينسكب. وورود الساتان خيار جيد أيضاً، فهي لا تحتاج إلى أي عناية.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I send a gift for the seventh-day celebration?', 'fr' => 'Puis-je envoyer un cadeau pour le septième jour ?', 'ar' => 'هل يمكنني إرسال هدية ليوم السبوع؟' ),
					'a' => array(
						'en' => 'Yes. Choose that date at checkout and a morning slot so the gift is there before the guests. A fruit basket or a tray of nuts is welcome on a day when the house is full.',
						'fr' => 'Oui. Choisissez cette date au paiement et un créneau du matin pour que le cadeau soit là avant les invités. Un panier de fruits ou un plateau de fruits secs est bienvenu un jour où la maison est pleine.',
						'ar' => 'نعم. اختر ذلك التاريخ عند الدفع مع موعد صباحي لتصل الهدية قبل الضيوف. وسلة فواكه أو صينية فواكه جافة مرحّب بها في يوم يمتلئ فيه البيت.',
					),
				),
				array(
					'q' => array( 'en' => 'I’m ordering from abroad. Will I know it arrived?', 'fr' => 'Je commande de l’étranger. Saurai-je qu’il est arrivé ?', 'ar' => 'أطلب من الخارج، هل سأعرف أن الهدية وصلت؟' ),
					'a' => array(
						'en' => 'Yes. We email you once the gift has been delivered. You pay online by card in MAD from any country.',
						'fr' => 'Oui. Nous vous écrivons par e-mail une fois le cadeau livré. Vous payez en ligne par carte, en MAD, depuis n’importe quel pays.',
						'ar' => 'نعم. نراسلك بالبريد الإلكتروني فور تسليم الهدية. وتدفع عبر الإنترنت بالبطاقة وبالدرهم من أي بلد.',
					),
				),
				array(
					'q' => array( 'en' => 'Can I choose blue or pink?', 'fr' => 'Puis-je choisir bleu ou rose ?', 'ar' => 'هل يمكنني اختيار الأزرق أو الوردي؟' ),
					'a' => array(
						'en' => 'For New Baby arrival, yes: choose the box colour on the product page. The bouquet inside stays in soft pastel tones.',
						'fr' => 'Pour New Baby arrival, oui : choisissez la couleur de la boîte sur la fiche produit. Le bouquet reste dans des tons pastel.',
						'ar' => 'في علبة New Baby arrival نعم: اختر لون العلبة في صفحة المنتج. وتبقى الباقة بداخلها بألوان هادئة.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'moss',
			'title'   => array(
				'en' => 'Say {mabrouk} today',
				'fr' => 'Dites {mabrouk} aujourd’hui',
				'ar' => 'قل {مبروك} اليوم',
			),
			'body'    => array(
				'en' => 'Order before 15:00 for delivery today to the clinic or the home in Marrakech, with your card written by hand.',
				'fr' => 'Commandez avant 15 h pour une livraison aujourd’hui à la clinique ou à la maison à Marrakech, avec votre carte écrite à la main.',
				'ar' => 'اطلب قبل 15:00 للتوصيل اليوم إلى المصحة أو البيت في مراكش، مع بطاقتك مكتوبة باليد.',
			),
			'image'   => 'product:big-teddy-bears',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Shop new baby gifts', 'fr' => 'Voir les cadeaux de naissance', 'ar' => 'تسوّق هدايا المولود' ), 'link' => 'cat:baby-new-arrival-gifts' ),
				array( 'label' => array( 'en' => 'All occasions', 'fr' => 'Toutes les occasions', 'ar' => 'كل المناسبات' ), 'link' => 'page:occasions' ),
			),
		),
	),
);
