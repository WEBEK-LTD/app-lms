<?php
/**
 * Elementor widgets under a "Yalla" category: courses, course categories,
 * hero, numbers, testimonials, call to action and instructors. They print
 * the same markup as the theme's own sections. Nothing loads without Elementor.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Adds the Yalla widget category.
 *
 * @param \Elementor\Elements_Manager $manager Elements manager.
 */
function yalla_theme_elementor_category( $manager ) {
	$manager->add_category(
		'yalla',
		array(
			'title' => __( 'Yalla', 'yalla' ),
			'icon'  => 'eicon-folder',
		)
	);
}
add_action( 'elementor/elements/categories_registered', 'yalla_theme_elementor_category' );

/**
 * Registers the widgets.
 *
 * @param \Elementor\Widgets_Manager $manager Widgets manager.
 */
function yalla_theme_elementor_widgets( $manager ) {
	if ( ! class_exists( '\Elementor\Widget_Base' ) ) {
		return;
	}
	$dir = YALLA_THEME_DIR . 'inc/elementor/';
	require_once $dir . 'class-yalla-theme-widget.php';
	$widgets = array(
		'courses'      => 'Yalla_Theme_Widget_Courses',
		'categories'   => 'Yalla_Theme_Widget_Categories',
		'hero'         => 'Yalla_Theme_Widget_Hero',
		'stats'        => 'Yalla_Theme_Widget_Stats',
		'testimonials' => 'Yalla_Theme_Widget_Testimonials',
		'cta'          => 'Yalla_Theme_Widget_Cta',
		'instructors'  => 'Yalla_Theme_Widget_Instructors',
	);
	foreach ( $widgets as $file => $class ) {
		require_once $dir . 'class-yalla-theme-widget-' . $file . '.php';
		$manager->register( new $class() );
	}
}
add_action( 'elementor/widgets/register', 'yalla_theme_elementor_widgets' );

/**
 * Theme styles inside the Elementor editor preview too.
 */
function yalla_theme_elementor_preview() {
	wp_enqueue_style( 'yalla-theme', YALLA_THEME_URI . 'assets/css/theme.css', array(), YALLA_THEME_VERSION );
	wp_add_inline_style( 'yalla-theme', yalla_theme_tokens_css() );
}
add_action( 'elementor/preview/enqueue_styles', 'yalla_theme_elementor_preview' );

/**
 * Elementor's header/footer locations (Theme Builder) can replace the theme's.
 *
 * @param \ElementorPro\Modules\ThemeBuilder\Classes\Locations_Manager $manager Locations.
 */
function yalla_theme_elementor_locations( $manager ) {
	$manager->register_all_core_location();
}
add_action( 'elementor/theme/register_locations', 'yalla_theme_elementor_locations' );
