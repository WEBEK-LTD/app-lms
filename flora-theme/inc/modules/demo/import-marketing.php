<?php
/**
 * Demo import, marketing samples (only when the marketing module is there):
 * two WooCommerce coupons, a flash sale on four rose bouquets for seven
 * days, a free gift over 500 MAD, a set of paid add-ons, one offer of each
 * kind, a welcome popup and an exit popup with a code, both switched off until the shop switches them on.
 *
 * Items get fixed ids starting with "demo_" so a second import replaces
 * them instead of adding copies, and removal takes out only those.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is the marketing module there?
 *
 * @return bool
 */
function yf_demo_marketing_ready() {
	return function_exists( 'yf_marketing_items' ) && function_exists( 'yf_marketing_save_items' );
}

/**
 * Creates or updates the marketing samples.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_marketing() {
	if ( ! yf_demo_marketing_ready() ) {
		return array(
			'done'  => 0,
			'notes' => array( __( 'The marketing module is not available: no popups, flash sale or offers were added.', 'yalla-flora' ) ),
		);
	}
	$notes = array();
	$t     = yf_demo_content( 'marketing' );
	$now   = yf_demo_local_time();
	$month = yf_demo_local_time( 30, 23 );
	$items = array(
		'flash'  => array(),
		'gifts'  => array(),
		'offers' => array(),
		'popups' => array(),
	);

	// Coupons (WooCommerce).
	$exit_coupon = yf_demo_coupon( 'BOUQUET50', 'fixed_cart', 50, 450, 30, 1, $t['coupons']['BOUQUET50'] ?? '' );
	$show_coupon = yf_demo_coupon( 'ATELIER10', 'percent', 10, 800, 30, 0, $t['coupons']['ATELIER10'] ?? '' );

	// Flash sale: four rose bouquets, 15% off, seven days from now.
	$flash_ids = yf_demo_product_ids( array( '24-red-roses-bouquet-with-black-wrapping', 'bouquet-of-25-red-roses', '12-pink-roses-in-vase', 'white-and-pink-roses-box' ) );
	if ( count( $flash_ids ) >= 2 ) {
		$items['flash']['demo_flash_roses'] = array(
			'kind'              => 'flash',
			'enabled'           => true,
			'name'              => $t['flash']['name'] ?? array(),
			'target'            => 'products',
			'products'          => $flash_ids,
			'cats'              => array(),
			'discount'          => 'percent',
			'amount'            => 15,
			'start'             => $now,
			'end'               => yf_demo_local_time( 7, 23 ),
			'limit'             => 0,
			'badge'             => $t['flash']['badge'] ?? array(),
			'countdown_card'    => true,
			'countdown_product' => true,
			'meter'             => false,
			'band_style'        => 'wine',
			'band_heading'      => $t['flash']['band_heading'] ?? array(),
			'band_text'         => $t['flash']['band_text'] ?? array(),
		);
	} else {
		$notes[] = __( 'Flash sale skipped: its rose bouquets are not imported.', 'yalla-flora' );
	}

	$bouquet_cats = yf_demo_term_ids( array( 'roses', 'box-flowers', 'vase-arrangements', 'basket-arrangements', 'lilies' ), 'product_cat' );

	// Free gift: a small box of Ferrero with bouquets over 500 MAD.
	$gift = yf_demo_product_ids( array( 'ferrero-8-pieces' ) );
	if ( $gift && $bouquet_cats ) {
		$items['gifts']['demo_gift_ferrero'] = array(
			'kind'         => 'gift',
			'enabled'      => true,
			'name'         => $t['gift']['name'] ?? array(),
			'gifts'        => $gift,
			'mode'         => 'auto',
			'target'       => 'categories',
			'products'     => array(),
			'cats'         => $bouquet_cats,
			'min_subtotal' => 500,
			'min_qty'      => 0,
			'start'        => '',
			'end'          => '',
			'limit'        => 1,
			'notice'       => $t['gift']['notice'] ?? array(),
			'progress'     => $t['gift']['progress'] ?? array(),
		);
	}

	// Paid add-ons beside bouquets: chocolates and a cake.
	$addons = yf_demo_product_ids( array( 'ferrero-rocher-chocolates-16-pieces', 'lindt-lindor-assorti-chocolat-au-lait-noir-blanc-200g', 'chocolate-cake-1' ) );
	if ( $addons && $bouquet_cats ) {
		$items['gifts']['demo_addons_sweet'] = array(
			'kind'     => 'addon',
			'enabled'  => true,
			'name'     => $t['addons']['name'] ?? array(),
			'note'     => $t['addons']['note'] ?? array(),
			'addons'   => $addons,
			'target'   => 'categories',
			'products' => array(),
			'cats'     => $bouquet_cats,
			'start'    => '',
			'end'      => '',
		);
	}

	// Offers, one of each kind.
	$o    = isset( $t['offers'] ) && is_array( $t['offers'] ) ? $t['offers'] : array();
	$base = function ( $kind, array $more ) use ( $o ) {
		return array_merge(
			array(
				'kind'    => $kind,
				'enabled' => true,
				'title'   => (string) ( $o[ $kind ]['title'] ?? $kind ),
				'label'   => $o[ $kind ]['label'] ?? array(),
				'text'    => $o[ $kind ]['text'] ?? array(),
				'start'   => '',
				'end'     => '',
				'target'  => 'all',
			),
			$more
		);
	};
	$bundle_main  = yf_demo_product_ids( array( '12-stem-deep-red-roses-bouquet-timeless-elegance' ) );
	$bundle_items = yf_demo_product_ids( array( 'ferrero-rocher-chocolates-16-pieces', 'lindt-lindor-chocolat-au-lait-200-g' ) );
	if ( $bundle_main && $bundle_items ) {
		$items['offers']['demo_offer_bundle'] = $base(
			'bundle',
			array(
				'target'   => 'products',
				'products' => $bundle_main,
				'items'    => $bundle_items,
				'discount' => 'percent',
				'amount'   => 10,
				'show'     => array( 'block' ),
			)
		);
	}
	$choc = yf_demo_term_ids( array( 'chocolat' ), 'product_cat' );
	if ( $choc ) {
		$items['offers']['demo_offer_bxgy'] = $base(
			'bxgy',
			array(
				'target'  => 'categories',
				'cats'    => $choc,
				'buy_qty' => 2,
				'get_qty' => 1,
				'get'     => 'same',
				'get_pct' => 50,
				'show'    => array( 'badge', 'block' ),
			)
		);
	}
	$corp = yf_demo_term_ids( array( 'corporate-bulk-gifts' ), 'product_cat' );
	if ( $corp ) {
		$items['offers']['demo_offer_tiers'] = $base(
			'tiers',
			array(
				'target' => 'categories',
				'cats'   => $corp,
				'tiers'  => array(
					array( 'qty' => 5, 'pct' => 5 ),
					array( 'qty' => 10, 'pct' => 10 ),
					array( 'qty' => 20, 'pct' => 15 ),
				),
				'show'   => array( 'block' ),
			)
		);
	}
	$items['offers']['demo_offer_spend']    = $base(
		'spend',
		array(
			'steps' => array( array( 'min' => 1500, 'type' => 'fixed', 'amount' => 150 ) ),
			'show'  => array( 'block', 'banner' ),
		)
	);
	$items['offers']['demo_offer_freeship'] = $base(
		'freeship',
		array(
			'min_subtotal' => 1000,
			'show'         => array( 'banner' ),
		)
	);
	$items['offers']['demo_offer_first']    = $base(
		'first',
		array(
			'discount'     => 'fixed',
			'amount'       => 50,
			'min_subtotal' => 350,
			'show'         => array( 'block' ),
		)
	);
	if ( $show_coupon ) {
		$items['offers']['demo_offer_coupons'] = $base(
			'coupons',
			array(
				'coupons' => array( $show_coupon ),
				'show'    => array( 'block' ),
				'end'     => $month,
			)
		);
	}

	// Popups.
	$p                                  = isset( $t['popups'] ) && is_array( $t['popups'] ) ? $t['popups'] : array();
	$items['popups']['demo_pop_welcome'] = array_merge(
		array(
			'enabled'   => false,
			'title'     => 'Welcome letter (demo)',
			'type'      => 'newsletter',
			'layout'    => 'modal',
			'image'     => 0,
			'capture'   => 'email',
			'trigger'   => 'delay',
			'delay'     => 12,
			'pages'     => array( 'all' ),
			'devices'   => array( 'desktop', 'tablet', 'mobile' ),
			'langs'     => array(),
			'auth'      => 'out',
			'visitor'   => 'new',
			'frequency' => 'days',
			'days'      => 30,
		),
		yf_demo_popup_texts( $p['welcome'] ?? array() )
	);
	$items['popups']['demo_pop_exit']    = array_merge(
		array(
			'enabled'   => false,
			'title'     => 'Basket reminder with BOUQUET50 (demo)',
			'type'      => 'exit_cart',
			'layout'    => 'side',
			'image'     => 0,
			'coupon'    => $exit_coupon ? array( $exit_coupon ) : array(),
			'trigger'   => 'exit',
			'pages'     => array( 'all' ),
			'devices'   => array( 'desktop', 'tablet', 'mobile' ),
			'langs'     => array(),
			'auth'      => 'any',
			'visitor'   => 'any',
			'frequency' => 'session',
			'end'       => $month,
		),
		yf_demo_popup_texts( $p['exit'] ?? array() )
	);

	$done = 0;
	$log  = &yf_demo_log();
	foreach ( $items as $type => $add ) {
		$all = yf_marketing_items( $type, true );
		foreach ( $add as $id => $item ) {
			$item['id']      = $id;
			$item['created'] = isset( $all[ $id ]['created'] ) ? $all[ $id ]['created'] : time();
			$all[ $id ]      = $item;
			$log['marketing'][ $type ][ $id ] = true;
			++$done;
		}
		if ( $add ) {
			yf_marketing_save_items( $type, $all );
		}
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * The text keys of a popup from the content file.
 *
 * @param array $p Texts.
 * @return array
 */
