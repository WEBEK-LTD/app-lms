<?php
/**
 * Elementor widgets under a "Yalla" category, one per theme section (hero,
 * page header, paths, courses, why us, instructors, shop, testimonials,
 * journal, questions, app, newsletter, contact, story, values, numbers, call
 * to action, categories). They print the theme's own template parts, so they
 * look exactly like the PHP pages. Nothing loads without Elementor.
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
		'hero'         => 'Yalla_Theme_Widget_Hero',
		'page-header'  => 'Yalla_Theme_Widget_Page_Header',
		'paths'        => 'Yalla_Theme_Widget_Paths',
		'courses'      => 'Yalla_Theme_Widget_Courses',
		'why'          => 'Yalla_Theme_Widget_Why',
		'instructors'  => 'Yalla_Theme_Widget_Instructors',
		'shop'         => 'Yalla_Theme_Widget_Shop',
		'testimonials' => 'Yalla_Theme_Widget_Testimonials',
		'journal'      => 'Yalla_Theme_Widget_Journal',
		'faq'          => 'Yalla_Theme_Widget_Faq',
		'app'          => 'Yalla_Theme_Widget_App',
		'newsletter'   => 'Yalla_Theme_Widget_Newsletter',
		'contact'      => 'Yalla_Theme_Widget_Contact',
		'story'        => 'Yalla_Theme_Widget_Story',
		'values'       => 'Yalla_Theme_Widget_Values',
		'stats'        => 'Yalla_Theme_Widget_Stats',
		'cta'          => 'Yalla_Theme_Widget_Cta',
		'categories'   => 'Yalla_Theme_Widget_Categories',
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
 * Tabs and course rows work again after Elementor re-renders a widget.
 */
function yalla_theme_elementor_frontend_script() {
	wp_add_inline_script( 'elementor-frontend', 'jQuery(window).on("elementor/frontend/init",function(){window.elementorFrontend.hooks.addAction("frontend/element_ready/global",function(s){if(window.yallaThemeInit&&s&&s[0]){window.yallaThemeInit(s[0]);}});});' );
}
add_action( 'elementor/frontend/after_enqueue_scripts', 'yalla_theme_elementor_frontend_script' );

/**
 * Elementor's header/footer locations (Theme Builder) can replace the theme's.
 *
 * @param \ElementorPro\Modules\ThemeBuilder\Classes\Locations_Manager $manager Locations.
 */
function yalla_theme_elementor_locations( $manager ) {
	$manager->register_all_core_location();
}
add_action( 'elementor/theme/register_locations', 'yalla_theme_elementor_locations' );
