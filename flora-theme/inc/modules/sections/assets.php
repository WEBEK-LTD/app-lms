<?php
/**
 * The sections' stylesheet and script. The stylesheet loads in the head on
 * pages that are likely to hold sections (home, pages, built posts); any
 * other page that draws a section gets it late. The script is deferred and
 * only enqueued when a section that needs it is drawn.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the files.
 */
function yf_sections_register_assets() {
	$deps = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
	wp_register_style( 'yf-sections', yf_asset( 'css/sections.css' ), $deps, YF_VERSION );
	wp_register_script(
		'yf-sections',
		yf_asset( 'js/sections.js' ),
		array(),
		YF_VERSION,
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);
	wp_localize_script(
		'yf-sections',
		'yfSections',
		array(
			'i18n' => array(
				'pause' => __( 'Pause the slideshow', 'yalla-flora' ),
				'play'  => __( 'Play the slideshow', 'yalla-flora' ),
				/* translators: 1: current slide, 2: number of slides */
				'of'    => __( '%1$s of %2$s', 'yalla-flora' ),
				'over'  => __( 'This sale has ended.', 'yalla-flora' ),
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yf_sections_register_assets', 15 );

/**
 * Enqueues the stylesheet early where sections are likely.
 */
function yf_sections_enqueue_early() {
	if ( is_front_page() || is_home() || is_page() || yf_sections_built_page() ) {
		wp_enqueue_style( 'yf-sections' );
	}
}
add_action( 'wp_enqueue_scripts', 'yf_sections_enqueue_early', 20 );

/**
 * Whether the current singular post is built with a page builder.
 *
 * @return bool
 */
function yf_sections_built_page() {
	if ( ! is_singular() ) {
		return false;
	}
	$id = (int) get_queried_object_id();
	if ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $id ) ) {
		return true;
	}
	return 'builder' === get_post_meta( $id, '_elementor_edit_mode', true );
}

/**
 * Enqueues the files when a section is drawn.
 *
 * @param bool $script The section needs the script.
 */
function yf_sections_enqueue( $script = false ) {
	if ( is_admin() && ! wp_doing_ajax() && ! defined( 'REST_REQUEST' ) ) {
		return;
	}
	if ( ! wp_style_is( 'yf-sections', 'registered' ) && did_action( 'init' ) ) {
		yf_sections_register_assets();
	}
	wp_enqueue_style( 'yf-sections' );
	if ( $script ) {
		wp_enqueue_script( 'yf-sections' );
	}
}

/**
 * The stylesheet and script inside Elementor's preview.
 */
function yf_sections_elementor_preview_assets() {
	yf_sections_register_assets();
	wp_enqueue_style( 'yf-sections' );
	wp_enqueue_script( 'yf-sections' );
}
add_action( 'elementor/preview/enqueue_styles', 'yf_sections_elementor_preview_assets' );

/**
 * Sections drawn again by Elementor start their script again.
 */
function yf_sections_elementor_frontend_script() {
	wp_add_inline_script( 'elementor-frontend', 'window.jQuery&&window.jQuery(window).on("elementor/frontend/init",function(){if(!window.elementorFrontend||!window.elementorFrontend.hooks)return;window.elementorFrontend.hooks.addAction("frontend/element_ready/global",function(s){var el=s&&s[0];if(el&&window.yfSectionsInit){window.yfSectionsInit(el);}});});' );
}
add_action( 'elementor/frontend/after_enqueue_scripts', 'yf_sections_elementor_frontend_script' );
