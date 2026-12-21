<?php
/**
 * What the current request shows: its page type and object, whether it is
 * filtered, sorted or paged, whether it is private.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The current view.
 *
 * @return array{type:string,post:WP_Post|null,term:WP_Term|null,user:WP_User|null,paged:int,obj:WP_Post|WP_Term|null}
 */
function yf_seo_context() {
	static $ctx = null;
	if ( null !== $ctx ) {
		return $ctx;
	}
	$c = array(
		'type'  => 'archive',
		'post'  => null,
		'term'  => null,
		'user'  => null,
		'paged' => max( 1, (int) get_query_var( 'paged' ), is_singular() ? (int) get_query_var( 'page' ) : 0 ),
		'obj'   => null,
	);
	$wc = yf_wc() && function_exists( 'is_shop' );
	if ( is_404() ) {
		$c['type'] = '404';
	} elseif ( function_exists( 'yf_app_is_route' ) && yf_app_is_route() ) {
		$c['type'] = 'app'; // The app's smart link page (module app): its own address in each language.
	} elseif ( is_search() ) {
		$c['type'] = 'search';
	} elseif ( is_front_page() ) {
		$c['type'] = 'front';
		$front     = yf_seo_front_id();
		$c['post'] = $front ? get_post( $front ) : null;
	} elseif ( $wc && is_shop() ) {
		$c['type'] = 'shop';
		$shop      = (int) wc_get_page_id( 'shop' );
		$c['post'] = $shop > 0 ? get_post( $shop ) : null;
	} elseif ( is_home() ) {
		$c['type'] = 'page';
		$id        = (int) get_option( 'page_for_posts' );
		$c['post'] = $id ? get_post( $id ) : null;
	} elseif ( is_singular() ) {
		// The page asked for, also when the i18n module shows a builder page in its place.
		$o         = function_exists( 'yf_i18n_original_object' ) ? yf_i18n_original_object() : get_queried_object();
		$c['post'] = $o instanceof WP_Post ? $o : null;
		$pt        = $c['post'] ? $c['post']->post_type : '';
		$c['type'] = in_array( $pt, array( 'product', 'post', 'page' ), true ) ? $pt : 'page';
	} elseif ( is_category() || is_tag() || is_tax() ) {
		$o         = get_queried_object();
		$c['term'] = $o instanceof WP_Term ? $o : null;
		$tax       = $c['term'] ? $c['term']->taxonomy : '';
		$c['type'] = in_array( $tax, array( 'product_cat', 'product_tag' ), true ) ? $tax : 'term';
	} elseif ( is_author() ) {
		$c['type'] = 'author';
		$o         = get_queried_object();
		$c['user'] = $o instanceof WP_User ? $o : null;
	} elseif ( is_date() ) {
		$c['type'] = 'date';
	}
	$c['obj'] = $c['post'] ? $c['post'] : $c['term'];
	if ( did_action( 'wp' ) ) {
		$ctx = $c;
	}
	return $c;
}

/**
 * Query arguments that turn a listing into a filtered or sorted copy.
 *
 * @return string[]
 */
function yf_seo_filter_params() {
	/**
	 * Query arguments that make a listing "filtered" (noindex, canonical to the clean address).
	 * Arguments starting with "filter_", "query_type_" or "yf_" always count.
	 *
	 * @param string[] $params Names.
	 */
	return (array) apply_filters(
		'yf_seo_filter_params',
		array( 'orderby', 'order', 'min_price', 'max_price', 'rating_filter', 'per_page', 'per_row', 'shop_view', 'product_view', 'occasion', 'color', 'colour', 'price', 'sort', 'view', 'in_stock', 'on_sale', 'add-to-cart', 'replytocom' )
	);
}

/**
 * Is the request a filtered or sorted listing?
 *
 * @return bool
 */
