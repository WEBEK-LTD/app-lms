<?php
/**
 * The "reviews" section (Yalla Editor, Elementor and the home page).
 * Markup: template-parts/sections/reviews.php; a template replaces it with
 * template-parts/<dir>/sections/reviews.php.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the section.
 */
function yf_reviews_register_section() {
	if ( ! function_exists( 'yf_sec_heading' ) ) {
		return;
	}
	$sources = array(
		'all'  => __( 'Every source', 'yalla-flora' ),
		'woo'  => __( 'Product reviews on the website', 'yalla-flora' ),
		'shop' => __( 'Reviews you entered (Google, Instagram…)', 'yalla-flora' ),
	);
	foreach ( yf_reviews_shop_sources() as $k => $label ) {
		/* translators: %s: where reviews were written, e.g. Google */
		$sources[ $k ] = sprintf( __( 'Only %s', 'yalla-flora' ), $label );
	}
	yf_register_section(
		'reviews',
		array(
			'title'    => __( 'Reviews', 'yalla-flora' ),
			'desc'     => __( 'What customers said: product reviews from your website and the reviews you enter in Flora Admin › Reviews, with the average. Hidden while there are none.', 'yalla-flora' ),
			'icon'     => 'star',
			'eicon'    => 'eicon-review',
			'keywords' => array( 'reviews', 'avis', 'rating', 'testimonials', 'google', 'stars', 'آراء' ),
			'controls' => yf_sec_heading( __( 'Reviews', 'yalla-flora' ), '', __( 'In their {words}', 'yalla-flora' ), '' ) + array(
				'source'       => yf_sec_c( 'select', __( 'Reviews from', 'yalla-flora' ), 'all', array( 'options' => $sources ) ),
				'product'      => yf_sec_c( 'number', __( 'Only this product (ID)', 'yalla-flora' ), 0, array( 'min' => 0, 'help' => __( '0: every product. On a product page, its own reviews are shown when this is 0 and “This product” is on.', 'yalla-flora' ) ) ),
				'this_product' => yf_sec_c( 'toggle', __( 'This product, on a product page', 'yalla-flora' ), false ),
				'limit'        => yf_sec_c( 'number', __( 'How many', 'yalla-flora' ), 6, array( 'min' => 1, 'max' => 24 ) ),
				'min_rating'   => yf_sec_c(
					'select',
					__( 'Lowest rating shown', 'yalla-flora' ),
					'0',
					array(
						'options' => array(
							'0' => __( 'Any', 'yalla-flora' ),
							'4' => __( '4 stars and more', 'yalla-flora' ),
							'5' => __( '5 stars only', 'yalla-flora' ),
						),
					)
				),
				'summary'      => yf_sec_c( 'toggle', __( 'Show the average', 'yalla-flora' ), true, array( 'help' => __( 'Computed from the reviews this section can show.', 'yalla-flora' ) ) ),
				'google'       => yf_sec_c( 'toggle', __( 'Show your Google rating', 'yalla-flora' ), true, array( 'help' => __( 'The rating you typed in Flora Admin › Reviews › Settings, always shown as Google’s.', 'yalla-flora' ) ) ),
				'show_product' => yf_sec_c( 'toggle', __( 'Name the product', 'yalla-flora' ), true ),
				'show_date'    => yf_sec_c( 'toggle', __( 'Show the date', 'yalla-flora' ), true ),
			),
		)
	);
}
add_action( 'yf_sections_register', 'yf_reviews_register_section', 30 );

/**
 * The reviews and summary a section draws, from its settings.
 *
 * @param array $s Normalised section settings.
 * @return array{items:array[],summary:array,google:array|null,args:array}
 */
function yf_reviews_for_section( array $s ) {
	$product = (int) ( $s['product'] ?? 0 );
	if ( ! $product && ! empty( $s['this_product'] ) && function_exists( 'is_product' ) && is_product() ) {
		$product = (int) get_queried_object_id();
	}
	$args = array(
		'source'     => (string) ( $s['source'] ?? 'all' ),
		'product'    => $product,
		'limit'      => max( 1, min( 24, (int) ( $s['limit'] ?? 6 ) ) ),
		'min_rating' => (int) ( $s['min_rating'] ?? 0 ),
	);
	$items = yf_reviews( $args );
	return array(
		'items'   => $items,
		'summary' => $items && ! empty( $s['summary'] ) ? yf_reviews_summary( $args ) : array(),
		'google'  => $items && ! empty( $s['google'] ) ? yf_reviews_google() : null,
		'args'    => $args,
	);
}

/**
 * A rating as text stars with a label (no image needed).
 *
 * @param float $rating 0–5.
 * @return string Safe HTML.
 */
function yf_reviews_stars( $rating ) {
	$r = max( 0, min( 5, (float) $rating ) );
	if ( $r <= 0 ) {
		return '';
	}
	$full = (int) round( $r );
	return '<span class="yf-rv-stars" role="img" aria-label="' . esc_attr(
		/* translators: %s: rating out of five, e.g. 4.5 */
		sprintf( __( 'Rated %s out of 5', 'yalla-flora' ), yf_num( $r, floor( $r ) === $r ? 0 : 1 ) )
	) . '"><span aria-hidden="true">' . esc_html( str_repeat( '★', $full ) . str_repeat( '☆', 5 - $full ) ) . '</span></span>';
}
