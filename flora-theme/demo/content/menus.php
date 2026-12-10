<?php
/**
 * Demo content: the menus, by theme location.
 *
 * An item points to one of:
 *   'page' => demo page key (see yf_demo_page_keys()),
 *   'wc'   => WooCommerce page (shop, cart, checkout, myaccount),
 *   'cat'  => product category slug, 'tag' => product tag slug,
 *   'url'  => an address.
 * 'label' holds the text in each language (empty: the page or term name),
 * 'mega' turns a top item into a mega menu with that many columns, and
 * 'children' nests items.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$flowers = array(
	array( 'cat' => 'roses' ),
	array( 'cat' => 'box-flowers' ),
	array( 'cat' => 'vase-arrangements' ),
	array( 'cat' => 'basket-arrangements' ),
	array( 'cat' => 'lilies' ),
	array( 'cat' => 'satin-rose-collection' ),
	array( 'cat' => 'plants-greenery' ),
);
$gifts   = array(
	array( 'cat' => 'flowers-chocolate-combinations' ),
	array( 'cat' => 'flowers-teddy-bears' ),
	array( 'cat' => 'flower-cake' ),
	array( 'cat' => 'gift-baskets-hampers' ),
	array( 'cat' => 'bouquets' ),
	array( 'cat' => 'chocolat' ),
	array( 'cat' => 'collection-parfums-1' ),
	array( 'cat' => 'corporate-bulk-gifts' ),
);
$moments = array(
	array( 'tag' => 'birthday' ),
	array( 'tag' => 'love' ),
	array( 'tag' => 'new-baby' ),
	array( 'tag' => 'get-well' ),
	array( 'tag' => 'seasonal' ),
	array(
		'cat'   => 'same-day-delivery',
		'label' => array( 'en' => 'Delivered today', 'fr' => 'Livré aujourd’hui', 'ar' => 'توصيل اليوم' ),
	),
);

$l_flowers   = array( 'en' => 'Flowers', 'fr' => 'Fleurs', 'ar' => 'الزهور' );
$l_gifts     = array( 'en' => 'Gifts', 'fr' => 'Cadeaux', 'ar' => 'الهدايا' );
$l_occasions = array( 'en' => 'Occasions', 'fr' => 'Occasions', 'ar' => 'المناسبات' );
$l_weddings  = array( 'en' => 'Weddings & events', 'fr' => 'Mariages & événements', 'ar' => 'الأعراس والمناسبات' );
$l_corporate = array( 'en' => 'Corporate gifts', 'fr' => 'Cadeaux d’entreprise', 'ar' => 'هدايا الشركات' );
$l_about     = array( 'en' => 'About us', 'fr' => 'À propos', 'ar' => 'من نحن' );
$l_contact   = array( 'en' => 'Contact', 'fr' => 'Contact', 'ar' => 'اتصل بنا' );
$l_home      = array( 'en' => 'Home', 'fr' => 'Accueil', 'ar' => 'الرئيسية' );

return array(
	'primary' => array(
		'name'  => 'Kech Flora — main menu',
		'items' => array(
			array(
				'page'  => 'home',
				'label' => $l_home,
			),
			array(
				'cat'   => 'best-sellers',
				'label' => array( 'en' => 'Best sellers', 'fr' => 'Meilleures ventes', 'ar' => 'الأكثر طلباً' ),
			),
			array(
				'wc'       => 'shop',
				'label'    => array( 'en' => 'Shop', 'fr' => 'Boutique', 'ar' => 'المتجر' ),
				'mega'     => 3,
				'children' => array(
					array(
						'url'      => '#',
						'label'    => $l_flowers,
						'children' => $flowers,
					),
					array(
						'url'      => '#',
						'label'    => $l_gifts,
						'children' => $gifts,
					),
					array(
						'url'      => '#',
						'label'    => $l_occasions,
						'children' => $moments,
					),
				),
			),
			array(
				'page'  => 'weddings',
				'label' => $l_weddings,
			),
			array(
				'page'  => 'corporate',
				'label' => $l_corporate,
			),
			array(
				'page'  => 'contact',
				'label' => $l_contact,
			),
		),
	),
	'mobile'  => array(
		'name'  => 'Kech Flora — mobile menu',
		'items' => array(
			array(
				'page'  => 'home',
				'label' => $l_home,
			),
			array(
				'wc'    => 'shop',
				'label' => array( 'en' => 'All gifts', 'fr' => 'Tous les cadeaux', 'ar' => 'كل الهدايا' ),
			),
			array(
				'url'      => '#',
				'label'    => $l_flowers,
				'children' => $flowers,
			),
			array(
				'url'      => '#',
				'label'    => $l_gifts,
				'children' => $gifts,
			),
			array(
				'url'      => '#',
				'label'    => $l_occasions,
				'children' => $moments,
			),
			array(
				'page'  => 'weddings',
				'label' => $l_weddings,
			),
			array(
				'page'  => 'corporate',
				'label' => $l_corporate,
			),
			array(
				'page'  => 'delivery',
				'label' => array( 'en' => 'Delivery', 'fr' => 'Livraison', 'ar' => 'التوصيل' ),
			),
			array(
				'page'  => 'about',
				'label' => $l_about,
			),
			array(
				'page'  => 'contact',
				'label' => $l_contact,
			),
		),
	),
	'footer'  => array(
		'name'  => 'Kech Flora — footer',
		'items' => array(
			array(
				'page'  => 'home',
				'label' => $l_home,
			),
			array(
				'wc'    => 'shop',
				'label' => array( 'en' => 'Shop all gifts', 'fr' => 'Toute la boutique', 'ar' => 'كل المتجر' ),
			),
			array(
				'page'  => 'delivery',
				'label' => array( 'en' => 'Delivery information', 'fr' => 'Informations de livraison', 'ar' => 'معلومات التوصيل' ),
			),
			array(
				'page'  => 'faq',
				'label' => array( 'en' => 'Questions', 'fr' => 'Questions fréquentes', 'ar' => 'الأسئلة الشائعة' ),
			),
			array(
				'page'  => 'weddings',
				'label' => $l_weddings,
			),
			array(
				'page'  => 'corporate',
				'label' => $l_corporate,
			),
			array(
				'page'  => 'about',
				'label' => $l_about,
			),
			array(
				'page'  => 'contact',
				'label' => $l_contact,
			),
		),
	),
	'legal'   => array(
		'name'  => 'Kech Flora — legal',
		'items' => array(
			array(
				'page'  => 'terms',
				'label' => array( 'en' => 'Terms & conditions', 'fr' => 'Conditions générales', 'ar' => 'الشروط والأحكام' ),
			),
			array(
				'page'  => 'privacy',
				'label' => array( 'en' => 'Privacy', 'fr' => 'Confidentialité', 'ar' => 'الخصوصية' ),
			),
			array(
				'page'  => 'refund',
				'label' => array( 'en' => 'Refunds & replacements', 'fr' => 'Remboursements', 'ar' => 'الاسترداد والاستبدال' ),
			),
			array(
				'page'  => 'shipping',
				'label' => array( 'en' => 'Delivery policy', 'fr' => 'Politique de livraison', 'ar' => 'سياسة التوصيل' ),
			),
			array(
				'page'  => 'cookies',
				'label' => array( 'en' => 'Cookies', 'fr' => 'Cookies', 'ar' => 'ملفات تعريف الارتباط' ),
			),
		),
	),
);
