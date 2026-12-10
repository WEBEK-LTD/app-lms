<?php
/**
 * Demo content: occasion tags (product_tag), keyed by tag slug.
 *
 * Only the occasions at least one demo product carries are created; the
 * catalogue labels map to these slugs in yf_demo_occasion_map().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'birthday'    => array(
		'name'        => array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' ),
		'description' => array(
			'en' => 'Bright roses, a cake to share, a teddy bear to keep: birthday gifts delivered with a card written for them.',
			'fr' => 'Des roses éclatantes, un gâteau à partager, un ourson à garder : des cadeaux d’anniversaire livrés avec une carte écrite pour la personne.',
			'ar' => 'ورود زاهية، وكعكة للمشاركة، ودبدوب يبقى للذكرى: هدايا عيد الميلاد تصل مع بطاقة مكتوبة باسم صاحبها.',
		),
		'slug'        => array( 'fr' => 'occasion-anniversaire', 'ar' => 'مناسبة-عيد-ميلاد' ),
	),
	'love'        => array(
		'name'        => array( 'en' => 'Love', 'fr' => 'Amour', 'ar' => 'حب' ),
		'description' => array(
			'en' => 'Red roses by the dozen, heart boxes and chocolates: for an anniversary, an apology or no reason at all.',
			'fr' => 'Des roses rouges à la douzaine, des boîtes en cœur et des chocolats : pour un anniversaire de couple, un pardon ou sans raison.',
			'ar' => 'ورود حمراء بالدزينة، وعلب على شكل قلب، وشوكولاتة: لذكرى سنوية، أو اعتذار، أو دون مناسبة.',
		),
		'slug'        => array( 'fr' => 'amour', 'ar' => 'حب' ),
	),
	'new-baby'    => array(
		'name'        => array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' ),
		'description' => array(
			'en' => 'Soft pastel flowers, a plush toy and something sweet for the parents, delivered to the clinic or the home.',
			'fr' => 'Des fleurs pastel, une peluche et une douceur pour les parents, livrées à la clinique ou à la maison.',
			'ar' => 'زهور بألوان هادئة، ودمية قطيفة، وشيء حلو للوالدين، تصل إلى المصحة أو إلى البيت.',
		),
		'slug'        => array( 'fr' => 'occasion-naissance', 'ar' => 'مولود-جديد' ),
	),
	'get-well'    => array(
		'name'        => array( 'en' => 'Get well', 'fr' => 'Prompt rétablissement', 'ar' => 'تمنيات بالشفاء' ),
		'description' => array(
			'en' => 'Fresh colour, fruit and small comforts for someone resting at home or in hospital.',
			'fr' => 'Des couleurs fraîches, des fruits et de petites attentions pour une personne au repos, à la maison ou à l’hôpital.',
			'ar' => 'ألوان منعشة، وفواكه، ولمسات صغيرة لمن يستريح في البيت أو في المستشفى.',
		),
		'slug'        => array( 'fr' => 'occasion-retablissement', 'ar' => 'مناسبة-تمنيات-بالشفاء' ),
	),
	'corporate'   => array(
		'name'        => array( 'en' => 'Corporate', 'fr' => 'Entreprise', 'ar' => 'للشركات' ),
		'description' => array(
			'en' => 'Baskets, chocolates and flowers for clients, partners and teams, with one invoice for the whole order.',
			'fr' => 'Paniers, chocolats et fleurs pour vos clients, partenaires et équipes, avec une seule facture pour toute la commande.',
			'ar' => 'سلال وشوكولاتة وزهور للعملاء والشركاء وفرق العمل، بفاتورة واحدة للطلب كله.',
		),
		'slug'        => array( 'fr' => 'entreprise', 'ar' => 'للشركات' ),
	),
	'seasonal'    => array(
		'name'        => array( 'en' => 'Seasonal & festive', 'fr' => 'Fêtes & saisons', 'ar' => 'الأعياد والمواسم' ),
		'description' => array(
			'en' => 'Hampers and baskets for the end of the year, Eid and the season’s celebrations.',
			'fr' => 'Paniers et coffrets pour la fin d’année, l’Aïd et les fêtes de saison.',
			'ar' => 'سلال وعلب هدايا لنهاية السنة وللعيد ولاحتفالات الموسم.',
		),
		'slug'        => array( 'fr' => 'fetes-et-saisons', 'ar' => 'الأعياد-والمواسم' ),
	),
	'anniversary' => array(
		'name' => array( 'en' => 'Anniversary', 'fr' => 'Anniversaire de couple', 'ar' => 'ذكرى سنوية' ),
		'slug' => array( 'fr' => 'anniversaire-de-couple', 'ar' => 'ذكرى-سنوية' ),
	),
	'thank-you'   => array(
		'name' => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكراً' ),
		'slug' => array( 'fr' => 'merci', 'ar' => 'شكرا' ),
	),
	'wedding'     => array(
		'name' => array( 'en' => 'Weddings', 'fr' => 'Mariages', 'ar' => 'الأعراس' ),
		'slug' => array( 'fr' => 'mariages', 'ar' => 'الأعراس' ),
	),
);
