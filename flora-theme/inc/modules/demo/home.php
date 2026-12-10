<?php
/**
 * Demo: the home page's section texts in the visitor's language.
 *
 * The sections module draws the home stack (Flora Admin › Pages) with each
 * section's defaults. After an import, yf_data( 'demo_home' ) holds the
 * Kech Flora texts per section and language:
 *
 *     'hero-atelier' => array(
 *         'all' => array( settings for every language ),
 *         'en'  => array( texts ), 'fr' => array( … ), 'ar' => array( … ),
 *     )
 *
 * and this filter lays them over the defaults. Link values may name a demo
 * page or a term ("@page:about", "@cat:roses", "@tag:love", "@shop"); they
 * are turned into the address in the visitor's language when drawn. Once
 * the home page is built in a builder, or the demo removed, this does nothing.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Lays the demo texts over a home section's settings.
 *
 * @param array  $s   Normalised settings.
 * @param string $id  Section id.
 * @param array  $ctx Context.
 * @return array
 */
function yf_demo_section_settings( $s, $id, $ctx ) {
	if ( ! is_array( $ctx ) || ! isset( $ctx['builder'] ) || 'home' !== $ctx['builder'] ) {
		return $s;
	}
	static $data = null;
	if ( null === $data ) {
		$data = yf_data( 'demo_home', array() );
		$data = is_array( $data ) ? $data : array();
	}
	if ( empty( $data[ $id ] ) || ! is_array( $data[ $id ] ) || ! function_exists( 'yf_section_def' ) || ! function_exists( 'yf_sections_normalize' ) ) {
		return $s;
	}
	$def = yf_section_def( $id );
	if ( ! $def ) {
		return $s;
	}
	$d    = $data[ $id ];
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : 'en';
	$over = array_merge(
		isset( $d['all'] ) && is_array( $d['all'] ) ? $d['all'] : array(),
		isset( $d['en'] ) && is_array( $d['en'] ) ? $d['en'] : array(),
		'en' !== $lang && isset( $d[ $lang ] ) && is_array( $d[ $lang ] ) ? $d[ $lang ] : array()
	);
	$over = yf_demo_resolve_links( $over );
	return yf_sections_normalize( $def, array_merge( (array) $s, $over ) );
}
add_filter( 'yf_section_settings', 'yf_demo_section_settings', 20, 3 );

/**
 * Turns "@page:key", "@cat:slug", "@tag:slug" and "@shop" into addresses
 * (in the visitor's language, through the i18n module's link filters).
 *
 * @param mixed $v Settings, a row, or a value.
 * @return mixed
 */
function yf_demo_resolve_links( $v ) {
	if ( is_array( $v ) ) {
		foreach ( $v as $k => $x ) {
			$v[ $k ] = yf_demo_resolve_links( $x );
		}
		return $v;
	}
	if ( ! is_string( $v ) || '' === $v || '@' !== $v[0] ) {
		return $v;
	}
	if ( '@shop' === $v ) {
		return function_exists( 'wc_get_page_permalink' ) ? (string) wc_get_page_permalink( 'shop' ) : home_url( '/' );
	}
	static $pages = array();
	if ( 0 === strpos( $v, '@img:' ) ) {
		// A demo picture ("@img:banner:hero-home", "@img:cat:roses", "@img:product:<slug>:1"): its attachment ID, or nothing.
		if ( ! isset( $pages[ $v ] ) ) {
			$ids         = get_posts(
				array(
					'post_type'        => 'attachment',
					'post_status'      => 'inherit',
					'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
					'meta_value'       => 'img:' . sanitize_text_field( substr( $v, 5 ) ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
					'fields'           => 'ids',
					'numberposts'      => 1,
					'suppress_filters' => true,
					'no_found_rows'    => true,
				)
			);
			$pages[ $v ] = $ids ? (int) $ids[0] : array();
		}
		return $pages[ $v ];
	}
	if ( 0 === strpos( $v, '@page:' ) ) {
		if ( isset( $pages[ $v ] ) ) {
			return $pages[ $v ];
		}
		$ids = get_posts(
			array(
				'post_type'        => 'page',
				'post_status'      => 'publish',
				'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'meta_value'       => 'page:' . sanitize_key( substr( $v, 6 ) ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
				'fields'           => 'ids',
				'numberposts'      => 1,
				'suppress_filters' => true,
				'no_found_rows'    => true,
			)
		);
		return $pages[ $v ] = $ids ? (string) get_permalink( (int) $ids[0] ) : ''; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
	}
	if ( 0 === strpos( $v, '@cat:' ) || 0 === strpos( $v, '@tag:' ) ) {
		$tax  = 0 === strpos( $v, '@cat:' ) ? 'product_cat' : 'product_tag';
		$term = taxonomy_exists( $tax ) ? get_term_by( 'slug', sanitize_title( substr( $v, 5 ) ), $tax ) : null;
		$link = $term instanceof WP_Term ? get_term_link( $term ) : '';
		return is_string( $link ) ? $link : '';
	}
	return $v;
}
