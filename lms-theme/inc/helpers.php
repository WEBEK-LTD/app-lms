<?php
/**
 * Small helpers used across templates.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The icon set (Material Symbols Rounded paths), by key.
 *
 * @return array<string,string>
 */
function yalla_theme_icons() {
	static $icons = null;
	if ( null === $icons ) {
		$icons = require YALLA_THEME_DIR . 'inc/icons.php';
	}
	return $icons;
}

/**
 * Inline SVG icon (Material Symbols Rounded).
 *
 * @param string $name      Icon key from inc/icons.php.
 * @param int    $size      Pixel size.
 * @param string $css_class Extra class.
 * @return string
 */
function yalla_theme_icon( $name, $size = 18, $css_class = '' ) {
	$icons = yalla_theme_icons();
	if ( ! isset( $icons[ $name ] ) ) {
		return '';
	}
	$class = 'yl-i' . ( $css_class ? ' ' . $css_class : '' );
	return '<svg class="' . esc_attr( $class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' . $icons[ $name ] . '</svg>';
}

/**
 * Echoes an icon.
 *
 * @param string $name      Icon key.
 * @param int    $size      Pixel size.
 * @param string $css_class Extra class.
 */
function yalla_theme_e_icon( $name, $size = 18, $css_class = '' ) {
	echo yalla_theme_icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG paths from inc/icons.php.
}

/**
 * Allowed tags for icon markup passed through wp_kses.
 *
 * @return array
 */
function yalla_theme_svg_kses() {
	return array(
		'svg'  => array(
			'class'       => true,
			'width'       => true,
			'height'      => true,
			'viewbox'     => true,
			'fill'        => true,
			'aria-hidden' => true,
			'focusable'   => true,
		),
		'path' => array( 'd' => true ),
	);
}

/**
 * Turns "Learn the craft from {people who practise it.}" into escaped HTML
 * where the part in braces is wrapped in an accent span.
 *
 * @param string $text      Plain text with an optional {accent} part.
 * @param string $css_class Class of the accent span.
 * @return string Escaped HTML.
 */
function yalla_theme_accent( $text, $css_class = 'yl-accent' ) {
	$text  = (string) $text;
	$open  = strpos( $text, '{' );
	$close = false === $open ? false : strpos( $text, '}', $open );
	if ( false === $open || false === $close ) {
		return esc_html( $text );
	}
	return esc_html( substr( $text, 0, $open ) ) . '<span class="' . esc_attr( $css_class ) . '">' . esc_html( substr( $text, $open + 1, $close - $open - 1 ) ) . '</span>' . esc_html( substr( $text, $close + 1 ) );
}

/**
 * ' lang="ar"' for Arabic text shown on a page in another language (an Arabic
 * template on an English site), so it gets Arabic line height; '' otherwise.
 *
 * @param string $text Text shown.
 * @return string
 */
function yalla_theme_lang_attr( $text ) {
	if ( ! preg_match( '/\p{Arabic}/u', (string) $text ) || 'ar' === substr( (string) determine_locale(), 0, 2 ) ) {
		return '';
	}
	return ' lang="ar"';
}

/**
 * Echoes yalla_theme_lang_attr().
 *
 * @param string $text Text shown.
 */
function yalla_theme_e_lang_attr( $text ) {
	echo yalla_theme_lang_attr( $text ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a fixed attribute.
}

/**
 * Number with Western digits in every language.
 *
 * @param float|int $n        Number.
 * @param int       $decimals Decimals.
 * @return string
 */
function yalla_theme_num( $n, $decimals = 0 ) {
	return number_format( (float) $n, (int) $decimals, '.', ',' );
}

/**
 * Compact number: 48k, 1.2M.
 *
 * @param int $n Number.
 * @return string
 */
function yalla_theme_short_num( $n ) {
	$n = (int) $n;
	if ( $n >= 1000000 ) {
		return rtrim( rtrim( number_format( $n / 1000000, 1, '.', '' ), '0' ), '.' ) . 'M';
	}
	if ( $n >= 10000 ) {
		return (string) round( $n / 1000 ) . 'k';
	}
	return yalla_theme_num( $n );
}

/**
 * Currency label used before prices (WooCommerce currency when the store is on).
 *
 * @return string
 */
function yalla_theme_currency() {
	if ( function_exists( 'get_woocommerce_currency' ) ) {
		$code = get_woocommerce_currency();
		$sym  = html_entity_decode( get_woocommerce_currency_symbol( $code ), ENT_QUOTES, 'UTF-8' );
		// Arabic-script symbols (ج.م, د.إ ...) read better as the ISO code next to Western digits.
		$label = preg_match( '/[\x{0600}-\x{06FF}]/u', $sym ) ? $code : $sym;
	} else {
		$label = (string) apply_filters( 'yalla_lms_currency_symbol', '$' );
	}
	/**
	 * Currency label shown with prices.
	 *
	 * @param string $label Symbol or ISO code.
	 */
	return (string) apply_filters( 'yalla_theme_currency_label', $label );
}

/**
 * Formats an amount: "EGP 4,450" or "$89".
 *
 * @param float $amount Amount.
 * @return string Plain text.
 */
function yalla_theme_money( $amount ) {
	$amount   = (float) $amount;
	$decimals = abs( $amount - round( $amount ) ) > 0.001 ? 2 : 0;
	$label    = yalla_theme_currency();
	$num      = yalla_theme_num( $amount, $decimals );
	$tight    = 1 === mb_strlen( $label ) || in_array( $label, array( 'US$', 'A$', 'C$', '£', '€' ), true );
	// Yalla LMS › Monetization › Currency Position (WooCommerce's position when it is active).
	$pos = function_exists( 'get_woocommerce_currency' ) ? (string) get_option( 'woocommerce_currency_pos', 'left' ) : (string) apply_filters( 'yalla_lms_currency_position', 'left' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- the plugin's filter.
	if ( 0 === strpos( $pos, 'right' ) ) {
		return $num . ( $tight && 'right' === $pos ? '' : ' ' ) . $label;
	}
	return $tight && 'left_space' !== $pos ? $label . $num : $label . ' ' . $num;
}

/**
 * Second currency line ("≈ US$91") when the second currency is on (Customizer ›
 * Yalla theme › Shop and prices, or Yalla LMS › Settings › Theme & Store) with a
 * symbol and an exchange rate.
 *
 * @param float $amount Amount in the store currency.
 * @return string Plain text or ''.
 */
function yalla_theme_second_currency( $amount ) {
	$label = trim( (string) get_theme_mod( 'yalla_second_currency', '' ) );
	$rate  = (float) get_theme_mod( 'yalla_second_rate', '' );
	if ( function_exists( 'yalla_theme_second_on' ) && ! yalla_theme_second_on() ) {
		return '';
	}
	if ( '' === $label || $rate <= 0 || (float) $amount <= 0 ) {
		return '';
	}
	$value = (float) $amount / $rate;
	$value = yalla_theme_num( $value, $value < 10 && abs( $value - round( $value ) ) > 0.001 ? 2 : 0 );
	/* translators: 1: currency symbol, 2: amount */
	return sprintf( __( '≈ %1$s%2$s', 'yalla' ), $label, $value );
}

/**
 * Initials for avatar placeholders.
 *
 * @param string $name Name.
 * @return string
 */
function yalla_theme_initials( $name ) {
	$parts = preg_split( '/\s+/u', trim( (string) $name ) );
	$out   = '';
	foreach ( array_slice( array_filter( (array) $parts ), 0, 2 ) as $p ) {
		$out .= ( '' === $out ? '' : "\u{200C}" ) . mb_substr( $p, 0, 1 );
	}
	return mb_strtoupper( $out );
}

/**
 * A stable tone index (0-5) for placeholder blocks, from any seed.
 *
 * @param mixed $seed Id or string.
 * @return int
 */
function yalla_theme_tone( $seed ) {
	return absint( crc32( (string) $seed ) ) % 6;
}

/**
 * Image or neutral tone block for a post.
 *
 * @param int    $post_id   Post.
 * @param string $size      Image size.
 * @param string $css_class Wrapper class.
 * @param string $inner     Extra HTML placed inside the media box (already escaped).
 */
function yalla_theme_media( $post_id, $size = 'yalla-card', $css_class = '', $inner = '' ) {
	$classes = 'yl-media ' . $css_class;
	if ( $post_id && has_post_thumbnail( $post_id ) ) {
		echo '<div class="' . esc_attr( trim( $classes ) ) . '">';
		echo get_the_post_thumbnail( $post_id, $size, array( 'loading' => 'lazy' ) );
	} else {
		echo '<div class="' . esc_attr( trim( $classes . ' yl-tone t' . yalla_theme_tone( $post_id ) ) ) . '" aria-hidden="true">';
	}
	echo $inner; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by callers from escaped parts.
	echo '</div>';
}

/**
 * Reading time in minutes.
 *
 * @param int $post_id Post.
 * @return int
 */
function yalla_theme_reading_time( $post_id ) {
	$words = str_word_count( wp_strip_all_tags( (string) get_post_field( 'post_content', $post_id ) ) );
	return max( 1, (int) ceil( $words / 220 ) );
}

/**
 * Is Yalla LMS loaded?
 *
 * @return bool
 */
function yalla_theme_lms() {
	return function_exists( 'yalla_lms' ) && class_exists( '\YallaLMS\Courses\Course' );
}

/**
 * A Yalla LMS setting, or the fallback when the plugin is off.
 *
 * @param string $key      Setting key, e.g. design.brand_color.
 * @param mixed  $fallback Fallback.
 * @return mixed
 */
function yalla_theme_lms_setting( $key, $fallback = null ) {
	if ( ! yalla_theme_lms() ) {
		return $fallback;
	}
	$settings = yalla_lms()->settings();
	return $settings ? $settings->get( $key, $fallback ) : $fallback;
}

/**
 * A Yalla LMS setting only when the admin saved it (not the schema default).
 *
 * @param string $key Setting key.
 * @return mixed|null
 */
function yalla_theme_lms_saved( $key ) {
	if ( ! yalla_theme_lms() ) {
		return null;
	}
	$stored = get_option( 'yalla_lms_settings', array() );
	return is_array( $stored ) && array_key_exists( $key, $stored ) ? $stored[ $key ] : null;
}

/**
 * URL of the page that uses a given page template, or ''.
 *
 * @param string $template Template file, e.g. page-templates/free-lessons.php.
 * @return string
 */
function yalla_theme_template_url( $template ) {
	$id = yalla_theme_template_page( $template );
	return $id ? (string) get_permalink( $id ) : '';
}

/**
 * Id of the first published page that uses a page template.
 *
 * @param string $template Template file.
 * @param bool   $forget   Empty the cache (a page was added or changed).
 * @return int
 */
function yalla_theme_template_page( $template, $forget = false ) {
	static $cache = array();
	if ( $forget ) {
		$cache = array();
		return 0;
	}
	// A page found earlier in this request may have been deleted since (a template switch removes
	// the old pages and makes new ones in one go): only a page that is still published counts.
	if ( isset( $cache[ $template ] ) && ( 0 === $cache[ $template ] || 'publish' === get_post_status( $cache[ $template ] ) ) ) {
		return $cache[ $template ];
	}
	$ids                = get_posts(
		array(
			'post_type'      => 'page',
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			// Elementor pages made from a theme template keep its name in _yalla_template.
			'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one small lookup, cached per request.
				'relation' => 'OR',
				array(
					'key'   => '_wp_page_template',
					'value' => $template,
				),
				array(
					'key'   => '_yalla_template',
					'value' => $template,
				),
			),
		)
	);
	$cache[ $template ] = $ids ? (int) $ids[0] : 0;
	return $cache[ $template ];
}

/**
 * A page was saved: the template page lookup starts over.
 */
function yalla_theme_template_page_forget() {
	yalla_theme_template_page( '', true );
}
add_action( 'save_post_page', 'yalla_theme_template_page_forget' );

/**
 * Course archive URL ('' without Yalla LMS).
 *
 * @return string
 */
function yalla_theme_courses_url() {
	if ( ! post_type_exists( 'yl_course' ) ) {
		return '';
	}
	$url = get_post_type_archive_link( 'yl_course' );
	return $url ? $url : '';
}

/**
 * Picture for a course category card: the category's own image, else the
 * cover of its newest course (0 when neither has one).
 *
 * @param int $term_id Category id.
 * @return int Attachment id.
 */
function yalla_theme_term_image( $term_id ) {
	$img = (int) get_term_meta( $term_id, 'thumbnail_id', true );
	if ( $img ) {
		return $img;
	}
	$ids = get_posts(
		array(
			'post_type'      => 'yl_course',
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_key'       => '_thumbnail_id', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one small lookup per category card.
			'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- one small lookup per category card.
				array(
					'taxonomy' => 'yl_course_category',
					'terms'    => (int) $term_id,
				),
			),
		)
	);
	return $ids ? (int) get_post_thumbnail_id( $ids[0] ) : 0;
}

/**
 * Joins short facts with " · ", each in its own <bdi>, so a line that mixes
 * Arabic and English (an Arabic name, then "2 lessons") keeps every part in
 * its own order. Escaped; allow 'bdi' when printing.
 *
 * @param array $parts Plain-text parts.
 * @return string
 */
function yalla_theme_bidi_join( array $parts ) {
	$out = array();
	foreach ( $parts as $part ) {
		$out[] = '<bdi>' . esc_html( (string) $part ) . '</bdi>';
	}
	return implode( ' · ', $out );
}

/**
 * A person's name in the language the visitor reads (an instructor's name
 * can be written in each language with Yalla LMS's content translation).
 *
 * @param WP_User|int $user User.
 * @return string
 */
function yalla_theme_person_name( $user ) {
	$u = $user instanceof WP_User ? $user : get_userdata( (int) $user );
	if ( ! $u ) {
		return '';
	}
	return function_exists( 'yalla_lms_person_name' ) ? (string) yalla_lms_person_name( $u ) : (string) $u->display_name;
}
