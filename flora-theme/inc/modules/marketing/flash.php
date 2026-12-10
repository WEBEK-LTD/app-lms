<?php
/**
 * Flash sales: campaigns that lower prices for a while, through
 * WooCommerce's own price filters (shop, cart, checkout and the Yallapp apps
 * all see the same price), with an optional number of units at that price.
 *
 * Order lines bought at a flash price carry `_yf_flash` (campaign id) and
 * `_yallapp_flash_sale` ("yf-<id>"), the marker the Yallapp plugin reads;
 * lines carrying either count toward the campaign's units sold.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_FLASH_SOLD = 'yf_flash_sold';

/**
 * A campaign with every key, cleaned for use.
 *
 * @param array $c Stored campaign.
 * @return array
 */
function yf_flash_normalize( array $c ) {
	$c = wp_parse_args(
		$c,
		array(
			'id'                => '',
			'kind'              => 'flash',
			'enabled'           => false,
			'name'              => array(),
			'target'            => 'products',
			'products'          => array(),
			'cats'              => array(),
			'discount'          => 'percent',
			'amount'            => 20,
			'start'             => '',
			'end'               => '',
			'limit'             => 0,
			'badge'             => array(),
			'countdown_card'    => true,
			'countdown_product' => true,
			'meter'             => true,
			'band_style'        => 'wine',
			'band_heading'      => array(),
			'band_text'         => array(),
		)
	);
	$c['kind']     = 'flash';
	$c['amount']   = max( 0, (float) $c['amount'] );
	$c['limit']    = max( 0, (int) $c['limit'] );
	$c['products'] = array_values( array_filter( array_map( 'absint', (array) $c['products'] ) ) );
	$c['cats']     = array_values( array_filter( array_map( 'absint', (array) $c['cats'] ) ) );
	if ( 'percent' === $c['discount'] && ( $c['amount'] <= 0 || $c['amount'] >= 100 ) ) {
		$c['enabled'] = false;
	}
	return $c;
}

/**
 * Units sold per campaign.
 *
 * @return array<string,int>
 */
function yf_flash_sold_all() {
	$v = get_option( YF_FLASH_SOLD, array() );
	return is_array( $v ) ? array_map( 'intval', $v ) : array();
}

/**
 * Units sold in one campaign.
 *
 * @param string $id Campaign.
 * @return int
 */
function yf_flash_sold( $id ) {
	$all = yf_flash_sold_all();
	return isset( $all[ $id ] ) ? (int) $all[ $id ] : 0;
}

/**
 * Units left at the flash price (null when unlimited).
 *
 * @param array $c Campaign.
 * @return int|null
 */
function yf_flash_remaining( array $c ) {
	if ( empty( $c['limit'] ) ) {
		return null;
	}
	return max( 0, (int) $c['limit'] - yf_flash_sold( (string) $c['id'] ) );
}

/**
 * Sold-out campaigns read as ended.
 *
 * @param string $status Status.
 * @param array  $item   Item.
 * @return string
 */
function yf_flash_status_filter( $status, $item ) {
	if ( 'live' === $status && 'flash' === ( $item['kind'] ?? '' ) && ! empty( $item['limit'] ) && 0 === yf_flash_remaining( $item ) ) {
		return 'ended';
	}
	return $status;
}
add_filter( 'yf_marketing_status', 'yf_flash_status_filter', 10, 2 );

/**
 * Every campaign, normalised, with status, start/end times and units.
 *
 * @return array<string,array>
 */
function yf_flash_campaigns() {
	$out = array();
	foreach ( yf_marketing_items( 'flash' ) as $id => $c ) {
		$c              = yf_flash_normalize( $c );
		$c['status']    = yf_marketing_status( $c );
		$c['start_ts']  = yf_marketing_ts( $c['start'] );
		$c['end_ts']    = yf_marketing_ts( $c['end'] );
		$c['sold']      = yf_flash_sold( $id );
		$c['remaining'] = yf_flash_remaining( $c );
		$out[ $id ]     = $c;
	}
	return $out;
}

/**
 * The live campaigns and the products of their categories, cached until the
 * next start or end of any campaign (or a day).
 *
 * @return array{sig:string,until:int,active:array,key:string}
 */
