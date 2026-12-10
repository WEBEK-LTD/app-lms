<?php
/**
 * Basket: the header button, the mini cart drawer, WooCommerce's cart
 * fragments without jQuery, add to cart without leaving the page, and the
 * cart page hooks.
 *
 * Front-end calls (shop.js), all through WooCommerce's own wc-ajax endpoints so
 * sessions and hooks behave as on a normal request:
 *   ?wc-ajax=get_refreshed_fragments   fragments (count, drawer)
 *   ?wc-ajax=add_to_cart               quick add of a simple product
 *   ?wc-ajax=get_refreshed_fragments + the product form + yf_atc=1
 *                                      the product page form (variations, add-ons)
 *   ?wc-ajax=yf_cart_qty               quantity or removal from the drawer (nonce in the drawer)
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Number of items in the basket.
 *
 * @return int
 */
function yf_shop_cart_count() {
	return WC()->cart ? (int) WC()->cart->get_cart_contents_count() : 0;
}

/**
 * The count badge (a cart fragment).
 *
 * @return string
 */
function yf_shop_cart_count_html() {
	$n = yf_shop_cart_count();
	return '<span class="yf-cartbtn__count" data-yf-cart-count' . ( $n ? '' : ' hidden' ) . '>' . esc_html( yf_num( $n ) ) . '</span>';
}

/**
 * The basket button for the header. Opens the drawer; a plain link to the
 * cart page without JavaScript.
 *
 * @param array $args class, label (bool: show "Basket" text).
 */
function yf_mini_cart_button( $args = array() ) {
	if ( yf_shop_catalog_mode() ) {
		return;
	}
	$args = wp_parse_args(
		(array) $args,
		array(
			'class' => '',
			'label' => false,
		)
	);
	$n    = yf_shop_cart_count();
	?>
	<a class="yf-icon-btn yf-cartbtn <?php echo esc_attr( $args['class'] ); ?>" href="<?php echo esc_url( wc_get_cart_url() ); ?>" data-yf-cart-open aria-controls="yf-minicart" aria-haspopup="dialog">
		<?php yf_e_icon( 'bag', 22 ); ?>
		<?php if ( $args['label'] ) : ?>
			<span class="yf-cartbtn__label"><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></span>
		<?php else : ?>
			<span class="screen-reader-text"><?php esc_html_e( 'Basket', 'yalla-flora' ); ?></span>
		<?php endif; ?>
		<?php echo yf_shop_cart_count_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
	</a>
	<?php
	unset( $n );
}

/**
 * The drawer's body (a cart fragment).
 *
 * @return string
 */
function yf_shop_mini_cart_body() {
	return yf_get_part( 'product/mini-cart' );
}

/**
 * The drawer, once per page.
 */
function yf_shop_mini_cart_drawer() {
	if ( yf_shop_catalog_mode() || is_cart() || is_checkout() ) {
		return;
	}
	?>
	<div class="yf-minicart" id="yf-minicart" data-yf-minicart hidden>
		<div class="yf-minicart__scrim" data-yf-cart-close></div>
		<div class="yf-minicart__panel" role="dialog" aria-modal="true" aria-labelledby="yf-minicart-title" tabindex="-1">
			<div class="yf-minicart__head">
				<h2 class="yf-minicart__title" id="yf-minicart-title"><?php esc_html_e( 'Your basket', 'yalla-flora' ); ?></h2>
				<button type="button" class="yf-icon-btn" data-yf-cart-close aria-label="<?php esc_attr_e( 'Close the basket', 'yalla-flora' ); ?>"><?php yf_e_icon( 'close', 22 ); ?></button>
			</div>
			<?php echo yf_shop_mini_cart_body(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template escapes. ?>
		</div>
	</div>
	<div class="screen-reader-text" aria-live="polite" data-yf-live></div>
	<?php
}
add_action( 'wp_footer', 'yf_shop_mini_cart_drawer', 6 );

/**
 * Cart fragments: the count badge and the drawer's body.
 *
 * @param array $fragments Fragments.
 * @return array
 */
function yf_shop_fragments( $fragments ) {
	$fragments['[data-yf-cart-count]']   = yf_shop_cart_count_html();
	$fragments['[data-yf-minicart-body]'] = yf_shop_mini_cart_body();

	// The product form sent by shop.js: its errors come back with the fragments.
	if ( yf_shop_is_ajax_atc() ) {
		$errors = wc_get_notices( 'error' );
		$html   = '';
		foreach ( $errors as $e ) {
			$html .= '<li>' . wc_kses_notice( is_array( $e ) ? $e['notice'] : $e ) . '</li>';
		}
		wc_clear_notices();
		$fragments['yf_error'] = $html ? '<ul class="woocommerce-error yf-notice yf-notice--error" role="alert">' . $html . '</ul>' : '';
	}
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'yf_shop_fragments' );

/**
 * Is this the product form sent by shop.js?
 *
 * @return bool
 */
function yf_shop_is_ajax_atc() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- WooCommerce's own add-to-cart request, no nonce by design.
	return isset( $_REQUEST['yf_atc'], $_GET['wc-ajax'] ) && 'get_refreshed_fragments' === sanitize_key( wp_unslash( $_GET['wc-ajax'] ) );
}

/**
 * The product form sent by shop.js never redirects (WooCommerce's form
 * handler adds to the cart, then the fragments answer).
 */
