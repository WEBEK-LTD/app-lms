<?php
/**
 * Theme supports, menus, image sizes and body classes.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Keeps a number and its unit on one line: the space after a digit or a %d or %s placeholder
 * in the theme's translated strings becomes a no-break space.
 *
 * @param string $text Translated text.
 * @return string
 */
function yalla_theme_keep_units( $text ) {
	if ( ! is_string( $text ) || false === strpos( $text, ' ' ) ) {
		return $text;
	}
	$out = preg_replace( '/(?<=\d|%d|\$d|%s|\$s) (?=\p{L})/u', "\xC2\xA0", $text );
	return is_string( $out ) ? $out : $text;
}

/**
 * Registers theme features.
 */
function yalla_theme_setup() {
	load_theme_textdomain( 'yalla', YALLA_THEME_DIR . 'languages' );
	// A number and its unit never break across lines ("%d min read", "6 weeks").
	foreach ( array( 'gettext_yalla', 'ngettext_yalla', 'gettext_with_context_yalla', 'ngettext_with_context_yalla' ) as $yalla_hook ) {
		add_filter( $yalla_hook, 'yalla_theme_keep_units', 20 );
	}

	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'customize-selective-refresh-widgets' );
	add_theme_support(
		'html5',
		array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' )
	);
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 84,
			'width'       => 84,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	add_editor_style( 'assets/css/editor.css' );

	set_post_thumbnail_size( 1200, 800, true );
	add_image_size( 'yalla-card', 720, 480, true );
	add_image_size( 'yalla-square', 600, 600, true );
	add_image_size( 'yalla-portrait', 600, 720, true );
	add_image_size( 'yalla-wide', 1600, 900, true );

	register_nav_menus(
		array(
			'primary' => __( 'Main menu', 'yalla' ),
			'footer'  => __( 'Footer columns (top-level items are column titles)', 'yalla' ),
			'legal'   => __( 'Footer legal links', 'yalla' ),
		)
	);
}
add_action( 'after_setup_theme', 'yalla_theme_setup' );

/**
 * Content width for embeds.
 */
function yalla_theme_content_width() {
	$GLOBALS['content_width'] = (int) apply_filters( 'yalla_theme_content_width', 760 );
}
add_action( 'after_setup_theme', 'yalla_theme_content_width', 0 );

/**
 * Is this request drawn by a full-screen Yalla LMS template (learning page,
 * exam, dashboard, sign-in, certificate)? Those carry their own design, so the
 * theme keeps its styles off them.
 *
 * @return bool
 */
function yalla_theme_is_plugin_screen() {
	return ! empty( $GLOBALS['yalla_theme_plugin_screen'] );
}

/**
 * Notes when the final template is one of the plugin's full-screen ones.
 *
 * @param string $template Template path.
 * @return string
 */
function yalla_theme_watch_template( $template ) {
	if ( defined( 'YALLA_LMS_DIR' ) && is_string( $template ) && 0 === strpos( wp_normalize_path( $template ), wp_normalize_path( YALLA_LMS_DIR . 'templates/' ) ) ) {
		$rel = substr( wp_normalize_path( $template ), strlen( wp_normalize_path( YALLA_LMS_DIR . 'templates/' ) ) );
		if ( ! yalla_theme_plugin_page_in_theme( $rel ) ) {
			$GLOBALS['yalla_theme_plugin_screen'] = true;
		}
	}
	return $template;
}
add_filter( 'template_include', 'yalla_theme_watch_template', 9999 );

/**
 * Plugin templates drawn inside the theme's header and footer, which need the
 * theme's styles: the course page, public profiles, and the learning page or
 * dashboard when Yalla LMS › Design puts them inside the site's header
 * (Learning Mode › Classic, or Header & Footer).
 *
 * @param string $rel Template path inside the plugin's templates/ folder.
 * @return bool
 */
function yalla_theme_plugin_page_in_theme( $rel ) {
	if ( 'course/single.php' === $rel || 0 === strpos( $rel, 'profile/' ) ) {
		return true;
	}
	$areas = array(
		'learn/page.php'     => 'learning_area',
		'dashboard/page.php' => 'dashboard',
	);
	if ( isset( $areas[ $rel ] ) && method_exists( '\\YallaLMS\\Core\\Design', 'site_part' ) ) {
		return \YallaLMS\Core\Design::site_part( $areas[ $rel ], 'header' );
	}
	return false;
}

/**
 * Body classes for the style and layout.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yalla_theme_body_class( $classes ) {
	if ( yalla_theme_is_plugin_screen() ) {
		return $classes;
	}
	$classes[] = 'yl-theme';
	$classes[] = 'yl-style-' . yalla_theme_style();
	if ( get_theme_mod( 'yalla_sticky', true ) ) {
		$classes[] = 'yl-sticky';
	}
	// Header style: floating, solid, or over the home hero (solid elsewhere and once the page scrolls).
	$header = yalla_theme_header_style();
	if ( 'overlay' === $header && ! ( is_front_page() && ! yalla_theme_home_uses_content() && in_array( 'hero', yalla_theme_home_sections(), true ) ) ) {
		$header = 'solid';
	}
	$classes[] = 'yl-hdr-' . $header;
	return $classes;
}
add_filter( 'body_class', 'yalla_theme_body_class' );

/**
 * Smaller excerpts for cards.
 *
 * @return int
 */
function yalla_theme_excerpt_length() {
	return 24;
}
add_filter( 'excerpt_length', 'yalla_theme_excerpt_length' );

/**
 * Plain ellipsis after excerpts.
 *
 * @return string
 */
function yalla_theme_excerpt_more() {
	return '…';
}
add_filter( 'excerpt_more', 'yalla_theme_excerpt_more' );

/**
 * Pingback header for posts that accept pings.
 */
function yalla_theme_pingback() {
	if ( is_singular() && pings_open() ) {
		printf( '<link rel="pingback" href="%s">' . "\n", esc_url( get_bloginfo( 'pingback_url' ) ) );
	}
}
add_action( 'wp_head', 'yalla_theme_pingback' );

/**
 * Block patterns for the About, FAQ and legal pages, a page introduction and
 * an image with text (Page builders › Gutenberg; see inc/builders.php).
 */
function yalla_theme_patterns() {
	if ( ! function_exists( 'register_block_pattern' ) ) {
		return;
	}
	register_block_pattern_category( 'yalla', array( 'label' => __( 'Yalla', 'yalla' ) ) );
	$dir = YALLA_THEME_DIR . 'inc/patterns/';
	foreach ( array( 'intro', 'feature', 'story', 'values', 'faq', 'cta' ) as $p ) {
		$file = $dir . $p . '.php';
		if ( is_readable( $file ) ) {
			$pattern = require $file;
			if ( is_array( $pattern ) ) {
				register_block_pattern( 'yalla/' . $p, $pattern );
			}
		}
	}
}
add_action( 'init', 'yalla_theme_patterns' );
