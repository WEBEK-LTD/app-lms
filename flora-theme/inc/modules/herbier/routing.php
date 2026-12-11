<?php
/**
 * Which Herbier template draws a request. Herbier replaces whole page
 * templates (template-parts/herbier/templates/<name>.php) rather than
 * patching Atelier's, so no screen of Herbier can fall back to Atelier's look.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The Herbier template for the current request.
 *
 * @return string Template name ('' = leave the request alone).
 */
function yf_hb_route() {
	if ( is_feed() || is_embed() || is_robots() || is_trackback() ) {
		return '';
	}
	if ( is_front_page() ) {
		return 'front-page';
	}
	if ( yf_wc() ) {
		if ( is_singular( 'product' ) ) {
			return 'product';
		}
		if ( is_post_type_archive( 'product' ) || is_tax( get_object_taxonomies( 'product' ) ) ) {
			return 'shop';
		}
	}
	if ( is_search() ) {
		return 'search';
	}
	if ( is_404() ) {
		return '404';
	}
	if ( is_page() ) {
		return 'page';
	}
	if ( is_singular() ) {
		return 'single';
	}
	return 'index';
}

/**
 * Swaps the page template while Herbier is active.
 *
 * @param string $template Template file.
 * @return string
 */
function yf_hb_template_include( $template ) {
	if ( ! yf_hb_active() ) {
		return $template;
	}
	// A page set to a full-width builder canvas keeps its own template.
	if ( is_page() && in_array( get_page_template_slug(), array( 'elementor_canvas' ), true ) ) {
		return $template;
	}
	$route = yf_hb_route();
	if ( '' === $route ) {
		return $template;
	}
	$file = YF_DIR . 'template-parts/' . YF_HB_PARTS . 'templates/' . $route . '.php';
	return is_readable( $file ) ? $file : $template;
}
add_filter( 'template_include', 'yf_hb_template_include', 99 );

/**
 * Herbier's own page header (doctype, head, site header).
 */
function yf_hb_get_header() {
	yf_hb_part( 'layout/head' );
}

/**
 * Herbier's own page footer.
 */
function yf_hb_get_footer() {
	yf_hb_part( 'layout/foot' );
}

/**
 * Number of products per shop page.
 *
 * @param int $n Per page.
 * @return int
 */
function yf_hb_per_page( $n ) {
	if ( ! yf_hb_active() ) {
		return $n;
	}
	return max( 12, min( 400, (int) yf_opt( 'herbier.per_page', 48 ) ) );
}
add_filter( 'loop_shop_per_page', 'yf_hb_per_page', 30 );

/**
 * The index view lists every product of the listing on one page (it is
 * a table: dense by design).
 *
 * @param WP_Query $q Product query.
 */
function yf_hb_index_query( $q ) {
	if ( yf_hb_active() && 'index' === yf_hb_view() ) {
		$q->set( 'posts_per_page', 400 );
	}
}
add_action( 'woocommerce_product_query', 'yf_hb_index_query', 30 );

/**
 * The shop view: index | panes ("plates", its earlier name, reads as
 * panes), from ?view=, then the visitor's cookie (set by the view switch),
 * then the setting.
 *
 * @return string
 */
function yf_hb_view() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- a display preference.
	if ( isset( $_GET['view'] ) && in_array( $_GET['view'], array( 'panes', 'plates', 'index' ), true ) ) {
		return 'index' === $_GET['view'] ? 'index' : 'panes';
	}
	// phpcs:enable
	if ( isset( $_COOKIE['hb_view'] ) && in_array( $_COOKIE['hb_view'], array( 'panes', 'plates', 'index' ), true ) ) {
		return 'index' === $_COOKIE['hb_view'] ? 'index' : 'panes';
	}
	$v = (string) yf_opt( 'herbier.view', 'index' );
	return 'index' === $v ? 'index' : 'panes';
}

/**
 * "Catalogue order" is the order of the catalogue numbers (No. 001 first).
 *
 * @param array $args Ordering arguments.
 * @return array
 */
function yf_hb_catalogue_ordering( $args ) {
	if ( ! yf_hb_active() || ! isset( $args['orderby'] ) || 0 !== strpos( (string) $args['orderby'], 'menu_order' ) ) {
		return $args;
	}
	$args['orderby']  = 'meta_value_num';
	$args['order']    = 'ASC';
	$args['meta_key'] = '_yf_hb_no'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
	return $args;
}
add_filter( 'woocommerce_get_catalog_ordering_args', 'yf_hb_catalogue_ordering', 30 );

/**
 * Products without a catalogue number get one (new products, products
 * added before Herbier was installed). Cheap when every product has one.
 */
function yf_hb_number_missing() {
	if ( yf_wc() && ! get_transient( 'yf_hb_numbered' ) ) {
		yf_hb_number_products();
		set_transient( 'yf_hb_numbered', 1, HOUR_IN_SECONDS );
	}
}
add_action( 'admin_init', 'yf_hb_number_missing' );
add_action( 'woocommerce_product_query', 'yf_hb_number_missing', 1 );
