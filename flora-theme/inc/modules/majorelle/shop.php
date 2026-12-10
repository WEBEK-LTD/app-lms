<?php
/**
 * Majorelle: shop helpers (product queries for sections, the category
 * landing, the card message preview on the product page).
 *
 * The product card itself is template-parts/majorelle/product/card.php: it
 * replaces the shop module's card everywhere yf_product_card() is used.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Product IDs for a section source.
 *
 * @param mixed $source 'best' | 'new' | 'sale' | array( 'cat' => slug ) | array( 'tag' => slug ) | array( 'slugs' => list ).
 * @param int   $limit  How many.
 * @return int[]
 */
function yf_mj_product_ids( $source, $limit = 8 ) {
	if ( ! yf_wc() ) {
		return array();
	}
	$limit = max( 1, min( 48, (int) $limit ) );
	$args  = array(
		'post_type'        => 'product',
		'post_status'      => 'publish',
		'posts_per_page'   => $limit,
		'fields'           => 'ids',
		'no_found_rows'    => true,
		'suppress_filters' => false,
		'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
			array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => array( 'exclude-from-catalog' ),
				'operator' => 'NOT IN',
			),
		),
	);
	if ( is_array( $source ) && ! empty( $source['slugs'] ) ) {
		$ids = array();
		foreach ( (array) $source['slugs'] as $slug ) {
			$id = yf_mj_post_id( 'product', (string) $slug );
			if ( $id ) {
				$ids[] = $id;
			}
		}
		return array_slice( $ids, 0, $limit );
	}
	if ( is_array( $source ) && ( ! empty( $source['cat'] ) || ! empty( $source['tag'] ) ) ) {
		$tax                 = ! empty( $source['cat'] ) ? 'product_cat' : 'product_tag';
		$t                   = yf_mj_term( (string) ( $source['cat'] ?? $source['tag'] ), $tax );
		$args['tax_query'][] = array(
			'taxonomy' => $tax,
			'terms'    => $t ? array( $t->term_id ) : array( 0 ),
		);
		$args['meta_key']    = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
		$args['orderby']     = array(
			'menu_order'     => 'ASC',
			'meta_value_num' => 'DESC',
		);
	} elseif ( 'new' === $source ) {
		$args['orderby'] = 'date';
		$args['order']   = 'DESC';
	} elseif ( 'sale' === $source ) {
		$ids = array_map( 'intval', wc_get_product_ids_on_sale() );
		if ( ! $ids ) {
			return array();
		}
		$args['post__in'] = $ids;
	} else { // Best sellers: the "best-sellers" category when there is one, else sales.
		$t = yf_mj_term( 'best-sellers' );
		if ( $t && $t->count ) {
			$args['tax_query'][] = array(
				'taxonomy' => 'product_cat',
				'terms'    => array( $t->term_id ),
			);
			$args['orderby']     = 'menu_order date';
			$args['order']       = 'ASC';
		} else {
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			$args['orderby']  = 'meta_value_num';
		}
	}
	$q = new WP_Query( $args );
	return array_map( 'intval', $q->posts );
}

/**
 * The cards of some products.
 *
 * @param int[] $ids  Products.
 * @param array $args Card arguments.
 * @return string <li> items.
 */
function yf_mj_cards( array $ids, array $args = array() ) {
	$out = '';
	foreach ( $ids as $i => $id ) {
		if ( function_exists( 'yf_product_card' ) ) {
			$out .= '<li class="mj-grid__item">' . yf_product_card( $id, array_merge( array( 'lazy' => $i > 3 ), $args ) ) . '</li>';
		}
	}
	return $out;
}

/**
 * The text of a price "from" for a product, in plain words (for alt and
 * rails).
 *
 * @param WC_Product $p Product.
 * @return string HTML.
 */
function yf_mj_price( $p ) {
	if ( function_exists( 'yf_shop_price_html' ) ) {
		return (string) yf_shop_price_html( $p );
	}
	return (string) $p->get_price_html();
}

/**
 * The description has its own spread on the Majorelle product page.
 *
 * @param array $items Accordions.
 * @return array
 */
function yf_mj_accordions( $items ) {
	if ( yf_mj_active() ) {
		unset( $items['description'] );
	}
	return $items;
}
add_filter( 'yf_product_accordions', 'yf_mj_accordions' );

/**
 * The card on the product page: write the message now and see it on the
 * card as it will be written. It travels with the piece in the basket and
 * fills the card step of the checkout.
 */
