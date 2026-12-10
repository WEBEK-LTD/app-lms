<?php
/**
 * No products match the listing.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.8.0
 */

defined( 'ABSPATH' ) || exit;

$yf_filtered = function_exists( 'yf_shop_active_filters' ) && yf_shop_active_filters();
if ( is_search() ) {
	yf_shop_empty(
		array(
			/* translators: %s: search words */
			'title'   => sprintf( __( 'Nothing found for “%s”', 'yalla-flora' ), get_search_query( false ) ),
			'text'    => __( 'Try a flower, a colour or an occasion: roses, white, birthday.', 'yalla-flora' ),
			'url'     => wc_get_page_permalink( 'shop' ),
			'label'   => __( 'See every bouquet', 'yalla-flora' ),
			'drawing' => 'eucalyptus',
		)
	);
} elseif ( $yf_filtered ) {
	yf_shop_empty(
		array(
			'title'   => __( 'No bouquet {matches} all of these', 'yalla-flora' ),
			'text'    => __( 'Remove a filter or two: the season changes what we have every week.', 'yalla-flora' ),
			'url'     => yf_shop_clear_url(),
			'label'   => __( 'Clear the filters', 'yalla-flora' ),
			'drawing' => 'peony',
		)
	);
} else {
	yf_shop_empty(
		array(
			'title'   => __( 'Fresh stems are {on their way}', 'yalla-flora' ),
			'text'    => __( 'This collection is empty for now. Come back soon, or ask us for something made to order.', 'yalla-flora' ),
			'url'     => wc_get_page_permalink( 'shop' ),
			'label'   => __( 'See every bouquet', 'yalla-flora' ),
			'drawing' => 'rose',
		)
	);
}
