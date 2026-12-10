<?php
/**
 * Flora Admin › Design › Template: the choice of template and Herbier's
 * own settings (time of day, grid, motion, clock, shop view, accent), and
 * the Spectrum rebuild. When the shared template switch already draws a
 * Template tab, Herbier only adds its settings tab.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Adds the tabs to the Design view.
 */
function yf_hb_admin_tabs() {
	$view = yf_admin_view( 'design' );
	if ( ! $view ) {
		return;
	}
	$tabs = (array) $view['tabs'];
	if ( ! isset( $tabs['template'] ) ) {
		$opts = array();
		foreach ( yf_hb_templates() as $id => $t ) {
			$opts[ $id ] = isset( $t['label'] ) ? $t['label'] : $id;
		}
		$tabs = array(
			'template' => array(
				'title'    => __( 'Template', 'yalla-flora' ),
				'icon'     => 'palette',
				'sections' => array(
					array(
						'title'  => __( 'Template', 'yalla-flora' ),
						'desc'   => __( 'The whole look of the shop. Products, pages, orders and settings stay the same when you switch.', 'yalla-flora' ),
						'fields' => array(
							array(
								'key'     => 'design.template',
								'type'    => 'select',
								'label'   => __( 'Template', 'yalla-flora' ),
								'options' => $opts,
								'desc'    => __( 'Preview any template before switching: add ?yf_template=herbier to an address of the shop while you are signed in.', 'yalla-flora' ),
							),
						),
					),
				),
			),
		) + $tabs;
	}
	$tabs['herbier'] = array(
		'title'    => __( 'Herbier', 'yalla-flora' ),
		'icon'     => 'palette',
		'sections' => array(
			array(
				'title'  => __( 'Time of day', 'yalla-flora' ),
				'desc'   => __( 'Herbier’s paper follows the shop’s clock: dawn, day, dusk and night (night is the dark version). Switch it off, or keep one of them all day.', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'     => 'herbier.tod',
						'type'    => 'seg',
						'label'   => __( 'Palette', 'yalla-flora' ),
						'options' => array(
							'auto'  => __( 'Follow the clock', 'yalla-flora' ),
							'off'   => __( 'Always day', 'yalla-flora' ),
							'dawn'  => __( 'Dawn', 'yalla-flora' ),
							'dusk'  => __( 'Dusk', 'yalla-flora' ),
							'night' => __( 'Night', 'yalla-flora' ),
						),
					),
					array(
						'key'   => 'herbier.accent',
						'type'  => 'color',
						'label' => __( 'Accent', 'yalla-flora' ),
						'desc'  => __( 'The one sharp colour of the template: the live dot of the clock, a sale, the current part of a page. Everything else takes its colour from the flowers.', 'yalla-flora' ),
					),
				),
			),
			array(
				'title'  => __( 'Frame and motion', 'yalla-flora' ),
				'fields' => array(
					array(
						'key'   => 'herbier.clock',
						'type'  => 'toggle',
						'label' => __( 'Living clock in the header', 'yalla-flora' ),
						'desc'  => __( 'The shop’s local time and the same-day cut-off from Delivery, counting down.', 'yalla-flora' ),
					),
					array(
						'key'   => 'herbier.grid',
						'type'  => 'toggle',
						'label' => __( 'Show the 12-column grid', 'yalla-flora' ),
						'desc'  => __( 'Faint column lines on wide screens.', 'yalla-flora' ),
					),
					array(
						'key'   => 'herbier.motion',
						'type'  => 'toggle',
						'label' => __( 'Scroll choreography', 'yalla-flora' ),
						'desc'  => __( 'Photographs open like petals, the collection rail is pinned, numbers count up. Always off for visitors who ask their device for less motion.', 'yalla-flora' ),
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
							'plates' => __( 'Plates', 'yalla-flora' ),
							'index'  => __( 'Index', 'yalla-flora' ),
						),
						'desc'    => __( 'Each visitor’s own choice is remembered after that.', 'yalla-flora' ),
					),
					array(
						'key'   => 'herbier.per_page',
						'type'  => 'number',
						'label' => __( 'Plates per page', 'yalla-flora' ),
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
						'label'  => __( 'Spectrum', 'yalla-flora' ),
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
