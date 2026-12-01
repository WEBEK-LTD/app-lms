<?php
/**
 * Elementor integration: Yalla Academy widget category + widgets.
 * Supports Elementor 3.x and later (new and legacy registration hooks).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Widget classes, keyed by file.
 *
 * @return array<string,string>
 */
function yalla_ac_elementor_widgets() {
	return array(
		'hero'     => 'Yalla_AC_Widget_Hero',
		'heading'  => 'Yalla_AC_Widget_Heading',
		'program'  => 'Yalla_AC_Widget_Program',
		'courses'  => 'Yalla_AC_Widget_Courses',
		'products' => 'Yalla_AC_Widget_Products',
		'bento'    => 'Yalla_AC_Widget_Bento',
		'cta'      => 'Yalla_AC_Widget_CTA',
		'posts'    => 'Yalla_AC_Widget_Posts',
		'apps'     => 'Yalla_AC_Widget_Apps',
	);
}

add_action(
	'elementor/elements/categories_registered',
	function ( $manager ) {
		$manager->add_category(
			'yac',
			array(
				'title' => __( 'Yalla Academy', 'yalla' ),
				'icon'  => 'fa fa-graduation-cap',
			)
		);
	}
);

/**
 * Load base + widget files.
 */
function yalla_ac_elementor_load_widgets() {
	require_once YALLA_AC_DIR . '/inc/elementor/class-yalla-ac-widget-base.php';
	foreach ( array_keys( yalla_ac_elementor_widgets() ) as $file ) {
		require_once YALLA_AC_DIR . '/inc/elementor/widgets/class-yalla-ac-widget-' . $file . '.php';
	}
}

/* Elementor 3.5+ */
add_action(
	'elementor/widgets/register',
	function ( $manager ) {
		yalla_ac_elementor_load_widgets();
		foreach ( yalla_ac_elementor_widgets() as $class ) {
			if ( class_exists( $class ) ) {
				$manager->register( new $class() );
			}
		}
	}
);

/* Elementor < 3.5 */
add_action(
	'elementor/widgets/widgets_registered',
	function ( $manager ) {
		if ( did_action( 'elementor/widgets/register' ) || ! method_exists( $manager, 'register_widget_type' ) ) {
			return;
		}
		yalla_ac_elementor_load_widgets();
		foreach ( yalla_ac_elementor_widgets() as $class ) {
			if ( class_exists( $class ) ) {
				$manager->register_widget_type( new $class() );
			}
		}
	}
);

/* Elementor Pro theme locations (header/footer can be replaced from Theme Builder). */
add_action(
	'elementor/theme/register_locations',
	function ( $manager ) {
		$manager->register_all_core_location();
	}
);

/* Make the theme stylesheet load inside the Elementor editor preview. */
add_action(
	'elementor/preview/enqueue_styles',
	function () {
		wp_enqueue_style( 'yac-main' );
	}
);
