<?php
/**
 * Flora Admin › Design › Herbier: Herbier's own settings (colours, sky,
 * home page, shop) and the colour rebuild. The
 * choice of template is the shared Design › Template tab.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Products to choose from, by catalogue number.
 *
 * @return array<string,string>
 */
function yf_hb_admin_product_choices() {
	if ( ! yf_wc() ) {
		return array();
	}
	$ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => -1,
			'meta_key'       => '_yf_hb_no', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- admin list.
			'orderby'        => 'meta_value_num',
			'order'          => 'ASC',
		)
	);
	$out = array();
	foreach ( $ids as $id ) {
		$out[ (string) $id ] = yf_hb_no( (int) get_post_meta( $id, '_yf_hb_no', true ) ) . ' · ' . get_the_title( $id );
	}
	return $out;
}

/**
 * Adds the tabs to the Design view.
 */
function yf_hb_admin_tabs() {
	$view = yf_admin_view( 'design' );
	if ( ! $view ) {
		return;
	}
	$tabs = (array) $view['tabs'];
	$colour = function ( $key, $label, $desc = '' ) {
		return array(
			'key'   => 'herbier.' . $key,
			'type'  => 'color',
			'label' => $label,
			'desc'  => $desc,
		);
	};
	$tabs['herbier'] = array(
		'title'    => __( 'Herbier', 'yalla-flora' ),
		'icon'     => 'palette',
		'sections' => array(
			array(
				'title'  => __( 'Colours', 'yalla-flora' ),
				'desc'   => __( 'The greenhouse: sage paper, ink, one poppy accent and the green of the stems. Small poppy text is darkened automatically so it stays readable.', 'yalla-flora' ),
				'fields' => array(
					$colour( 'c_bg', __( 'Paper', 'yalla-flora' ) ),
					$colour( 'c_ink', __( 'Ink', 'yalla-flora' ), __( 'Text, dark pills and the bag.', 'yalla-flora' ) ),
					$colour( 'c_mute', __( 'Quiet text', 'yalla-flora' ), __( 'Secondary text and the small mono labels.', 'yalla-flora' ) ),
					$colour( 'c_poppy', __( 'Poppy (accent)', 'yalla-flora' ), __( 'The second word of titles, dots, the active state, sales.', 'yalla-flora' ) ),
					$colour( 'c_leaf', __( 'Leaf', 'yalla-flora' ), __( 'Stems, leaves and the same-day room.', 'yalla-flora' ) ),
				),
			),
			array(
				'title'  => __( 'Sky', 'yalla-flora' ),
				'desc'   => __( 'The sky behind the page follows the hour at the shop: dawn, day, dusk and night, always light. The sun’s height follows the real sunrise and sunset.', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'     => 'herbier.tod',
						'type'    => 'seg',
						'label'   => __( 'Sky', 'yalla-flora' ),
						'options' => array(
							'auto'  => __( 'Follow the clock', 'yalla-flora' ),
							'off'   => __( 'Always day', 'yalla-flora' ),
							'dawn'  => __( 'Dawn', 'yalla-flora' ),
							'dusk'  => __( 'Dusk', 'yalla-flora' ),
							'night' => __( 'Night', 'yalla-flora' ),
						),
					),
					array(
						'key'   => 'herbier.night',
						'type'  => 'toggle',
						'label' => __( 'Dark night', 'yalla-flora' ),
						'desc'  => __( 'Off: night is a dim lavender-blue and cream sky. On: from 20:00 the shop turns dark.', 'yalla-flora' ),
					),
					array(
						'key'   => 'herbier.clock',
						'type'  => 'toggle',
						'label' => __( 'Sun-clock in the header', 'yalla-flora' ),
						'desc'  => __( 'The shop’s time, the sun on its arc and the same-day cut-off from Delivery.', 'yalla-flora' ),
					),
				),
			),
			array(
				'title'  => __( 'Home page', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'         => 'herbier.word',
						'type'        => 'i18n',
						'label'       => __( 'The giant word', 'yalla-flora' ),
						'desc'        => __( 'BLOOM in every language unless you set your own word for a language.', 'yalla-flora' ),
						'placeholder' => 'BLOOM',
					),
					array(
						'key'     => 'herbier.hero',
						'type'    => 'multi',
						'label'   => __( 'Hero products', 'yalla-flora' ),
						'desc'    => __( 'Up to five, in this order, on the stem slider. None chosen: the best sellers that have a cut-out.', 'yalla-flora' ),
						'options' => yf_hb_admin_product_choices(),
					),
					array(
						'key'   => 'herbier.pin',
						'type'  => 'toggle',
						'label' => __( 'Pin the greenhouse while walking it', 'yalla-flora' ),
						'desc'  => __( 'The corridor of collections holds still while the scroll walks you down it. Off: it scrolls past like any section.', 'yalla-flora' ),
					),
					array(
						'key'     => 'herbier.index_sort',
						'type'    => 'seg',
						'label'   => __( 'Order of the Index', 'yalla-flora' ),
						'options' => array(
							'best'  => __( 'Best sellers first', 'yalla-flora' ),
							'no'    => __( 'Catalogue number', 'yalla-flora' ),
							'name'  => __( 'Name', 'yalla-flora' ),
							'price' => __( 'Price', 'yalla-flora' ),
						),
					),
					array(
						'key'   => 'herbier.motion',
						'type'  => 'toggle',
						'label' => __( 'Motion', 'yalla-flora' ),
						'desc'  => __( 'Petals open, the bloom turns, the greenhouse walks. Always off for visitors who ask their device for less motion.', 'yalla-flora' ),
					),
				),
			),
			array(
				'title'  => __( 'Shop', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'     => 'herbier.view',
						'type'    => 'seg',
						'label'   => __( 'First view of the shop', 'yalla-flora' ),
						'options' => array(
							'index' => __( 'Index', 'yalla-flora' ),
							'panes' => __( 'Panes', 'yalla-flora' ),
						),
						'desc'    => __( 'Each visitor’s own choice is remembered after that.', 'yalla-flora' ),
					),
					array(
						'key'   => 'herbier.per_page',
						'type'  => 'number',
						'label' => __( 'Products per page', 'yalla-flora' ),
						'min'   => 12,
						'max'   => 400,
						'step'  => 4,
					),
					array(
						'key'   => 'herbier.botanical',
						'type'  => 'toggle',
						'label' => __( 'Botanical names', 'yalla-flora' ),
						'desc'  => __( 'Rosa, Lilium, Tulipa…, only where the product’s name says which flowers it holds.', 'yalla-flora' ),
					),
					array(
						'type'   => 'html',
						'label'  => __( 'Colours from the photographs', 'yalla-flora' ),
						'render' => 'yf_hb_admin_spectrum_box',
					),
				),
			),
		),
	);
	$view['tabs'] = $tabs;
	yf_admin_view( 'design', $view );
}
add_action( 'yf_admin_views', 'yf_hb_admin_tabs', 30 );

