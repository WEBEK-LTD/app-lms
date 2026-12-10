<?php
/**
 * Festive on the front end: picks the occasion showing now, enqueues the
 * engine only then (assets/js/festive.js + assets/css/festive.css) with a
 * small inline config, adds body classes and the admin-only preview.
 *
 * Hooks for templates (Atelier, Majorelle, Herbier):
 *   filter yf_festive_current( $occasion|null )   the occasion that plays.
 *   filter yf_festive_config( $config, $occasion ) window.yfFestive.
 *   filter yf_festive_skip( $skip )               true = no effect on this page.
 *   filter yf_festive_hero_selector( $css )       where "hero only" plays.
 *   filter yf_festive_header_selector( $css )     what lanterns hang from.
 *   action yf_festive_enqueued( $occasion )       after the assets are queued.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The occasion the admin is previewing (?yf_fx_preview=<id>&yf_fx_nonce=…),
 * for users who can change the theme only.
 *
 * @return string Occasion id or ''.
 */
function yf_festive_preview_id() {
	static $id = null;
	if ( null !== $id ) {
		return $id;
	}
	$id = '';
	if ( ! isset( $_GET['yf_fx_preview'], $_GET['yf_fx_nonce'] ) || ! is_user_logged_in() ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- verified below.
		return $id;
	}
	$want = sanitize_key( wp_unslash( $_GET['yf_fx_preview'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$non  = sanitize_text_field( wp_unslash( $_GET['yf_fx_nonce'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( current_user_can( 'edit_theme_options' ) && wp_verify_nonce( $non, 'yf_festive_preview' ) && in_array( $want, yf_festive_ids(), true ) ) {
		$id = $want;
	}
	return $id;
}

/**
 * The preview address of an occasion on the site.
 *
 * @param string $id  Occasion id.
 * @param string $url Page; the home page when empty.
 * @return string
 */
function yf_festive_preview_url( $id, $url = '' ) {
	return add_query_arg(
		array(
			'yf_fx_preview' => $id,
			'yf_fx_nonce'   => wp_create_nonce( 'yf_festive_preview' ),
		),
		'' !== $url ? $url : home_url( '/' )
	);
}

/**
 * The occasion that plays now: the admin's preview, then occasions switched
 * to "always on now", then the dated ones; the highest priority wins.
 *
 * @return array|null
 */
function yf_festive_current() {
	static $memo = false;
	if ( false !== $memo ) {
		return $memo;
	}
	$pick    = null;
	$preview = yf_festive_preview_id();
	if ( '' !== $preview ) {
		$pick            = yf_festive_get( $preview );
		$pick['preview'] = true;
	} elseif ( yf_on( 'festive.enabled' ) ) {
		$today = yf_festive_today();
		$best  = -1;
		foreach ( yf_festive_ids() as $id ) {
			$o = yf_festive_get( $id );
			if ( ! $o || ( empty( $o['on'] ) && empty( $o['test'] ) ) ) {
				continue;
			}
			$score = (int) $o['prio'];
			if ( ! empty( $o['test'] ) ) {
				$score += 1000;
			} elseif ( ! yf_festive_status( $o, $today )['active'] ) {
				continue;
			}
			if ( $score > $best ) {
				$best = $score;
				$pick = $o;
			}
		}
	}
	/**
	 * Filters the occasion that plays on this request.
	 *
	 * @param array|null $pick Occasion (yf_festive_get()) or null.
	 */
	$memo = apply_filters( 'yf_festive_current', $pick );
	return $memo;
}

/**
 * The kind of page, for the engine's rules (never on cart and checkout,
 * lighter on product pages, a time limit away from the home page).
 *
 * @return string home | product | shop | page | off
 */
function yf_festive_page_kind() {
	if ( yf_wc() && ( ( function_exists( 'is_cart' ) && is_cart() ) || ( function_exists( 'is_checkout' ) && is_checkout() ) ) ) {
		return 'off';
	}
	if ( is_front_page() ) {
		return 'home';
	}
	if ( yf_wc() && function_exists( 'is_product' ) && is_product() ) {
		return 'product';
	}
	if ( yf_wc() && function_exists( 'is_woocommerce' ) && is_woocommerce() ) {
		return 'shop';
	}
	return 'page';
}

/**
 * Should nothing play here?
 *
 * @param array  $o    Occasion.
 * @param string $kind Page kind.
 * @return bool
 */
function yf_festive_skip( array $o, $kind ) {
	$skip = 'off' === $kind || is_feed() || is_embed() || is_customize_preview();
	if ( ! $skip && empty( $o['preview'] ) && in_array( $o['where'] ?? 'site', array( 'home', 'hero' ), true ) && 'home' !== $kind ) {
		$skip = true;
	}
	/**
	 * Filters whether the occasion effect stays off on this page.
	 *
	 * @param bool   $skip True to skip.
	 * @param array  $o    Occasion.
	 * @param string $kind Page kind.
	 */
	return (bool) apply_filters( 'yf_festive_skip', $skip, $o, $kind );
}

/**
 * The engine's config (window.yfFestive).
 *
 * @param array  $o    Occasion.
 * @param string $kind Page kind.
 * @return array
 */
function yf_festive_config( array $o, $kind ) {
	$lang   = yf_lang();
	$langs  = yf_langs();
	$config = array(
		'id'        => $o['id'],
		'effect'    => $o['effect'],
		'name'      => $o['name'],
		'intensity' => $o['intensity'],
		'where'     => $o['where'],
		'mobile'    => (bool) $o['mobile'],
		'accent'    => (string) $o['accent'],
		'ribbon'    => ! empty( $o['ribbon'] ) && '' !== trim( (string) $o['greeting'] ) ? (string) $o['greeting'] : '',
		'lang'      => $lang,
		'rtl'       => yf_rtl(),
		'dir'       => isset( $langs[ $lang ]['dir'] ) ? $langs[ $lang ]['dir'] : ( yf_rtl() ? 'rtl' : 'ltr' ),
		'page'      => $kind,
		'light'     => 'product' === $kind && yf_on( 'festive.product_light' ),
		'stopAfter' => 'home' === $kind ? 0 : max( 0, (int) yf_opt( 'festive.stop_after', 25 ) ),
		'pause'     => yf_on( 'festive.pause_control' ),
		'veil'      => yf_on( 'festive.veil' ),
		'preview'   => ! empty( $o['preview'] ),
		'base'      => esc_url_raw( yf_asset( 'festive/' ) ),
		'hero'      => (string) apply_filters( 'yf_festive_hero_selector', '[data-yf-fx-hero],.yf-s-hero,.yf-hero-lite' ),
		'header'    => (string) apply_filters( 'yf_festive_header_selector', '[data-yf-fx-header],[data-yf-header],.yf-site-header,header[role="banner"]' ),
		'i18n'      => array(
			'pause' => __( 'Pause animation', 'yalla-flora' ),
			'play'  => __( 'Play animation', 'yalla-flora' ),
			/* translators: %s: occasion name. */
			'label' => sprintf( __( 'Decoration for %s', 'yalla-flora' ), $o['name'] ),
		),
	);
	/**
	 * Filters the Festive engine config (window.yfFestive).
	 *
	 * @param array $config Config.
	 * @param array $o      Occasion.
	 */
	return (array) apply_filters( 'yf_festive_config', $config, $o );
}

/**
 * The CSS variables for an occasion's accent colour.
 *
 * --yf-fx-accent always (the effect's main colour). --yf-fx-tint only when
 * the admin changed the accent from the built-in one, so drawn art (petals,
 * hearts, leaves) is recoloured towards it; otherwise the art keeps its own
 * colours.
 *
 * @param array $o Occasion from yf_festive_get().
 * @return string Declarations without braces, or ''.
 */
function yf_festive_accent_css( $o ) {
	$accent = sanitize_hex_color( (string) ( $o['accent'] ?? '' ) );
	if ( ! $accent ) {
		return '';
	}
	$css  = '--yf-fx-accent:' . $accent . ';';
	$reg  = yf_festive_occasions();
	$base = isset( $reg[ $o['id'] ] ) ? strtolower( (string) ( $reg[ $o['id'] ]['accent'] ?? '' ) ) : '';
	if ( strtolower( $accent ) !== $base ) {
		$css .= '--yf-fx-tint:' . $accent . ';';
	}
	return $css;
}

/**
 * Enqueues the engine when an occasion plays here.
 */
function yf_festive_front_assets() {
	if ( is_admin() ) {
		return;
	}
	$o = yf_festive_current();
	if ( ! $o ) {
		return;
	}
	$kind = yf_festive_page_kind();
	if ( yf_festive_skip( $o, $kind ) ) {
		return;
	}
	wp_enqueue_style( 'yf-festive', yf_asset( 'css/festive.css' ), array( 'yf-base' ), YF_VERSION );
	$vars = yf_festive_accent_css( $o );
	if ( '' !== $vars ) {
		wp_add_inline_style( 'yf-festive', ':root{' . $vars . '}' );
	}
	wp_enqueue_script(
		'yf-festive',
		yf_asset( 'js/festive.js' ),
		array(),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_add_inline_script( 'yf-festive', 'window.yfFestive=' . wp_json_encode( yf_festive_config( $o, $kind ) ) . ';', 'before' );
	/**
	 * After the Festive assets are queued for this page.
	 *
	 * @param array $o Occasion.
	 */
	do_action( 'yf_festive_enqueued', $o );
}
add_action( 'wp_enqueue_scripts', 'yf_festive_front_assets', 30 );

/**
 * Body classes: yf-fx-on, yf-fx--<effect>, yf-fx-occ--<id>.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_festive_body_class( $classes ) {
	if ( wp_style_is( 'yf-festive', 'enqueued' ) ) {
		$o = yf_festive_current();
		if ( $o ) {
			$classes[] = 'yf-fx-on';
			$classes[] = 'yf-fx--' . sanitize_html_class( $o['effect'] );
			$classes[] = 'yf-fx-occ--' . sanitize_html_class( $o['id'] );
		}
	}
	return $classes;
}
add_filter( 'body_class', 'yf_festive_body_class' );

/**
 * Previews must not be cached.
 */
function yf_festive_preview_nocache() {
	if ( '' !== yf_festive_preview_id() ) {
		nocache_headers();
	}
}
add_action( 'template_redirect', 'yf_festive_preview_nocache' );

/**
 * Admin bar: what is previewed, with a way out.
 *
 * @param WP_Admin_Bar $bar Bar.
 */
function yf_festive_admin_bar( $bar ) {
	if ( is_admin() || '' === yf_festive_preview_id() ) {
		return;
	}
	$o = yf_festive_get( yf_festive_preview_id() );
	$bar->add_node(
		array(
			'id'    => 'yf-festive-preview',
			/* translators: %s: occasion name. */
			'title' => esc_html( sprintf( __( 'Occasion preview: %s', 'yalla-flora' ), $o ? $o['name'] : '' ) ),
			'href'  => remove_query_arg( array( 'yf_fx_preview', 'yf_fx_nonce' ) ),
			'meta'  => array( 'title' => __( 'Only you see this preview. Click to leave it.', 'yalla-flora' ) ),
		)
	);
}
add_action( 'admin_bar_menu', 'yf_festive_admin_bar', 90 );