function yf_flash_state() {
	static $state = null;
	if ( null !== $state && $state['until'] > time() ) {
		return $state;
	}
	$items  = yf_marketing_items( 'flash' );
	$sold   = yf_flash_sold_all();
	$sig    = md5( (string) wp_json_encode( array( $items, $sold ) ) );
	$cached = get_transient( 'yf_mk_state_flash' );
	if ( is_array( $cached ) && isset( $cached['sig'], $cached['until'] ) && $cached['sig'] === $sig && (int) $cached['until'] > time() ) {
		$state = $cached;
		return $state;
	}
	$now    = time();
	$next   = $now + DAY_IN_SECONDS;
	$active = array();
	foreach ( $items as $id => $c ) {
		$c = yf_flash_normalize( $c );
		foreach ( array( yf_marketing_ts( $c['start'] ), yf_marketing_ts( $c['end'] ) ) as $t ) {
			if ( $t > $now ) {
				$next = min( $next, $t );
			}
		}
		if ( 'live' !== yf_marketing_status( $c, $now ) ) {
			continue;
		}
		$c['_ids'] = array();
		if ( 'categories' === $c['target'] && $c['cats'] ) {
			$ids = get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'fields'           => 'ids',
					'posts_per_page'   => 2000, // phpcs:ignore WordPress.WP.PostsPerPage.posts_per_page_posts_per_page -- a campaign's categories, cached.
					'no_found_rows'    => true,
					'suppress_filters' => true,
					'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- cached until the campaign changes.
						array(
							'taxonomy'         => 'product_cat',
							'field'            => 'term_id',
							'terms'            => $c['cats'],
							'include_children' => true,
						),
					),
				)
			);
			$c['_ids'] = array_fill_keys( array_map( 'intval', $ids ), true );
		}
		$active[ $id ] = $c;
	}
	$state = array(
		'sig'    => $sig,
		'until'  => $next,
		'active' => $active,
		'key'    => md5( $sig . '|' . implode( ',', array_keys( $active ) ) ),
	);
	set_transient( 'yf_mk_state_flash', $state, max( 60, $next - $now ) );
	return $state;
}

/**
 * Does a live campaign cover a product?
 *
 * @param array      $c       Campaign from yf_flash_state().
 * @param WC_Product $product Product or variation.
 * @return bool
 */
function yf_flash_covers( array $c, WC_Product $product ) {
	$pid = yf_marketing_pid( $product );
	if ( yf_marketing_is_gift_only( $pid ) ) {
		return false;
	}
	switch ( $c['target'] ) {
		case 'products':
			return in_array( $pid, $c['products'], true ) || in_array( (int) $product->get_id(), $c['products'], true );
		case 'categories':
			return isset( $c['_ids'][ $pid ] );
		default:
			return true;
	}
}

/**
 * The flash price of a regular price.
 *
 * @param array $c       Campaign.
 * @param float $regular Regular price (base currency).
 * @return float|null Null when the campaign would not lower it.
 */
function yf_flash_price( array $c, $regular ) {
	$regular = (float) $regular;
	if ( $regular <= 0 ) {
		return null;
	}
	$amount = (float) $c['amount'];
	switch ( $c['discount'] ) {
		case 'price':
			$now = $amount;
			break;
		case 'fixed':
			$now = $regular - $amount;
			break;
		default:
			$now = $regular * ( 100 - $amount ) / 100;
	}
	$now = yf_marketing_round( $now );
	return ( $now >= 0 && $now < $regular ) ? $now : null;
}

/**
 * The live campaign that gives a product its lowest price.
 *
 * @param WC_Product $product Product or variation.
 * @return array|null
 */
function yf_flash_campaign_for( WC_Product $product ) {
	static $cache = array();
	$state = yf_flash_state();
	if ( empty( $state['active'] ) ) {
		return null;
	}
	$key = $state['key'] . ':' . $product->get_id();
	if ( array_key_exists( $key, $cache ) ) {
		return $cache[ $key ];
	}
	$regular = (float) $product->get_regular_price( 'edit' );
	$ref     = $regular > 0 ? $regular : 100.0;
	$best    = null;
	$price   = INF;
	foreach ( $state['active'] as $c ) {
		if ( ! yf_flash_covers( $c, $product ) ) {
			continue;
		}
		$p = yf_flash_price( $c, $ref );
		if ( null !== $p && $p < $price ) {
			$price = $p;
			$best  = $c;
		}
	}
	$cache[ $key ] = $best;
	return $best;
}

/**
 * The live campaign of a product (public API).
 *
 * @param WC_Product|int $product Product.
 * @return array|false Campaign (with status, end_ts, remaining) or false.
 */