function yf_shop_ajax_atc_prepare() {
	if ( ! yf_shop_is_ajax_atc() ) {
		return;
	}
	add_filter( 'pre_option_woocommerce_cart_redirect_after_add', 'yf_shop_return_no' );
	add_filter( 'woocommerce_add_to_cart_redirect', '__return_false', 999 );
}
add_action( 'wp_loaded', 'yf_shop_ajax_atc_prepare', 1 );

/**
 * "no".
 *
 * @return string
 */
function yf_shop_return_no() {
	return 'no';
}

/**
 * Quantity change or removal from the drawer.
 */
function yf_shop_ajax_cart_qty() {
	check_ajax_referer( 'yf-cart', 'nonce' );
	$key = isset( $_POST['key'] ) ? sanitize_text_field( wp_unslash( $_POST['key'] ) ) : '';
	$qty = isset( $_POST['qty'] ) ? max( 0, (int) $_POST['qty'] ) : 0;
	if ( WC()->cart && '' !== $key && WC()->cart->get_cart_item( $key ) ) {
		if ( 0 === $qty ) {
			WC()->cart->remove_cart_item( $key );
		} else {
			WC()->cart->set_quantity( $key, $qty, true );
		}
		WC()->cart->calculate_totals();
	}
	WC_AJAX::get_refreshed_fragments();
}
add_action( 'wc_ajax_yf_cart_qty', 'yf_shop_ajax_cart_qty' );

/**
 * Button labels say "basket".
 *
 * @param string     $text    Text.
 * @param WC_Product $product Product.
 * @return string
 */
function yf_shop_add_to_cart_text( $text, $product = null ) {
	if ( $product instanceof WC_Product && $product->is_purchasable() && $product->is_in_stock() && in_array( $product->get_type(), array( 'simple', 'variable', 'variation' ), true ) ) {
		return __( 'Add to basket', 'yalla-flora' );
	}
	return $text;
}
add_filter( 'woocommerce_product_single_add_to_cart_text', 'yf_shop_add_to_cart_text', 10, 2 );

/* --------------------------------------------------------------- cart page */

/**
 * The cart page's cross-sells, as a strip of cards.
 */
function yf_shop_cart_cross_sells() {
	if ( ! WC()->cart ) {
		return;
	}
	$ids = array();
	foreach ( WC()->cart->get_cart() as $item ) {
		if ( isset( $item['data'] ) && $item['data'] instanceof WC_Product ) {
			$src = $item['data']->get_parent_id() ? wc_get_product( $item['data']->get_parent_id() ) : $item['data'];
			if ( $src ) {
				$ids = array_merge( $ids, $src->get_cross_sell_ids() );
			}
		}
	}
	$in_cart = array_map(
		function ( $i ) {
			return (int) $i['product_id'];
		},
		WC()->cart->get_cart()
	);
	$ids     = array_values( array_diff( array_unique( array_map( 'absint', $ids ) ), $in_cart ) );
	/**
	 * Filters the "Add a little more" products of the cart page.
	 *
	 * @param int[] $ids Product ids.
	 */
	$ids = (array) apply_filters( 'yf_cart_cross_sell_ids', array_slice( $ids, 0, 8 ) );
	if ( ! $ids ) {
		return;
	}
	$grid = yf_product_grid(
		$ids,
		array(
			'carousel' => true,
			'columns'  => 3,
			'context'  => 'cart',
			'heading'  => 'h3',
			'label'    => __( 'Add a little more', 'yalla-flora' ),
		)
	);
	if ( '' === $grid ) {
		return;
	}
	echo '<section class="yf-cart__more" aria-labelledby="yf-cart-more">';
	echo '<h2 class="yf-h3" id="yf-cart-more">' . yf_accent( __( 'Add a {little} more', 'yalla-flora' ) ) . '</h2>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes.
	echo $grid; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card templates escape.
	echo '</section>';
}

/**
 * A cart item's thumbnail at the card size.
 *
 * @param array $cart_item Cart item.
 * @return string
 */
function yf_shop_cart_thumb( $cart_item ) {
	$p = $cart_item['data'];
	return $p instanceof WC_Product ? $p->get_image( 'woocommerce_gallery_thumbnail', array( 'alt' => '' ) ) : '';
}

/**
 * While the cart page still holds WooCommerce's Cart block (a new store),
 * draw the theme's cart in its place: its gift progress, offers and hooks
 * live in woocommerce/cart/cart.php, which the block never uses.
 *
 * @param string $content Block output.
 * @return string
 */
function yf_shop_cart_block_fallback( $content ) {
	if ( is_admin() || wp_is_json_request() || ! shortcode_exists( 'woocommerce_cart' ) ) {
		return $content;
	}
	/**
	 * Whether the theme's cart replaces the Cart block.
	 *
	 * @param bool $on On.
	 */
	if ( ! apply_filters( 'yf_shop_classic_cart', true ) ) {
		return $content;
	}
	foreach ( array( 'wc-cart', 'wc-cart-fragments' ) as $h ) {
		if ( wp_script_is( $h, 'registered' ) ) {
			wp_enqueue_script( $h );
		}
	}
	return do_shortcode( '[woocommerce_cart]' );
}
add_filter( 'render_block_woocommerce/cart', 'yf_shop_cart_block_fallback' );
