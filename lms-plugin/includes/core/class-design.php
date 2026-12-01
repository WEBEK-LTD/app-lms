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
		$f = self::fonts();
		return self::font_families_url( array( $f['latin'], $f['arabic'] ) );
	}

	/**
	 * Google Fonts stylesheet for any families of the plugin's font set (others are skipped).
	 *
	 * @param string[] $families Family names, e.g. the fonts a certificate template uses.
	 * @return string '' when none is in the set.
	 */
	public static function font_families_url( array $families ) {
		$fams = array();
		foreach ( array_unique( array_filter( array_map( 'strval', $families ) ) ) as $family ) {
			if ( ! in_array( $family, self::LATIN, true ) && ! in_array( $family, self::ARABIC, true ) ) {
				continue;
			}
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
			. ';--yl-font-ar:' . $ar . $latin . self::STACK_AR
			. ';--yl-k:' . self::corner_k( self::corner() ) . '}';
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
			// No choice here yet: the light or dark the visitor picked on the site (Yalla theme) carries over.
			echo '<script>(function(d){try{var s=JSON.parse(localStorage.getItem("yl-learn-theme")||"null"),m=localStorage.getItem("yl-mode");if(s&&s.base===d.getAttribute("data-yl-theme")&&(s.theme==="light"||s.theme==="dark"))m=s.theme;if(m==="light"||m==="dark")d.setAttribute("data-yl-theme",m);}catch(e){}})(document.documentElement);</script>' . "\n";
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
		// Learning Mode › Classic: the learning page always sits inside the site's header and footer.
		if ( 'learning_area' === $area && 'classic' === self::learning_mode() ) {
			return true;
		}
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

	/* ------------------------------------------------------------ corners */

	/** Corner styles and their radius multiplier (the Yalla theme uses the same scale). */
	const CORNERS = array(
		'Sharp' => 0.35,
		'Soft'  => 1,
		'Round' => 1.25,
	);

	/** Is the Yalla theme the active (parent) theme? */
	public static function yalla_theme() {
		return function_exists( 'get_template' ) && 'yalla' === get_template();
	}

	/**
	 * Settings › Design › Corner Style. With the Yalla theme, a corner style
	 * chosen in the Customizer (theme mod yalla_corners) is the same setting.
	 *
	 * @return string Sharp | Soft | Round.
	 */
	public static function corner() {
		$c = '';
		if ( self::yalla_theme() ) {
			$c = (string) get_theme_mod( 'yalla_corners', '' );
		}
		if ( ! isset( self::CORNERS[ $c ] ) ) {
			$c = (string) self::s( 'design.corner_style', 'Soft' );
		}
		return isset( self::CORNERS[ $c ] ) ? $c : 'Soft';
	}

	/**
	 * Radius multiplier for a corner style (CSS --yl-k).
	 *
	 * @param string $style Sharp | Soft | Round.
	 * @return string
	 */
	public static function corner_k( $style ) {
		return (string) ( isset( self::CORNERS[ $style ] ) ? self::CORNERS[ $style ] : 1 );
	}

	/**
	 * Keeps Corner Style and the Yalla theme's Customizer corners the same:
	 * saving one writes the other. An empty theme mod ("Follow Yalla LMS")
	 * is left empty, since it already follows this setting.
	 */
	public static function register_sync() {
		add_action(
			'yalla_lms_settings_saved',
			function ( $tab ) {
				if ( 'design' !== $tab || ! self::yalla_theme() || '' === (string) get_theme_mod( 'yalla_corners', '' ) ) {
					return;
				}
				set_theme_mod( 'yalla_corners', (string) self::s( 'design.corner_style', 'Soft' ) );
			}
		);
		add_action(
			'customize_save_after',
			function () {
				$c = (string) get_theme_mod( 'yalla_corners', '' );
				if ( isset( self::CORNERS[ $c ] ) && function_exists( 'yalla_lms' ) && yalla_lms()->settings() && self::s( 'design.corner_style', 'Soft' ) !== $c ) {
					yalla_lms()->settings()->update( array( 'design.corner_style' => $c ) );
				}
			}
		);
	}

	/* --------------------------------------------------------------- logo */

	/**
	 * The logo's attachment id: Settings › Design › Brand Logo (or its dark
	 * version), else the WordPress Site Logo.
	 *
	 * @param bool $dark For a dark background.
	 * @return int 0 when there is none.
	 */
	public static function logo_id( $dark = false ) {
		$id = $dark ? (int) self::s( 'design.brand_logo_dark', 0 ) : 0;
		if ( ! $id ) {
			$id = (int) self::s( 'design.brand_logo', 0 );
		}
		if ( ! $id ) {
			$id = (int) get_theme_mod( 'custom_logo', 0 );
			if ( ! $id ) {
				$id = (int) get_option( 'site_logo', 0 );
			}
		}
		return $id && wp_attachment_is_image( $id ) ? $id : 0;
	}

	/**
	 * Logo URL ('' when there is no logo).
	 *
	 * @param bool   $dark For a dark background.
	 * @param string $size Image size.
	 * @return string
	 */
	public static function logo_url( $dark = false, $size = 'medium' ) {
		$id = self::logo_id( $dark );
		return $id ? (string) wp_get_attachment_image_url( $id, $size ) : '';
	}

	/**
	 * Logo <img> tags for a page that can be light or dark: the dark version
	 * shows when the page is dark (data-yl-theme on <html>, see learn.css).
	 *
	 * @param string $css_class Class on the images.
	 * @param string $alt       Alt text.
	 * @return string HTML ('' when there is no logo).
	 */
	public static function logo_img( $css_class = 'yl-logo', $alt = '' ) {
		$light = self::logo_url( false );
		if ( '' === $light ) {
			return '';
		}
		$dark = self::logo_url( true );
		if ( $dark === $light ) {
			return '<img class="' . esc_attr( $css_class ) . '" src="' . esc_url( $light ) . '" alt="' . esc_attr( $alt ) . '">';
		}
		return '<img class="' . esc_attr( $css_class . ' yl-logo-l' ) . '" src="' . esc_url( $light ) . '" alt="' . esc_attr( $alt ) . '"><img class="' . esc_attr( $css_class . ' yl-logo-d' ) . '" src="' . esc_url( $dark ) . '" alt="' . esc_attr( $alt ) . '">';
	}

	/* ------------------------------------------------------ learning mode */

	/** Learning page layouts (Settings › Design › Learning Mode). */
	const MODES = array( 'modern', 'kids', 'classic' );

	/** User meta and cookie with a learner's own layout choice. */
	const MODE_META = 'yalla_learning_mode';

	/**
	 * The learning page layout for a learner: their own choice when learners
	 * may switch (Let Learners Switch Theme), else the site's.
	 *
	 * @param int $user_id Learner (0: the current visitor).
	 * @return string modern | kids | classic.
	 */
	public static function learning_mode( $user_id = 0 ) {
		$site = strtolower( (string) self::s( 'design.learning_mode', 'Modern' ) );
		$site = in_array( $site, self::MODES, true ) ? $site : 'modern';
		if ( ! self::can_switch() ) {
			return $site;
		}
		$user_id = $user_id ? $user_id : get_current_user_id();
		$own     = $user_id ? (string) get_user_meta( $user_id, self::MODE_META, true ) : ( isset( $_COOKIE[ self::MODE_META ] ) ? sanitize_key( wp_unslash( $_COOKIE[ self::MODE_META ] ) ) : '' );
		return in_array( $own, self::MODES, true ) ? $own : $site;
	}

	/** Translated names of the learning page layouts. */
	public static function mode_labels() {
		return array(
			'modern'  => __( 'Modern', 'yalla-lms' ),
			'kids'    => __( 'Kids', 'yalla-lms' ),
			'classic' => __( 'Classic', 'yalla-lms' ),
		);
	}

	/**
	 * ?yl_layout=modern|kids|classic on a learning page: the learner's own
	 * choice of layout, kept in their account (or a cookie for visitors).
	 */
	public static function maybe_switch_mode() {
		if ( ! isset( $_GET['yl_layout'] ) || ! self::can_switch() ) { // phpcs:ignore WordPress.Security.NonceVerification -- a display preference.
			return;
		}
		$mode = sanitize_key( wp_unslash( $_GET['yl_layout'] ) ); // phpcs:ignore WordPress.Security.NonceVerification
		if ( ! in_array( $mode, self::MODES, true ) ) {
			return;
		}
		if ( is_user_logged_in() ) {
			update_user_meta( get_current_user_id(), self::MODE_META, $mode );
		} elseif ( ! headers_sent() ) {
			setcookie( self::MODE_META, $mode, time() + YEAR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		}
		wp_safe_redirect( remove_query_arg( 'yl_layout' ) );
		exit;
	}

	/**
	 * The layout menu on the learning page, when learners may switch.
	 *
	 * @param string $current Current layout.
	 */
	public static function mode_menu( $current ) {
		if ( ! self::can_switch() ) {
			return;
		}
		echo '<details class="yl-lmode"><summary class="yl-lbtn yl-sq" aria-label="' . esc_attr__( 'Page layout', 'yalla-lms' ) . '">' . UI::icon( 'layout-dashboard', 18 ) . '</summary><div class="yl-lmode-menu" role="menu"><b>' . esc_html__( 'Page layout', 'yalla-lms' ) . '</b>'; // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG from UI::icon().
		foreach ( self::mode_labels() as $k => $label ) {
			echo '<a role="menuitemradio" aria-checked="' . ( $k === $current ? 'true' : 'false' ) . '" href="' . esc_url( add_query_arg( 'yl_layout', $k ) ) . '">' . esc_html( $label ) . ( $k === $current ? UI::icon( 'check', 15 ) : '' ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div></details>';
	}

	/* ------------------------------------------------------- page header */

	/**
	 * Settings › Design › Page Header Style for the plugin's own course page and list.
	 *
	 * @return string cinematic | split | minimal.
	 */
	public static function header_style() {
		$h = strtolower( (string) self::s( 'design.page_header_style', 'Cinematic' ) );
		return in_array( $h, array( 'cinematic', 'split', 'minimal' ), true ) ? $h : 'cinematic';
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
