<?php
/**
 * Yalla Academy pages on the front end: their stylesheet, the full-width
 * template of designed pages in their block version, and the shortcodes used
 * in their content.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Was the current singular page built by the site setup (or does it use our section classes)?
 *
 * @param int $id Post ID.
 * @return bool
 */
function yacp_is_setup_page( $id = 0 ) {
	$id = $id ? $id : get_queried_object_id();
	if ( ! $id || ! is_singular() ) {
		return false;
	}
	if ( get_post_meta( $id, '_yac_setup_key', true ) ) {
		return true;
	}
	$post = get_post( $id );
	return $post && ( false !== strpos( $post->post_content, 'yacp-' ) || false !== strpos( (string) get_post_meta( $id, '_elementor_data', true ), 'yacp-' ) );
}

/**
 * Is this a designed page shown in its block version (Elementor not building it)?
 *
 * @param int $id Post ID.
 * @return bool
 */
function yacp_is_block_canvas( $id ) {
	if ( 'designed' !== get_post_meta( $id, '_yac_setup_layout', true ) ) {
		return false;
	}
	// A page shown from its Yalla Editor layout draws its own sections.
	if ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $id ) ) {
		return false;
	}
	return ! ( did_action( 'elementor/loaded' ) && 'builder' === get_post_meta( $id, '_elementor_edit_mode', true ) );
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! yacp_is_setup_page() ) {
			return;
		}
		wp_enqueue_style( 'yac-setup-pages', YALLA_AC_URI . '/assets/css/pages.css', array( 'yac-main' ), YALLA_AC_VERSION );
	},
	20
);

/* Inside the Elementor editor preview too. */
add_action(
	'elementor/preview/enqueue_styles',
	function () {
		wp_enqueue_style( 'yac-setup-pages', YALLA_AC_URI . '/assets/css/pages.css', array(), YALLA_AC_VERSION );
	}
);

add_filter(
	'body_class',
	function ( $classes ) {
		if ( yacp_is_setup_page() ) {
			$classes[] = 'yacp-page';
			if ( yacp_is_block_canvas( get_queried_object_id() ) ) {
				$classes[] = 'yacp-canvas-page';
			}
		}
		return $classes;
	}
);

/* Block version of designed pages: full-width template (the theme's page.php narrows content to 820px). */
add_filter(
	'template_include',
	function ( $template ) {
		if ( is_page() && yacp_is_block_canvas( get_queried_object_id() ) && function_exists( 'yalla_ac_header_mode' ) ) {
			return YALLA_AC_DIR . '/inc/pages/template.php';
		}
		return $template;
	},
	9995
);

/*
---------------------------------------------------------------------------
 * Pages built by older setup versions kept the second hero photo (`yacp_inset` on a YAC Hero) and
 * the campus photos of a feature tile (`yacp_photos` on a YAC Feature tiles row) in extra keys.
 * The theme widgets now have real controls for them ("Second image", "Photos"): map the old keys
 * onto those when Elementor loads a page, so the photos show and stay when the page is re-saved.
 * -------------------------------------------------------------------------
 */

/**
 * Move the old extra photo keys onto the theme widgets' controls.
 *
 * @param array $elements Elementor elements data.
 * @return array
 */
function yacp_migrate_photo_keys( $elements ) {
	if ( ! is_array( $elements ) ) {
		return $elements;
	}
	foreach ( $elements as $k => $el ) {
		if ( ! is_array( $el ) ) {
			continue;
		}
		$type = $el['widgetType'] ?? '';
		if ( 'yac-hero' === $type && ! empty( $el['settings']['yacp_inset'] ) && is_array( $el['settings']['yacp_inset'] ) ) {
			if ( empty( $el['settings']['image2']['id'] ) && empty( $el['settings']['image2']['url'] ) ) {
				$el['settings']['image2'] = $el['settings']['yacp_inset'];
			}
			unset( $el['settings']['yacp_inset'] );
		}
		if ( 'yac-bento' === $type && ! empty( $el['settings']['tiles'] ) && is_array( $el['settings']['tiles'] ) ) {
			foreach ( $el['settings']['tiles'] as $i => $t ) {
				if ( is_array( $t ) && ! empty( $t['yacp_photos'] ) && is_array( $t['yacp_photos'] ) ) {
					if ( empty( $t['photos'] ) ) {
						$t['photos'] = array_values( array_filter( $t['yacp_photos'], 'is_array' ) );
					}
					unset( $t['yacp_photos'] );
					$el['settings']['tiles'][ $i ] = $t;
				}
			}
		}
		if ( ! empty( $el['elements'] ) ) {
			$el['elements'] = yacp_migrate_photo_keys( $el['elements'] );
		}
		$elements[ $k ] = $el;
	}
	return $elements;
}
add_filter( 'elementor/document/load/data', 'yacp_migrate_photo_keys', 5 );
add_filter( 'elementor/frontend/builder_content_data', 'yacp_migrate_photo_keys', 5 );

