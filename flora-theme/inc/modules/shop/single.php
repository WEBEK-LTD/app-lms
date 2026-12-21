<?php
/**
 * Product page: the summary in the order of the contract (docs/ARCHITECTURE.md),
 * swatches for variations, Buy now, the sticky bar on phones, accordions,
 * "Pairs well with", reviews and recently viewed.
 *
 * Summary order (woocommerce_single_product_summary priorities):
 *   3 eyebrow (category) · 5 title · 6 yf_product_after_title · 8 rating
 *   10 price · 11 yf_product_after_price · 20 short description · 21 stems
 *   30 add to cart (yf_product_before_add_to_cart inside the form, before the button;
 *      yf_product_after_add_to_cart after the form) · 35 yf_product_trust · 45 accordions · 50 sharing
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Rearranges WooCommerce's product page hooks.
 */
function yf_shop_single_hooks() {
	if ( ! is_product() ) {
		return;
	}
	remove_action( 'woocommerce_before_single_product_summary', 'woocommerce_show_product_sale_flash', 10 );
	remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_rating', 10 );
	remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_meta', 40 );
	remove_action( 'woocommerce_after_single_product_summary', 'woocommerce_output_product_data_tabs', 10 );
	remove_action( 'woocommerce_after_single_product_summary', 'woocommerce_upsell_display', 15 );
	remove_action( 'woocommerce_after_single_product_summary', 'woocommerce_output_related_products', 20 );
	remove_action( 'woocommerce_product_thumbnails', 'woocommerce_show_product_thumbnails', 20 );

	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_eyebrow', 3 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_after_title', 6 );
	add_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_rating', 8 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_after_price', 11 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_stems', 21 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_after_cart_fallback', 32 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_trust', 35 );
	add_action( 'woocommerce_single_product_summary', 'yf_shop_single_accordions', 45 );

	add_action( 'woocommerce_after_single_product_summary', 'yf_shop_single_pairs', 15 );
	add_action( 'woocommerce_after_single_product_summary', 'yf_shop_single_reviews', 25 );
	add_action( 'woocommerce_after_single_product_summary', 'yf_shop_single_recent', 30 );
	add_action( 'wp_footer', 'yf_shop_sticky_bar', 5 );
}
add_action( 'wp', 'yf_shop_single_hooks', 20 );

/**
 * The product of the template being drawn.
 *
 * @return WC_Product|null
 */
function yf_shop_current_product() {
	global $product;
	return $product instanceof WC_Product ? $product : null;
}

/**
 * The category above the name.
 */
function yf_shop_single_eyebrow() {
	$p = yf_shop_current_product();
	if ( ! $p ) {
		return;
	}
	$cats = wc_get_product_terms( $p->get_id(), 'product_cat', array( 'orderby' => 'parent', 'order' => 'DESC' ) );
	if ( $cats ) {
		$link = get_term_link( $cats[0] );
		echo '<p class="yf-eyebrow yf-product__eyebrow">' . ( is_wp_error( $link ) ? esc_html( $cats[0]->name ) : '<a href="' . esc_url( $link ) . '">' . esc_html( $cats[0]->name ) . '</a>' ) . '</p>';
	}
}

/**
 * Hook: after the product name.
 */
function yf_shop_single_after_title() {
	$p = yf_shop_current_product();
	if ( $p ) {
		/**
		 * After the product name on the product page.
		 *
		 * @param WC_Product $product Product.
		 */
		do_action( 'yf_product_after_title', $p );
	}
}

/**
 * Hook: after the price (flash sale countdown, offers).
 */
function yf_shop_single_after_price() {
	$p = yf_shop_current_product();
	if ( $p ) {
		/**
		 * After the price on the product page (flash sale countdown, offers).
		 *
		 * @param WC_Product $product Product.
		 */
		do_action( 'yf_product_after_price', $p );
	}
}

/**
 * The stems line under the short description.
 */
