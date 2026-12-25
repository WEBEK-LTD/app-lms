<?php
/**
 * Theme supports, menus, image sizes, text domains.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Theme supports and menus.
 */
function yf_setup() {
	load_theme_textdomain( 'yalla-flora', YF_DIR . 'languages' );
	// The shared Yalla Editor and licence screens speak the Yalla theme's text domain.
	$yalla_mo = YF_DIR . 'languages/yalla-' . determine_locale() . '.mo';
	if ( is_readable( $yalla_mo ) ) {
		load_textdomain( 'yalla', $yalla_mo );
	}

	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 120,
			'width'       => 360,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	add_theme_support(
		'woocommerce',
		array(
			'thumbnail_image_width' => 640,
			'single_image_width'    => 1100,
			'product_grid'          => array(
				'default_rows'    => 3,
				'min_rows'        => 1,
				'default_columns' => 4,
				'min_columns'     => 2,
				'max_columns'     => 5,
			),
		)
	);
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	add_image_size( 'yf-card', 640, 800, true );    // Product cards: 4:5 portrait, like a bouquet photo.
	add_image_size( 'yf-arch', 720, 960, true );    // Arch frames on sections.
	add_image_size( 'yf-wide', 1920, 1080, false ); // Heroes and banners.

	register_nav_menus(
		array(
			'primary'   => __( 'Main menu', 'yalla-flora' ),
			'secondary' => __( 'Top bar menu', 'yalla-flora' ),
			'footer'    => __( 'Footer menu', 'yalla-flora' ),
			'legal'     => __( 'Legal links', 'yalla-flora' ),
			'mobile'    => __( 'Mobile menu', 'yalla-flora' ),
		)
	);
}
add_action( 'after_setup_theme', 'yf_setup' );

/**
 * Loads a template's own words beside the theme's. Where both files have a
 * word, the one loaded first answers: the template's while it dresses the
 * shop, the theme's otherwise.
 *
 * @param string $template Template key.
 * @param string $file     The template's language file.
 * @param string $mofile   The theme's own, being loaded.
 */
function yf_load_template_words( $template, $file, $mofile ) {
	$now = yf_settings_raw();
	if ( ( $now['design.template'] ?? 'atelier' ) !== $template && is_readable( $mofile ) ) {
		load_textdomain( 'yalla-flora', $mofile );
	}
	load_textdomain( 'yalla-flora', $file );
}

/**
 * Content width for embeds.
 */
function yf_content_width() {
	$GLOBALS['content_width'] = 1240; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
}
add_action( 'after_setup_theme', 'yf_content_width', 0 );

/**
 * Widget areas (the footer builder can also place them).
 */
function yf_widgets() {
	foreach ( array(
		'yf-shop'     => __( 'Shop filters', 'yalla-flora' ),
		'yf-footer-1' => __( 'Footer column 1', 'yalla-flora' ),
		'yf-footer-2' => __( 'Footer column 2', 'yalla-flora' ),
		'yf-footer-3' => __( 'Footer column 3', 'yalla-flora' ),
		'yf-footer-4' => __( 'Footer column 4', 'yalla-flora' ),
	) as $id => $name ) {
		register_sidebar(
			array(
				'id'            => $id,
				'name'          => $name,
				'before_widget' => '<section id="%1$s" class="yf-widget %2$s">',
				'after_widget'  => '</section>',
				'before_title'  => '<h3 class="yf-widget__title">',
				'after_title'   => '</h3>',
			)
		);
	}
}
add_action( 'widgets_init', 'yf_widgets' );

/**
 * Which page builders are on (Settings › General): yalla, elementor, gutenberg.
 *
 * @param string $builder Builder key.
 * @return bool
 */
function yf_builder_on( $builder ) {
	return (bool) yf_opt( 'builders.' . $builder, true );
}