function yf_seo_is_filtered() {
	if ( empty( $_GET ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return false;
	}
	$known = yf_seo_filter_params();
	foreach ( array_keys( $_GET ) as $k ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$k = (string) $k;
		if ( in_array( $k, $known, true ) || 0 === strpos( $k, 'filter_' ) || 0 === strpos( $k, 'query_type_' ) || 0 === strpos( $k, 'yf_' ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Is the request a page nobody should find in search (cart, checkout, account)?
 *
 * @return bool
 */
function yf_seo_is_private() {
	if ( yf_wc() && ( ( function_exists( 'is_cart' ) && is_cart() ) || ( function_exists( 'is_checkout' ) && is_checkout() ) || ( function_exists( 'is_account_page' ) && is_account_page() ) ) ) {
		return true;
	}
	$ctx = yf_seo_context();
	return $ctx['post'] && in_array( (int) $ctx['post']->ID, yf_seo_private_pages(), true );
}

/**
 * Address of page $n of a listing, without query arguments.
 *
 * @param string $base Address of page 1.
 * @param int    $n    Page.
 * @return string
 */
function yf_seo_paged_url( $base, $n ) {
	$base = (string) $base;
	if ( $n < 2 || '' === $base ) {
		return $base;
	}
	global $wp_rewrite;
	if ( $wp_rewrite && $wp_rewrite->using_permalinks() && false === strpos( $base, '?' ) ) {
		return trailingslashit( $base ) . user_trailingslashit( $wp_rewrite->pagination_base . '/' . (int) $n, 'paged' );
	}
	return add_query_arg( 'paged', (int) $n, $base );
}

/**
 * The address of the current view in the main language, without query
 * arguments or page number ('' for search, 404 and private views).
 *
 * @param string|null $lang Language of the address; current when null.
 * @return string
 */
function yf_seo_base_url( $lang = null ) {
	$lang = null === $lang ? yf_seo_lang() : $lang;
	$ctx  = yf_seo_context();
	switch ( $ctx['type'] ) {
		case 'front':
			return yf_seo_link( $lang, function () {
				return home_url( '/' );
			} );
		case 'app':
			return function_exists( 'yf_app_url' ) ? (string) yf_app_url( $lang ) : '';
		case 'shop':
			return $ctx['post'] ? yf_seo_post_url( $ctx['post'], $lang ) : '';
		case 'product':
		case 'post':
		case 'page':
			return $ctx['post'] ? yf_seo_post_url( $ctx['post'], $lang ) : '';
		case 'product_cat':
		case 'product_tag':
		case 'term':
			return $ctx['term'] ? yf_seo_term_url( $ctx['term'], $lang ) : '';
		case 'author':
			if ( ! $ctx['user'] ) {
				return '';
			}
			$uid = (int) $ctx['user']->ID;
			return yf_seo_link( $lang, function () use ( $uid ) {
				return get_author_posts_url( $uid );
			} );
		case 'archive':
			$pt = get_query_var( 'post_type' );
			$pt = is_array( $pt ) ? reset( $pt ) : $pt;
			return $pt ? yf_seo_link( $lang, function () use ( $pt ) {
				return (string) get_post_type_archive_link( (string) $pt );
			} ) : '';
		case 'date':
			return yf_seo_link( $lang, function () {
				if ( is_day() ) {
					return get_day_link( (int) get_query_var( 'year' ), (int) get_query_var( 'monthnum' ), (int) get_query_var( 'day' ) );
				}
				if ( is_month() ) {
					return get_month_link( (int) get_query_var( 'year' ), (int) get_query_var( 'monthnum' ) );
				}
				return get_year_link( (int) get_query_var( 'year' ) );
			} );
	}
	return '';
}

/**
 * The address of the current view with its page number (still without query arguments).
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_view_url( $lang = null ) {
	$ctx  = yf_seo_context();
	$base = yf_seo_base_url( $lang );
	if ( '' === $base || $ctx['paged'] < 2 ) {
		return $base;
	}
	if ( in_array( $ctx['type'], array( 'product', 'post', 'page' ), true ) && is_singular() ) {
		return trailingslashit( $base ) . user_trailingslashit( (string) $ctx['paged'], 'single_paged' );
	}
	return yf_seo_paged_url( $base, $ctx['paged'] );
}
