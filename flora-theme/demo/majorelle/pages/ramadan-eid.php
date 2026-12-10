<?php
/**
 * Majorelle demo page: Ramadan & Eid (child of Occasions).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'ramadan-eid',
	'parent'   => 'occasions',
	'title'    => array(
		'en' => 'Ramadan & Eid',
		'fr' => 'Ramadan & Aïd',
		'ar' => 'رمضان والعيد',
	),
	'slug'     => array(
		'en' => 'ramadan-and-eid-gifts',
		'fr' => 'cadeaux-ramadan-et-aid',
		'ar' => 'هدايا-رمضان-والعيد',
	),
	'excerpt'  => array(
		'en' => 'Baskets of fruit, nuts, coffee and chocolate to share after iftar, flowers for the Eid table, and advice on delivery times during the holy month in Marrakech.',
		'fr' => 'Paniers de fruits, fruits secs, café et chocolat à partager après la rupture du jeûne, fleurs pour la table de l’Aïd, et nos conseils d’horaires de livraison pendant le mois sacré à Marrakech.',
		'ar' => 'سلال فواكه ومكسرات وقهوة وشوكولاتة للمشاركة بعد الإفطار، وزهور لمائدة العيد، ونصائح حول مواعيد التوصيل خلال الشهر الفضيل في مراكش.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Ramadan & Eid gifts delivered in Marrakech',
			'fr' => 'Cadeaux du Ramadan et de l’Aïd à Marrakech',
			'ar' => 'هدايا رمضان والعيد مع التوصيل في مراكش',
		),
		'desc'  => array(
			'en' => 'Fruit baskets, nuts, coffee and chocolate to share in Ramadan, flowers for Eid al-Fitr and Eid al-Adha, delivered in Marrakech at the right time before iftar.',
			'fr' => 'Paniers de fruits, fruits secs, café et chocolat pour le Ramadan, fleurs pour l’Aïd el-Fitr et l’Aïd el-Adha, livrés à Marrakech au bon moment avant le ftour.',
			'ar' => 'سلال فواكه ومكسرات وقهوة وشوكولاتة لرمضان، وزهور لعيد الفطر وعيد الأضحى، تُوصَل في مراكش في الوقت المناسب قبل الإفطار.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'moss',
			'eyebrow' => array( 'en' => 'Occasions — Ramadan & Eid', 'fr' => 'Occasions — Ramadan & Aïd', 'ar' => 'المناسبات — رمضان والعيد' ),
			'title'   => array(
				'en' => 'Gifts for the {shared} table',
				'fr' => 'Des présents pour la table {partagée}',
				'ar' => 'هدايا للمائدة {المشتركة}',
			),
			'lead'    => array(
				'en' => 'In Ramadan, a gift is something to share once the fast is broken: fruit, nuts, coffee for the long evenings. At Eid, flowers for the hostess and sweets for the visits. Delivered in Marrakech before the call to prayer.',
				'fr' => 'Pendant le Ramadan, un cadeau se partage une fois le jeûne rompu : des fruits, des fruits secs, du café pour les longues soirées. À l’Aïd, des fleurs pour la maîtresse de maison et des douceurs pour les visites. Livrés à Marrakech avant l’appel à la prière.',
				'ar' => 'في رمضان، الهدية شيء يُقتسم بعد الإفطار: فواكه، ومكسرات، وقهوة للسهرات الطويلة. وفي العيد، زهور لربّة البيت وحلوى للزيارات. تصل في مراكش قبل أذان المغرب.',
			),
			'image'   => 'product:healthy-drynuts-fruits',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Gifts to share', 'fr' => 'Cadeaux à partager', 'ar' => 'هدايا للمشاركة' ), 'link' => 'cat:gift-baskets-hampers' ),
				array( 'label' => array( 'en' => 'Ask us on WhatsApp', 'fr' => 'Nous écrire sur WhatsApp', 'ar' => 'راسلنا على واتساب' ), 'link' => 'wa' ),
			),
		),

		array(
			'type'    => 'prose',
			'eyebrow' => array( 'en' => 'No. 01 — The holy month', 'fr' => 'N° 01 — Le mois sacré', 'ar' => 'رقم 01 — الشهر الفضيل' ),
			'title'   => array(
				'en' => 'A month of {visits}',
				'fr' => 'Un mois de {visites}',
				'ar' => 'شهر {الزيارات}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Ramadan changes the rhythm of Marrakech. Days are quiet and patient; then, at sunset, the call to prayer sounds, the fast is broken with dates, milk and harira, and the city comes back to life late into the night. It is a month of family tables, of neighbours sending dishes over the wall, of visits after the evening prayer.</p>
<p>Gifts follow that rhythm. What works best is something the whole table can share once the fast is broken. A tray of <strong>Healthy Drynuts & Fruits</strong>, with almonds, cashews, pistachios, walnuts, raisins, cranberries and dried kiwi, sits naturally beside the dates. A <strong>basket of seasonal fruit</strong>, 2.5 or 5 kg, is welcome at a house that will host every evening. The <strong>Gourmet Coffee & Chocolate Basket</strong> or <strong>Sweet Moments</strong>, with premium coffee, chocolates and cookies, are made for the long evenings that follow iftar.</p>
<p>At <strong>Eid al-Fitr</strong>, when the month ends, the mood changes again: new clothes, family visits from the morning, trays of pastries on every table. Flowers for the woman of the house who has cooked for a month are a thoughtful gesture; a box of chocolates travels from home to home. At <strong>Eid al-Adha</strong>, families gather for several days, and a basket or a vase of roses and lilies for the hosts says “Eid Mubarak” as well as any visit.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Le Ramadan change le rythme de Marrakech. Les journées sont calmes et patientes ; puis, au coucher du soleil, l’appel à la prière retentit, on rompt le jeûne avec des dattes, du lait et la harira, et la ville revit tard dans la nuit. C’est un mois de tables familiales, de voisins qui se font passer des plats, de visites après la prière du soir.</p>
<p>Les cadeaux suivent ce rythme. Le mieux est ce que toute la table pourra partager une fois le jeûne rompu. Un plateau <strong>Healthy Drynuts & Fruits</strong>, avec amandes, noix de cajou, pistaches, noix, raisins secs, cranberries et kiwi séché, trouve naturellement sa place à côté des dattes. Un <strong>panier de fruits de saison</strong>, de 2,5 ou 5 kg, est bienvenu dans une maison qui reçoit chaque soir. Le <strong>panier gourmet café et chocolat</strong> ou <strong>Sweet Moments</strong>, avec café de qualité, chocolats et biscuits, sont faits pour les longues soirées qui suivent le ftour.</p>
<p>À l’<strong>Aïd el-Fitr</strong>, quand le mois s’achève, l’ambiance change encore : vêtements neufs, visites familiales dès le matin, plateaux de gâteaux sur chaque table. Des fleurs pour la maîtresse de maison qui a cuisiné tout un mois sont une belle attention ; une boîte de chocolats voyage de maison en maison. À l’<strong>Aïd el-Adha</strong>, les familles se réunissent plusieurs jours, et un panier ou un vase de roses et de lys pour les hôtes dit « Aïd moubarak » aussi bien qu’une visite.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>يغيّر رمضان إيقاع مراكش. النهار هادئ صبور، ثم عند الغروب يُرفع أذان المغرب، ويُفطر الناس على التمر والحليب والحريرة، وتعود الحياة إلى المدينة حتى ساعة متأخرة من الليل. إنه شهر الموائد العائلية، والجيران الذين يتبادلون الأطباق، والزيارات بعد صلاة التراويح.</p>
<p>والهدايا تتبع هذا الإيقاع. أنسبها ما تتقاسمه المائدة كلها بعد الإفطار. صينية <strong>Healthy Drynuts & Fruits</strong>، بلوزها وكاجوها وفستقها وجوزها وزبيبها وتوتها البري وكيويها المجفف، تجد مكانها بجانب التمر بشكل طبيعي. و<strong>سلة فواكه الموسم</strong>، بكيلوين ونصف أو خمسة كيلوغرامات، مرحّب بها في بيت يستقبل الضيوف كل مساء. و<strong>سلة القهوة والشوكولاتة الفاخرة</strong> أو <strong>Sweet Moments</strong>، بقهوتها الممتازة وشوكولاتتها وبسكويتها، صُنعت للسهرات الطويلة بعد الإفطار.</p>
<p>وفي <strong>عيد الفطر</strong>، حين ينتهي الشهر، يتغير الجو من جديد: ملابس جديدة، وزيارات عائلية منذ الصباح، وصوانٍ من الحلويات على كل مائدة. والزهور لربّة البيت التي طبخت شهراً كاملاً لفتة لطيفة، وعلبة الشوكولاتة تنتقل من بيت إلى بيت. وفي <strong>عيد الأضحى</strong> تجتمع العائلات أياماً عدة، وسلة أو مزهرية من الورود والزنابق للمضيفين تقول «عيد مبارك» كما تقولها الزيارة.</p>
HTML
				,
			),
		),

		array(
			'type'    => 'table',
			'tone'    => 'ivory',
			'eyebrow' => array( 'en' => 'No. 02 — When to deliver', 'fr' => 'N° 02 — Quand livrer', 'ar' => 'رقم 02 — متى التوصيل' ),
			'title'   => array(
				'en' => 'Timing around {iftar}',
				'fr' => 'Les horaires autour du {ftour}',
				'ar' => 'التوقيت حول {الإفطار}',
			),
			'lead'    => array(
				'en' => 'Our slots are 10:00–13:00, 13:00–16:00, 16:00–19:00 and 19:00–21:00. In Ramadan, choose them with the sunset in mind.',
				'fr' => 'Nos créneaux : 10 h–13 h, 13 h–16 h, 16 h–19 h et 19 h–21 h. Pendant le Ramadan, choisissez-les en pensant au coucher du soleil.',
				'ar' => 'مواعيدنا: 10:00–13:00، و13:00–16:00، و16:00–19:00، و19:00–21:00. وفي رمضان، اخترها وأنت تفكر في موعد الغروب.',
			),
			'head'    => array(
				array( 'en' => 'Moment', 'fr' => 'Moment', 'ar' => 'المناسبة' ),
				array( 'en' => 'What suits', 'fr' => 'Ce qui convient', 'ar' => 'ما يناسب' ),
				array( 'en' => 'Best slot', 'fr' => 'Meilleur créneau', 'ar' => 'أفضل موعد' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Gift for tonight’s iftar', 'fr' => 'Cadeau pour le ftour du soir', 'ar' => 'هدية لإفطار الليلة' ),
					array( 'en' => 'Dried fruit and nuts, a fruit basket', 'fr' => 'Fruits secs, panier de fruits', 'ar' => 'فواكه جافة ومكسرات، سلة فواكه' ),
					array( 'en' => '10:00–13:00 or 13:00–16:00, well before the evening rush', 'fr' => '10 h–13 h ou 13 h–16 h, bien avant l’agitation de fin de journée', 'ar' => '10:00–13:00 أو 13:00–16:00، قبل زحمة آخر النهار بوقت كافٍ' ),
				),
				array(
					array( 'en' => 'Gift for the evening visit', 'fr' => 'Cadeau pour la veillée', 'ar' => 'هدية لسهرة الزيارة' ),
					array( 'en' => 'Coffee and chocolate basket, a box of chocolates', 'fr' => 'Panier café et chocolat, boîte de chocolats', 'ar' => 'سلة قهوة وشوكولاتة، علبة شوكولاتة' ),
					array( 'en' => 'Afternoon, so it is there before the guests', 'fr' => 'L’après-midi, pour qu’il soit là avant les invités', 'ar' => 'بعد الظهر، لتكون هناك قبل الضيوف' ),
				),
				array(
					array( 'en' => 'Eid al-Fitr', 'fr' => 'Aïd el-Fitr', 'ar' => 'عيد الفطر' ),
					array( 'en' => 'Flowers for the hostess, chocolates for the visits', 'fr' => 'Fleurs pour la maîtresse de maison, chocolats pour les visites', 'ar' => 'زهور لربّة البيت، وشوكولاتة للزيارات' ),
					array( 'en' => 'The eve of Eid, or the first morning', 'fr' => 'La veille de l’Aïd, ou le premier matin', 'ar' => 'ليلة العيد، أو صباح يومه الأول' ),
				),
				array(
					array( 'en' => 'Eid al-Adha', 'fr' => 'Aïd el-Adha', 'ar' => 'عيد الأضحى' ),
					array( 'en' => 'A basket or a vase for the hosts', 'fr' => 'Un panier ou un vase pour les hôtes', 'ar' => 'سلة أو مزهرية للمضيفين' ),
					array( 'en' => 'Before Eid or on the second day, when the house is calmer', 'fr' => 'Avant l’Aïd ou le deuxième jour, quand la maison est plus calme', 'ar' => 'قبل العيد أو في يومه الثاني، حين يهدأ البيت' ),
				),
			),
			'note'    => array(
				'en' => 'The slots open each day are shown at checkout. Sunset, and so iftar, moves through the month and from year to year.',
				'fr' => 'Les créneaux ouverts chaque jour sont affichés au paiement. Le coucher du soleil, donc le ftour, avance au fil du mois et d’une année à l’autre.',
				'ar' => 'تظهر المواعيد المتاحة كل يوم عند الدفع. ويتغير موعد الغروب، ومعه الإفطار، خلال الشهر ومن سنة إلى أخرى.',
			),
		),

		array(
			'type'    => 'products',
			'id'      => 'gifts',
			'eyebrow' => array( 'en' => 'No. 03 — To share', 'fr' => 'N° 03 — À partager', 'ar' => 'رقم 03 — للمشاركة' ),
			'title'   => array(
				'en' => 'Baskets, trays and {flowers}',
				'fr' => 'Paniers, plateaux et {fleurs}',
				'ar' => 'سلال وصوانٍ و{زهور}',
			),
			'lead'    => array(
				'en' => 'Fruit, nuts, coffee and chocolate for the evenings of Ramadan, and roses and lilies for the Eid table.',
				'fr' => 'Fruits, fruits secs, café et chocolat pour les soirées du Ramadan, roses et lys pour la table de l’Aïd.',
				'ar' => 'فواكه ومكسرات وقهوة وشوكولاتة لليالي رمضان، وورود وزنابق لمائدة العيد.',
			),
			'source'  => array(
				'slugs' => array(
					'healthy-drynuts-fruits',
					'fancy-assorted-nuts-in-a-wood-tray',
					'traditional-fruit-basket-a-fresh-thoughtful-gift',
					'premium-fruit-basket',
					'gourmet-coffee-chocolate-basket',
					'sweetmomentsgiftbasket',
					'premium-chocolate-nut-basket',
					'boite-chocolats-250-g',
					'roses-and-lilies-vase',
					'pure-serenity',
				),
			),
			'limit'   => 10,
			'layout'  => 'grid',
		),

		array(
			'type'    => 'prose',
			'id'      => 'card',
			'tone'    => 'blush',
			'eyebrow' => array( 'en' => 'No. 04 — The card', 'fr' => 'N° 04 — La carte', 'ar' => 'رقم 04 — البطاقة' ),
			'title'   => array(
				'en' => 'Wishes for the {season}',
				'fr' => 'Des vœux pour la {saison}',
				'ar' => 'تهانٍ {للموسم}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>The traditional greetings are short and always right, in any language. Add a line of your own, and sign with the whole family. We copy it by hand, in ink.</p>
<ul>
<li>Ramadan Kareem to you and all the family.</li>
<li>Ramadan Mubarak. Something sweet for after iftar, with our love.</li>
<li>For your table this Ramadan, from your neighbours across the sea.</li>
<li>Eid Mubarak! May this Eid bring peace and joy to your home.</li>
<li>To the best cook in the family, after a month of iftars: Eid Mubarak.</li>
<li>We wish we were there for Eid. Hug everyone for us.</li>
<li>Eid al-Adha Mubarak. Wishing you a blessed feast together.</li>
</ul>
HTML
				,
				'fr' => <<<'HTML'
<p>Les vœux traditionnels sont courts et toujours justes, dans toutes les langues. Ajoutez une ligne à vous, et signez avec toute la famille. Nous la recopions à la main, à l’encre.</p>
<ul>
<li>Ramadan moubarak à toi et à toute la famille.</li>
<li>Ramadan karim. Une douceur pour après le ftour, avec toute notre affection.</li>
<li>Pour votre table ce Ramadan, de la part de vos voisins de l’autre côté de la mer.</li>
<li>Aïd moubarak ! Que cette fête apporte paix et joie à votre maison.</li>
<li>À la meilleure cuisinière de la famille, après un mois de ftours : Aïd moubarak.</li>
<li>Nous aurions aimé être là pour l’Aïd. Embrassez tout le monde pour nous.</li>
<li>Bonne fête de l’Aïd el-Adha, et une belle fête réunis.</li>
</ul>
HTML
				,
				'ar' => <<<'HTML'
<p>التهاني التقليدية قصيرة وصائبة دائماً. أضف إليها سطراً من عندك، ووقّع باسم العائلة كلها. ننسخها نحن باليد وبالحبر.</p>
<ul>
<li>رمضان كريم، أعاده الله عليكم بالخير واليمن والبركات.</li>
<li>تقبّل الله صيامكم وقيامكم وصالح أعمالكم.</li>
<li>شيء حلو لما بعد الإفطار، مع كل محبتنا.</li>
<li>عيد مبارك سعيد، وكل عام وأنتم بخير.</li>
<li>تقبّل الله منا ومنكم، وعيدكم مبروك.</li>
<li>إلى أمهر طبّاخة في العائلة بعد شهر من الإفطارات: عيدك مبارك.</li>
<li>عيد أضحى مبارك، وعساكم من عوّاده، ودامت الفرحة في بيتكم.</li>
</ul>
HTML
				,
			),
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'eyebrow' => array( 'en' => 'No. 05 — The moon', 'fr' => 'N° 05 — La lune', 'ar' => 'رقم 05 — الهلال' ),
			'title'   => array(
				'en' => 'When Eid {moves} by a day',
				'fr' => 'Quand l’Aïd {bouge} d’un jour',
				'ar' => 'حين {يتأخر} العيد يوماً',
			),
			'body'    => array(
				'en' => '<p>The dates of Ramadan and both Eids follow the lunar calendar and move about eleven days earlier each year. In Morocco, the start of each month is confirmed by the sighting of the new moon and announced the evening before, so the exact day of Eid is only certain at the last moment.</p><p>Our advice: order early, for the day you expect, and keep your order number at hand. If Eid falls a day later, write to us on WhatsApp and we move the delivery when the route allows. For a gift that must arrive before Eid whatever happens, choose the day before.</p>',
				'fr' => '<p>Les dates du Ramadan et des deux Aïds suivent le calendrier lunaire et avancent d’environ onze jours chaque année. Au Maroc, le début de chaque mois est confirmé par l’observation du croissant et annoncé la veille au soir : le jour exact de l’Aïd n’est donc certain qu’au dernier moment.</p><p>Notre conseil : commandez tôt, pour le jour attendu, et gardez votre numéro de commande sous la main. Si l’Aïd tombe un jour plus tard, écrivez-nous sur WhatsApp et nous déplaçons la livraison quand la tournée le permet. Pour un cadeau qui doit arriver avant l’Aïd quoi qu’il arrive, choisissez la veille.</p>',
				'ar' => '<p>تتبع مواعيد رمضان والعيدين التقويم القمري، وتتقدّم نحو أحد عشر يوماً كل عام. وفي المغرب يُثبت أول كل شهر برؤية الهلال، ويُعلن عنه مساء اليوم السابق، فلا يُعرف يوم العيد بالتحديد إلا في آخر لحظة.</p><p>نصيحتنا: اطلب مبكراً لليوم المتوقع، واحتفظ برقم طلبك في متناولك. وإن تأخر العيد يوماً، راسلنا على واتساب ونؤجّل التوصيل متى سمح خط السير بذلك. ولهدية يجب أن تصل قبل العيد في كل الأحوال، اختر اليوم الذي يسبقه.</p>',
			),
			'image'   => 'product:roses-and-lilies-vase',
			'cta'     => array(
				array( 'label' => array( 'en' => 'See Vase of roses and Lilies', 'fr' => 'Voir le vase roses et lys', 'ar' => 'شاهد مزهرية الورود والزنابق' ), 'link' => 'product:roses-and-lilies-vase' ),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array( 'en' => 'No. 06 — For companies', 'fr' => 'N° 06 — Pour les entreprises', 'ar' => 'رقم 06 — للشركات' ),
			'title'   => array(
				'en' => 'Ramadan baskets for {teams} and clients',
				'fr' => 'Paniers du Ramadan pour {équipes} et clients',
				'ar' => 'سلال رمضان {للفرق} والعملاء',
			),
			'items'   => array(
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'One list, many doors', 'fr' => 'Une liste, plusieurs portes', 'ar' => 'قائمة واحدة، وأبواب كثيرة' ),
					'body'  => array( 'en' => 'Send us your recipients; we deliver each basket with its own card.', 'fr' => 'Envoyez-nous vos destinataires ; nous livrons chaque panier avec sa propre carte.', 'ar' => 'أرسل لنا قائمة المستلمين، ونوصل كل سلة مع بطاقتها.' ),
				),
				array(
					'icon'  => 'workspace_premium',
					'title' => array( 'en' => 'One invoice', 'fr' => 'Une seule facture', 'ar' => 'فاتورة واحدة' ),
					'body'  => array( 'en' => 'The whole order on a single invoice, prices in MAD including taxes.', 'fr' => 'Toute la commande sur une seule facture, prix en MAD taxes comprises.', 'ar' => 'الطلب كله في فاتورة واحدة، والأسعار بالدرهم شاملة الضرائب.' ),
				),
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Before the evening', 'fr' => 'Avant le soir', 'ar' => 'قبل المساء' ),
					'body'  => array( 'en' => 'Office deliveries in the morning slots, while everyone is still at work.', 'fr' => 'Livraisons au bureau sur les créneaux du matin, quand tout le monde est encore là.', 'ar' => 'التوصيل إلى المكاتب في مواعيد الصباح، والجميع ما زالوا في العمل.' ),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => 'Other cities', 'fr' => 'Autres villes', 'ar' => 'مدن أخرى' ),
					'body'  => array( 'en' => 'Next-day courier delivery to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira.', 'fr' => 'Livraison le lendemain par transporteur à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira.', 'ar' => 'توصيل في اليوم التالي عبر شركة النقل إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة.' ),
				),
			),
		),

		array(
			'type'    => 'faq',
			'eyebrow' => array( 'en' => 'No. 07 — Questions', 'fr' => 'N° 07 — Questions', 'ar' => 'رقم 07 — أسئلة' ),
			'title'   => array(
				'en' => 'Ramadan & Eid {questions}',
				'fr' => 'Vos {questions}',
				'ar' => '{أسئلة} عن رمضان والعيد',
			),
			'items'   => array(
				array(
					'q' => array( 'en' => 'Do you deliver during Ramadan?', 'fr' => 'Livrez-vous pendant le Ramadan ?', 'ar' => 'هل توصلون في رمضان؟' ),
					'a' => array(
						'en' => 'Yes, every day. The slots available on each date are shown at checkout; for a gift meant for iftar, choose a morning or early afternoon slot.',
						'fr' => 'Oui, tous les jours. Les créneaux disponibles à chaque date sont affichés au paiement ; pour un cadeau destiné au ftour, choisissez un créneau du matin ou du début d’après-midi.',
						'ar' => 'نعم، كل يوم. تظهر المواعيد المتاحة لكل تاريخ عند الدفع، ولهدية مخصصة للإفطار اختر موعداً صباحياً أو في أول بعد الظهر.',
					),
				),
				array(
					'q' => array( 'en' => 'Can it arrive exactly at iftar?', 'fr' => 'Peut-il arriver pile au ftour ?', 'ar' => 'هل يمكن أن تصل عند الإفطار بالضبط؟' ),
					'a' => array(
						'en' => 'We would rather not: at sunset every family is at the table. A gift that arrives a few hours before can be set out with the dates.',
						'fr' => 'Mieux vaut éviter : au coucher du soleil, chaque famille est à table. Un cadeau arrivé quelques heures avant peut être posé à côté des dattes.',
						'ar' => 'الأفضل تجنّب ذلك: فعند الغروب تكون كل عائلة على المائدة. والهدية التي تصل قبل ساعات يمكن أن توضع بجانب التمر.',
					),
				),
				array(
					'q' => array( 'en' => 'Do you sell dates or Moroccan pastries?', 'fr' => 'Vendez-vous des dattes ou des gâteaux marocains ?', 'ar' => 'هل تبيعون التمر أو الحلويات المغربية؟' ),
					'a' => array(
						'en' => 'Not at the moment. Our baskets hold fruit, nuts, coffee and chocolates, which sit well beside the family’s own dates and pastries.',
						'fr' => 'Pas pour le moment. Nos paniers réunissent fruits, fruits secs, café et chocolats, qui trouvent leur place à côté des dattes et des gâteaux de la famille.',
						'ar' => 'ليس حالياً. سلالنا فيها فواكه ومكسرات وقهوة وشوكولاتة، تجد مكانها بجانب تمر العائلة وحلوياتها.',
					),
				),
				array(
					'q' => array( 'en' => 'What if Eid is announced for a different day?', 'fr' => 'Et si l’Aïd est annoncé pour un autre jour ?', 'ar' => 'وماذا لو أُعلن العيد في يوم آخر؟' ),
					'a' => array(
						'en' => 'Write to us on WhatsApp with your order number as soon as the announcement is made. We move the delivery when the route allows.',
						'fr' => 'Écrivez-nous sur WhatsApp avec votre numéro de commande dès l’annonce. Nous déplaçons la livraison quand la tournée le permet.',
						'ar' => 'راسلنا على واتساب برقم طلبك فور الإعلان، ونغيّر موعد التوصيل متى سمح خط السير بذلك.',
					),
				),
				array(
					'q' => array( 'en' => 'Are flowers appropriate for Eid?', 'fr' => 'Les fleurs conviennent-elles pour l’Aïd ?', 'ar' => 'هل تناسب الزهور العيد؟' ),
					'a' => array(
						'en' => 'Yes, as a gift for the hostess or the family home. Roses and lilies in a vase are festive without being romantic; save red rose hearts for another day.',
						'fr' => 'Oui, en cadeau pour la maîtresse de maison ou le foyer. Roses et lys en vase sont festifs sans être romantiques ; gardez les cœurs de roses rouges pour un autre jour.',
						'ar' => 'نعم، هديةً لربّة البيت أو لبيت العائلة. الورود والزنابق في مزهرية احتفالية دون أن تكون رومانسية؛ واترك قلوب الورد الأحمر لمناسبة أخرى.',
					),
				),
			),
		),

		array(
			'type'    => 'cta',
			'tone'    => 'majorelle',
			'title'   => array(
				'en' => 'Ramadan {Kareem}, Eid Mubarak',
				'fr' => 'Ramadan {karim}, Aïd moubarak',
				'ar' => 'رمضان {كريم}، وعيد مبارك',
			),
			'body'    => array(
				'en' => 'Choose a basket to share or flowers for the hosts, pick a slot well before sunset, and we deliver anywhere in Marrakech.',
				'fr' => 'Choisissez un panier à partager ou des fleurs pour vos hôtes, un créneau bien avant le coucher du soleil, et nous livrons partout à Marrakech.',
				'ar' => 'اختر سلة للمشاركة أو زهوراً للمضيفين، وموعداً قبل الغروب بوقت كافٍ، ونوصل إلى أي مكان في مراكش.',
			),
			'image'   => 'product:gourmet-coffee-chocolate-basket',
			'cta'     => array(
				array( 'label' => array( 'en' => 'Gift baskets', 'fr' => 'Paniers gourmands', 'ar' => 'سلال الهدايا' ), 'link' => 'cat:gift-baskets-hampers' ),
				array( 'label' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ), 'link' => 'page:corporate' ),
			),
		),
	),
);