function yf_shop_single_stems() {
	$p = yf_shop_current_product();
	if ( ! $p ) {
		return;
	}
	// The short description is printed just above: repeat nothing from it.
	$own  = '' !== yf_shop_meta_t( $p->get_id(), 'stems' ) || '' !== $p->get_attribute( 'pa_stems' ) || '' !== $p->get_attribute( 'stems' );
	$line = $own || ! $p->get_short_description() ? yf_shop_stems( $p ) : '';
	if ( '' !== $line ) {
		echo '<p class="yf-product__stems">' . yf_shop_icon( 'flower', 18 ) . '<span>' . esc_html( $line ) . '</span></p>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
}

/**
 * Products whose before/after add-to-cart hooks already ran.
 *
 * @param string   $which before | after.
 * @param int|null $id    Product id to mark; null reads.
 * @return array
 */
function yf_shop_cart_hooks_done( $which, $id = null ) {
	static $done = array(
		'before' => array(),
		'after'  => array(),
	);
	if ( null !== $id ) {
		$done[ $which ][ (int) $id ] = true;
	}
	return $done[ $which ];
}

/**
 * Hook: inside the add-to-cart form, before the button (gift add-ons post with the form).
 */
function yf_shop_before_add_to_cart() {
	$p = yf_shop_current_product();
	if ( ! $p || isset( yf_shop_cart_hooks_done( 'before' )[ $p->get_id() ] ) ) {
		return;
	}
	yf_shop_cart_hooks_done( 'before', $p->get_id() );
	echo '<div class="yf-product__extras">';
	/**
	 * Inside the add-to-cart form, before the quantity and the button
	 * (gift add-ons: their fields post with the form).
	 *
	 * @param WC_Product $product Product.
	 */
	do_action( 'yf_product_before_add_to_cart', $p );
	echo '</div>';
}
add_action( 'woocommerce_before_add_to_cart_button', 'yf_shop_before_add_to_cart', 5 );

/**
 * Hook: after the add-to-cart form (delivery promise, free gift notice).
 */
function yf_shop_after_add_to_cart() {
	$p = yf_shop_current_product();
	if ( ! $p || isset( yf_shop_cart_hooks_done( 'after' )[ $p->get_id() ] ) ) {
		return;
	}
	yf_shop_cart_hooks_done( 'after', $p->get_id() );
	/**
	 * After the add-to-cart form (delivery promise, free gift notice).
	 *
	 * @param WC_Product $product Product.
	 */
	do_action( 'yf_product_after_add_to_cart', $p );
}
add_action( 'woocommerce_after_add_to_cart_form', 'yf_shop_after_add_to_cart', 5 );

/**
 * Products without a form (out of stock, catalogue mode) still get the after hook.
 */
function yf_shop_single_after_cart_fallback() {
	yf_shop_after_add_to_cart();
}

/**
 * Hook: trust notes, with the theme's own three lines first.
 */
function yf_shop_single_trust() {
	$p = yf_shop_current_product();
	if ( ! $p ) {
		return;
	}
	echo '<div class="yf-product__trust">';
	/**
	 * Trust notes on the product page.
	 *
	 * @param WC_Product $product Product.
	 */
	do_action( 'yf_product_trust', $p );
	echo '</div>';
}

/**
 * The theme's trust lines.
 *
 * @param WC_Product $product Product.
 */
function yf_shop_trust_lines( $product ) {
	$store = (string) yf_opt_t( 'store.name', get_bloginfo( 'name' ) );
	$items = array(
		array( 'flower', __( 'Hand-tied the morning it leaves the atelier', 'yalla-flora' ) ),
		array( 'truck', __( 'Delivered by our own couriers, never in a box van', 'yalla-flora' ) ),
		array( 'lock', __( 'Secure payment, a handwritten card on request', 'yalla-flora' ) ),
	);
	/**
	 * Filters the trust lines on the product page.
	 *
	 * @param array      $items   [ [icon, text], … ].
	 * @param WC_Product $product Product.
	 * @param string     $store   Shop name.
	 */
	$items = (array) apply_filters( 'yf_product_trust_items', $items, $product, $store );
	if ( ! $items ) {
		return;
	}
	echo '<ul class="yf-trust">';
	foreach ( $items as $it ) {
		echo '<li>' . yf_shop_icon( (string) $it[0], 18 ) . '<span>' . esc_html( (string) $it[1] ) . '</span></li>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '</ul>';
}
add_action( 'yf_product_trust', 'yf_shop_trust_lines', 20 );

/**
 * The accordions: description, what's inside, care, delivery & returns, other tabs.
 */
function yf_shop_single_accordions() {
	$p = yf_shop_current_product();
	if ( $p ) {
		yf_part( 'product/accordions', array( 'product' => $p ) );
	}
}

/**
 * The accordion items of a product.
 *
 * @param WC_Product $product Product.
 * @return array id => [ title, html ].
 */
function yf_shop_accordion_items( $product ) {
	$id    = $product->get_id();
	$items = array();

	// The visitor's language (falls back to the original): the raw post_content is the main language's.
	$content = function_exists( 'yf_tr_post' ) ? yf_tr_post( $id, 'content' ) : get_post_field( 'post_content', $id );
	if ( '' !== trim( wp_strip_all_tags( (string) $content ) ) ) {
		$items['description'] = array( __( 'Description', 'yalla-flora' ), apply_filters( 'the_content', $content ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core hook.
	}

	$inside = yf_shop_meta_t( $id, 'inside' );
	if ( '' !== trim( $inside ) ) {
		$list = '';
		foreach ( preg_split( '/\R+/u', trim( $inside ) ) as $line ) {
			if ( '' !== trim( $line ) ) {
				$list .= '<li>' . esc_html( trim( $line ) ) . '</li>';
			}
		}
		$items['inside'] = array( __( 'What’s inside', 'yalla-flora' ), '<ul class="yf-inside">' . $list . '</ul>' );
	} elseif ( $product->has_attributes() || $product->has_weight() || $product->has_dimensions() ) {
		ob_start();
		wc_display_product_attributes( $product );
		$items['inside'] = array( __( 'What’s inside', 'yalla-flora' ), (string) ob_get_clean() );
	}

	$care = yf_shop_meta_t( $id, 'care' );
	if ( '' === trim( $care ) ) {
		$care = (string) yf_opt_t( 'shop.care_text', '' );
	}
	if ( '' !== trim( $care ) ) {
		$items['care'] = array( __( 'Care guide', 'yalla-flora' ), yf_shop_paragraphs( $care ) );
	}

	$delivery = (string) yf_opt_t( 'shop.delivery_text', '' );
	if ( '' !== trim( $delivery ) ) {
		$items['delivery'] = array( __( 'Delivery & returns', 'yalla-flora' ), yf_shop_paragraphs( $delivery ) );
	}

	// Tabs added by plugins.
	$tabs = (array) apply_filters( 'woocommerce_product_tabs', array() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
	foreach ( $tabs as $key => $tab ) {
		if ( in_array( $key, array( 'description', 'additional_information', 'reviews' ), true ) || empty( $tab['callback'] ) || ! is_callable( $tab['callback'] ) ) {
			continue;
		}
		ob_start();
		call_user_func( $tab['callback'], $key, $tab );
		$html = (string) ob_get_clean();
		if ( '' !== trim( $html ) ) {
			$items[ 'tab-' . sanitize_key( $key ) ] = array( wp_strip_all_tags( (string) ( isset( $tab['title'] ) ? $tab['title'] : $key ) ), $html );
		}
	}

	/**
	 * Filters the accordions of the product page.
	 *
	 * @param array      $items   id => [ title, html ].
	 * @param WC_Product $product Product.
	 */
	return (array) apply_filters( 'yf_product_accordions', $items, $product );
}

/**
 * "Pairs well with": up-sells, cross-sells, then products of the same category.
 */
function yf_shop_single_pairs() {
	$p = yf_shop_current_product();
	if ( ! $p || ! yf_opt( 'shop.pairs', true ) ) {
		return;
	}
	$ids = array_merge( $p->get_upsell_ids(), $p->get_cross_sell_ids() );
	$ids = array_values( array_diff( array_unique( array_map( 'absint', $ids ) ), array( $p->get_id() ) ) );
	if ( count( $ids ) < 4 ) {
		$ids = array_values( array_unique( array_merge( $ids, wc_get_related_products( $p->get_id(), 8, $ids ) ) ) );
	}
	$ids  = array_slice( $ids, 0, 10 );
	$grid = $ids ? yf_product_grid(
		$ids,
		array(
			'carousel' => true,
			'context'  => 'pairs',
			'label'    => __( 'Pairs well with', 'yalla-flora' ),
		)
	) : '';
	if ( '' === $grid ) {
		return;
	}
	?>
	<section class="yf-section yf-pairs" aria-labelledby="yf-pairs-title">
		<div class="yf-wrap">
			<div class="yf-pairs__head">
				<p class="yf-eyebrow"><?php esc_html_e( 'Add a little more', 'yalla-flora' ); ?></p>
				<h2 class="yf-h2" id="yf-pairs-title"><?php echo yf_accent( __( 'Pairs well {with}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></h2>
			</div>
			<?php echo $grid; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card templates escape. ?>
		</div>
	</section>
	<?php
}

/**
 * Reviews in their own section.
 */
function yf_shop_single_reviews() {
	$p = yf_shop_current_product();
	if ( ! $p || ! wc_reviews_enabled() || ( ! comments_open() && ! $p->get_review_count() ) ) {
		return;
	}
	?>
	<section class="yf-section yf-section--paper2 yf-reviews" id="reviews-section" aria-label="<?php esc_attr_e( 'Reviews', 'yalla-flora' ); ?>">
		<div class="yf-wrap yf-wrap--narrow">
			<?php comments_template(); ?>
		</div>
	</section>
	<?php
}

/**
 * Recently viewed: filled from the visitor's cookie by shop.js (works with page caching).
 */
function yf_shop_single_recent() {
	$p = yf_shop_current_product();
	if ( ! $p || ! yf_opt( 'shop.recent', true ) ) {
		return;
	}
	?>
	<section class="yf-section yf-recent" data-yf-recent data-exclude="<?php echo (int) $p->get_id(); ?>" aria-labelledby="yf-recent-title" hidden>
		<div class="yf-wrap">
			<div class="yf-pairs__head">
				<p class="yf-eyebrow"><?php esc_html_e( 'Your browsing', 'yalla-flora' ); ?></p>
				<h2 class="yf-h2" id="yf-recent-title"><?php echo yf_accent( __( 'Recently {viewed}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></h2>
			</div>
			<div data-yf-recent-list></div>
		</div>
	</section>
	<?php
}

/**
 * The sticky add-to-basket bar on phones.
 */
function yf_shop_sticky_bar() {
	if ( ! is_product() || ! yf_opt( 'shop.sticky_bar', true ) || yf_shop_catalog_mode() ) {
		return;
	}
	$p = wc_get_product( get_queried_object_id() );
	if ( ! $p || ! $p->is_purchasable() || ! $p->is_in_stock() || ! in_array( $p->get_type(), array( 'simple', 'variable' ), true ) ) {
		return;
	}
	yf_part( 'product/sticky-bar', array( 'product' => $p ) );
}

/* ---------------------------------------------------------------- buy now */

/**
 * "Buy now" next to the add-to-cart button.
 */
function yf_shop_buy_now_button() {
	$p = yf_shop_current_product();
	if ( ! $p || ! yf_opt( 'shop.buy_now', true ) || yf_shop_catalog_mode() || ! in_array( $p->get_type(), array( 'simple', 'variable' ), true ) ) {
		return;
	}
	$action = add_query_arg( 'yf_buy_now', '1', $p->get_permalink() );
	echo '<button type="submit" name="add-to-cart" value="' . (int) $p->get_id() . '" formaction="' . esc_url( $action ) . '" class="yf-btn yf-btn--dark yf-buy-now">' . esc_html__( 'Buy now', 'yalla-flora' ) . '</button>';
}
add_action( 'woocommerce_after_add_to_cart_button', 'yf_shop_buy_now_button', 5 );

/**
 * "Buy now" goes straight to the checkout.
 *
 * @param string|false $url Redirect.
 * @return string|false
 */
function yf_shop_buy_now_redirect( $url ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- WooCommerce's own add-to-cart request.
	if ( isset( $_REQUEST['yf_buy_now'] ) && 0 === wc_notice_count( 'error' ) ) {
		return wc_get_checkout_url();
	}
	return $url;
}
add_filter( 'woocommerce_add_to_cart_redirect', 'yf_shop_buy_now_redirect', 20 );

/**
 * No "added to your basket" notice on the checkout after "Buy now".
 *
 * @param string $message Message.
 * @return string
 */
function yf_shop_buy_now_message( $message ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	return isset( $_REQUEST['yf_buy_now'] ) ? '' : $message;
}
add_filter( 'wc_add_to_cart_message_html', 'yf_shop_buy_now_message', 20 );

/* --------------------------------------------------------------- swatches */

/**
 * Variation attributes with up to six values become buttons (with the
 * variation's photo when it has its own). The select stays, hidden, for the form.
 *
 * @param string $html Select markup.
 * @param array  $args wc_dropdown_variation_attribute_options() arguments.
 * @return string
 */
function yf_shop_swatches( $html, $args ) {
	$product   = isset( $args['product'] ) ? $args['product'] : null;
	$attribute = isset( $args['attribute'] ) ? (string) $args['attribute'] : '';
	$options   = isset( $args['options'] ) ? (array) $args['options'] : array();
	if ( ! $product instanceof WC_Product_Variable || '' === $attribute ) {
		return $html;
	}
	if ( ! $options ) {
		$attrs   = $product->get_variation_attributes();
		$options = isset( $attrs[ $attribute ] ) ? (array) $attrs[ $attribute ] : array();
	}
	/**
	 * The most values an attribute may have to be shown as buttons.
	 *
	 * @param int $max Max.
	 */
	if ( ! $options || count( $options ) > (int) apply_filters( 'yf_swatches_max', 6 ) ) {
		return $html;
	}
	$name     = ! empty( $args['name'] ) ? (string) $args['name'] : 'attribute_' . sanitize_title( $attribute );
	$selected = isset( $args['selected'] ) ? (string) $args['selected'] : '';

	// Values and labels, as WooCommerce lists them.
	$values = array();
	if ( taxonomy_exists( $attribute ) ) {
		foreach ( wc_get_product_terms( $product->get_id(), $attribute, array( 'fields' => 'all' ) ) as $term ) {
			if ( in_array( $term->slug, $options, true ) ) {
				$values[ $term->slug ] = apply_filters( 'woocommerce_variation_option_name', $term->name, $term, $attribute, $product ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			}
		}
	} else {
		foreach ( $options as $o ) {
			$values[ $o ] = apply_filters( 'woocommerce_variation_option_name', $o, null, $attribute, $product ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		}
	}
	if ( ! $values ) {
		return $html;
	}

	// Photos and prices of the variations behind each value.
	static $vars_cache = array();
	$pid = $product->get_id();
	if ( ! isset( $vars_cache[ $pid ] ) ) {
		$vars_cache[ $pid ] = $product->get_available_variations();
	}
	$vars       = is_array( $vars_cache[ $pid ] ) ? $vars_cache[ $pid ] : array();
	$single     = 1 === count( $product->get_variation_attributes() );
	$parent_img = (int) $product->get_image_id();
	$images     = array();
	$prices     = array();
	foreach ( $vars as $v ) {
		$val = isset( $v['attributes'][ $name ] ) ? (string) $v['attributes'][ $name ] : '';
		if ( '' === $val ) {
			continue;
		}
		if ( ! empty( $v['image_id'] ) && (int) $v['image_id'] !== $parent_img && ! isset( $images[ $val ] ) ) {
			$images[ $val ] = (int) $v['image_id'];
		}
		if ( $single && ! yf_shop_catalog_mode() && isset( $v['display_price'] ) && ! isset( $prices[ $val ] ) ) {
			$prices[ $val ] = wc_price( $v['display_price'] );
		}
	}
	$with_img = count( $images ) === count( $values );

	$out = '<div class="yf-swatches' . ( $with_img ? ' yf-swatches--img' : '' ) . '" data-yf-swatches="' . esc_attr( $name ) . '">';
	foreach ( $values as $val => $label ) {
		$on   = (string) $val === $selected;
		$out .= '<button type="button" class="yf-swatch' . ( $on ? ' is-on' : '' ) . '" data-value="' . esc_attr( $val ) . '" aria-pressed="' . ( $on ? 'true' : 'false' ) . '">';
		if ( $with_img ) {
			$out .= '<span class="yf-swatch__img">' . wp_get_attachment_image( $images[ $val ], 'woocommerce_gallery_thumbnail', false, array( 'alt' => '' ) ) . '</span>';
		}
		$out .= '<span class="yf-swatch__label">' . esc_html( $label ) . '</span>';
		if ( isset( $prices[ $val ] ) ) {
			$out .= '<span class="yf-swatch__price">' . wp_kses_post( $prices[ $val ] ) . '</span>';
		}
		$out .= '</button>';
	}
	$out .= '</div>';

	$html = preg_replace( '/<select\b/', '<select tabindex="-1" aria-hidden="true"', $html, 1 );
	return '<div class="yf-swatched">' . $html . $out . '</div>';
}
add_filter( 'woocommerce_dropdown_variation_attribute_options_html', 'yf_shop_swatches', 20, 2 );
