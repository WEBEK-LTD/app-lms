<?php
/**
 * Herbier: a page. Its sections (from the content), or its builder
 * layout, or its text under a catalogue head. The WooCommerce pages
 * (basket, checkout, account) keep their content in Herbier's frame.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_hb_get_header();

while ( have_posts() ) :
	the_post();
	$hb_id   = get_the_ID();
	$hb_wc   = yf_wc() && ( is_cart() || is_checkout() || is_account_page() );
	$hb_secs = $hb_wc ? array() : yf_hb_page_sections( $hb_id );
	$hb_bld  = ! $hb_secs && function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( $hb_id );

	if ( $hb_wc ) {
		yf_hb_part( 'content/commerce-page' );
		continue;
	}
	if ( $hb_bld ) {
		echo '<div class="hb-built">';
		the_content();
		echo '</div>';
		continue;
	}
	$hb_first = $hb_secs ? reset( $hb_secs ) : array();
	if ( ! $hb_secs || ! is_array( $hb_first ) || 'hero' !== ( $hb_first['type'] ?? '' ) ) {
		$hb_parent = wp_get_post_parent_id( $hb_id );
		yf_hb_title_band(
			array(
				'eyebrow' => $hb_parent ? get_the_title( $hb_parent ) : get_bloginfo( 'name' ),
				'title'   => yf_hb_title( get_the_title() ),
				'lead'    => has_excerpt() ? wp_strip_all_tags( get_the_excerpt() ) : '',
				'image'   => $hb_secs ? 0 : (int) get_post_thumbnail_id(),
			)
		);
	}
	if ( $hb_secs ) {
		echo '<div class="hb-page">';
		yf_hb_render_sections( $hb_secs, array( 'page' => $hb_id ) );
		echo '</div>';
	} else {
		echo '<div class="hb-wrap hb-page-body"><div class="hb-prose">';
		the_content();
		wp_link_pages();
		echo '</div></div>';
	}
endwhile;

yf_hb_get_footer();
