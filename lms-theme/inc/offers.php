<?php
/**
 * "Better together" offers: on a product or course page, one to three items
 * bought together, with a discount the admin sets per offer (a percentage or
 * a fixed amount; none by default). "Add all to cart" adds them in one go and
 * the discount shows as a cart line while all of them are in the cart.
 *
 * Offers are set on each product: Products › Edit › Product data › Better
 * together. A course's offer is set on the product that sells it.
 *
 * Loaded only when WooCommerce is active.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Product meta holding the offer. */
const YALLA_THEME_OFFER_META = '_yl_offer';

/** Items an offer can add next to the product itself. */
const YALLA_THEME_OFFER_MAX = 3;

/**
 * An offer, cleaned: items (product ids), type (percent | fixed), amount
 * (float, 0 for no discount) and title.
 *
 * @param mixed $raw Stored value.
 * @return array{items:int[],type:string,amount:float,title:string}
 */
function yalla_theme_offer_clean( $raw ) {
	$raw    = is_array( $raw ) ? $raw : array();
	$items  = isset( $raw['items'] ) ? array_values( array_unique( array_filter( array_map( 'absint', (array) $raw['items'] ) ) ) ) : array();
	$type   = isset( $raw['type'] ) && 'fixed' === $raw['type'] ? 'fixed' : 'percent';
	$amount = isset( $raw['amount'] ) && is_numeric( $raw['amount'] ) ? max( 0, (float) $raw['amount'] ) : 0.0;
	if ( 'percent' === $type ) {
		$amount = min( 100, $amount );
	}
	return array(
		'items'  => array_slice( $items, 0, YALLA_THEME_OFFER_MAX ),
		'type'   => $type,
		'amount' => $amount,
		'title'  => isset( $raw['title'] ) ? trim( (string) $raw['title'] ) : '',
	);
}

/**
 * The discount of an offer on a total: a percentage of it, or a fixed amount
 * that never goes past it.
 *
 * @param string $type   percent | fixed.
 * @param float  $amount Percent or amount.
 * @param float  $total  Sum of the items.
 * @return float
 */
function yalla_theme_offer_discount( $type, $amount, $total ) {
	$amount = max( 0, (float) $amount );
	$total  = max( 0, (float) $total );
	$off    = 'fixed' === $type ? min( $amount, $total ) : $total * min( 100, $amount ) / 100;
	return round( $off, wc_get_price_decimals() );
}

/**
 * A product's offer.
 *
 * @param int $product_id Product.
 * @return array See yalla_theme_offer_clean().
 */
function yalla_theme_offer( $product_id ) {
	return yalla_theme_offer_clean( get_post_meta( (int) $product_id, YALLA_THEME_OFFER_META, true ) );
}

/**
 * Does the signed-in student already have every course a product gives?
 *
 * @param int $product_id Product.
 * @return bool
 */
function yalla_theme_offer_owned( $product_id ) {
	$uid = get_current_user_id();
	if ( ! $uid || ! class_exists( '\YallaLMS\Payments\WooCommerce' ) || ! class_exists( '\YallaLMS\Courses\Enrolments' ) ) {
		return false;
	}
	$courses = \YallaLMS\Payments\WooCommerce::courses_of_product( (int) $product_id );
	if ( ! $courses ) {
		return false;
	}
	foreach ( $courses as $cid ) {
		if ( ! \YallaLMS\Courses\Enrolments::is_enrolled( $uid, (int) $cid ) ) {
			return false;
		}
	}
	return true;
}

/**
 * The products of an offer that can be bought now, the product first. Items
 * the student already owns drop out, and with the one-cart rule on, items
 * that can't share a cart with the product do too.
 *
 * @param int $main Product with the offer.
 * @return WC_Product[] Empty when there is nothing to offer.
 */
function yalla_theme_offer_products( $main ) {
	if ( ! yalla_theme_offers_on() ) {
		return array();
	}
	$product = wc_get_product( (int) $main );
	if ( ! $product || ! $product->is_purchasable() || ! $product->is_in_stock() || yalla_theme_offer_owned( $product->get_id() ) ) {
		return array();
	}
	$offer = yalla_theme_offer( $product->get_id() );
	$out   = array( $product );
	$kind  = yalla_theme_product_kind( $product );
	foreach ( $offer['items'] as $pid ) {
		$p = wc_get_product( $pid );
		if ( ! $p || $p->get_id() === $product->get_id() || ! $p->is_purchasable() || ! $p->is_in_stock() || $p->is_type( array( 'variable', 'grouped', 'external' ) ) || yalla_theme_offer_owned( $pid ) ) {
			continue;
		}
		if ( ! yalla_theme_one_cart() && yalla_theme_kinds_clash( $kind, yalla_theme_product_kind( $p ) ) ) {
			continue;
		}
		$out[] = $p;
	}
	return count( $out ) > 1 ? $out : array();
}