function yf_demo_popup_texts( array $p ) {
	$out = array();
	foreach ( array( 'eyebrow', 'heading', 'text', 'button', 'consent', 'success', 'success_text' ) as $k ) {
		if ( isset( $p[ $k ] ) && is_array( $p[ $k ] ) ) {
			$out[ $k ] = $p[ $k ];
		}
	}
	return $out;
}

/**
 * Creates or updates a WooCommerce coupon.
 *
 * @param string $code     Code.
 * @param string $type     percent | fixed_cart.
 * @param float  $amount   Amount (base currency, or percent).
 * @param float  $min      Minimum spend.
 * @param int    $days     Valid for, from today.
 * @param int    $per_user Uses per customer (0: unlimited).
 * @param string $desc     Description (admin).
 * @return int Coupon ID or 0.
 */
function yf_demo_coupon( $code, $type, $amount, $min, $days, $per_user, $desc ) {
	if ( ! class_exists( 'WC_Coupon' ) ) {
		return 0;
	}
	$id = yf_demo_find_post( 'shop_coupon', 'coupon:' . strtolower( $code ) );
	if ( ! $id && function_exists( 'wc_get_coupon_id_by_code' ) ) {
		$other = (int) wc_get_coupon_id_by_code( $code );
		if ( $other && ! yf_demo_is_ours( $other ) ) {
			return $other; // The shop already has this code: use it, change nothing.
		}
	}
	$c = new WC_Coupon( $id );
	$c->set_code( $code );
	$c->set_discount_type( $type );
	$c->set_amount( $amount );
	$c->set_minimum_amount( $min );
	$c->set_individual_use( true );
	$c->set_usage_limit_per_user( (int) $per_user );
	$c->set_date_expires( time() + (int) $days * DAY_IN_SECONDS );
	$c->set_description( (string) $desc );
	if ( is_callable( array( $c, 'set_status' ) ) ) {
		$c->set_status( 'publish' );
	}
	$c->update_meta_data( '_yf_demo', 'coupon:' . strtolower( $code ) );
	$id = (int) $c->save();
	if ( $id ) {
		yf_demo_track_post( $id, 'shop_coupon' );
	}
	return $id;
}
