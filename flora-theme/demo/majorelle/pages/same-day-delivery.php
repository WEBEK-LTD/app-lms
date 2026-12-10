<?php
/**
 * Majorelle demo page: Same-day delivery in Marrakech.
 *
 * Times and prices follow the delivery settings and the zones preset
 * (inc/modules/delivery/zones-default.php): cut-off 15:00 (13:00 for
 * Route de l’Ourika and Tamansourt), slots 10:00–21:00, evening slot
 * +30 MAD, 30–80 MAD by area, free from 600 MAD.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'same-day-delivery',
	'title'    => array(
		'en' => 'Same-day flower delivery in Marrakech',
		'fr' => 'Livraison de fleurs le jour même à Marrakech',
		'ar' => 'توصيل الزهور في اليوم نفسه في مراكش',
	),
	'slug'     => array(
		'en' => 'same-day-delivery',
		'fr' => 'livraison-le-jour-meme',
		'ar' => 'التوصيل-في-اليوم-نفسه',
	),
	'excerpt'  => array(
		'en' => 'Order before 15:00 and your flowers are prepared, written and delivered by hand in Marrakech today, between 10:00 and 21:00.',
		'fr' => 'Commandez avant 15 h : vos fleurs sont préparées, la carte écrite et le tout livré en main propre à Marrakech aujourd’hui, entre 10 h et 21 h.',
		'ar' => 'اطلبوا قبل الساعة 15:00 فتُحضَّر زهوركم وتُكتب بطاقتكم وتُسلَّم يدًا بيد في مراكش اليوم، بين 10:00 و21:00.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Same-day flower delivery in Marrakech – order by 15:00',
			'fr' => 'Fleurs livrées le jour même à Marrakech – avant 15 h',
			'ar' => 'توصيل الزهور اليوم في مراكش – اطلبوا قبل 15:00',
		),
		'desc'  => array(
			'en' => 'Order before 15:00 for flowers delivered by hand today anywhere in Marrakech, 10:00–21:00, with a free card written by hand. From 30 MAD.',
			'fr' => 'Commandez avant 15 h : fleurs livrées en main propre aujourd’hui partout à Marrakech, de 10 h à 21 h, carte écrite à la main offerte. Dès 30 MAD.',
			'ar' => 'اطلبوا قبل 15:00 لتصل الزهور يدًا بيد اليوم إلى أي مكان في مراكش، من 10:00 إلى 21:00، مع بطاقة مجانية مكتوبة باليد. ابتداءً من 30 درهمًا.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'split',
			'tone'    => 'majorelle',
			'eyebrow' => array(
				'en' => 'Same-day delivery — Marrakech',
				'fr' => 'Livraison le jour même — Marrakech',
				'ar' => 'التوصيل في اليوم نفسه — مراكش',
			),
			'title'   => array(
				'en' => 'Order before three, in their hands by {tonight}',
				'fr' => 'Commandé avant 15 h, entre ses mains {ce soir}',
				'ar' => 'اطلبوا قبل الثالثة، تصل إلى يديه {الليلة}',
			),
			'lead'    => array(
				'en' => 'For a birthday you nearly forgot, or a day that cannot wait. Every order placed before 15:00 is prepared, written and delivered by hand in Marrakech the same day.',
				'fr' => 'Pour un anniversaire presque oublié, ou un jour qui ne peut pas attendre. Toute commande passée avant 15 h est préparée, écrite et livrée en main propre à Marrakech le jour même.',
				'ar' => 'لعيد ميلاد كدتم تنسونه، أو ليوم لا ينتظر. كل طلب قبل الساعة 15:00 يُحضَّر وتُكتب بطاقته ويُسلَّم يدًا بيد في مراكش في اليوم نفسه.',
			),
			'image'   => 'product:valentine-elegance-in-red-roses-teddy',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Flowers for today', 'fr' => 'Les fleurs du jour', 'ar' => 'زهور اليوم' ),
					'link'  => 'cat:same-day-delivery',
				),
				array(
					'label' => array( 'en' => 'Areas and prices', 'fr' => 'Zones et tarifs', 'ar' => 'المناطق والأسعار' ),
					'link'  => 'page:delivery',
				),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 01 — The promise',
				'fr' => 'N° 01 — La promesse',
				'ar' => 'رقم 01 — الوعد',
			),
			'title'   => array(
				'en' => 'Five things to {know}',
				'fr' => 'Cinq choses à {savoir}',
				'ar' => 'خمسة أمور {تعرفونها}',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Before 15:00', 'fr' => 'Avant 15 h', 'ar' => 'قبل الساعة 15:00' ),
					'body'  => array(
						'en' => 'The same-day cut-off for most of Marrakech: Guéliz, Hivernage, the medina, Agdal, Targa, the Palmeraie and more.',
						'fr' => 'L’heure limite pour le jour même dans la plupart de Marrakech : Guéliz, Hivernage, la médina, Agdal, Targa, la Palmeraie et d’autres.',
						'ar' => 'آخر موعد للطلب في اليوم نفسه لمعظم مراكش: جليز، والحي الشتوي، والمدينة القديمة، وأكدال، وتاركة، والنخيل وغيرها.',
					),
				),
				array(
					'icon'  => 'wb_sunny',
					'title' => array( 'en' => 'Before 13:00 further out', 'fr' => 'Avant 13 h plus loin', 'ar' => 'قبل 13:00 للمناطق البعيدة' ),
					'body'  => array(
						'en' => 'Route de l’Ourika and Tamansourt are further out, so same-day orders close two hours earlier.',
						'fr' => 'La route de l’Ourika et Tamansourt sont plus loin : les commandes du jour y ferment deux heures plus tôt.',
						'ar' => 'طريق أوريكا وتامنصورت أبعد، لذلك تُغلق طلبات اليوم نفسه لهما قبل ساعتين.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => '10:00 – 21:00', 'fr' => '10 h – 21 h', 'ar' => '10:00 – 21:00' ),
					'body'  => array(
						'en' => 'Every day of the week, in four slots. The evening slot adds 30 MAD.',
						'fr' => 'Tous les jours de la semaine, en quatre créneaux. Le créneau du soir ajoute 30 MAD.',
						'ar' => 'كل أيام الأسبوع في أربع فترات. وتضيف الفترة المسائية 30 درهمًا.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'The card, still by hand', 'fr' => 'La carte, toujours à la main', 'ar' => 'البطاقة، باليد دائمًا' ),
					'body'  => array(
						'en' => 'Even at 14:55, your message is written by hand. It is free.',
						'fr' => 'Même à 14 h 55, votre message est écrit à la main. Il est offert.',
						'ar' => 'حتى في الساعة 14:55، تُكتب رسالتكم باليد، ومجانًا.',
					),
				),
				array(
					'icon'  => 'redeem',
					'title' => array( 'en' => 'Free from 600 MAD', 'fr' => 'Offerte dès 600 MAD', 'ar' => 'مجاني ابتداءً من 600 درهم' ),
					'body'  => array(
						'en' => 'Delivery in Marrakech costs 30 to 80 MAD by area, and nothing from 600 MAD.',
						'fr' => 'La livraison à Marrakech coûte de 30 à 80 MAD selon le quartier, et rien dès 600 MAD.',
						'ar' => 'يكلّف التوصيل داخل مراكش من 30 إلى 80 درهمًا حسب الحي، ولا شيء ابتداءً من 600 درهم.',
					),
				),
			),
		),

		array(
			'type'    => 'steps',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 02 — Your order, today',
				'fr' => 'N° 02 — Votre commande, aujourd’hui',
				'ar' => 'رقم 02 — طلبكم، اليوم',
			),
			'title'   => array(
				'en' => 'From your phone to their {door}',
				'fr' => 'De votre téléphone à sa {porte}',
				'ar' => 'من هاتفكم إلى {بابه}',
			),
			'lead'    => array(
				'en' => 'What happens between the moment you pay and the moment the doorbell rings.',
				'fr' => 'Ce qui se passe entre le moment où vous payez et celui où la sonnette retentit.',
				'ar' => 'ما يجري بين لحظة الدفع ولحظة رنين الجرس.',
			),
			'items'   => array(
				array(
					'icon'  => 'shopping_bag',
					'title' => array( 'en' => 'You order', 'fr' => 'Vous commandez', 'ar' => 'تطلبون' ),
					'body'  => array(
						'en' => 'Before 15:00. Choose today and a time slot; the checkout only offers slots that are still open.',
						'fr' => 'Avant 15 h. Choisissez aujourd’hui et un créneau ; la commande ne propose que les créneaux encore ouverts.',
						'ar' => 'قبل الساعة 15:00. اختاروا اليوم وفترة التوصيل، ولا تعرض صفحة الطلب إلا الفترات المتاحة.',
					),
				),
				array(
					'icon'  => 'local_florist',
					'title' => array( 'en' => 'We prepare', 'fr' => 'Nous préparons', 'ar' => 'نُحضّر' ),
					'body'  => array(
						'en' => 'A florist chooses the stems, cleans and cuts them, and ties, fills or packs your order.',
						'fr' => 'Un fleuriste choisit les tiges, les nettoie, les coupe, puis noue, garnit ou cale votre commande.',
						'ar' => 'يختار منسّق الزهور السيقان وينظّفها ويقصّها، ثم يربط طلبكم أو يملؤه أو يرتّبه.',
					),
				),
				array(
					'icon'  => 'edit_note',
					'title' => array( 'en' => 'We write', 'fr' => 'Nous écrivons', 'ar' => 'نكتب' ),
					'body'  => array(
						'en' => 'Your card is copied by hand, in ink, and checked twice.',
						'fr' => 'Votre carte est recopiée à la main, à l’encre, et relue deux fois.',
						'ar' => 'تُنسخ بطاقتكم باليد وبالحبر، وتُراجَع مرتين.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'We call ahead', 'fr' => 'Nous appelons', 'ar' => 'نتصل مسبقًا' ),
					'body'  => array(
						'en' => 'Our driver calls the recipient before arriving. For a surprise, we only check they are there.',
						'fr' => 'Notre livreur appelle le destinataire avant d’arriver. Pour une surprise, il vérifie seulement sa présence.',
						'ar' => 'يتصل سائقنا بالمستلم قبل الوصول. وإن كانت مفاجأة، يتأكد فقط من وجوده.',
					),
				),
				array(
					'icon'  => 'volunteer_activism',
					'title' => array( 'en' => 'Hand to hand', 'fr' => 'De la main à la main', 'ar' => 'يدًا بيد' ),
					'body'  => array(
						'en' => 'The flowers are handed over in person, at the door, the reception desk or the nearest medina gate.',
						'fr' => 'Les fleurs sont remises en main propre, à la porte, à l’accueil ou à la porte de la médina la plus proche.',
						'ar' => 'تُسلَّم الزهور شخصيًا، عند الباب أو في الاستقبال أو عند أقرب باب للمدينة القديمة.',
					),
				),
				array(
					'icon'  => 'mail',
					'title' => array( 'en' => 'You know', 'fr' => 'Vous êtes prévenu', 'ar' => 'يصلكم الخبر' ),
					'body'  => array(
						'en' => 'We send you an email once the flowers have been delivered.',
						'fr' => 'Nous vous envoyons un e-mail dès que les fleurs ont été livrées.',
						'ar' => 'نرسل إليكم بريدًا إلكترونيًا حين تُسلَّم الزهور.',
					),
				),
			),
		),

		array(
			'type'    => 'table',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 03 — Time slots',
				'fr' => 'N° 03 — Créneaux',
				'ar' => 'رقم 03 — فترات التوصيل',
			),
			'title'   => array(
				'en' => 'Choose the {moment}',
				'fr' => 'Choisissez le {moment}',
				'ar' => 'اختاروا {اللحظة}',
			),
			'lead'    => array(
				'en' => 'Each slot takes a limited number of deliveries. When one is full, the checkout offers the next.',
				'fr' => 'Chaque créneau accepte un nombre limité de livraisons. Quand il est complet, la commande propose le suivant.',
				'ar' => 'لكل فترة عدد محدود من التوصيلات. وإذا امتلأت، تعرض صفحة الطلب الفترة التالية.',
			),
			'head'    => array(
				array( 'en' => 'Slot', 'fr' => 'Créneau', 'ar' => 'الفترة' ),
				array( 'en' => 'Supplement', 'fr' => 'Supplément', 'ar' => 'الزيادة' ),
				array( 'en' => 'Often chosen for', 'fr' => 'Souvent choisi pour', 'ar' => 'يُختار غالبًا لـ' ),
			),
			'rows'    => array(
				array(
					array( 'en' => '10:00 – 13:00', 'fr' => '10 h – 13 h', 'ar' => '10:00 – 13:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
					array( 'en' => 'The office, a hospital visit, a morning birthday', 'fr' => 'Le bureau, une visite à l’hôpital, un anniversaire au réveil', 'ar' => 'المكتب، أو زيارة المستشفى، أو عيد ميلاد صباحي' ),
				),
				array(
					array( 'en' => '13:00 – 16:00', 'fr' => '13 h – 16 h', 'ar' => '13:00 – 16:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
					array( 'en' => 'Lunch, a hotel check-in, a riad before guests arrive', 'fr' => 'Le déjeuner, une arrivée à l’hôtel, un riad avant les invités', 'ar' => 'الغداء، أو الوصول إلى الفندق، أو رياض قبل وصول الضيوف' ),
				),
				array(
					array( 'en' => '16:00 – 19:00', 'fr' => '16 h – 19 h', 'ar' => '16:00 – 19:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
					array( 'en' => 'Home after work, tea time, a family gathering', 'fr' => 'Le retour du travail, l’heure du thé, une réunion de famille', 'ar' => 'العودة من العمل، أو وقت الشاي، أو اجتماع عائلي' ),
				),
				array(
					array( 'en' => '19:00 – 21:00', 'fr' => '19 h – 21 h', 'ar' => '19:00 – 21:00' ),
					array( 'en' => '30 MAD', 'fr' => '30 MAD', 'ar' => '30 درهمًا' ),
					array( 'en' => 'A dinner, a proposal, the surprise at the door', 'fr' => 'Un dîner, une demande en mariage, la surprise à la porte', 'ar' => 'عشاء، أو طلب زواج، أو مفاجأة عند الباب' ),
				),
			),
			'note'    => array(
				'en' => 'We cannot promise an exact minute within a slot, but the driver calls before arriving.',
				'fr' => 'Nous ne pouvons pas promettre une minute précise dans le créneau, mais le livreur appelle avant d’arriver.',
				'ar' => 'لا نستطيع أن نعد بدقيقة محددة داخل الفترة، لكن السائق يتصل قبل الوصول.',
			),
		),

		array(
			'type'    => 'products',
			'tone'    => 'ivory',
			'layout'  => 'grid',
			'source'  => array( 'cat' => 'same-day-delivery' ),
			'limit'   => 8,
			'eyebrow' => array(
				'en' => 'No. 04 — Ready today',
				'fr' => 'N° 04 — Prêts aujourd’hui',
				'ar' => 'رقم 04 — جاهزة اليوم',
			),
			'title'   => array(
				'en' => 'Delivered {today}',
				'fr' => 'Livrés {aujourd’hui}',
				'ar' => 'تصل {اليوم}',
			),
			'lead'    => array(
				'en' => 'Lilies, pink roses in a vase, heart boxes, satin roses and gift baskets we can prepare this afternoon.',
				'fr' => 'Lys, roses roses en vase, boîtes en cœur, roses en satin et paniers garnis que nous pouvons préparer cet après-midi.',
				'ar' => 'زنابق، وورود وردية في مزهرية، وعلب قلوب، وورود ساتان، وسلال هدايا نستطيع تحضيرها بعد ظهر اليوم.',
			),
		),

		array(
			'type'    => 'split',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 05 — Hotels, riads, hospitals',
				'fr' => 'N° 05 — Hôtels, riads, hôpitaux',
				'ar' => 'رقم 05 — فنادق ورياضات ومستشفيات',
			),
			'title'   => array(
				'en' => 'Wherever they {are} today',
				'fr' => 'Là où il {est} aujourd’hui',
				'ar' => 'حيثما {يكون} اليوم',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>We deliver to homes, offices, hotels, riads, clinics and hospitals. What makes it work is the detail you give us:</p>
<ul>
<li><strong>A hotel or riad:</strong> its name, the guest’s full name as booked, and the room if you know it.</li>
<li><strong>A clinic or hospital:</strong> the department and room. Some wards do not accept flowers; we check with reception and tell you before we set off.</li>
<li><strong>An office:</strong> the company, the floor, and someone at reception who can sign.</li>
</ul>
<p>And always a phone number for the recipient that will be answered today.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Nous livrons les domiciles, bureaux, hôtels, riads, cliniques et hôpitaux. Ce qui fait la réussite d’une livraison, ce sont les détails que vous nous donnez :</p>
<ul>
<li><strong>Un hôtel ou un riad :</strong> son nom, le nom complet du client tel qu’il a réservé, et la chambre si vous la connaissez.</li>
<li><strong>Une clinique ou un hôpital :</strong> le service et la chambre. Certains services n’acceptent pas les fleurs ; nous vérifions auprès de l’accueil et vous prévenons avant de partir.</li>
<li><strong>Un bureau :</strong> l’entreprise, l’étage, et quelqu’un à l’accueil qui puisse signer.</li>
</ul>
<p>Et toujours un numéro de téléphone du destinataire qui répondra aujourd’hui.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>نوصل إلى البيوت والمكاتب والفنادق والرياضات والمصحّات والمستشفيات. وما يُنجح التوصيل هو التفاصيل التي تعطوننا إياها:</p>
<ul>
<li><strong>فندق أو رياض:</strong> اسمه، والاسم الكامل للنزيل كما في الحجز، ورقم الغرفة إن عرفتموه.</li>
<li><strong>مصحّة أو مستشفى:</strong> القسم والغرفة. بعض الأقسام لا تقبل الزهور، فنتحقق من الاستقبال ونخبركم قبل الانطلاق.</li>
<li><strong>مكتب:</strong> اسم الشركة والطابق، وشخص في الاستقبال يمكنه التوقيع.</li>
</ul>
<p>ودائمًا رقم هاتف للمستلم يُجيب اليوم.</p>
HTML
				,
			),
			'image'   => 'product:ethereal-elegance-with-3-white-lilies',
		),

		array(
			'type'    => 'split',
			'flip'    => true,
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 06 — The medina',
				'fr' => 'N° 06 — La médina',
				'ar' => 'رقم 06 — المدينة القديمة',
			),
			'title'   => array(
				'en' => 'Where the car {stops}',
				'fr' => 'Là où la voiture {s’arrête}',
				'ar' => 'حيث {تتوقف} السيارة',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>Inside the walls, many derbs are too narrow for a car. Our driver parks at the nearest gate or square, Bab Doukkala, Bab Ksiba, Riad Zitoun, and calls the recipient or the riad to walk the last metres together.</p>
<p>At checkout, add a landmark: a mosque, a hammam, a fountain, the name of the derb. It saves minutes, and minutes matter on a same-day afternoon.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>À l’intérieur des remparts, beaucoup de derbs sont trop étroits pour une voiture. Notre livreur se gare à la porte ou sur la place la plus proche, Bab Doukkala, Bab Ksiba, Riad Zitoun, et appelle le destinataire ou le riad pour faire ensemble les derniers mètres.</p>
<p>À la commande, ajoutez un point de repère : une mosquée, un hammam, une fontaine, le nom du derb. Cela fait gagner des minutes, et les minutes comptent un après-midi de livraison le jour même.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>داخل الأسوار، كثير من الدروب أضيق من أن تمرّ بها سيارة. يركن سائقنا عند أقرب باب أو ساحة، باب دكالة أو باب القصيبة أو رياض الزيتون، ويتصل بالمستلم أو بالرياض ليقطعا الأمتار الأخيرة معًا.</p>
<p>عند الطلب، أضيفوا علامة مميزة: مسجدًا أو حمّامًا أو سقاية أو اسم الدرب. فذلك يوفّر دقائق، والدقائق مهمة في ظهيرة التوصيل في اليوم نفسه.</p>
HTML
				,
			),
			'image'   => 'product:sweet-cuddly-gift-basket',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Delivery areas', 'fr' => 'Zones de livraison', 'ar' => 'مناطق التوصيل' ),
					'link'  => 'page:delivery',
				),
			),
		),

		array(
			'type'    => 'zones',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 07 — Prices by area',
				'fr' => 'N° 07 — Tarifs par quartier',
				'ar' => 'رقم 07 — الأسعار حسب الحي',
			),
			'title'   => array(
				'en' => 'Check your {neighbourhood}',
				'fr' => 'Vérifiez votre {quartier}',
				'ar' => 'تحقّقوا من {حيّكم}',
			),
			'lead'    => array(
				'en' => 'From 30 MAD in Guéliz and the Hivernage to 80 MAD for Route de l’Ourika and Tamansourt. Free in Marrakech from 600 MAD.',
				'fr' => 'De 30 MAD à Guéliz et à l’Hivernage à 80 MAD pour la route de l’Ourika et Tamansourt. Offerte à Marrakech dès 600 MAD.',
				'ar' => 'من 30 درهمًا في جليز والحي الشتوي إلى 80 درهمًا لطريق أوريكا وتامنصورت. ومجاني داخل مراكش ابتداءً من 600 درهم.',
			),
		),

		array(
			'type'    => 'faq',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 08 — Questions',
				'fr' => 'N° 08 — Questions',
				'ar' => 'رقم 08 — أسئلة',
			),
			'title'   => array(
				'en' => 'About {today}',
				'fr' => 'À propos d’{aujourd’hui}',
				'ar' => 'عن {اليوم}',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'It is 15:20. Is it too late for today?',
						'fr' => 'Il est 15 h 20. Est-ce trop tard pour aujourd’hui ?',
						'ar' => 'الساعة 15:20. هل فات الأوان لليوم؟',
					),
					'a' => array(
						'en' => 'The checkout will offer tomorrow. Write to us on WhatsApp anyway: if a driver and the flowers are free, we tell you honestly whether we can still make it.',
						'fr' => 'La commande vous proposera demain. Écrivez-nous quand même sur WhatsApp : si un livreur et les fleurs sont disponibles, nous vous dirons franchement si c’est encore possible.',
						'ar' => 'ستعرض عليكم صفحة الطلب يوم الغد. لكن راسلونا على واتساب مع ذلك: إن توفّر سائق وتوفرت الزهور، أخبرناكم بصراحة إن كان ذلك ما زال ممكنًا.',
					),
				),
				array(
					'q' => array(
						'en' => 'Is every product available the same day?',
						'fr' => 'Tous les produits sont-ils disponibles le jour même ?',
						'ar' => 'هل كل المنتجات متاحة في اليوم نفسه؟',
					),
					'a' => array(
						'en' => 'Most are. The “Delivered today” collection gathers those we can always prepare in an afternoon. Very large pieces, a hundred roses or boxes shaped into numbers, are safer ordered a day ahead.',
						'fr' => 'La plupart. La collection « Livré aujourd’hui » réunit ceux que nous pouvons toujours préparer dans l’après-midi. Les très grandes pièces, cent roses ou des boîtes en forme de chiffres, se commandent plus sûrement la veille.',
						'ar' => 'معظمها نعم. وتضمّ مجموعة «توصيل اليوم» ما نستطيع تحضيره دائمًا خلال الظهيرة. أما القطع الكبيرة جدًا، كمئة وردة أو علب على شكل أرقام، فالأضمن طلبها قبل يوم.',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you deliver the same day on Sundays and holidays?',
						'fr' => 'Livrez-vous le jour même le dimanche et les jours fériés ?',
						'ar' => 'هل توصلون في اليوم نفسه أيام الأحد والعطل؟',
					),
					'a' => array(
						'en' => 'We deliver every day of the week, Sunday included. We are closed on 1 January. On Valentine’s Day and Mother’s Day the slots change and a supplement applies, shown at checkout.',
						'fr' => 'Nous livrons tous les jours de la semaine, dimanche compris. Nous sommes fermés le 1er janvier. Pour la Saint-Valentin et la fête des Mères, les créneaux changent et un supplément s’applique, affiché à la commande.',
						'ar' => 'نوصل كل أيام الأسبوع بما فيها الأحد، ونغلق في 1 يناير. وفي عيد الحب وعيد الأم تتغيّر الفترات وتُضاف زيادة تظهر عند الطلب.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I order today from abroad?',
						'fr' => 'Puis-je commander aujourd’hui depuis l’étranger ?',
						'ar' => 'هل يمكنني الطلب اليوم من الخارج؟',
					),
					'a' => array(
						'en' => 'Yes. The cut-off is 15:00 Morocco time, whatever time it is where you are. Pay by card and we email you once the flowers are delivered.',
						'fr' => 'Oui. L’heure limite est 15 h, heure du Maroc, quelle que soit l’heure chez vous. Payez par carte et nous vous écrivons dès que les fleurs sont livrées.',
						'ar' => 'نعم. آخر موعد هو 15:00 بتوقيت المغرب، أيًّا كانت الساعة عندكم. ادفعوا بالبطاقة ونراسلكم حين تُسلَّم الزهور.',
					),
				),
				array(
					'q' => array(
						'en' => 'What if the recipient is not there?',
						'fr' => 'Et si le destinataire est absent ?',
						'ar' => 'وماذا لو كان المستلم غائبًا؟',
					),
					'a' => array(
						'en' => 'We call before going. If no one is there, we leave the flowers with a neighbour, a receptionist or the building’s guard when that is safe and the recipient agrees, or we agree a new time with you. A second delivery may be charged.',
						'fr' => 'Nous appelons avant de partir. S’il n’y a personne, nous laissons les fleurs à un voisin, à l’accueil ou au gardien quand c’est sûr et que le destinataire est d’accord, ou nous convenons d’un autre moment avec vous. Une seconde livraison peut être facturée.',
						'ar' => 'نتصل قبل الانطلاق. وإن لم يكن أحد هناك، نترك الزهور عند جار أو في الاستقبال أو عند حارس العمارة متى كان ذلك آمنًا ووافق المستلم، أو نتفق معكم على موعد آخر. وقد يُحتسب التوصيل الثاني.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I change the card after ordering?',
						'fr' => 'Puis-je modifier la carte après la commande ?',
						'ar' => 'هل يمكنني تعديل البطاقة بعد الطلب؟',
					),
					'a' => array(
						'en' => 'Yes, until it is written. Send the new text on WhatsApp with your order number as soon as you can.',
						'fr' => 'Oui, tant qu’elle n’est pas écrite. Envoyez le nouveau texte sur WhatsApp avec votre numéro de commande dès que possible.',
						'ar' => 'نعم، ما دامت لم تُكتب بعد. أرسلوا النص الجديد على واتساب مع رقم الطلب في أقرب وقت.',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'There is still {time}',
				'fr' => 'Il est encore {temps}',
				'ar' => 'ما زال هناك {وقت}',
			),
			'body'  => array(
				'en' => '<p>Before 15:00, it leaves today. Choose the flowers, write your words, and leave the rest to us.</p>',
				'fr' => '<p>Avant 15 h, ça part aujourd’hui. Choisissez les fleurs, écrivez vos mots, et laissez-nous le reste.</p>',
				'ar' => '<p>قبل الساعة 15:00، يخرج الطلب اليوم. اختاروا الزهور واكتبوا كلماتكم واتركوا الباقي لنا.</p>',
			),
			'image' => 'product:12-pink-roses-in-vase',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Delivered today', 'fr' => 'Livré aujourd’hui', 'ar' => 'توصيل اليوم' ),
					'link'  => 'cat:same-day-delivery',
				),
				array(
					'label' => array( 'en' => 'Ask on WhatsApp', 'fr' => 'Demander sur WhatsApp', 'ar' => 'اسألوا على واتساب' ),
					'link'  => 'wa',
				),
			),
		),
	),
);
