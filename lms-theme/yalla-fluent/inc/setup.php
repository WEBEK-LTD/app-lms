<?php
/**
 * How the Fluent look joins the theme: its style sheet, script and fonts on
 * top of the theme's own, the templates it draws itself, and its pages in the
 * page editor's template list.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The look's own page templates.
 *
 * @return array<string,string> File => name.
 */
function yalla_fl_page_templates() {
	return array(
		'yalla-fluent/page-levels.php'  => __( 'Levels (Fluent)', 'yalla' ),
		'yalla-fluent/page-test.php'    => __( 'Placement test (Fluent)', 'yalla' ),
		'yalla-fluent/page-pricing.php' => __( 'Pricing (Fluent)', 'yalla' ),
	);
}

add_filter(
	'theme_page_templates',
	function ( $pages ) {
		return yalla_fl_active() ? $pages + yalla_fl_page_templates() : $pages;
	}
);

/**
 * The front page is the look's own, unless it was built in an editor.
 *
 * @param string $template Template.
 * @return string
 */
function yalla_fl_route( $template ) {
	if ( ! yalla_fl_active() ) {
		return $template;
	}
	if ( is_front_page() && ! ( is_home() && is_paged() ) && ! yalla_theme_home_uses_content() && 0 === strpos( wp_normalize_path( (string) $template ), wp_normalize_path( YALLA_THEME_DIR ) ) ) {
		return YALLA_FL_DIR . '/front-page.php';
	}
	return $template;
}
add_filter( 'template_include', 'yalla_fl_route', 50 );

/**
 * Fonts of the look, from the theme's own files (nothing is asked of another site).
 *
 * @return string CSS.
 */
function yalla_fl_font_css() {
	$latin = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD';
	$ext   = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF';
	$arab  = 'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC';
	$list  = array();
	foreach ( array( '700-normal', '800-normal', '600-italic' ) as $w ) {
		$list[] = array( 'Fluent Display', 'schibsted-grotesk-latin-' . $w, $w, $latin );
		$list[] = array( 'Fluent Display', 'schibsted-grotesk-latin-ext-' . $w, $w, $ext );
	}
	foreach ( array( 400, 500, 600, 700 ) as $w ) {
		$list[] = array( 'Fluent Text', 'figtree-latin-' . $w . '-normal', $w . '-normal', $latin );
		$list[] = array( 'Fluent Text', 'figtree-latin-ext-' . $w . '-normal', $w . '-normal', $ext );
		$list[] = array( 'Fluent Arabic', 'ibm-plex-sans-arabic-arabic-' . $w . '-normal', $w . '-normal', $arab );
	}
	$css = '';
	foreach ( $list as $f ) {
		list( $weight, $style ) = explode( '-', $f[2] );
		$css                   .= '@font-face{font-family:"' . $f[0] . '";font-style:' . $style . ';font-weight:' . $weight . ';font-display:swap;src:url(' . esc_url( YALLA_FL_URI . '/assets/fonts/' . $f[1] . '.woff2' ) . ') format("woff2");unicode-range:' . $f[3] . '}';
	}
	return $css;
}

/**
 * The colours and fonts an admin can change.
 *
 * @return string CSS.
 */
function yalla_fl_tokens_css() {
	$brand  = yalla_theme_brand();
	$latin  = (string) get_theme_mod( 'yalla_font_latin', '' );
	$arabic = (string) get_theme_mod( 'yalla_font_arabic', '' );
	$fonts  = yalla_theme_fonts();
	$ar     = $arabic ? '"' . $fonts['arabic'] . '"' : '"Fluent Arabic"';
	$text   = $latin ? '"' . $fonts['latin'] . '"' : '"Fluent Text"';
	$show   = $latin ? '"' . $fonts['latin'] . '"' : '"Fluent Display"';
	$end    = ',system-ui,-apple-system,"Segoe UI",sans-serif';
	return ':root{--fl-brand:' . $brand . ';--fl-on:' . yalla_theme_on( $brand ) . ';--fl-brand-t:' . yalla_theme_legible( $brand, '#f4f3ef', 4.5, '#000000' )
		. ';--fl-text:' . $text . ',' . $ar . $end . ';--fl-display:' . $show . ',' . $ar . $end . ';--yl-font:var(--fl-text);--yl-font-ar:var(--fl-text)}';
}

/** Style sheet and script, after the theme's. */
function yalla_fl_assets() {
	if ( ! yalla_fl_active() || yalla_theme_is_plugin_screen() ) {
		return;
	}
	wp_enqueue_style( 'yalla-fluent', YALLA_FL_URI . '/assets/css/fluent.css', array( 'yalla-theme' ), YALLA_THEME_VERSION );
	wp_add_inline_style( 'yalla-fluent', yalla_fl_font_css() . yalla_fl_tokens_css() );
	wp_enqueue_script( 'yalla-fluent', YALLA_FL_URI . '/assets/js/fluent.js', array(), YALLA_THEME_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'yalla_fl_assets', 22 );

/** The fonts above the fold, early. */
function yalla_fl_preload() {
	if ( ! yalla_fl_active() || yalla_theme_is_plugin_screen() || get_theme_mod( 'yalla_font_latin', '' ) ) {
		return;
	}
	$files = is_rtl() ? array( 'ibm-plex-sans-arabic-arabic-700-normal', 'ibm-plex-sans-arabic-arabic-400-normal' ) : array( 'schibsted-grotesk-latin-800-normal', 'figtree-latin-400-normal' );
	foreach ( $files as $f ) {
		echo '<link rel="preload" href="' . esc_url( YALLA_FL_URI . '/assets/fonts/' . $f . '.woff2' ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}
}
add_action( 'wp_head', 'yalla_fl_preload', 1 );