function yf_flash_sale_active( $product ) {
	$product = $product instanceof WC_Product ? $product : ( function_exists( 'wc_get_product' ) ? wc_get_product( (int) $product ) : null );
	if ( ! $product instanceof WC_Product ) {
		return false;
	}
	$c = yf_flash_campaign_for( $product );
	if ( ! $c && $product->is_type( 'variable' ) ) {
		// A variable product is in a sale when one of its variations is.
		foreach ( $product->get_children() as $vid ) {
			$v = wc_get_product( $vid );
			if ( $v && ( $c = yf_flash_campaign_for( $v ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found
				break;
			}
		}
	}
	if ( ! $c ) {
		return false;
	}
	unset( $c['_ids'] );
	$c['status']    = 'live';
	$c['start_ts']  = yf_marketing_ts( $c['start'] );
	$c['end_ts']    = yf_marketing_ts( $c['end'] );
	$c['sold']      = yf_flash_sold( $c['id'] );
	$c['remaining'] = yf_flash_remaining( $c );
	return $c;
}

/**
 * When a product's flash sale ends.
 *
 * @param WC_Product|int $product Product.
 * @return int Unix time, 0 when none (or open-ended).
 */
function yf_flash_sale_end( $product ) {
	$c = yf_flash_sale_active( $product );
	return $c ? (int) $c['end_ts'] : 0;
}

/**
 * The products of live flash campaigns.
 *
 * @param string|int $campaign_id One campaign, or 0 for every live one.
 * @return int[]
 */
function yf_flash_sale_products( $campaign_id = 0 ) {
	$state = yf_flash_state();
	$ids   = array();
	foreach ( $state['active'] as $id => $c ) {
		if ( $campaign_id && (string) $campaign_id !== (string) $id ) {
			continue;
		}
		switch ( $c['target'] ) {
			case 'products':
				foreach ( $c['products'] as $pid ) {
					$parent = wp_get_post_parent_id( $pid );
					$ids[]  = $parent ? (int) $parent : (int) $pid;
				}
				break;
			case 'categories':
				$ids = array_merge( $ids, array_keys( $c['_ids'] ) );
				break;
			default:
				$ids = array_merge(
					$ids,
					array_map(
						'intval',
						get_posts(
							array(
								'post_type'      => 'product',
								'post_status'    => 'publish',
								'fields'         => 'ids',
								'posts_per_page' => 100,
								'no_found_rows'  => true,
							)
						)
					)
				);
		}
	}
	$ids = array_values( array_unique( array_filter( array_map( 'intval', $ids ) ) ) );
	return array_values(
		array_filter(
			$ids,
			function ( $id ) {
				return 'publish' === get_post_status( $id ) && ! yf_marketing_is_gift_only( $id );
			}
		)
	);
}

/* --------------------------------------------------------- price filters */

/**
 * The flash price as WooCommerce's price and sale price.
 *
 * @param mixed      $price   Price WooCommerce has.
 * @param WC_Product $product Product or variation.
 * @return mixed
 */
function yf_flash_price_filter( $price, $product ) {
	static $busy = false;
	if ( $busy || ! $product instanceof WC_Product ) {
		return $price;
	}
	$busy = true;
	$c    = yf_flash_campaign_for( $product );
	$reg  = $c ? (float) $product->get_regular_price( 'edit' ) : 0.0;
	$busy = false;
	if ( ! $c ) {
		return $price;
	}
	$flash = yf_flash_price( $c, $reg );
	if ( null === $flash ) {
		return $price;
	}
	return ( '' === (string) $price || (float) $price > $flash ) ? (string) $flash : $price;
}
foreach ( array( 'woocommerce_product_get_price', 'woocommerce_product_get_sale_price', 'woocommerce_product_variation_get_price', 'woocommerce_product_variation_get_sale_price', 'woocommerce_variation_prices_price', 'woocommerce_variation_prices_sale_price' ) as $yf_hook ) {
	add_filter( $yf_hook, 'yf_flash_price_filter', 20, 2 );
}
unset( $yf_hook );

/**
 * Variable products' price cache follows the live campaigns.
 *
 * @param array $hash Hash parts.
 * @return array
 */
function yf_flash_variation_hash( $hash ) {
	$state  = yf_flash_state();
	$hash[] = $state['active'] ? 'yf-flash-' . $state['key'] : 'yf-flash-none';
	return $hash;
}
add_filter( 'woocommerce_get_variation_prices_hash', 'yf_flash_variation_hash' );

/**
 * On sale while a campaign has the product.
 *
 * @param bool       $on_sale WooCommerce's answer.
 * @param WC_Product $product Product.
 * @return bool
 */
function yf_flash_on_sale( $on_sale, $product ) {
	if ( $on_sale || ! $product instanceof WC_Product ) {
		return $on_sale;
	}
	$c = yf_flash_campaign_for( $product );
	if ( $c ) {
		return $product->is_type( 'variable' ) || null !== yf_flash_price( $c, (float) $product->get_regular_price( 'edit' ) );
	}
	return $product->is_type( 'variable' ) && false !== yf_flash_sale_active( $product );
}
add_filter( 'woocommerce_product_is_on_sale', 'yf_flash_on_sale', 20, 2 );

/* ----------------------------------------------------------- stock limit */

/**
 * Units of a campaign in the cart.
 *
 * @param string $id Campaign.
 * @return int
 */
function yf_flash_units_in_cart( $id ) {
	$cart  = yf_marketing_cart();
	$units = 0;
	if ( ! $cart ) {
		return 0;
	}
	foreach ( $cart->get_cart() as $item ) {
		if ( empty( $item['yf_gift'] ) && ! empty( $item['data'] ) && $item['data'] instanceof WC_Product ) {
			$c = yf_flash_campaign_for( $item['data'] );
			if ( $c && $c['id'] === $id ) {
				$units += (int) $item['quantity'];
			}
		}
	}
	return $units;
}

/**
 * No more units in the cart than are left at the flash price.
 *
 * @param bool $passed       Valid so far.
 * @param int  $product_id   Product.
 * @param int  $qty          Quantity.
 * @param int  $variation_id Variation.
 * @return bool
 */
function yf_flash_validate_add( $passed, $product_id, $qty, $variation_id = 0 ) {
	if ( ! $passed || yf_marketing_adding() ) {
		return $passed;
	}
	$product = wc_get_product( $variation_id ? $variation_id : $product_id );
	$c       = $product ? yf_flash_campaign_for( $product ) : null;
	if ( ! $c || empty( $c['limit'] ) ) {
		return $passed;
	}
	$left = (int) yf_flash_remaining( $c );
	if ( yf_flash_units_in_cart( $c['id'] ) + (int) $qty > $left ) {
		/* translators: %d: units left */
		wc_add_notice( sprintf( _n( 'Only %d left at the flash sale price.', 'Only %d left at the flash sale price.', $left, 'yalla-flora' ), $left ), 'error' );
		return false;
	}
	return $passed;
}
add_filter( 'woocommerce_add_to_cart_validation', 'yf_flash_validate_add', 20, 4 );

/**
 * Rechecks the units in the cart (quantities changed, others bought meanwhile).
 */
function yf_flash_check_cart() {
	$seen = array();
	foreach ( yf_flash_state()['active'] as $id => $c ) {
		if ( empty( $c['limit'] ) || isset( $seen[ $id ] ) ) {
			continue;
		}
		$seen[ $id ] = true;
		$left        = (int) yf_flash_remaining( $c );
		if ( yf_flash_units_in_cart( $id ) > $left ) {
			/* translators: 1: campaign name, 2: units left */
			wc_add_notice( sprintf( __( '%1$s: only %2$d left at the sale price. Please lower the quantity.', 'yalla-flora' ), yf_marketing_t( $c['name'], __( 'Flash sale', 'yalla-flora' ) ), $left ), 'error' );
		}
	}
}
add_action( 'woocommerce_check_cart_items', 'yf_flash_check_cart' );

/* ------------------------------------------------------------- orders */

/**
 * Marks order lines bought at a flash price.
 *
 * @param WC_Order_Item_Product $item          Line.
 * @param string                $cart_item_key Cart key.
 * @param array                 $values        Cart values.
 */
function yf_flash_mark_line( $item, $cart_item_key, $values ) {
	unset( $cart_item_key );
	$product = $values['data'] ?? null;
	if ( empty( $values['yf_gift'] ) && $product instanceof WC_Product ) {
		$c = yf_flash_campaign_for( $product );
		if ( $c ) {
			$item->add_meta_data( '_yf_flash', $c['id'], true );
			if ( ! $item->get_meta( '_yallapp_flash_sale' ) ) {
				$item->add_meta_data( '_yallapp_flash_sale', 'yf-' . $c['id'], true );
			}
		}
	}
}
add_action( 'woocommerce_checkout_create_order_line_item', 'yf_flash_mark_line', 10, 3 );

/**
 * Counts a paid order's flash units once.
 *
 * @param int $order_id Order.
 */
function yf_flash_count_units( $order_id ) {
	$order = wc_get_order( $order_id );
	if ( ! $order instanceof WC_Order || $order->get_meta( '_yf_flash_counted' ) ) {
		return;
	}
	$add = array();
	foreach ( $order->get_items() as $item ) {
		$id = (string) $item->get_meta( '_yf_flash' );
		if ( '' === $id ) {
			$y = (string) $item->get_meta( '_yallapp_flash_sale' );
			$id = 0 === strpos( $y, 'yf-' ) ? substr( $y, 3 ) : '';
		}
		if ( '' !== $id ) {
			$add[ $id ] = ( $add[ $id ] ?? 0 ) + (int) $item->get_quantity();
		}
	}
	$order->update_meta_data( '_yf_flash_counted', '1' );
	$order->save();
	if ( $add ) {
		$sold = yf_flash_sold_all();
		foreach ( $add as $id => $n ) {
			$sold[ $id ] = ( $sold[ $id ] ?? 0 ) + $n;
		}
		update_option( YF_FLASH_SOLD, $sold, false );
	}
}
add_action( 'woocommerce_order_status_processing', 'yf_flash_count_units' );
add_action( 'woocommerce_order_status_completed', 'yf_flash_count_units' );

/* ------------------------------------------------------------- display */

/**
 * Product page: the countdown and the "left at this price" meter.
 *
 * @param WC_Product|null $product Product.
 */
function yf_flash_product_block( $product = null ) {
	$product = yf_marketing_current_product( $product );
	if ( ! $product ) {
		return;
	}
	$c = yf_flash_sale_active( $product );
	if ( ! $c || ( empty( $c['countdown_product'] ) && empty( $c['meter'] ) ) ) {
		return;
	}
	yf_part(
		'marketing/flash-product',
		array(
			'campaign' => $c,
			'product'  => $product,
		)
	);
}
add_action( 'yf_product_after_price', 'yf_flash_product_block', 10 );

/**
 * Product card: the flash ribbon.
 *
 * @param WC_Product $product Product.
 */
function yf_flash_card_badge( $product = null ) {
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$c = yf_flash_sale_active( $product );
	if ( ! $c ) {
		return;
	}
	$text = yf_marketing_t( $c['badge'], yf_marketing_discount_text( $c['discount'], $c['amount'] ) );
	if ( 'price' === $c['discount'] && '' === yf_pick( $c['badge'] ) ) {
		$text = __( 'Flash sale', 'yalla-flora' );
	}
	echo '<span class="yf-ribbon yf-ribbon--sale yf-ribbon--flash" data-yf-flash="' . esc_attr( $c['id'] ) . '">' . esc_html( $text ) . '</span>';
}
add_action( 'yf_product_card_badges', 'yf_flash_card_badge', 5 );

/**
 * Product card: a small countdown under the price.
 *
 * @param WC_Product $product Product.
 */
function yf_flash_card_countdown( $product = null ) {
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$c = yf_flash_sale_active( $product );
	if ( ! $c || empty( $c['countdown_card'] ) || ! $c['end_ts'] || $c['end_ts'] - time() > 7 * DAY_IN_SECONDS ) {
		return;
	}
	yf_part(
		'marketing/countdown',
		array(
			'end'   => $c['end_ts'],
			'size'  => 'sm',
			'label' => __( 'Ends in', 'yalla-flora' ),
		)
	);
}
add_action( 'yf_product_card_after_price', 'yf_flash_card_countdown', 10 );

/**
 * A product in a flash sale is "on sale" for WooCommerce too: drop the
 * shop's own sale ribbon so the card shows one discount, the flash one.
 *
 * @param array      $ribbons [ [type, label], … ].
 * @param WC_Product $product Product.
 * @return array
 */
function yf_flash_card_ribbons( $ribbons, $product ) {
	if ( $product instanceof WC_Product && yf_flash_sale_active( $product ) ) {
		$ribbons = array_values(
			array_filter(
				(array) $ribbons,
				function ( $r ) {
					return ! isset( $r[0] ) || 'sale' !== $r[0];
				}
			)
		);
	}
	return $ribbons;
}
add_filter( 'yf_product_ribbons', 'yf_flash_card_ribbons', 10, 2 );