/**
 * The "Better together" box.
 *
 * @param int    $main    Product with the offer.
 * @param string $context product | course.
 * @return string HTML ('' when there is no offer).
 */
function yalla_theme_offer_box( $main, $context = 'product' ) {
	$products = yalla_theme_offer_products( $main );
	if ( ! $products ) {
		return '';
	}
	$offer = yalla_theme_offer( $main );
	$total = 0.0;
	foreach ( $products as $p ) {
		$total += (float) wc_get_price_to_display( $p );
	}
	$off   = yalla_theme_offer_discount( $offer['type'], $offer['amount'], $total );
	$title = '' !== $offer['title'] ? $offer['title'] : __( 'Better together', 'yalla' );
	$out   = '<section class="yl-offer yl-card" aria-labelledby="yl-offer-h-' . (int) $main . '" data-yl-offer>';
	$out  .= '<div class="yl-offer-hd"><p class="yl-eb">' . esc_html__( 'Frequently bought together', 'yalla' ) . '</p><h2 class="yl-h3" id="yl-offer-h-' . (int) $main . '">' . esc_html( $title ) . '</h2></div>';
	$out  .= '<ul class="yl-offer-items">';
	foreach ( $products as $i => $p ) {
		$is_course = 'course' === yalla_theme_product_kind( $p );
		$tag       = 0 === $i ? ( 'course' === $context ? __( 'This course', 'yalla' ) : __( 'This item', 'yalla' ) ) : ( $is_course ? __( 'Course', 'yalla' ) : __( 'Product', 'yalla' ) );
		$link      = $p->is_visible() ? $p->get_permalink() : '';
		if ( $is_course && class_exists( '\YallaLMS\Payments\WooCommerce' ) ) {
			$cids = \YallaLMS\Payments\WooCommerce::courses_selling( $p->get_id() );
			$link = $cids ? (string) get_permalink( $cids[0] ) : $link;
		}
		$out .= '<li class="yl-offer-i">' . ( $i ? '<span class="yl-offer-plus" aria-hidden="true">' . yalla_theme_icon( 'plus', 16 ) . '</span>' : '' );
		$out .= '<span class="yl-offer-img">' . wp_kses_post( $p->get_image( 'woocommerce_thumbnail' ) ) . '</span>';
		$out .= '<span class="yl-offer-t"><small>' . esc_html( $tag ) . '</small>' . ( $link && $i ? '<a href="' . esc_url( $link ) . '">' . esc_html( $p->get_name() ) . '</a>' : '<b>' . esc_html( $p->get_name() ) . '</b>' ) . '<span class="yl-offer-p">' . wp_kses_post( wc_price( wc_get_price_to_display( $p ) ) ) . '</span></span></li>';
	}
	$out .= '</ul><div class="yl-offer-sum">';
	if ( $off > 0 ) {
		$out .= '<p class="yl-offer-tot"><span>' . esc_html__( 'Together', 'yalla' ) . '</span><s>' . wp_kses_post( wc_price( $total ) ) . '</s><b>' . wp_kses_post( wc_price( $total - $off ) ) . '</b></p>';
		/* translators: %s: amount saved */
		$out .= '<p class="yl-offer-save">' . wp_kses_post( sprintf( __( 'You save %s', 'yalla' ), wc_price( $off ) ) ) . '</p>';
	} else {
		$out .= '<p class="yl-offer-tot"><span>' . esc_html__( 'Together', 'yalla' ) . '</span><b>' . wp_kses_post( wc_price( $total ) ) . '</b></p>';
	}
	$out .= '<form method="post" action="' . esc_url( add_query_arg( array() ) ) . '" data-yl-offer-form><input type="hidden" name="yl_bundle" value="' . (int) $main . '">' . wp_nonce_field( 'yl_bundle', 'yl_bundle_nonce', false, false ) . '<button class="yl-btn is-cta" type="submit">' . yalla_theme_icon( 'cart-add', 18 ) . '<span>' . esc_html__( 'Add all to cart', 'yalla' ) . '</span></button></form>';
	if ( $off > 0 ) {
		$out .= '<p class="yl-offer-note">' . esc_html__( 'The discount applies while all of them are in your cart.', 'yalla' ) . '</p>';
	}
	$out .= '<p class="yl-offer-msg" role="status" hidden></p></div></section>';
	return $out;
}