/**
 * The Spectrum box: how many products have their colours, and a button
 * to sample every photograph again.
 */
function yf_hb_admin_spectrum_box() {
	global $wpdb;
	$total = yf_wc() ? (int) wp_count_posts( 'product' )->publish : 0;
	$done  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = %s", '_yf_hb_spectrum' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	echo '<p>' . esc_html(
		sprintf(
			/* translators: 1: products with colours, 2: all products */
			__( 'Colours taken from the photographs of %1$d of %2$d products. They are sampled again whenever a product is saved.', 'yalla-flora' ),
			min( $done, $total ),
			$total
		)
	) . '</p>';
	$url = wp_nonce_url( admin_url( 'admin-post.php?action=yf_hb_spectrum' ), 'yf_hb_spectrum' );
	echo '<p><a class="yl-btn" href="' . esc_url( $url ) . '">' . esc_html__( 'Sample every photograph again', 'yalla-flora' ) . '</a></p>';
}

/**
 * Samples every product again.
 */
function yf_hb_admin_spectrum_rebuild() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You are not allowed to do this.', 'yalla-flora' ) );
	}
	check_admin_referer( 'yf_hb_spectrum' );
	if ( function_exists( 'set_time_limit' ) ) {
		set_time_limit( 300 ); // phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- a long, admin-only task.
	}
	$r = yf_hb_spectrum_rebuild();
	yf_hb_number_products();
	yf_admin_flash(
		'ok',
		sprintf(
			/* translators: %d: number of products */
			__( 'Spectrum sampled %d products.', 'yalla-flora' ),
			(int) $r['done']
		)
	);
	wp_safe_redirect( yf_admin_url( 'design', array( 'tab' => 'herbier' ) ) );
	exit;
}
add_action( 'admin_post_yf_hb_spectrum', 'yf_hb_admin_spectrum_rebuild' );

/**
 * Product › General: show the photograph on its own ground instead of the
 * cut-out (for a cut that took part of the subject with the ground).
 */
function yf_hb_admin_photo_field() {
	if ( ! function_exists( 'woocommerce_wp_checkbox' ) ) {
		return;
	}
	woocommerce_wp_checkbox(
		array(
			'id'          => '_yf_hb_photo',
			'label'       => __( 'Photograph, not cut-out', 'yalla-flora' ),
			'description' => __( 'Show this product\'s photograph on its own ground in a glass pane instead of the cut-out (Herbier).', 'yalla-flora' ),
		)
	);
}
add_action( 'woocommerce_product_options_general_product_data', 'yf_hb_admin_photo_field', 40 );

/**
 * Saves the photograph choice.
 *
 * @param WC_Product $product Product being saved.
 */
function yf_hb_admin_photo_save( $product ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce checked the product form's nonce.
	$product->update_meta_data( '_yf_hb_photo', isset( $_POST['_yf_hb_photo'] ) ? '1' : '' );
}
add_action( 'woocommerce_admin_process_product_object', 'yf_hb_admin_photo_save' );
