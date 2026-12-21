<?php
/**
 * Templates: the looks the shop can wear (Flora Admin › Design › Template).
 * Atelier is the theme's own parts. Another template registers itself on
 * the `yf_templates` filter and keeps its files in its own folders:
 *
 *   template-parts/<dir>/<path>.php            replaces template-parts/<path>.php (yf_part())
 *   template-parts/<dir>/templates/<file>.php  replaces a theme template (front-page.php, page.php…)
 *   template-parts/<dir>/woocommerce/<path>    replaces a WooCommerce template or part
 *
 * Anything a template doesn't replace falls back to Atelier's. See
 * docs/MAJORELLE.md › Adding a template.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Every template: key => { label, desc, dir, demo }.
 *   label  name in Flora Admin.
 *   desc   one line about it (Flora Admin).
 *   dir    folder under template-parts/ ('' for Atelier, which is the base).
 *   demo   key prefix of its demo modes in Flora Admin › Demo ('' = the Atelier demo).
 *
 * @return array<string,array{label:string,desc:string,dir:string,demo:string}>
 */
function yf_templates() {
	static $list = null;
	if ( null === $list || ! did_action( 'init' ) ) {
		/**
		 * Registers templates.
		 *
		 * @param array $list key => { label, dir, demo }.
		 */
		$raw  = (array) apply_filters(
			'yf_templates',
			array(
				'atelier' => array(
					'label' => __( 'Atelier', 'yalla-flora' ),
					'dir'   => '',
					'demo'  => '',
				),
			)
		);
		$list = array();
		foreach ( $raw as $k => $t ) {
			$k = sanitize_key( $k );
			if ( '' === $k || ! is_array( $t ) ) {
				continue;
			}
			$list[ $k ] = array(
				'label' => (string) ( $t['label'] ?? $k ),
				'desc'  => (string) ( $t['desc'] ?? '' ),
				'dir'   => sanitize_key( (string) ( $t['dir'] ?? $k ) ),
				'demo'  => (string) ( $t['demo'] ?? '' ),
			);
		}
		$list['atelier']['dir'] = '';
	}
	return $list;
}

/**
 * The template drawing this request: the saved choice, or for an
 * administrator a preview with ?yf_template=<key>.
 *
 * @return string Template key.
 */
function yf_template() {
	static $cur = null;
	if ( null !== $cur && did_action( 'wp' ) ) {
		return $cur;
	}
	$all = yf_templates();
	$key = (string) yf_opt( 'design.template', 'atelier' );
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only preview for administrators.
	if ( isset( $_GET['yf_template'] ) && did_action( 'init' ) && current_user_can( 'edit_theme_options' ) ) {
		$key = sanitize_key( wp_unslash( $_GET['yf_template'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	}
	$cur = isset( $all[ $key ] ) ? $key : 'atelier';
	return $cur;
}

/**
 * The folder of the template drawing this request ('' for Atelier).
 *
 * @return string
 */
function yf_template_dir() {
	$all = yf_templates();
	return $all[ yf_template() ]['dir'] ?? '';
}

/**
 * Parts: the active template's own part when it has one.
 *
 * @param string $slug Path under template-parts/.
 * @return string
 */
function yf_template_part_slug( $slug ) {
	$dir = yf_template_dir();
	if ( '' === $dir || 0 === strpos( $slug, $dir . '/' ) ) {
		return $slug;
	}
	return is_readable( YF_DIR . 'template-parts/' . $dir . '/' . $slug . '.php' ) ? $dir . '/' . $slug : $slug;
}
add_filter( 'yf_part_slug', 'yf_template_part_slug' );

/**
 * Page templates of the theme and of WooCommerce.
 *
 * @param string $template Chosen template.
 * @return string
 */
function yf_template_include( $template ) {
	$dir = yf_template_dir();
	if ( '' === $dir || ! is_string( $template ) || '' === $template ) {
		return $template;
	}
	$file  = wp_normalize_path( $template );
	$theme = wp_normalize_path( YF_DIR );
	$rel   = '';
	if ( 0 === strpos( $file, $theme ) ) {
		$rel = substr( $file, strlen( $theme ) );
	} elseif ( function_exists( 'WC' ) && 0 === strpos( $file, wp_normalize_path( WC()->plugin_path() . '/templates/' ) ) ) {
		$rel = 'woocommerce/' . substr( $file, strlen( wp_normalize_path( WC()->plugin_path() . '/templates/' ) ) );
	}
	if ( '' === $rel || 0 === strpos( $rel, 'template-parts/' ) ) {
		return $template;
	}
	$cand = 0 === strpos( $rel, 'woocommerce/' ) ? 'template-parts/' . $dir . '/' . $rel : 'template-parts/' . $dir . '/templates/' . $rel;
	return is_readable( YF_DIR . $cand ) ? YF_DIR . $cand : $template;
}
add_filter( 'template_include', 'yf_template_include', 1000 );

/**
 * WooCommerce templates (emails stay the theme's).
 *
 * @param string $template      Located template.
 * @param string $template_name Name.
 * @return string
 */
function yf_template_wc( $template, $template_name ) {
	$dir = yf_template_dir();
	if ( '' === $dir || 0 === strpos( (string) $template_name, 'emails/' ) ) {
		return $template;
	}
	$cand = YF_DIR . 'template-parts/' . $dir . '/woocommerce/' . ltrim( (string) $template_name, '/' );
	return is_readable( $cand ) ? $cand : $template;
}
add_filter( 'wc_get_template', 'yf_template_wc', 20, 2 );

/**
 * WooCommerce template parts.
 *
 * @param string $template Located part.
 * @param string $slug     Slug.
 * @param string $name     Name.
 * @return string
 */
function yf_template_wc_part( $template, $slug, $name ) {
	$dir = yf_template_dir();
	if ( '' === $dir ) {
		return $template;
	}
	$cand = YF_DIR . 'template-parts/' . $dir . '/woocommerce/' . $slug . ( $name ? '-' . $name : '' ) . '.php';
	return is_readable( $cand ) ? $cand : $template;
}
add_filter( 'wc_get_template_part', 'yf_template_wc_part', 20, 3 );

/**
 * Body class of the template: yf-tpl-<key>.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_template_body_class( $classes ) {
	$classes[] = 'yf-tpl-' . yf_template();
	return $classes;
}
add_filter( 'body_class', 'yf_template_body_class' );
