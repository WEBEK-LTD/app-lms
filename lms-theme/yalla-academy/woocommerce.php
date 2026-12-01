<?php
/**
 * WooCommerce shop, category and single product pages.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_header_mode( 'shell' );
get_header();

if ( is_singular( 'product' ) ) {
	ob_start();
	yalla_ac_breadcrumbs();
	$yalla_ac_crumbs = ob_get_clean();
	echo '<section class="yac-hero-page yac-hero-page--product wrap">' . $yalla_ac_crumbs . '</section>'; // phpcs:ignore WordPress.Security.EscapeOutput
	yalla_ac_shell_close();
	echo '<div class="wrap yac-shop yac-shop--single">';
	woocommerce_content();
	echo '</div>';
} else {
	$yalla_ac_title = woocommerce_page_title( false );
	$yalla_ac_desc  = '';
	if ( is_product_taxonomy() ) {
		$yalla_ac_desc = term_description();
	} elseif ( is_shop() ) {
		$yalla_ac_shop = wc_get_page_id( 'shop' );
		$yalla_ac_desc = $yalla_ac_shop > 0 ? get_post_field( 'post_excerpt', $yalla_ac_shop ) : '';
	}

	ob_start();
	$yalla_ac_cats = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'parent'     => 0,
			'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
		)
	);
	if ( $yalla_ac_cats && ! is_wp_error( $yalla_ac_cats ) ) {
		$yalla_ac_cur = is_product_category() ? get_queried_object_id() : 0;
		echo '<nav class="yac-pills" aria-label="' . esc_attr__( 'Product categories', 'yalla' ) . '">';
		echo '<a class="yac-pill' . ( $yalla_ac_cur ? '' : ' is-active' ) . '" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html__( 'All', 'yalla' ) . '</a>';
		foreach ( $yalla_ac_cats as $yalla_ac_c ) {
			echo '<a class="yac-pill' . ( $yalla_ac_cur === $yalla_ac_c->term_id ? ' is-active' : '' ) . '" href="' . esc_url( get_term_link( $yalla_ac_c ) ) . '">' . esc_html( $yalla_ac_c->name ) . ' <span class="yac-pill__n">' . (int) $yalla_ac_c->count . '</span></a>';
		}
		echo '</nav>';
	}
	$yalla_ac_after = ob_get_clean();

	yalla_ac_hero(
		array(
			'kicker' => is_shop() ? __( 'ACADEMY STORE', 'yalla' ) : '',
			'title'  => $yalla_ac_title,
			'text'   => wp_strip_all_tags( $yalla_ac_desc ),
			'crumbs' => ! is_shop(),
			'after'  => $yalla_ac_after,
			'class'  => 'yac-hero-page--shop',
		)
	);
	echo '<div class="wrap yac-shop">';
	woocommerce_content();
	echo '</div>';
}

get_footer();
