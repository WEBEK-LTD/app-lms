<?php
/**
 * Page builders (Yalla LMS › Settings › Theme & Store, or Customizer › Yalla
 * theme › Page builders): each integration runs only when it is ticked.
 *
 * - Block editor (Gutenberg): the Yalla block patterns and the full-width
 *   page template.
 * - Elementor: the Yalla widgets and category, Elementor pages from the
 *   starter screen, the Yalla sections in Elementor's library and the
 *   Theme Builder locations.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Turns off the integrations that are not ticked.
 */
function yalla_theme_builders_apply() {
	if ( ! yalla_theme_builder_on( 'elementor' ) ) {
		remove_action( 'elementor/elements/categories_registered', 'yalla_theme_elementor_category' );
		remove_action( 'elementor/widgets/register', 'yalla_theme_elementor_widgets' );
		remove_action( 'elementor/preview/enqueue_styles', 'yalla_theme_elementor_preview' );
		remove_action( 'elementor/frontend/after_enqueue_scripts', 'yalla_theme_elementor_frontend_script' );
		remove_action( 'elementor/theme/register_locations', 'yalla_theme_elementor_locations' );
	}
	if ( ! yalla_theme_builder_on( 'gutenberg' ) ) {
		remove_action( 'init', 'yalla_theme_patterns' );
	}
}
add_action( 'after_setup_theme', 'yalla_theme_builders_apply' );

/**
 * The full-width template is offered while a page builder is ticked.
 *
 * @param array $templates Page templates.
 * @return array
 */
function yalla_theme_builders_templates( $templates ) {
	if ( ! yalla_theme_builders() ) {
		unset( $templates['page-templates/full-width.php'] );
	}
	return $templates;
}
add_filter( 'theme_page_templates', 'yalla_theme_builders_templates' );
add_filter( 'theme_post_templates', 'yalla_theme_builders_templates' );
