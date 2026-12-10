<?php
/**
 * Demo content: titles and addresses of the WooCommerce pages.
 *
 * Pages the shop already has keep their English title and content; only
 * missing French and Arabic titles and addresses are added. Missing pages
 * are created with the WooCommerce shortcode.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'shop'      => array(
		'en' => array( 'title' => 'Shop', 'slug' => 'shop' ),
		'fr' => array( 'title' => 'Boutique', 'slug' => 'boutique' ),
		'ar' => array( 'title' => 'المتجر', 'slug' => 'المتجر' ),
	),
	'cart'      => array(
		'en' => array( 'title' => 'Cart', 'slug' => 'cart' ),
		'fr' => array( 'title' => 'Panier', 'slug' => 'panier' ),
		'ar' => array( 'title' => 'السلة', 'slug' => 'السلة' ),
	),
	'checkout'  => array(
		'en' => array( 'title' => 'Checkout', 'slug' => 'checkout' ),
		'fr' => array( 'title' => 'Commande', 'slug' => 'commande' ),
		'ar' => array( 'title' => 'إتمام الطلب', 'slug' => 'إتمام-الطلب' ),
	),
	'myaccount' => array(
		'en' => array( 'title' => 'My account', 'slug' => 'my-account' ),
		'fr' => array( 'title' => 'Mon compte', 'slug' => 'mon-compte' ),
		'ar' => array( 'title' => 'حسابي', 'slug' => 'حسابي' ),
	),
);
