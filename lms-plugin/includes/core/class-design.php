<?php
/**
 * Settings › Design on Yalla LMS's own pages (learning page, student dashboard,
 * exams, certificates, sign-in, and the course page and course list when the
 * theme has no design of its own): brand and secondary colours, fonts, light
 * or dark, and the learners' light/dark switch. Works with any theme.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Design {

	/** Latin fonts offered in Settings › Design (Google Fonts families). */
	const LATIN = array( 'Schibsted Grotesk', 'Alexandria', 'Hanken Grotesk', 'Readex Pro' );

	/** Arabic fonts offered in Settings › Design. */
	const ARABIC = array( 'IBM Plex Sans Arabic', 'Alexandria', 'Noto Kufi Arabic', 'Readex Pro' );

	/** Fallback stacks after the chosen family. */
	const STACK    = "system-ui, -apple-system, 'Segoe UI', sans-serif";
	const STACK_AR = 'Tahoma, sans-serif';

	private static function s( $key, $fallback ) {
		$s = function_exists( 'yalla_lms' ) ? yalla_lms()->settings() : null;
		return $s ? $s->get( $key, $fallback ) : $fallback;
	}

	/** @return string Hex brand colour. */
	public static function brand() {
		$c = sanitize_hex_color( (string) self::s( 'design.brand_color', '#3DDC97' ) );
		return $c ? $c : '#3DDC97';
	}

	/** @return string Hex secondary colour (ratings, highlights, small accents). */
	public static function accent() {
		$c = sanitize_hex_color( (string) self::s( 'design.secondary_color', '#FACC15' ) );
		return $c ? $c : '#FACC15';
	}

	/**
	 * The chosen fonts. An empty family means "Theme font".
	 *
	 * @return array{latin:string,arabic:string}
	 */
	public static function fonts() {
		$latin  = (string) self::s( 'design.latin_font', 'Schibsted Grotesk' );
		$arabic = (string) self::s( 'design.arabic_font', 'IBM Plex Sans Arabic' );
		return array(
			'latin'  => in_array( $latin, self::LATIN, true ) ? $latin : ( 'Theme font' === $latin ? '' : 'Schibsted Grotesk' ),
			'arabic' => in_array( $arabic, self::ARABIC, true ) ? $arabic : ( 'Theme font' === $arabic ? '' : 'IBM Plex Sans Arabic' ),
		);
	}

	/**
	 * Google Fonts stylesheet for the chosen families, or '' when both follow the theme.
	 *
	 * @return string
	 */
	public static function fonts_url() {
		$f    = self::fonts();
		$fams = array();
		foreach ( array_unique( array_filter( array( $f['latin'], $f['arabic'] ) ) ) as $family ) {
			$weights = 'Schibsted Grotesk' === $family ? '400;500;600;700;800' : '400;500;600;700';
			$fams[]  = 'family=' . str_replace( ' ', '+', $family ) . ':wght@' . $weights;
		}
		return $fams ? 'https://fonts.googleapis.com/css2?' . implode( '&', $fams ) . '&display=swap' : '';
	}

	/** Enqueues the fonts under the shared "yalla-fonts" handle. */
	public static function enqueue_fonts() {
		$url = self::fonts_url();
		if ( $url ) {
			wp_enqueue_style( 'yalla-fonts', $url, array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google Fonts.
		}
	}

	/**
	 * CSS custom properties for the plugin's pages.
	 *
	 * @return string CSS.
	 */
	public static function css() {
		$f     = self::fonts();
		$latin = $f['latin'] ? "'" . $f['latin'] . "', " : '';
		$ar    = $f['arabic'] ? "'" . $f['arabic'] . "', " : '';
		$css   = ':root{--yl-brand:' . self::brand() . ';--yl-brand-ink:' . self::ink( self::brand() ) . ';--yl-accent:' . self::accent()
			. ';--yl-font:' . $latin . $ar . self::STACK
			. ';--yl-font-ar:' . $ar . $latin . self::STACK_AR . '}';
		// "Theme font" on pages drawn inside the theme (the course page and list).
		if ( ! $f['latin'] ) {
			$css .= 'html:not([dir=rtl]) .yl-course,html:not([dir=rtl]) .yl-catalog{font-family:inherit}';
		}
		if ( ! $f['arabic'] ) {
			$css .= 'html[dir=rtl] .yl-course,html[dir=rtl] .yl-catalog{font-family:inherit}';
		}
		return $css;
	}

	/**
	 * Text colour that reads on a background colour: white on dark colours, near-black on light ones.
	 *
	 * @param string $hex Background, #rrggbb.
	 * @return string
	 */
	public static function ink( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( 6 !== strlen( $hex ) || ! ctype_xdigit( $hex ) ) {
			return '#0a0a0a';
		}
		$l = array();
		foreach ( array( 0, 2, 4 ) as $i ) {
			$c   = hexdec( substr( $hex, $i, 2 ) ) / 255;
			$l[] = $c <= 0.03928 ? $c / 12.92 : pow( ( $c + 0.055 ) / 1.055, 2.4 );
		}
		$lum = 0.2126 * $l[0] + 0.7152 * $l[1] + 0.0722 * $l[2];
		// Contrast against white vs against #0a0a0a; pick the stronger.
		return ( 1.05 / ( $lum + 0.05 ) ) >= ( ( $lum + 0.05 ) / 0.0532 ) ? '#ffffff' : '#0a0a0a';
	}

	/** Light, dark or auto, from Settings › Design › Default Theme. */
	public static function mode() {
		$t = strtolower( (string) self::s( 'design.default_theme', 'Dark' ) );
		return in_array( $t, array( 'light', 'dark', 'auto' ), true ) ? $t : 'dark';
	}

	/** May learners switch light and dark? */
	public static function can_switch() {
		return (bool) self::s( 'design.let_learners_switch_theme', true );
	}

	/**
	 * Printed in <head> right after wp_head(): the colours, and the learner's own
	 * light/dark choice applied before the page paints. A choice is kept only
	 * while the site's default stays the same.
	 */
	public static function head() {
		echo '<style id="yalla-design">' . wp_strip_all_tags( self::css() ) . '</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- whitelisted font names and sanitised hex colours.
		if ( self::can_switch() ) {
			echo '<script>(function(d){try{var s=JSON.parse(localStorage.getItem("yl-learn-theme")||"null");if(s&&s.base===d.getAttribute("data-yl-theme")&&(s.theme==="light"||s.theme==="dark"))d.setAttribute("data-yl-theme",s.theme);}catch(e){}})(document.documentElement);</script>' . "\n";
		}
	}

	/**
	 * The light/dark switch for the learning page and the dashboard, when allowed.
	 *
	 * @param string $css_class Button classes.
	 */
	public static function switch_button( $css_class ) {
		if ( ! self::can_switch() ) {
			return;
		}
		echo '<button class="' . esc_attr( $css_class ) . ' yl-mode-btn" type="button" data-yl-mode data-base="' . esc_attr( self::mode() ) . '" aria-label="' . esc_attr__( 'Switch light or dark', 'yalla-lms' ) . '">' . UI::icon( 'sun', 18, 'yl-ic-sun' ) . UI::icon( 'moon', 18, 'yl-ic-moon' ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG from UI::icon().
	}

	/**
	 * Show the site's own header or footer around the dashboard or learning area?
	 *
	 * @param string $area dashboard | learning_area.
	 * @param string $part header | footer.
	 * @return bool
	 */
	public static function site_part( $area, $part ) {
		return (bool) self::s( 'design.header_and_footer_' . $area . '_site_' . $part, false );
	}

	/**
	 * Opens a full-screen page (learning area or dashboard) inside the site's own
	 * header and/or footer when Settings › Design › Header & Footer asks for them.
	 * The page's own classes go on a wrapper, so the theme's header keeps its look.
	 *
	 * @param string $area    dashboard | learning_area.
	 * @param string $classes Classes for the page wrapper.
	 * @return bool False when neither is on: the template prints its own document.
	 */
	public static function open( $area, $classes ) {
		$header = self::site_part( $area, 'header' );
		$footer = self::site_part( $area, 'footer' );
		if ( ! $header && ! $footer ) {
			return false;
		}
		$mode = self::mode();
		add_filter(
			'language_attributes',
			function ( $out ) use ( $mode ) {
				return $out . ' data-yl-theme="' . esc_attr( $mode ) . '"';
			}
		);
		add_filter( 'wp_robots', 'wp_robots_no_robots' );
		$block = function_exists( 'wp_is_block_theme' ) && wp_is_block_theme();
		if ( $header && ! $block ) {
			get_header();
		} else {
			// Block themes (and a footer-only page) draw the head here and the header as a template part.
			$part = $header ? do_blocks( '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' ) : '';
			echo '<!doctype html><html ';
			language_attributes();
			echo '><head><meta charset="' . esc_attr( get_bloginfo( 'charset' ) ) . '"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">';
			wp_head();
			echo '</head><body class="' . esc_attr( implode( ' ', get_body_class() ) ) . '">';
			wp_body_open();
			echo $block ? '<div class="wp-site-blocks">' : '';
			echo $part; // phpcs:ignore WordPress.Security.EscapeOutput -- rendered blocks.
		}
		echo '<div class="' . esc_attr( $classes . ' yl-framed' ) . '">';
		return true;
	}

	/**
	 * Closes a page opened with open().
	 *
	 * @param string $area dashboard | learning_area.
	 */
	public static function close( $area ) {
		echo '</div>';
		$block = function_exists( 'wp_is_block_theme' ) && wp_is_block_theme();
		if ( self::site_part( $area, 'footer' ) && ! $block ) {
			get_footer();
			return;
		}
		if ( self::site_part( $area, 'footer' ) ) {
			echo do_blocks( '<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->' ); // phpcs:ignore WordPress.Security.EscapeOutput -- rendered blocks.
		}
		echo $block ? '</div>' : '';
		wp_footer();
		echo '</body></html>';
	}

	/**
	 * Is a course page section turned on (Settings › Design › Course Details)?
	 *
	 * @param string $feature e.g. level, review, social_share.
	 * @return bool
	 */
	public static function feature( $feature ) {
		return (bool) self::s( 'design.page_features_' . $feature, true );
	}
}
