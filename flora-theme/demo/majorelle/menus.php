<?php
/**
 * Majorelle demo: the menus, by theme location.
 *
 * Same shape as demo/content/menus.php, with one difference: every item
 * points somewhere through 'link', written in the Majorelle link syntax
 * (docs/MAJORELLE.md): 'page:<key>', 'wc:shop|cart|checkout|myaccount',
 * 'cat:<slug>', 'tag:<slug>', 'product:<slug>', 'post:<slug>',
 * 'url:https://…', 'wa', 'tel', 'mail'.
 * 'label' holds the text in each language, 'mega' turns a top item into a
 * mega menu with that many columns, and 'children' nests items.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$flowers = array(
	array(
		'link'  => 'cat:roses',
		'label' => array( 'en' => 'Roses & bouquets', 'fr' => 'Roses & bouquets', 'ar' => 'الورود والباقات' ),
	),
	array(
		'link'  => 'cat:box-flowers',
		'label' => array( 'en' => 'Flower boxes', 'fr' => 'Fleurs en boîte', 'ar' => 'زهور في علبة' ),
	),
	array(
		'link'  => 'cat:vase-arrangements',
		'label' => array( 'en' => 'Vase arrangements', 'fr' => 'Compositions en vase', 'ar' => 'تنسيقات في مزهرية' ),
	),
	array(
		'link'  => 'cat:basket-arrangements',
		'label' => array( 'en' => 'Basket arrangements', 'fr' => 'Compositions en panier', 'ar' => 'تنسيقات في سلة' ),
	),
	array(
		'link'  => 'cat:lilies',
		'label' => array( 'en' => 'Lilies & arrangements', 'fr' => 'Lys & compositions', 'ar' => 'الزنابق والتنسيقات' ),
	),
	array(
		'link'  => 'cat:satin-rose-collection',
		'label' => array( 'en' => 'Satin roses', 'fr' => 'Roses en satin', 'ar' => 'ورود الساتان' ),
	),
	array(
		'link'  => 'cat:plants-greenery',
		'label' => array( 'en' => 'Plants & greenery', 'fr' => 'Plantes & verdure', 'ar' => 'النباتات الخضراء' ),
	),
	array(
		'link'  => 'cat:same-day-delivery',
		'label' => array( 'en' => 'Delivered today', 'fr' => 'Livré aujourd’hui', 'ar' => 'توصيل اليوم' ),
	),
);

$gifts = array(
	array(
		'link'  => 'cat:flowers-chocolate-combinations',
		'label' => array( 'en' => 'Flowers & chocolates', 'fr' => 'Fleurs & chocolats', 'ar' => 'زهور وشوكولاتة' ),
	),
	array(
		'link'  => 'cat:flowers-teddy-bears',
		'label' => array( 'en' => 'Flowers & teddy bears', 'fr' => 'Fleurs & oursons', 'ar' => 'زهور ودببة' ),
	),
	array(
		'link'  => 'cat:flower-cake',
		'label' => array( 'en' => 'Flowers & cake', 'fr' => 'Fleurs & gâteau', 'ar' => 'زهور وكعكة' ),
	),
	array(
		'link'  => 'cat:gift-baskets-hampers',
		'label' => array( 'en' => 'Gift baskets & hampers', 'fr' => 'Paniers garnis', 'ar' => 'سلال الهدايا' ),
	),
	array(
		'link'  => 'cat:chocolat',
		'label' => array( 'en' => 'Chocolates', 'fr' => 'Chocolats', 'ar' => 'شوكولاتة' ),
	),
	array(
		'link'  => 'cat:collection-parfums-1',
		'label' => array( 'en' => 'Perfumes', 'fr' => 'Parfums', 'ar' => 'العطور' ),
	),
	array(
		'link'  => 'cat:add-to-gifts',
		'label' => array( 'en' => 'Little extras', 'fr' => 'Petites attentions', 'ar' => 'إضافات صغيرة' ),
	),
	array(
		'link'  => 'page:gift-guide',
		'label' => array( 'en' => 'The gift guide', 'fr' => 'Le guide des cadeaux', 'ar' => 'دليل الهدايا' ),
	),
);

$occasions = array(
	array(
		'link'  => 'page:birthday',
		'label' => array( 'en' => 'Birthday', 'fr' => 'Anniversaire', 'ar' => 'عيد ميلاد' ),
	),
	array(
		'link'  => 'page:love',
		'label' => array( 'en' => 'Love & romance', 'fr' => 'Amour', 'ar' => 'الحب' ),
	),
	array(
		'link'  => 'page:anniversary',
		'label' => array( 'en' => 'Anniversary', 'fr' => 'Anniversaire de couple', 'ar' => 'ذكرى سنوية' ),
	),
	array(
		'link'  => 'page:new-baby',
		'label' => array( 'en' => 'New baby', 'fr' => 'Naissance', 'ar' => 'مولود جديد' ),
	),
	array(
		'link'  => 'page:get-well',
		'label' => array( 'en' => 'Get well', 'fr' => 'Prompt rétablissement', 'ar' => 'تمنيات بالشفاء' ),
	),
	array(
		'link'  => 'page:sympathy',
		'label' => array( 'en' => 'Sympathy', 'fr' => 'Condoléances', 'ar' => 'التعزية' ),
	),
	array(
		'link'  => 'page:thank-you',
		'label' => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكرًا' ),
	),
	array(
		'link'  => 'page:congratulations',
		'label' => array( 'en' => 'Congratulations', 'fr' => 'Félicitations', 'ar' => 'تهانينا' ),
	),
	array(
		'link'  => 'page:occasions',
		'label' => array( 'en' => 'All occasions', 'fr' => 'Toutes les occasions', 'ar' => 'كل المناسبات' ),
	),
);

// The calendar: dates of the year, shown in the mobile menu.
$calendar = array(
	array(
		'link'  => 'page:valentines-day',
		'label' => array( 'en' => 'Valentine’s Day', 'fr' => 'Saint-Valentin', 'ar' => 'عيد الحب' ),
	),
	array(
		'link'  => 'page:mothers-day',
		'label' => array( 'en' => 'Mother’s Day', 'fr' => 'Fête des mères', 'ar' => 'عيد الأم' ),
	),
	array(
		'link'  => 'page:ramadan-eid',
		'label' => array( 'en' => 'Ramadan & Eid', 'fr' => 'Ramadan & Aïd', 'ar' => 'رمضان والعيد' ),
	),
	array(
		'link'  => 'page:graduation',
		'label' => array( 'en' => 'Graduation', 'fr' => 'Remise de diplôme', 'ar' => 'التخرّج' ),
	),
);

$l_home      = array( 'en' => 'Home', 'fr' => 'Accueil', 'ar' => 'الرئيسية' );
$l_shop      = array( 'en' => 'Shop', 'fr' => 'Boutique', 'ar' => 'المتجر' );
$l_flowers   = array( 'en' => 'Flowers', 'fr' => 'Fleurs', 'ar' => 'الزهور' );
$l_gifts     = array( 'en' => 'Gifts', 'fr' => 'Cadeaux', 'ar' => 'الهدايا' );
$l_occasions = array( 'en' => 'Occasions', 'fr' => 'Occasions', 'ar' => 'المناسبات' );
$l_sameday   = array( 'en' => 'Same-day', 'fr' => 'Le jour même', 'ar' => 'في اليوم نفسه' );
$l_weddings  = array( 'en' => 'Weddings', 'fr' => 'Mariages', 'ar' => 'الأعراس' );
$l_corporate = array( 'en' => 'Corporate', 'fr' => 'Entreprises', 'ar' => 'الشركات' );
$l_journal   = array( 'en' => 'Journal', 'fr' => 'Journal', 'ar' => 'المدوّنة' );
$l_contact   = array( 'en' => 'Contact', 'fr' => 'Contact', 'ar' => 'اتصل بنا' );
$l_about     = array( 'en' => 'About us', 'fr' => 'À propos', 'ar' => 'من نحن' );
$l_atelier   = array( 'en' => 'The atelier', 'fr' => 'L’atelier', 'ar' => 'المشغل' );
$l_delivery  = array( 'en' => 'Delivery', 'fr' => 'Livraison', 'ar' => 'التوصيل' );
$l_guide     = array( 'en' => 'Gift guide', 'fr' => 'Guide des cadeaux', 'ar' => 'دليل الهدايا' );
$l_faq       = array( 'en' => 'Questions', 'fr' => 'Questions fréquentes', 'ar' => 'الأسئلة الشائعة' );

return array(
	'primary' => array(
		'name'  => 'Kech Flora (Majorelle) — main menu',
		'items' => array(
			array(
				'link'  => 'page:home',
				'label' => $l_home,
			),
			array(
				'link'     => 'wc:shop',
				'label'    => $l_shop,
				'mega'     => 3,
				'children' => array(
					array(
						'link'     => 'cat:roses',
						'label'    => $l_flowers,
						'children' => $flowers,
					),
					array(
						'link'     => 'wc:shop',
						'label'    => $l_gifts,
						'children' => $gifts,
					),
					array(
						'link'     => 'page:occasions',
						'label'    => $l_occasions,
						'children' => $occasions,
					),
				),
			),
			array(
				'link'  => 'page:same-day-delivery',
				'label' => $l_sameday,
			),
			array(
				'link'  => 'page:weddings',
				'label' => $l_weddings,
			),
			array(
				'link'  => 'page:corporate',
				'label' => $l_corporate,
			),
			array(
				'link'  => 'page:journal',
				'label' => $l_journal,
			),
			array(
				'link'  => 'page:contact',
				'label' => $l_contact,
			),
		),
	),
	'mobile'  => array(
		'name'  => 'Kech Flora (Majorelle) — mobile menu',
		'items' => array(
			array(
				'link'  => 'page:home',
				'label' => $l_home,
			),
			array(
				'link'  => 'wc:shop',
				'label' => array( 'en' => 'All flowers & gifts', 'fr' => 'Toutes les fleurs & cadeaux', 'ar' => 'كل الزهور والهدايا' ),
			),
			array(
				'link'     => 'cat:roses',
				'label'    => $l_flowers,
				'children' => $flowers,
			),
			array(
				'link'     => 'wc:shop',
				'label'    => $l_gifts,
				'children' => $gifts,
			),
			array(
				'link'     => 'page:occasions',
				'label'    => $l_occasions,
				'children' => array_merge( $occasions, $calendar ),
			),
			array(
				'link'  => 'page:same-day-delivery',
				'label' => array( 'en' => 'Same-day delivery', 'fr' => 'Livraison le jour même', 'ar' => 'التوصيل في اليوم نفسه' ),
			),
			array(
				'link'  => 'page:gift-guide',
				'label' => $l_guide,
			),
			array(
				'link'  => 'page:weddings',
				'label' => array( 'en' => 'Weddings & events', 'fr' => 'Mariages & événements', 'ar' => 'الأعراس والمناسبات' ),
			),
			array(
				'link'  => 'page:corporate',
				'label' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ),
			),
			array(
				'link'  => 'page:journal',
				'label' => $l_journal,
			),
			array(
				'link'  => 'page:atelier',
				'label' => $l_atelier,
			),
			array(
				'link'  => 'page:delivery',
				'label' => $l_delivery,
			),
			array(
				'link'  => 'page:faq',
				'label' => $l_faq,
			),
			array(
				'link'  => 'page:about',
				'label' => $l_about,
			),
			array(
				'link'  => 'page:contact',
				'label' => $l_contact,
			),
		),
	),
	'footer'  => array(
		'name'  => 'Kech Flora (Majorelle) — footer',
		'items' => array(
			array(
				'link'  => 'page:home',
				'label' => $l_home,
			),
			array(
				'link'  => 'wc:shop',
				'label' => array( 'en' => 'Shop all flowers', 'fr' => 'Toute la boutique', 'ar' => 'كل المتجر' ),
			),
			array(
				'link'  => 'page:same-day-delivery',
				'label' => array( 'en' => 'Same-day delivery', 'fr' => 'Livraison le jour même', 'ar' => 'التوصيل في اليوم نفسه' ),
			),
			array(
				'link'  => 'page:delivery',
				'label' => array( 'en' => 'Delivery areas & prices', 'fr' => 'Zones & tarifs de livraison', 'ar' => 'مناطق التوصيل وأسعاره' ),
			),
			array(
				'link'  => 'page:gift-guide',
				'label' => $l_guide,
			),
			array(
				'link'  => 'page:care-guide',
				'label' => array( 'en' => 'Flower care', 'fr' => 'Entretien des fleurs', 'ar' => 'العناية بالزهور' ),
			),
			array(
				'link'  => 'page:flower-meanings',
				'label' => array( 'en' => 'Flower meanings', 'fr' => 'Le langage des fleurs', 'ar' => 'معاني الزهور' ),
			),
			array(
				'link'  => 'page:faq',
				'label' => $l_faq,
			),
			array(
				'link'  => 'page:about',
				'label' => $l_about,
			),
			array(
				'link'  => 'page:atelier',
				'label' => $l_atelier,
			),
			array(
				'link'  => 'page:weddings',
				'label' => array( 'en' => 'Weddings & events', 'fr' => 'Mariages & événements', 'ar' => 'الأعراس والمناسبات' ),
			),
			array(
				'link'  => 'page:corporate',
				'label' => array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' ),
			),
			array(
				'link'  => 'page:journal',
				'label' => $l_journal,
			),
			array(
				'link'  => 'page:contact',
				'label' => $l_contact,
			),
		),
	),
	'legal'   => array(
		'name'  => 'Kech Flora (Majorelle) — legal',
		'items' => array(
			array(
				'link'  => 'page:terms',
				'label' => array( 'en' => 'Terms & conditions', 'fr' => 'Conditions générales', 'ar' => 'الشروط والأحكام' ),
			),
			array(
				'link'  => 'page:privacy',
				'label' => array( 'en' => 'Privacy', 'fr' => 'Confidentialité', 'ar' => 'الخصوصية' ),
			),
			array(
				'link'  => 'page:refund',
				'label' => array( 'en' => 'Refunds & replacements', 'fr' => 'Remboursements', 'ar' => 'الاسترداد والاستبدال' ),
			),
			array(
				'link'  => 'page:shipping',
				'label' => array( 'en' => 'Delivery policy', 'fr' => 'Politique de livraison', 'ar' => 'سياسة التوصيل' ),
			),
			array(
				'link'  => 'page:cookies',
				'label' => array( 'en' => 'Cookies', 'fr' => 'Cookies', 'ar' => 'ملفات تعريف الارتباط' ),
			),
			array(
				'link'  => 'page:accessibility',
				'label' => array( 'en' => 'Accessibility', 'fr' => 'Accessibilité', 'ar' => 'إمكانية الوصول' ),
			),
		),
	),
);
