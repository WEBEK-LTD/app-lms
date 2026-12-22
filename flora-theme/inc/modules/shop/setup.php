<?php
/**
 * Shop setup: WooCommerce's default output replaced by the theme's, assets,
 * grid settings, stars, breadcrumbs and the catalogue mode.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The product gallery is a scroll-snap track (swipe on phones) with a
 * thumbnail rail: WooCommerce's slider is not used. Zoom and the lightbox stay.
 */
function yf_shop_theme_support() {
	remove_theme_support( 'wc-product-gallery-slider' );
}
add_action( 'after_setup_theme', 'yf_shop_theme_support', 20 );

/**
 * WooCommerce's wrappers, titles and loop pieces are drawn by the theme's templates.
 */
function yf_shop_wc_hooks() {
	remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
	remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
	remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
	remove_action( 'woocommerce_sidebar', 'woocommerce_get_sidebar', 10 );
	remove_action( 'woocommerce_shop_loop_header', 'woocommerce_product_taxonomy_archive_header', 10 );
	remove_action( 'woocommerce_archive_description', 'woocommerce_taxonomy_archive_description', 10 );
	remove_action( 'woocommerce_archive_description', 'woocommerce_product_archive_description', 10 );
	// Result count and sorting live in the filter bar (template-parts/product/filters.php).
	remove_action( 'woocommerce_before_shop_loop', 'woocommerce_result_count', 20 );
	remove_action( 'woocommerce_before_shop_loop', 'woocommerce_catalog_ordering', 30 );
	remove_filter( 'woocommerce_product_loop_start', 'woocommerce_maybe_show_product_subcategories' );
	// The card (template-parts/product/card.php) draws its own pieces.
	remove_action( 'woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_product_link_close', 5 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_add_to_cart', 10 );
	// The empty cart has its own illustration.
	remove_action( 'woocommerce_cart_is_empty', 'wc_empty_cart_message', 10 );
	// Cross-sells are a strip under the items (woocommerce/cart/cart.php).
	remove_action( 'woocommerce_cart_collaterals', 'woocommerce_cross_sell_display' );
}
add_action( 'wp', 'yf_shop_wc_hooks' );

/**
 * Should WooCommerce's own stylesheets load? Only on the checkout, which the
 * delivery module styles on top of them.
 *
 * @param array $styles Styles.
 * @return array
 */
function yf_shop_wc_styles( $styles ) {
	/**
	 * Keep WooCommerce's general stylesheets on this page?
	 *
	 * @param bool $keep Default: on the checkout only.
	 */
	return apply_filters( 'yf_shop_keep_wc_styles', function_exists( 'is_checkout' ) && is_checkout() && ! is_wc_endpoint_url( 'order-received' ) ) ? $styles : array();
}
add_filter( 'woocommerce_enqueue_styles', 'yf_shop_wc_styles' );

/**
 * Front-end assets.
 */
function yf_shop_assets() {
	$css_deps = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
	wp_enqueue_style( 'yf-shop', yf_asset( 'css/shop.css' ), $css_deps, YF_VERSION );
	wp_add_inline_style( 'yf-shop', ':root{--yf-card-ratio:' . yf_shop_ratio() . ';--yf-shop-cols:' . yf_shop_columns() . '}' );

	wp_enqueue_script(
		'yf-shop',
		yf_asset( 'js/shop.js' ),
		array(),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	$data = array(
		'rest'        => esc_url_raw( rest_url( 'yalla-flora/v1/' ) ),
		'nonce'       => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
		'wcAjax'      => esc_url_raw( WC_AJAX::get_endpoint( '%%endpoint%%' ) ),
		'cartUrl'     => esc_url_raw( wc_get_cart_url() ),
		'checkoutUrl' => esc_url_raw( wc_get_checkout_url() ),
		'isCart'      => is_cart(),
		// Majorelle answers an add with the photo flying into the basket, so its drawer waits for a tap.
		'drawer'      => (bool) yf_opt( 'shop.drawer_on_add', true ) && 'majorelle' !== yf_template(),
		'recent'      => (bool) yf_opt( 'shop.recent', true ),
		'wishlist'    => (bool) yf_opt( 'shop.wishlist', true ),
		'wishIds'     => is_user_logged_in() && function_exists( 'yf_wishlist_ids' ) ? yf_wishlist_ids() : null,
		'cookiePath'  => COOKIEPATH ? COOKIEPATH : '/',
		'i18n'        => array(
			'added'       => __( 'Added to your basket.', 'yalla-flora' ),
			'adding'      => __( 'Adding…', 'yalla-flora' ),
			'error'       => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
			'choose'      => __( 'Please choose your options first.', 'yalla-flora' ),
			'unavailable' => __( 'This combination is not available. Please choose another.', 'yalla-flora' ),
			'saved'       => __( 'Saved to your wishlist.', 'yalla-flora' ),
			'removed'     => __( 'Removed from your wishlist.', 'yalla-flora' ),
			'loading'     => __( 'Loading…', 'yalla-flora' ),
			'updated'     => __( 'Basket updated.', 'yalla-flora' ),
			'add'         => __( 'Add to basket', 'yalla-flora' ),
			'chooseSize'  => __( 'Choose a size', 'yalla-flora' ),
			'outOfStock'  => __( 'Sold out', 'yalla-flora' ),
		),
	);
	wp_add_inline_script( 'yf-shop', 'var yfShop=' . wp_json_encode( $data ) . ';', 'before' );

	// The theme's script replaces WooCommerce's jQuery add-to-cart and fragments scripts.
	wp_dequeue_script( 'wc-add-to-cart' );
	wp_dequeue_script( 'wc-cart-fragments' );
}
add_action( 'wp_enqueue_scripts', 'yf_shop_assets', 20 );

/**
 * Variation forms are driven by the theme's script (vanilla), not WooCommerce's.
 */
function yf_shop_dequeue_variation_script() {
	wp_dequeue_script( 'wc-add-to-cart-variation' );
}
add_action( 'wp_footer', 'yf_shop_dequeue_variation_script', 1 );

/**
 * Variations are matched in the browser for products with up to 60 of them.
 *
 * @return int
 */
function yf_shop_variation_threshold() {
	return 60;
}
add_filter( 'woocommerce_ajax_variation_threshold', 'yf_shop_variation_threshold' );

/**
 * Products per page.
 *
 * @return int
 */
function yf_shop_per_page() {
	return max( 4, (int) yf_opt( 'shop.per_page', 12 ) );
}
add_filter( 'loop_shop_per_page', 'yf_shop_per_page', 20 );

/**
 * Columns.
 *
 * @return int
 */
add_filter( 'loop_shop_columns', 'yf_shop_columns' );

/**
 * Body classes for the shop pages.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_shop_body_class( $classes ) {
	if ( is_shop() || is_product_taxonomy() ) {
		$classes[] = 'yf-is-archive';
	}
	if ( is_product() ) {
		$classes[] = 'yf-is-product';
	}
	if ( yf_shop_catalog_mode() ) {
		$classes[] = 'yf-catalog-mode';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_shop_body_class' );

/**
 * Stars in pollen gold.
 *
 * @param string $html   HTML.
 * @param float  $rating Rating.
 * @param int    $count  Count.
 * @return string
 */
function yf_shop_rating_html( $html, $rating, $count = 0 ) {
	$rating = (float) $rating;
	if ( $rating <= 0 ) {
		return $html;
	}
	/* translators: %s: rating out of 5 */
	$label = sprintf( __( 'Rated %s out of 5', 'yalla-flora' ), yf_num( $rating, 1 ) );
	$out   = '<span class="yf-stars star-rating" role="img" aria-label="' . esc_attr( $label ) . '" style="--yf-rate:' . esc_attr( round( $rating / 5 * 100, 1 ) ) . '%"></span>';
	if ( $count ) {
		$out .= '<span class="yf-stars__count">(' . esc_html( yf_num( $count ) ) . ')</span>';
	}
	return '<span class="yf-rating">' . $out . '</span>';
}
add_filter( 'woocommerce_product_get_rating_html', 'yf_shop_rating_html', 10, 3 );

/**
 * WooCommerce's breadcrumb in the theme's markup.
 *
 * @param array $args Args.
 * @return array
 */
function yf_shop_breadcrumb_args( $args ) {
	return array_merge(
		$args,
		array(
			'delimiter'   => '<span class="yf-crumbs__sep" aria-hidden="true">/</span>',
			'wrap_before' => '<nav class="yf-crumbs woocommerce-breadcrumb" aria-label="' . esc_attr__( 'Breadcrumb', 'yalla-flora' ) . '">',
			'wrap_after'  => '</nav>',
			'home'        => _x( 'Home', 'breadcrumb', 'yalla-flora' ),
		)
	);
}
add_filter( 'woocommerce_breadcrumb_defaults', 'yf_shop_breadcrumb_args' );

/**
 * Breadcrumbs of a shop page: the SEO module's, else WooCommerce's.
 */
function yf_shop_breadcrumbs() {
	/**
	 * Show breadcrumbs in the shop templates (turn off when the header prints them).
	 *
	 * @param bool $show Show.
	 */
	if ( ! apply_filters( 'yf_shop_show_breadcrumbs', true ) ) {
		return;
	}
	if ( function_exists( 'yf_breadcrumbs' ) ) {
		yf_breadcrumbs();
	} else {
		woocommerce_breadcrumb();
	}
}

/* ------------------------------------------------------------ catalogue mode */

/**
 * In catalogue mode nothing can be bought.
 *
 * @param bool $yes Purchasable.
 * @return bool
 */
function yf_shop_catalog_purchasable( $yes ) {
	return yf_shop_catalog_mode() && ! is_admin() ? false : $yes;
}
add_filter( 'woocommerce_is_purchasable', 'yf_shop_catalog_purchasable', 20 );
add_filter( 'woocommerce_variation_is_purchasable', 'yf_shop_catalog_purchasable', 20 );

/**
 * In catalogue mode prices are hidden.
 *
 * @param string $html Price HTML.
 * @return string
 */
function yf_shop_catalog_price( $html ) {
	return yf_shop_catalog_mode() && ! is_admin() ? '' : $html;
}
add_filter( 'woocommerce_get_price_html', 'yf_shop_catalog_price', 50 );

/**
 * WhatsApp button in place of the add-to-cart form in catalogue mode.
 */
function yf_shop_catalog_button() {
	global $product;
	if ( ! yf_shop_catalog_mode() || ! $product instanceof WC_Product ) {
		return;
	}
	$url = yf_shop_whatsapp_url( $product );
	if ( $url ) {
		echo '<a class="yf-btn yf-btn--primary yf-btn--lg yf-btn--block yf-ask" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . yf_icon( 'chat', 20 ) . '<span>' . esc_html__( 'Order on WhatsApp', 'yalla-flora' ) . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
}
add_action( 'woocommerce_single_product_summary', 'yf_shop_catalog_button', 31 );

/**
 * A product search form (the layout module draws its own when it has one).
 */
if ( ! function_exists( 'yf_search_form' ) ) {
	/**
	 * Echoes a product search form.
	 *
	 * @param array $args placeholder, class.
	 */
	function yf_search_form( $args = array() ) {
		$args = wp_parse_args(
			$args,
			array(
				'placeholder' => __( 'Search roses, peonies, gifts…', 'yalla-flora' ),
				'class'       => '',
			)
		);
		$id   = wp_unique_id( 'yf-search-' );
		?>
		<form role="search" method="get" class="yf-search <?php echo esc_attr( $args['class'] ); ?>" action="<?php echo esc_url( home_url( '/' ) ); ?>">
			<label class="screen-reader-text" for="<?php echo esc_attr( $id ); ?>"><?php esc_html_e( 'Search the shop', 'yalla-flora' ); ?></label>
			<?php yf_e_icon( 'search', 20, 'yf-search__icon' ); ?>
			<input type="search" id="<?php echo esc_attr( $id ); ?>" class="yf-search__input" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php echo esc_attr( $args['placeholder'] ); ?>" autocomplete="off">
			<input type="hidden" name="post_type" value="product">
			<button type="submit" class="yf-search__btn"><?php esc_html_e( 'Search', 'yalla-flora' ); ?></button>
		</form>
		<?php
	}
}