function yf_mj_card_field() {
	if ( ! yf_mj_active() || ! yf_on( 'delivery.card' ) || ! is_product() ) {
		return;
	}
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	$max  = function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : (int) yf_opt( 'delivery.card_max', 250 );
	$ph   = __( 'Your words, written by hand in ink…', 'yalla-flora' );
	?>
	<details class="mj-cardmsg" data-mj-card data-max="<?php echo (int) $max; ?>">
		<summary class="mj-cardmsg__sum"><span class="mj-cardmsg__k"><?php esc_html_e( 'Write the card now', 'yalla-flora' ); ?></span><span class="mj-cardmsg__free"><?php esc_html_e( 'Free, written by hand', 'yalla-flora' ); ?></span></summary>
		<div class="mj-cardmsg__in">
			<div class="mj-cardmsg__card" aria-hidden="true">
				<span class="mj-cardmsg__orn"><?php echo yf_mj_ornament( 'khatam' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
				<p class="mj-cardmsg__out is-ph" data-mj-card-out data-ph="<?php echo esc_attr( $ph ); ?>"><?php echo esc_html( $ph ); ?></p>
			</div>
			<label class="mj-cardmsg__label" for="yf_mj_card"><?php esc_html_e( 'Your message', 'yalla-flora' ); ?> <span>(<span data-mj-card-left><?php echo (int) $max; ?></span>)</span></label>
			<textarea class="mj-input" id="yf_mj_card" name="yf_mj_card" rows="3" maxlength="<?php echo (int) $max; ?>"></textarea>
			<p class="mj-cardmsg__note"><?php esc_html_e( 'You can change it, sign it or leave it anonymous at the checkout.', 'yalla-flora' ); ?></p>
		</div>
	</details>
	<?php
}
add_action( 'woocommerce_before_add_to_cart_button', 'yf_mj_card_field', 8 );

/**
 * Keeps the card message with the piece in the basket.
 *
 * @param array $data Cart item data.
 * @return array
 */
function yf_mj_card_cart_data( $data ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce's add-to-cart request.
	$msg = isset( $_POST['yf_mj_card'] ) ? sanitize_textarea_field( wp_unslash( $_POST['yf_mj_card'] ) ) : '';
	$msg = trim( $msg );
	if ( '' !== $msg ) {
		$max                = function_exists( 'yf_delivery_card_max' ) ? (int) yf_delivery_card_max() : 250;
		$data['yf_mj_card'] = mb_substr( $msg, 0, max( 20, $max ) );
	}
	return $data;
}
add_filter( 'woocommerce_add_cart_item_data', 'yf_mj_card_cart_data' );

/**
 * Shows the card message under the piece in the basket.
 *
 * @param array $meta Item data shown.
 * @param array $item Cart item.
 * @return array
 */
function yf_mj_card_item_data( $meta, $item ) {
	if ( ! empty( $item['yf_mj_card'] ) ) {
		$meta[] = array(
			'key'   => __( 'Card', 'yalla-flora' ),
			'value' => wp_trim_words( (string) $item['yf_mj_card'], 12 ),
		);
	}
	return $meta;
}
add_filter( 'woocommerce_get_item_data', 'yf_mj_card_item_data', 10, 2 );

/**
 * The checkout's card step starts from the message written on the product.
 */
function yf_mj_card_prefill() {
	if ( ! function_exists( 'is_checkout' ) || ! is_checkout() || ! WC()->cart ) {
		return;
	}
	$msg = '';
	foreach ( WC()->cart->get_cart() as $item ) {
		if ( ! empty( $item['yf_mj_card'] ) ) {
			$msg = (string) $item['yf_mj_card'];
			break;
		}
	}
	if ( '' === $msg ) {
		return;
	}
	echo '<script>(function(){var m=' . wp_json_encode( $msg ) . ';function f(){var t=document.getElementById("yf_gift_message");if(t&&!t.value){t.value=m;t.dispatchEvent(new Event("input",{bubbles:true}));}}if(document.readyState!=="loading"){f();}else{document.addEventListener("DOMContentLoaded",f);}})();</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON-encoded.
}
add_action( 'wp_footer', 'yf_mj_card_prefill', 30 );

/**
 * The thank-you page carries an empty stage for the template's celebration
 * (mechanics in majorelle.js: [data-mj-celebrate] gets is-on and fires
 * "mj:order-placed"). Nothing visible until a stylesheet draws it.
 *
 * @param int $order_id Order.
 */
function yf_mj_thankyou_stage( $order_id ) {
	if ( ! yf_mj_active() ) {
		return;
	}
	$order = $order_id ? wc_get_order( $order_id ) : null;
	echo '<div class="mj-celebrate" data-mj-celebrate data-order="' . esc_attr( $order ? $order->get_order_number() : '' ) . '" aria-hidden="true"></div>';
}
add_action( 'woocommerce_before_thankyou', 'yf_mj_thankyou_stage', 5 );