/**
 * Product page: the offer under the summary.
 */
function yalla_theme_offer_on_product() {
	global $product;
	if ( $product instanceof WC_Product ) {
		echo yalla_theme_offer_box( $product->get_id(), 'product' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
}
add_action( 'woocommerce_after_single_product_summary', 'yalla_theme_offer_on_product', 5 );

/**
 * Course page: the offer of the product that sells the course.
 *
 * @param int $course_id Course.
 */
function yalla_theme_offer_on_course( $course_id ) {
	if ( ! class_exists( '\YallaLMS\Payments\WooCommerce' ) || ! \YallaLMS\Payments\WooCommerce::selling() ) {
		return;
	}
	$pid = \YallaLMS\Payments\WooCommerce::product_of( (int) $course_id );
	if ( $pid ) {
		echo yalla_theme_offer_box( $pid, 'course' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
}
add_action( 'yalla_theme_course_after_grid', 'yalla_theme_offer_on_course' );

/**
 * Adds every item of an offer that isn't in the cart yet.
 *
 * @param int $main Product with the offer.
 * @return int|false Items added, or false when one could not be added (notices say why).
 */
function yalla_theme_offer_add( $main ) {
	$products = yalla_theme_offer_products( $main );
	if ( ! $products || ! WC()->cart ) {
		wc_add_notice( __( 'This offer is not available any more.', 'yalla' ), 'error' );
		return false;
	}
	$added = 0;
	foreach ( $products as $p ) {
		$parent = $p->get_parent_id();
		$pid    = $parent ? $parent : $p->get_id();
		$vid    = $parent ? $p->get_id() : 0;
		if ( WC()->cart->find_product_in_cart( WC()->cart->generate_cart_id( $pid, $vid, $vid ? wc_get_product_variation_attributes( $vid ) : array() ) ) ) {
			continue;
		}
		if ( ! apply_filters( 'woocommerce_add_to_cart_validation', true, $pid, 1, $vid ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's own filter.
			return false;
		}
		if ( ! WC()->cart->add_to_cart( $pid, 1, $vid, $vid ? wc_get_product_variation_attributes( $vid ) : array() ) ) {
			return false;
		}
		++$added;
	}
	return $added;
}

/**
 * "Add all to cart" without JavaScript: adds the items and opens the cart.
 */
function yalla_theme_offer_post() {
	if ( empty( $_POST['yl_bundle'] ) || ! isset( $_POST['yl_bundle_nonce'] ) || wp_doing_ajax() ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yl_bundle_nonce'] ) ), 'yl_bundle' ) ) {
		return;
	}
	$res = yalla_theme_offer_add( absint( $_POST['yl_bundle'] ) );
	if ( false !== $res ) {
		wc_add_notice( __( 'Added to your cart. The offer is applied in the cart.', 'yalla' ), 'success' );
		wp_safe_redirect( wc_get_cart_url() );
		exit;
	}
}
add_action( 'wp_loaded', 'yalla_theme_offer_post', 21 );

/**
 * "Add all to cart" with JavaScript (?wc-ajax=yl_bundle_add): the cart
 * fragments come back so the mini cart refreshes at once.
 */
function yalla_theme_offer_ajax() {
	$nonce = isset( $_POST['yl_bundle_nonce'] ) ? sanitize_key( wp_unslash( $_POST['yl_bundle_nonce'] ) ) : '';
	if ( ! wp_verify_nonce( $nonce, 'yl_bundle' ) ) {
		wp_send_json( array( 'error' => true, 'message' => __( 'This page is out of date. Reload it and try again.', 'yalla' ) ), 403 ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound
	}
	$res = yalla_theme_offer_add( isset( $_POST['yl_bundle'] ) ? absint( $_POST['yl_bundle'] ) : 0 );
	if ( false === $res ) {
		$msgs = array();
		foreach ( wc_get_notices( 'error' ) as $n ) {
			$msgs[] = wp_strip_all_tags( is_array( $n ) ? $n['notice'] : (string) $n );
		}
		wc_clear_notices();
		wp_send_json(
			array(
				'error'   => true,
				'message' => implode( ' ', $msgs ),
				'cart'    => wc_get_cart_url(),
			)
		);
	}
	WC()->cart->calculate_totals();
	ob_start();
	woocommerce_mini_cart();
	$mini = ob_get_clean();
	wp_send_json(
		array(
			'added'     => (int) $res,
			'message'   => __( 'Added to your cart. The offer is applied in the cart.', 'yalla' ),
			'fragments' => apply_filters( 'woocommerce_add_to_cart_fragments', array( 'div.widget_shopping_cart_content' => '<div class="widget_shopping_cart_content">' . $mini . '</div>' ) ), // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's own filter.
			'cart_hash' => WC()->cart->get_cart_hash(),
		)
	);
}
add_action( 'wc_ajax_yl_bundle_add', 'yalla_theme_offer_ajax' );

/**
 * Offers whose items are all in the cart, and their discounts. Each cart
 * line counts toward one offer only.
 *
 * @param array $lines  Product id => unit price, for the cart's lines.
 * @param array $offers Product id => offer (see yalla_theme_offer_clean()).
 * @return array<int,float> Product with the offer => discount.
 */
function yalla_theme_offer_matches( array $lines, array $offers ) {
	$used = array();
	$out  = array();
	foreach ( $offers as $main => $offer ) {
		$set = array_merge( array( (int) $main ), array_map( 'intval', $offer['items'] ) );
		if ( count( $set ) < 2 || $offer['amount'] <= 0 ) {
			continue;
		}
		$total = 0.0;
		foreach ( $set as $pid ) {
			if ( ! isset( $lines[ $pid ] ) || isset( $used[ $pid ] ) ) {
				continue 2;
			}
			$total += (float) $lines[ $pid ];
		}
		$off = yalla_theme_offer_discount( $offer['type'], $offer['amount'], $total );
		if ( $off > 0 ) {
			$out[ (int) $main ] = $off;
			foreach ( $set as $pid ) {
				$used[ $pid ] = true;
			}
		}
	}
	return $out;
}

/**
 * The discount of each complete offer, as a negative cart fee (classic and
 * block cart and checkout, mini cart).
 *
 * @param WC_Cart $cart Cart.
 */
function yalla_theme_offer_fees( $cart ) {
	if ( ! yalla_theme_offers_on() || ! $cart instanceof WC_Cart ) {
		return;
	}
	$lines  = array();
	$offers = array();
	foreach ( $cart->get_cart() as $item ) {
		$qty  = max( 1, (int) $item['quantity'] );
		$unit = (float) $item['line_subtotal'] / $qty;
		if ( wc_prices_include_tax() ) {
			$unit += (float) $item['line_subtotal_tax'] / $qty;
		}
		foreach ( array_filter( array( (int) $item['variation_id'], (int) $item['product_id'] ) ) as $pid ) {
			$lines[ $pid ] = $unit;
		}
		$main  = (int) $item['product_id'];
		$offer = yalla_theme_offer( $main );
		if ( $offer['items'] && ! isset( $offers[ $main ] ) ) {
			$offers[ $main ] = $offer;
		}
	}
	foreach ( yalla_theme_offer_matches( $lines, $offers ) as $main => $off ) {
		$offer = $offers[ $main ];
		$name  = '' !== $offer['title'] ? $offer['title'] : sprintf( /* translators: %s: product name */ __( 'Better together: %s', 'yalla' ), get_the_title( $main ) );
		$cart->add_fee( $name, -1 * $off, false );
	}
}
add_action( 'woocommerce_cart_calculate_fees', 'yalla_theme_offer_fees' );

/* ------------------------------------------------------------------- admin */

/**
 * Product data › Better together tab.
 *
 * @param array $tabs Tabs.
 * @return array
 */
function yalla_theme_offer_tab( $tabs ) {
	$tabs['yalla_offer'] = array(
		'label'    => __( 'Better together', 'yalla' ),
		'target'   => 'yalla_offer_data',
		'class'    => array(),
		'priority' => 65,
	);
	return $tabs;
}
add_filter( 'woocommerce_product_data_tabs', 'yalla_theme_offer_tab' );

/**
 * The offer's fields.
 */
function yalla_theme_offer_panel() {
	global $post;
	$offer = yalla_theme_offer( $post->ID );
	echo '<div id="yalla_offer_data" class="panel woocommerce_options_panel hidden">';
	if ( ! yalla_theme_offers_on() ) {
		echo '<p class="form-field"><em>' . esc_html__( 'Offers are turned off. Turn on “Better together” offers in Yalla LMS › Settings › Theme & Store, or in Appearance › Customize › Yalla theme › Shop and prices.', 'yalla' ) . '</em></p>';
	}
	echo '<p class="form-field"><label for="yl_offer_items">' . esc_html__( 'Bought together with', 'yalla' ) . '</label>';
	echo '<select class="wc-product-search" multiple="multiple" style="width:50%" id="yl_offer_items" name="yl_offer_items[]" data-placeholder="' . esc_attr__( 'Search for a product or course…', 'yalla' ) . '" data-action="woocommerce_json_search_products_and_variations" data-exclude="' . (int) $post->ID . '" data-limit="' . (int) YALLA_THEME_OFFER_MAX . '">';
	foreach ( $offer['items'] as $pid ) {
		$p = wc_get_product( $pid );
		if ( $p ) {
			echo '<option value="' . (int) $pid . '" selected="selected">' . esc_html( wp_strip_all_tags( $p->get_formatted_name() ) ) . '</option>';
		}
	}
	echo '</select> ' . wc_help_tip( __( 'Up to 3 products or courses shown with this one on its page, with one “Add all to cart” button.', 'yalla' ) ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce's escaped tip.
	woocommerce_wp_select(
		array(
			'id'      => 'yl_offer_type',
			'label'   => __( 'Discount type', 'yalla' ),
			'value'   => $offer['type'],
			'options' => array(
				'percent' => __( 'Percentage of the total', 'yalla' ),
				'fixed'   => sprintf( /* translators: %s: currency symbol */ __( 'Fixed amount (%s)', 'yalla' ), get_woocommerce_currency_symbol() ),
			),
		)
	);
	woocommerce_wp_text_input(
		array(
			'id'                => 'yl_offer_amount',
			'label'             => __( 'Discount', 'yalla' ),
			'value'             => $offer['amount'] > 0 ? wc_format_localized_decimal( $offer['amount'] ) : '',
			'placeholder'       => __( 'No discount', 'yalla' ),
			'data_type'         => 'decimal',
			'desc_tip'          => true,
			'description'       => __( 'Taken off while every item of the offer is in the cart. Leave empty to suggest the items without a discount.', 'yalla' ),
			'custom_attributes' => array( 'min' => '0' ),
		)
	);
	woocommerce_wp_text_input(
		array(
			'id'          => 'yl_offer_title',
			'label'       => __( 'Heading', 'yalla' ),
			'value'       => $offer['title'],
			'placeholder' => __( 'Better together', 'yalla' ),
		)
	);
	echo '</div>';
}
add_action( 'woocommerce_product_data_panels', 'yalla_theme_offer_panel' );

/**
 * Saves the offer with the product.
 *
 * @param WC_Product $product Product.
 */
function yalla_theme_offer_save( $product ) {
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- WooCommerce checked the product form's nonce.
	if ( ! isset( $_POST['yl_offer_type'] ) ) {
		return;
	}
	$items  = isset( $_POST['yl_offer_items'] ) ? array_map( 'absint', (array) wp_unslash( $_POST['yl_offer_items'] ) ) : array();
	$amount = isset( $_POST['yl_offer_amount'] ) ? wc_format_decimal( sanitize_text_field( wp_unslash( $_POST['yl_offer_amount'] ) ) ) : '';
	$offer  = yalla_theme_offer_clean(
		array(
			'items'  => array_diff( $items, array( $product->get_id() ) ),
			'type'   => sanitize_key( wp_unslash( $_POST['yl_offer_type'] ) ),
			'amount' => '' === $amount ? 0 : $amount,
			'title'  => isset( $_POST['yl_offer_title'] ) ? sanitize_text_field( wp_unslash( $_POST['yl_offer_title'] ) ) : '',
		)
	);
	// phpcs:enable WordPress.Security.NonceVerification.Missing
	if ( $offer['items'] ) {
		$product->update_meta_data( YALLA_THEME_OFFER_META, $offer );
	} else {
		$product->delete_meta_data( YALLA_THEME_OFFER_META );
	}
}
add_action( 'woocommerce_admin_process_product_object', 'yalla_theme_offer_save' );

/**
 * Products that carry an offer, for the settings screens.
 *
 * @return int[]
 */
function yalla_theme_offer_product_ids() {
	return array_map(
		'intval',
		get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => array( 'publish', 'private', 'draft' ),
				'posts_per_page' => 200,
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'meta_key'       => YALLA_THEME_OFFER_META, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a short admin list.
			)
		)
	);
}
