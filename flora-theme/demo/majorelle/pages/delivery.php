<?php
/**
 * Majorelle demo page: Delivery information (areas, times, prices).
 *
 * The 'zones' section prints the live delivery zones. The tables below
 * repeat the delivery module's preset (inc/modules/delivery/zones-default.php
 * and the slots in settings.php): update them if you change Flora Admin ›
 * Delivery. The binding rules are in the Delivery & shipping policy.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'delivery',
	'title'    => array(
		'en' => 'Delivery information',
		'fr' => 'Informations de livraison',
		'ar' => 'معلومات التوصيل',
	),
	'slug'     => array(
		'en' => 'delivery',
		'fr' => 'livraison',
		'ar' => 'التوصيل',
	),
	'excerpt'  => array(
		'en' => 'Areas, times and prices: same-day delivery across Marrakech for orders before 15:00, every day from 10:00 to 21:00, and next-day delivery to the main cities of Morocco.',
		'fr' => 'Zones, horaires et tarifs : livraison le jour même dans tout Marrakech pour toute commande avant 15 h, tous les jours de 10 h à 21 h, et le lendemain dans les grandes villes du Maroc.',
		'ar' => 'المناطق والمواعيد والأسعار: توصيل في اليوم نفسه في كل أنحاء مراكش للطلبات قبل 15:00، كل يوم من 10:00 إلى 21:00، وفي اليوم التالي إلى كبرى المدن المغربية.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Delivery areas, times and prices – Kech Flora',
			'fr' => 'Zones, horaires et tarifs de livraison – Kech Flora',
			'ar' => 'مناطق التوصيل ومواعيده وأسعاره – Kech Flora',
		),
		'desc'  => array(
			'en' => 'Flower delivery in Marrakech the same day before 15:00, 10:00–21:00, from 30 MAD and free from 600 MAD. Next day to Casablanca, Rabat and more.',
			'fr' => 'Fleurs livrées à Marrakech le jour même avant 15 h, de 10 h à 21 h, dès 30 MAD, offert dès 600 MAD. Le lendemain à Casablanca, Rabat et plus.',
			'ar' => 'توصيل الزهور في مراكش في اليوم نفسه قبل 15:00، من 10:00 إلى 21:00، من 30 درهمًا ومجانًا من 600 درهم. وفي اليوم التالي إلى الدار البيضاء والرباط.',
		),
	),
	'sections' => array(

		array(
			'type'    => 'hero',
			'style'   => 'minimal',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'Delivery',
				'fr' => 'Livraison',
				'ar' => 'التوصيل',
			),
			'title'   => array(
				'en' => 'Every day, from ten in the morning to nine at {night}',
				'fr' => 'Tous les jours, de dix heures du matin à neuf heures du {soir}',
				'ar' => 'كل يوم، من العاشرة صباحًا حتى التاسعة {ليلًا}',
			),
			'lead'    => array(
				'en' => 'Same day across Marrakech when you order before 15:00, by our own drivers. Next day to Casablanca, Rabat, Tangier, Agadir, Fez and Essaouira, by courier, in a cooled box. Below: the areas, the prices, the times and what we need from you.',
				'fr' => 'Le jour même dans tout Marrakech pour toute commande avant 15 h, par nos propres livreurs. Le lendemain à Casablanca, Rabat, Tanger, Agadir, Fès et Essaouira, par transporteur, en boîte réfrigérée. Ci-dessous : les zones, les tarifs, les horaires et ce dont nous avons besoin.',
				'ar' => 'في اليوم نفسه في كل أنحاء مراكش إذا طلبتم قبل 15:00، مع سائقينا. وفي اليوم التالي إلى الدار البيضاء والرباط وطنجة وأكادير وفاس والصويرة عبر شركة نقل، في علبة مبرّدة. وفيما يلي: المناطق والأسعار والمواعيد وما نحتاجه منكم.',
			),
			'cta'     => array(
				array(
					'label' => array( 'en' => 'How same-day works', 'fr' => 'Le jour même, mode d’emploi', 'ar' => 'كيف يعمل التوصيل في اليوم نفسه' ),
					'link'  => 'page:same-day-delivery',
				),
				array(
					'label' => array( 'en' => 'Delivered today', 'fr' => 'Livré aujourd’hui', 'ar' => 'توصيل اليوم' ),
					'link'  => 'cat:same-day-delivery',
				),
			),
		),

		array(
			'type'    => 'features',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 01 — In short',
				'fr' => 'N° 01 — En bref',
				'ar' => 'رقم 01 — باختصار',
			),
			'title'   => array(
				'en' => 'The essentials on one {line}',
				'fr' => 'L’essentiel en une {ligne}',
				'ar' => 'الأساسيات في {سطر}',
			),
			'items'   => array(
				array(
					'icon'  => 'schedule',
					'title' => array( 'en' => 'Same day before 15:00', 'fr' => 'Le jour même avant 15 h', 'ar' => 'في اليوم نفسه قبل 15:00' ),
					'body'  => array(
						'en' => 'In most of Marrakech. Before 13:00 for Route de l’Ourika and Tamansourt.',
						'fr' => 'Dans la plupart de Marrakech. Avant 13 h pour la route de l’Ourika et Tamansourt.',
						'ar' => 'في معظم مراكش. وقبل 13:00 لطريق أوريكا وتامنصورت.',
					),
				),
				array(
					'icon'  => 'payments',
					'title' => array( 'en' => '30 to 80 MAD', 'fr' => 'De 30 à 80 MAD', 'ar' => 'من 30 إلى 80 درهمًا' ),
					'body'  => array(
						'en' => 'In Marrakech, depending on the area. Free from 600 MAD.',
						'fr' => 'À Marrakech, selon le quartier. Offerte dès 600 MAD.',
						'ar' => 'داخل مراكش حسب الحي. ومجاني ابتداءً من 600 درهم.',
					),
				),
				array(
					'icon'  => 'local_shipping',
					'title' => array( 'en' => 'Next day elsewhere', 'fr' => 'Le lendemain ailleurs', 'ar' => 'في اليوم التالي خارجها' ),
					'body'  => array(
						'en' => 'Six cities by courier, in a cooled box, from 90 to 150 MAD.',
						'fr' => 'Six villes par transporteur, en boîte réfrigérée, de 90 à 150 MAD.',
						'ar' => 'ست مدن عبر شركة نقل، في علبة مبرّدة، من 90 إلى 150 درهمًا.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'We call first', 'fr' => 'Nous appelons d’abord', 'ar' => 'نتصل أولًا' ),
					'body'  => array(
						'en' => 'Our driver calls the recipient before arriving, and keeps a surprise a surprise.',
						'fr' => 'Notre livreur appelle le destinataire avant d’arriver, sans gâcher la surprise.',
						'ar' => 'يتصل سائقنا بالمستلم قبل الوصول، ويحفظ المفاجأة.',
					),
				),
			),
		),

		array(
			'type'    => 'zones',
			'id'      => 'check',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 02 — Check your address',
				'fr' => 'N° 02 — Vérifiez votre adresse',
				'ar' => 'رقم 02 — تحقّقوا من عنوانكم',
			),
			'title'   => array(
				'en' => 'Where we {deliver}',
				'fr' => 'Où nous {livrons}',
				'ar' => 'أين {نوصل}',
			),
			'lead'    => array(
				'en' => 'Choose the city and the neighbourhood to see the price and the earliest delivery day. The same price is shown at checkout, before you pay.',
				'fr' => 'Choisissez la ville et le quartier pour voir le prix et le premier jour de livraison possible. Le même prix s’affiche à la commande, avant le paiement.',
				'ar' => 'اختاروا المدينة والحي لتروا السعر وأقرب يوم للتوصيل. ويظهر السعر نفسه عند الطلب، قبل الدفع.',
			),
		),

		array(
			'type'    => 'table',
			'id'      => 'marrakech',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 03 — Marrakech, the same day',
				'fr' => 'N° 03 — Marrakech, le jour même',
				'ar' => 'رقم 03 — مراكش، في اليوم نفسه',
			),
			'title'   => array(
				'en' => 'Prices by {neighbourhood}',
				'fr' => 'Tarifs par {quartier}',
				'ar' => 'الأسعار حسب {الحي}',
			),
			'lead'    => array(
				'en' => 'Delivered by our own drivers, wrapped in kraft and ribbon. Free in Marrakech for orders from 600 MAD.',
				'fr' => 'Livré par nos propres livreurs, emballé de kraft et de ruban. Offert à Marrakech pour toute commande dès 600 MAD.',
				'ar' => 'يوصلها سائقونا، ملفوفة بورق الكرافت والشريط. ومجانًا داخل مراكش للطلبات ابتداءً من 600 درهم.',
			),
			'head'    => array(
				array( 'en' => 'Neighbourhood', 'fr' => 'Quartier', 'ar' => 'الحي' ),
				array( 'en' => 'Price', 'fr' => 'Prix', 'ar' => 'السعر' ),
				array( 'en' => 'Same day if ordered before', 'fr' => 'Le jour même si commandé avant', 'ar' => 'في اليوم نفسه إذا طُلب قبل' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Guéliz, Hivernage', 'fr' => 'Guéliz, Hivernage', 'ar' => 'جليز، الحي الشتوي' ),
					array( 'en' => '30 MAD', 'fr' => '30 MAD', 'ar' => '30 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Semlalia', 'fr' => 'Semlalia', 'ar' => 'السملالية' ),
					array( 'en' => '35 MAD', 'fr' => '35 MAD', 'ar' => '35 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Médina, Agdal, Daoudiate, Ménara', 'fr' => 'Médina, Agdal, Daoudiate, Ménara', 'ar' => 'المدينة القديمة، أكدال، الداوديات، المنارة' ),
					array( 'en' => '40 MAD', 'fr' => '40 MAD', 'ar' => '40 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Amerchich', 'fr' => 'Amerchich', 'ar' => 'أمرشيش' ),
					array( 'en' => '45 MAD', 'fr' => '45 MAD', 'ar' => '45 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Targa, Sidi Youssef Ben Ali', 'fr' => 'Targa, Sidi Youssef Ben Ali', 'ar' => 'تاركة، سيدي يوسف بن علي' ),
					array( 'en' => '50 MAD', 'fr' => '50 MAD', 'ar' => '50 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Massira, M’hamid, Sidi Ghanem, Azli, Route de Casablanca', 'fr' => 'Massira, M’hamid, Sidi Ghanem, Azli, route de Casablanca', 'ar' => 'المسيرة، المحاميد، سيدي غانم، أزلي، طريق الدار البيضاء' ),
					array( 'en' => '60 MAD', 'fr' => '60 MAD', 'ar' => '60 درهمًا' ),
					array( 'en' => '15:00', 'fr' => '15 h', 'ar' => '15:00' ),
				),
				array(
					array( 'en' => 'Palmeraie, Route de Fès', 'fr' => 'Palmeraie, route de Fès', 'ar' => 'النخيل، طريق فاس' ),
					array( 'en' => '70 MAD', 'fr' => '70 MAD', 'ar' => '70 درهمًا' ),
					array( 'en' => '15:00 (allow three hours)', 'fr' => '15 h (comptez trois heures)', 'ar' => '15:00 (احتسبوا ثلاث ساعات)' ),
				),
				array(
					array( 'en' => 'Route de l’Ourika, Tamansourt', 'fr' => 'Route de l’Ourika, Tamansourt', 'ar' => 'طريق أوريكا، تامنصورت' ),
					array( 'en' => '80 MAD', 'fr' => '80 MAD', 'ar' => '80 درهمًا' ),
					array( 'en' => '13:00', 'fr' => '13 h', 'ar' => '13:00' ),
				),
				array(
					array( 'en' => 'Another neighbourhood', 'fr' => 'Autre quartier', 'ar' => 'حي آخر' ),
					array( 'en' => '80 MAD', 'fr' => '80 MAD', 'ar' => '80 درهمًا' ),
					array( 'en' => '15:00 (allow three hours)', 'fr' => '15 h (comptez trois heures)', 'ar' => '15:00 (احتسبوا ثلاث ساعات)' ),
				),
			),
			'note'    => array(
				'en' => 'Free delivery in Marrakech from 600 MAD. “Allow three hours”: the earliest slot is about three hours after your order.',
				'fr' => 'Livraison offerte à Marrakech dès 600 MAD. « Comptez trois heures » : le premier créneau possible arrive environ trois heures après votre commande.',
				'ar' => 'التوصيل مجاني داخل مراكش ابتداءً من 600 درهم. «احتسبوا ثلاث ساعات»: أقرب فترة ممكنة تأتي بعد نحو ثلاث ساعات من طلبكم.',
			),
		),

		array(
			'type'    => 'table',
			'id'      => 'time-slots',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 04 — Time slots',
				'fr' => 'N° 04 — Créneaux',
				'ar' => 'رقم 04 — فترات التوصيل',
			),
			'title'   => array(
				'en' => 'Four slots, every {day}',
				'fr' => 'Quatre créneaux, chaque {jour}',
				'ar' => 'أربع فترات، كل {يوم}',
			),
			'lead'    => array(
				'en' => 'Choose the date and the slot at checkout. Each slot takes a limited number of deliveries; when one is full, choose the next one or another day.',
				'fr' => 'Choisissez la date et le créneau à la commande. Chaque créneau accepte un nombre limité de livraisons ; s’il est complet, choisissez le suivant ou un autre jour.',
				'ar' => 'اختاروا التاريخ والفترة عند الطلب. لكل فترة عدد محدود من التوصيلات، فإذا امتلأت اختاروا التالية أو يومًا آخر.',
			),
			'head'    => array(
				array( 'en' => 'Slot', 'fr' => 'Créneau', 'ar' => 'الفترة' ),
				array( 'en' => 'Supplement', 'fr' => 'Supplément', 'ar' => 'الزيادة' ),
			),
			'rows'    => array(
				array(
					array( 'en' => '10:00 – 13:00', 'fr' => '10 h – 13 h', 'ar' => '10:00 – 13:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
				),
				array(
					array( 'en' => '13:00 – 16:00', 'fr' => '13 h – 16 h', 'ar' => '13:00 – 16:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
				),
				array(
					array( 'en' => '16:00 – 19:00', 'fr' => '16 h – 19 h', 'ar' => '16:00 – 19:00' ),
					array( 'en' => 'None', 'fr' => 'Aucun', 'ar' => 'لا شيء' ),
				),
				array(
					array( 'en' => '19:00 – 21:00', 'fr' => '19 h – 21 h', 'ar' => '19:00 – 21:00' ),
					array( 'en' => '30 MAD', 'fr' => '30 MAD', 'ar' => '30 درهمًا' ),
				),
			),
			'note'    => array(
				'en' => 'Slots apply in Marrakech. Courier deliveries to other cities are made during the day; their time cannot be chosen.',
				'fr' => 'Les créneaux valent pour Marrakech. Les livraisons par transporteur dans les autres villes ont lieu en journée, sans choix d’horaire.',
				'ar' => 'الفترات خاصة بمراكش. أما التوصيل عبر شركة النقل إلى المدن الأخرى فيتم خلال النهار دون اختيار الوقت.',
			),
		),

		array(
			'type'    => 'table',
			'id'      => 'other-cities',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 05 — Other cities, the next day',
				'fr' => 'N° 05 — Autres villes, le lendemain',
				'ar' => 'رقم 05 — مدن أخرى، في اليوم التالي',
			),
			'title'   => array(
				'en' => 'Beyond {Marrakech}',
				'fr' => 'Au-delà de {Marrakech}',
				'ar' => 'ما وراء {مراكش}',
			),
			'lead'    => array(
				'en' => 'Delivered the next day by our courier partner, in a cooled box. A minimum order applies, so that the flowers are worth the journey.',
				'fr' => 'Livré le lendemain par notre transporteur partenaire, en boîte réfrigérée. Un minimum de commande s’applique, pour que les fleurs vaillent le voyage.',
				'ar' => 'يصل في اليوم التالي عبر شريكنا في النقل، داخل علبة مبرّدة. ويُشترط حد أدنى للطلب حتى تستحق الزهور الرحلة.',
			),
			'head'    => array(
				array( 'en' => 'City', 'fr' => 'Ville', 'ar' => 'المدينة' ),
				array( 'en' => 'Delivery', 'fr' => 'Livraison', 'ar' => 'التوصيل' ),
				array( 'en' => 'Minimum order', 'fr' => 'Commande minimum', 'ar' => 'الحد الأدنى للطلب' ),
				array( 'en' => 'Areas', 'fr' => 'Quartiers', 'ar' => 'الأحياء' ),
			),
			'rows'    => array(
				array(
					array( 'en' => 'Casablanca', 'fr' => 'Casablanca', 'ar' => 'الدار البيضاء' ),
					array( 'en' => '120 MAD (Californie 140 MAD)', 'fr' => '120 MAD (Californie 140 MAD)', 'ar' => '120 درهمًا (كاليفورنيا 140 درهمًا)' ),
					array( 'en' => '300 MAD', 'fr' => '300 MAD', 'ar' => '300 درهم' ),
					array( 'en' => 'Maârif, Anfa, Gauthier, Aïn Diab, Bourgogne, Californie', 'fr' => 'Maârif, Anfa, Gauthier, Aïn Diab, Bourgogne, Californie', 'ar' => 'المعاريف، أنفا، غوتييه، عين الذئاب، بوركون، كاليفورنيا' ),
				),
				array(
					array( 'en' => 'Rabat', 'fr' => 'Rabat', 'ar' => 'الرباط' ),
					array( 'en' => '120 MAD', 'fr' => '120 MAD', 'ar' => '120 درهمًا' ),
					array( 'en' => '300 MAD', 'fr' => '300 MAD', 'ar' => '300 درهم' ),
					array( 'en' => 'Agdal, Hassan, Souissi, Hay Riad', 'fr' => 'Agdal, Hassan, Souissi, Hay Riad', 'ar' => 'أكدال، حسان، السويسي، حي الرياض' ),
				),
				array(
					array( 'en' => 'Tangier', 'fr' => 'Tanger', 'ar' => 'طنجة' ),
					array( 'en' => '150 MAD', 'fr' => '150 MAD', 'ar' => '150 درهمًا' ),
					array( 'en' => '300 MAD', 'fr' => '300 MAD', 'ar' => '300 درهم' ),
					array( 'en' => 'City centre, Malabata, Marshan', 'fr' => 'Centre-ville, Malabata, Marshan', 'ar' => 'وسط المدينة، مالاباطا، مرشان' ),
				),
				array(
					array( 'en' => 'Agadir', 'fr' => 'Agadir', 'ar' => 'أكادير' ),
					array( 'en' => '110 MAD', 'fr' => '110 MAD', 'ar' => '110 دراهم' ),
					array( 'en' => '300 MAD', 'fr' => '300 MAD', 'ar' => '300 درهم' ),
					array( 'en' => 'Founty, Talborjt, Hay Mohammadi', 'fr' => 'Founty, Talborjt, Hay Mohammadi', 'ar' => 'فونتي، تالبرجت، الحي المحمدي' ),
				),
				array(
					array( 'en' => 'Fez', 'fr' => 'Fès', 'ar' => 'فاس' ),
					array( 'en' => '130 MAD', 'fr' => '130 MAD', 'ar' => '130 درهمًا' ),
					array( 'en' => '300 MAD', 'fr' => '300 MAD', 'ar' => '300 درهم' ),
					array( 'en' => 'Ville Nouvelle, Fès el-Bali, Route d’Imouzzer', 'fr' => 'Ville Nouvelle, Fès el-Bali, route d’Imouzzer', 'ar' => 'المدينة الجديدة، فاس البالي، طريق إيموزار' ),
				),
				array(
					array( 'en' => 'Essaouira', 'fr' => 'Essaouira', 'ar' => 'الصويرة' ),
					array( 'en' => '90 MAD', 'fr' => '90 MAD', 'ar' => '90 درهمًا' ),
					array( 'en' => '250 MAD', 'fr' => '250 MAD', 'ar' => '250 درهمًا' ),
					array( 'en' => 'Médina, Diabat', 'fr' => 'Médina, Diabat', 'ar' => 'المدينة القديمة، الديابات' ),
				),
			),
			'note'    => array(
				'en' => 'Fresh flowers travel best as bouquets and boxes. For a courier delivery, satin and preserved roses, chocolates and gift baskets are also a safe choice.',
				'fr' => 'Les fleurs fraîches voyagent mieux en bouquets et en boîtes. Pour une livraison par transporteur, les roses en satin et éternelles, les chocolats et les paniers garnis sont aussi un choix sûr.',
				'ar' => 'تسافر الزهور الطبيعية أفضل في الباقات والعلب. وللتوصيل عبر شركة النقل، تُعدّ ورود الساتان والورود المحفوظة والشوكولاتة وسلال الهدايا خيارًا آمنًا أيضًا.',
			),
		),

		array(
			'type'    => 'split',
			'id'      => 'busy-dates',
			'tone'    => 'blush',
			'eyebrow' => array(
				'en' => 'No. 06 — Busy dates',
				'fr' => 'N° 06 — Dates chargées',
				'ar' => 'رقم 06 — المواعيد المزدحمة',
			),
			'title'   => array(
				'en' => 'On the days everyone sends {flowers}',
				'fr' => 'Les jours où tout le monde offre des {fleurs}',
				'ar' => 'في الأيام التي يُهدي فيها الجميع {الزهور}',
			),
			'body'    => array(
				'en' => <<<'HTML'
<p>On Valentine’s Day and Mother’s Day, the slots change and a supplement applies, shown at checkout. Order a few days ahead: we close a date to new orders when it is full, so that every bouquet we accept can be made properly.</p>
<p>We are closed on 1 January. Every other day of the year, Sundays included, we deliver from 10:00 to 21:00.</p>
HTML
				,
				'fr' => <<<'HTML'
<p>Pour la Saint-Valentin et la fête des Mères, les créneaux changent et un supplément s’applique, affiché à la commande. Commandez quelques jours à l’avance : nous fermons une date aux nouvelles commandes quand elle est complète, pour que chaque bouquet accepté soit fait comme il faut.</p>
<p>Nous sommes fermés le 1er janvier. Tous les autres jours de l’année, dimanches compris, nous livrons de 10 h à 21 h.</p>
HTML
				,
				'ar' => <<<'HTML'
<p>في عيد الحب وعيد الأم تتغيّر الفترات وتُضاف زيادة تظهر عند الطلب. اطلبوا قبلها بأيام: فنحن نغلق التاريخ أمام الطلبات الجديدة حين يمتلئ، كي تُصنع كل باقة نقبلها كما ينبغي.</p>
<p>نغلق في 1 يناير. وفي كل أيام السنة الأخرى، بما فيها أيام الأحد، نوصل من 10:00 إلى 21:00.</p>
HTML
				,
			),
			'image'   => 'product:heart-box-passion',
			'cta'     => array(
				array(
					'label' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ),
					'link'  => 'page:valentines-day',
				),
				array(
					'label' => array( 'en' => 'Mother’s Day', 'fr' => 'Fête des mères', 'ar' => 'عيد الأم' ),
					'link'  => 'page:mothers-day',
				),
			),
		),

		array(
			'type'    => 'steps',
			'id'      => 'what-we-need',
			'tone'    => 'paper',
			'eyebrow' => array(
				'en' => 'No. 07 — What we need from you',
				'fr' => 'N° 07 — Ce dont nous avons besoin',
				'ar' => 'رقم 07 — ما نحتاجه منكم',
			),
			'title'   => array(
				'en' => 'Four details that make it {arrive}',
				'fr' => 'Quatre détails pour que ça {arrive}',
				'ar' => 'أربعة تفاصيل كي {يصل}',
			),
			'items'   => array(
				array(
					'icon'  => 'person',
					'title' => array( 'en' => 'The full name', 'fr' => 'Le nom complet', 'ar' => 'الاسم الكامل' ),
					'body'  => array(
						'en' => 'As the recipient is known at the door, the reception or the hotel desk.',
						'fr' => 'Tel que le destinataire est connu à la porte, à l’accueil ou à la réception de l’hôtel.',
						'ar' => 'كما يُعرف به المستلم عند الباب أو في الاستقبال أو في مكتب الفندق.',
					),
				),
				array(
					'icon'  => 'call',
					'title' => array( 'en' => 'A phone that answers', 'fr' => 'Un téléphone qui répond', 'ar' => 'هاتف يُجيب' ),
					'body'  => array(
						'en' => 'The recipient’s number, so the driver can call before arriving.',
						'fr' => 'Le numéro du destinataire, pour que le livreur puisse appeler avant d’arriver.',
						'ar' => 'رقم المستلم، كي يتصل به السائق قبل الوصول.',
					),
				),
				array(
					'icon'  => 'location_on',
					'title' => array( 'en' => 'A precise address', 'fr' => 'Une adresse précise', 'ar' => 'عنوان دقيق' ),
					'body'  => array(
						'en' => 'With a landmark for the medina or a residence: a gate, a mosque, a shop, the building’s name.',
						'fr' => 'Avec un repère pour la médina ou une résidence : une porte, une mosquée, une boutique, le nom de l’immeuble.',
						'ar' => 'مع علامة مميزة للمدينة القديمة أو للإقامات: باب أو مسجد أو متجر أو اسم العمارة.',
					),
				),
				array(
					'icon'  => 'apartment',
					'title' => array( 'en' => 'The room or the floor', 'fr' => 'La chambre ou l’étage', 'ar' => 'الغرفة أو الطابق' ),
					'body'  => array(
						'en' => 'For a hotel, a hospital or an office: the room, the department or the company name.',
						'fr' => 'Pour un hôtel, un hôpital ou un bureau : la chambre, le service ou le nom de l’entreprise.',
						'ar' => 'لفندق أو مستشفى أو مكتب: الغرفة أو القسم أو اسم الشركة.',
					),
				),
			),
		),

		array(
			'type'    => 'faq',
			'id'      => 'questions',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'No. 08 — Questions',
				'fr' => 'N° 08 — Questions',
				'ar' => 'رقم 08 — أسئلة',
			),
			'title'   => array(
				'en' => 'About {delivery}',
				'fr' => 'Sur la {livraison}',
				'ar' => 'عن {التوصيل}',
			),
			'items'   => array(
				array(
					'q' => array(
						'en' => 'Is the delivery price shown before I pay?',
						'fr' => 'Le prix de la livraison est-il affiché avant le paiement ?',
						'ar' => 'هل يظهر سعر التوصيل قبل الدفع؟',
					),
					'a' => array(
						'en' => 'Yes. As soon as you choose the city and neighbourhood at checkout, the price appears in the total, before payment.',
						'fr' => 'Oui. Dès que vous choisissez la ville et le quartier, le prix s’ajoute au total, avant le paiement.',
						'ar' => 'نعم. بمجرد اختيار المدينة والحي عند الطلب، يُضاف السعر إلى المجموع قبل الدفع.',
					),
				),
				array(
					'q' => array(
						'en' => 'My neighbourhood is not in the list. Do you deliver there?',
						'fr' => 'Mon quartier n’est pas dans la liste. Livrez-vous là-bas ?',
						'ar' => 'حيّي غير موجود في القائمة. هل توصلون إليه؟',
					),
					'a' => array(
						'en' => 'In Marrakech, choose “Another neighbourhood” (80 MAD). For a village outside the city or a town not listed, write to us on WhatsApp before ordering.',
						'fr' => 'À Marrakech, choisissez « Autre quartier » (80 MAD). Pour un village hors de la ville ou une ville absente de la liste, écrivez-nous sur WhatsApp avant de commander.',
						'ar' => 'في مراكش، اختاروا «حي آخر» (80 درهمًا). ولقرية خارج المدينة أو مدينة غير مذكورة، راسلونا على واتساب قبل الطلب.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I choose an exact time?',
						'fr' => 'Puis-je choisir une heure précise ?',
						'ar' => 'هل يمكنني اختيار ساعة محددة؟',
					),
					'a' => array(
						'en' => 'You choose a slot of three hours (two in the evening). We cannot promise an exact minute, but the driver calls before arriving, and you can tell us about a moment to avoid in the delivery notes.',
						'fr' => 'Vous choisissez un créneau de trois heures (deux le soir). Nous ne pouvons pas garantir une minute précise, mais le livreur appelle avant d’arriver, et vous pouvez signaler un moment à éviter dans les instructions.',
						'ar' => 'تختارون فترة من ثلاث ساعات (ساعتان في المساء). لا نستطيع أن نعد بدقيقة محددة، لكن السائق يتصل قبل الوصول، ويمكنكم ذكر وقت يُتجنّب في ملاحظات التوصيل.',
					),
				),
				array(
					'q' => array(
						'en' => 'What happens if nobody is home?',
						'fr' => 'Que se passe-t-il s’il n’y a personne ?',
						'ar' => 'ماذا يحدث إن لم يكن أحد في البيت؟',
					),
					'a' => array(
						'en' => 'We leave the flowers with a neighbour, a receptionist or the building’s guard when that is safe and the recipient agrees, or we agree a new time with you. A second delivery may be charged when the first failed because of a wrong address or an absent recipient.',
						'fr' => 'Nous laissons les fleurs à un voisin, à l’accueil ou au gardien quand c’est sûr et que le destinataire est d’accord, ou nous convenons d’un autre moment avec vous. Une seconde livraison peut être facturée si la première a échoué à cause d’une adresse erronée ou d’une absence.',
						'ar' => 'نترك الزهور عند جار أو في الاستقبال أو عند حارس العمارة متى كان ذلك آمنًا ووافق المستلم، أو نتفق معكم على موعد آخر. وقد يُحتسب توصيل ثانٍ إذا فشل الأول بسبب عنوان خاطئ أو غياب المستلم.',
					),
				),
				array(
					'q' => array(
						'en' => 'Do you deliver to the airport or the train station?',
						'fr' => 'Livrez-vous à l’aéroport ou à la gare ?',
						'ar' => 'هل توصلون إلى المطار أو محطة القطار؟',
					),
					'a' => array(
						'en' => 'Write to us first on WhatsApp with the time and a phone number. We will tell you whether a hand-over is possible.',
						'fr' => 'Écrivez-nous d’abord sur WhatsApp avec l’heure et un numéro de téléphone. Nous vous dirons si une remise en main propre est possible.',
						'ar' => 'راسلونا أولًا على واتساب بالوقت ورقم هاتف، ونخبركم إن كان التسليم ممكنًا.',
					),
				),
				array(
					'q' => array(
						'en' => 'Do courier deliveries keep the flowers fresh?',
						'fr' => 'Les fleurs restent-elles fraîches avec le transporteur ?',
						'ar' => 'هل تبقى الزهور نضرة مع شركة النقل؟',
					),
					'a' => array(
						'en' => 'They travel in a cooled box and arrive the next day. Bouquets and boxes travel well; for long journeys, satin roses and gift baskets are the safest choice.',
						'fr' => 'Elles voyagent en boîte réfrigérée et arrivent le lendemain. Bouquets et boîtes voyagent bien ; pour les longs trajets, les roses en satin et les paniers garnis sont le choix le plus sûr.',
						'ar' => 'تسافر في علبة مبرّدة وتصل في اليوم التالي. الباقات والعلب تتحمّل السفر جيدًا، وللمسافات الطويلة تبقى ورود الساتان وسلال الهدايا الخيار الأضمن.',
					),
				),
				array(
					'q' => array(
						'en' => 'Can I send flowers outside Morocco?',
						'fr' => 'Puis-je envoyer des fleurs hors du Maroc ?',
						'ar' => 'هل يمكنني إرسال زهور خارج المغرب؟',
					),
					'a' => array(
						'en' => 'No, we deliver in Morocco only. But you can order from any country for someone in Morocco, and pay by card.',
						'fr' => 'Non, nous livrons uniquement au Maroc. Mais vous pouvez commander depuis n’importe quel pays pour quelqu’un au Maroc, et payer par carte.',
						'ar' => 'لا، نوصل داخل المغرب فقط. لكن يمكنكم الطلب من أي بلد لشخص في المغرب والدفع بالبطاقة.',
					),
				),
				array(
					'q' => array(
						'en' => 'Where are the full rules?',
						'fr' => 'Où trouver les règles complètes ?',
						'ar' => 'أين أجد القواعد الكاملة؟',
					),
					'a' => array(
						'en' => 'In our Delivery & shipping policy: absent recipients, wrong addresses, substitutions and delays are all set out there.',
						'fr' => 'Dans notre politique de livraison : destinataire absent, adresse erronée, remplacements et retards y sont tous détaillés.',
						'ar' => 'في سياسة التوصيل والشحن لدينا: غياب المستلم، والعنوان الخاطئ، والاستبدال، والتأخير، كلها مفصّلة هناك.',
					),
				),
			),
		),

		array(
			'type'  => 'cta',
			'tone'  => 'ink',
			'title' => array(
				'en' => 'Ready when you {are}',
				'fr' => 'Prêts quand vous l’{êtes}',
				'ar' => 'جاهزون متى {شئتم}',
			),
			'body'  => array(
				'en' => '<p>Order before 15:00 for today in Marrakech, or choose any date up to six weeks ahead.</p>',
				'fr' => '<p>Commandez avant 15 h pour aujourd’hui à Marrakech, ou choisissez une date jusqu’à six semaines à l’avance.</p>',
				'ar' => '<p>اطلبوا قبل الساعة 15:00 لليوم في مراكش، أو اختاروا أي تاريخ حتى ستة أسابيع مقدمًا.</p>',
			),
			'image' => 'product:bouquet-of-25-red-roses',
			'cta'   => array(
				array(
					'label' => array( 'en' => 'Shop the flowers', 'fr' => 'Voir les fleurs', 'ar' => 'تسوّقوا الزهور' ),
					'link'  => 'wc:shop',
				),
				array(
					'label' => array( 'en' => 'Delivery policy', 'fr' => 'Politique de livraison', 'ar' => 'سياسة التوصيل' ),
					'link'  => 'page:shipping',
				),
			),
		),
	),
);