/*
 * Academy photos below the hero load lazily. WordPress leaves the first few images of a page eager,
 * but on the designed pages those are the hero (explicitly eager + high priority); the rest sit below the fold.
 */
add_filter(
	'wp_get_attachment_image_attributes',
	function ( $attr, $attachment ) {
		if ( is_admin() || empty( $attachment->ID ) || ! empty( $attr['loading'] ) || ! empty( $attr['fetchpriority'] ) ) {
			return $attr;
		}
		if ( get_post_meta( $attachment->ID, '_yac_media_key', true ) ) {
			$attr['loading'] = 'lazy';
		}
		return $attr;
	},
	10,
	2
);

/*
---------------------------------------------------------------------------
 * Shortcodes.
 * -------------------------------------------------------------------------
 */

/**
 * [yac_price amount="499"] → the amount in the store currency, with the second
 * currency line when it is on (Customizer › Yalla Academy › Prices).
 *
 * @param array $atts Attributes.
 * @return string
 */
function yacp_sc_price( $atts ) {
	$a = shortcode_atts( array( 'amount' => 0 ), $atts, 'yac_price' );
	$v = (float) preg_replace( '/[^0-9.]/', '', (string) $a['amount'] );
	return $v > 0 && function_exists( 'yalla_ac_price_html' ) ? yalla_ac_price_html( $v, array( 'context' => 'enrol' ) ) : '';
}
add_shortcode( 'yac_price', 'yacp_sc_price' );

/**
 * [yac_setup_note]…[/yac_setup_note] — a reminder only editors can see.
 *
 * @param array  $atts    Attributes.
 * @param string $content Note.
 * @return string
 */
function yacp_sc_note( $atts, $content = '' ) {
	if ( ! current_user_can( 'edit_pages' ) ) {
		return '';
	}
	return '<div class="yacp-adminnote" role="note"><b>' . esc_html__( 'Note for editors (hidden from visitors):', 'yalla' ) . '</b> ' . esc_html( $content ) . '</div>';
}
add_shortcode( 'yac_setup_note', 'yacp_sc_note' );

/**
 * [yac_setup_courses] — the theme's course slider for the block version of the Home page.
 *
 * @param array $atts Attributes.
 * @return string
 */
function yacp_sc_courses( $atts ) {
	$a = shortcode_atts(
		array(
			'kicker' => '',
			'title'  => '',
			'dim'    => '',
			'count'  => 8,
			'layout' => 'slider',
		),
		$atts,
		'yac_setup_courses'
	);
	if ( ! function_exists( 'yalla_ac_course_card' ) || ! post_type_exists( 'yl_course' ) ) {
		return '';
	}
	$q = new WP_Query(
		array(
			'post_type'           => 'yl_course',
			'post_status'         => 'publish',
			'posts_per_page'      => max( 1, min( 24, (int) $a['count'] ) ),
			'orderby'             => 'menu_order date',
			'order'               => 'ASC',
			'ignore_sticky_posts' => true,
			'no_found_rows'       => true,
		)
	);
	if ( ! $q->have_posts() ) {
		return '';
	}
	$slider = 'slider' === $a['layout'];
	$nav    = $slider ? '<div class="yac-slider__nav"><button type="button" class="yac-arrow" data-yac-prev aria-label="' . esc_attr__( 'Previous', 'yalla' ) . '">' . yacp_icon( 'arrow-l', 18 ) . '</button><button type="button" class="yac-arrow" data-yac-next aria-label="' . esc_attr__( 'Next', 'yalla' ) . '">' . yacp_icon( 'arrow', 18 ) . '</button></div>' : '';
	ob_start();
	echo '<div class="yac-w yac-slider"' . ( $slider ? ' data-yac-slider' : '' ) . '>';
	echo yacp_heading( $a['kicker'], $a['title'], $a['dim'], '', $nav ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo $slider ? '<div class="yac-track">' : '<div class="yac-grid3">';
	while ( $q->have_posts() ) {
		$q->the_post();
		yalla_ac_course_card( get_post() );
	}
	wp_reset_postdata();
	echo '</div></div>';
	return ob_get_clean();
}
add_shortcode( 'yac_setup_courses', 'yacp_sc_courses' );
