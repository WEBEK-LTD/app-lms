<?php
/**
 * Demo content: settings.
 *
 * 'settings'    Theme settings (yf_settings keys; "key@fr" / "key@ar" for
 *               the French and Arabic text of a translatable setting).
 * 'options'     WordPress options.
 * 'woocommerce' WooCommerce options (only when WooCommerce is active).
 *
 * Every value is put back as it was when the demo is removed, unless it
 * was changed by hand since.
 *
 * Phone, WhatsApp, email, address and the legal details are left as they
 * are: the shop's own details go in Flora Admin › General › Shop details
 * (see docs/CONTENT.md).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'settings'    => array(
		'store.name'            => 'Kech Flora',
		'store.tagline'         => 'Flowers and gifts, delivered across Marrakech the same day',
		'store.tagline@fr'      => 'Fleurs et cadeaux livrés le jour même dans tout Marrakech',
		'store.tagline@ar'      => 'زهور وهدايا تصل في اليوم نفسه إلى كل أنحاء مراكش',
		'store.country'         => 'MA',
		'store.calling_code'    => '212',
		'store.hours'           => 'Deliveries every day, 10:00–21:00',
		'store.hours@fr'        => 'Livraisons tous les jours, 10 h – 21 h',
		'store.hours@ar'        => 'التوصيل كل يوم، من 10:00 إلى 21:00',

		'i18n.languages'        => array( 'en', 'fr', 'ar' ),
		'i18n.default'          => 'en',

		'delivery.enabled'      => true,
		'delivery.same_day'     => true,
		'delivery.next_day'     => true,
		'delivery.cutoff'       => '15:00',
		'delivery.promise_zone' => 'ma/marrakech',
		'delivery.slots'        => array(
			array( 'day' => '*', 'start' => '10:00', 'end' => '13:00', 'capacity' => 20, 'fee' => '' ),
			array( 'day' => '*', 'start' => '13:00', 'end' => '16:00', 'capacity' => 20, 'fee' => '' ),
			array( 'day' => '*', 'start' => '16:00', 'end' => '19:00', 'capacity' => 20, 'fee' => '' ),
			array( 'day' => '*', 'start' => '19:00', 'end' => '21:00', 'capacity' => 10, 'fee' => 30 ),
		),

		'seo.org_name'          => 'Kech Flora',
		'seo.front_desc'        => 'Fresh roses, flower boxes and gift baskets from a Marrakech florist. Order before 15:00 for delivery the same day, with a handwritten card.',
		'seo.front_desc@fr'     => 'Roses fraîches, fleurs en boîte et paniers cadeaux d’un fleuriste de Marrakech. Commandez avant 15 h pour une livraison le jour même, avec une carte écrite à la main.',
		'seo.front_desc@ar'     => 'ورود طازجة وزهور في علب وسلال هدايا من بائع زهور في مراكش. اطلب قبل الساعة 15:00 ليصلك طلبك في اليوم نفسه مع بطاقة مكتوبة باليد.',
		'seo.org_desc'          => 'Kech Flora is a florist in Marrakech. We prepare bouquets, flower boxes and gift baskets to order and deliver them across the city every day, with a card written by hand.',
		'seo.org_desc@fr'       => 'Kech Flora est un fleuriste de Marrakech. Nous préparons bouquets, fleurs en boîte et paniers cadeaux à la commande et les livrons chaque jour dans toute la ville, avec une carte écrite à la main.',
		'seo.org_desc@ar'       => 'Kech Flora بائع زهور في مراكش، نُحضّر الباقات والزهور في العلب وسلال الهدايا حسب الطلب، ونوصلها كل يوم إلى أنحاء المدينة مع بطاقة مكتوبة باليد.',
	),
	'options'     => array(
		'blogname'        => 'Kech Flora',
		'blogdescription' => 'Flowers and gifts, delivered across Marrakech the same day',
	),
	'woocommerce' => array(
		'woocommerce_currency'           => 'MAD',
		'woocommerce_currency_pos'       => 'right_space',
		'woocommerce_price_num_decimals' => 0,
		'woocommerce_default_country'    => 'MA',
	),
);
