<?php
/**
 * The /app smart link (/fr/app, /ar/app through the language prefixes):
 * phones go to their store, desktops see the app section with its QR code.
 * While a store is only coming, phones and computers alike see the page.
 * With nothing set the address doesn't exist (404), except for the shop's
 * managers, who see the page as it will be.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The rule and the query var.
 */
function yf_app_rewrite() {
	add_rewrite_rule( '^app/?$', 'index.php?yf_app=1', 'top' );
	if ( 'v1' !== get_option( 'yf_app_rewrite' ) ) {
		flush_rewrite_rules( false );
		update_option( 'yf_app_rewrite', 'v1', true );
	}
}
add_action( 'init', 'yf_app_rewrite', 20 );

/**
 * Rules are rebuilt after a theme switch.
 */
function yf_app_reset_rewrite() {
	delete_option( 'yf_app_rewrite' );
}
add_action( 'after_switch_theme', 'yf_app_reset_rewrite' );

/**
 * Query var.
 *
 * @param string[] $vars Vars.
 * @return string[]
 */
function yf_app_query_vars( $vars ) {
	$vars[] = 'yf_app';
	return $vars;
}
add_filter( 'query_vars', 'yf_app_query_vars' );

/**
 * Is this request the /app address?
 *
 * @return bool
 */
function yf_app_is_route() {
	global $wp_query;
	return $wp_query instanceof WP_Query && '1' === (string) $wp_query->get( 'yf_app' );
}

/**
 * The main query of /app is neither the blog nor the front page, and loads no posts.
 *
 * @param WP_Query $q Query.
 */
function yf_app_parse_query( $q ) {
	if ( ! $q->is_main_query() || '1' !== (string) $q->get( 'yf_app' ) ) {
		return;
	}
	$q->is_home     = false;
	$q->is_page     = false;
	$q->is_singular = false;
	$q->is_archive  = false;
	$q->set( 'post__in', array( 0 ) );
	$q->set( 'posts_per_page', 1 );
	$q->set( 'no_found_rows', true );
}
add_action( 'parse_query', 'yf_app_parse_query' );

/**
 * WordPress leaves the 404 decision to the route.
 *
 * @param bool     $skip Skip.
 * @param WP_Query $q    Query.
 * @return bool
 */
function yf_app_pre_404( $skip, $q ) {
	return ( $q instanceof WP_Query && '1' === (string) $q->get( 'yf_app' ) && '' !== yf_app_state() ) ? true : $skip;
}
add_filter( 'pre_handle_404', 'yf_app_pre_404', 10, 2 );

/**
 * Answers /app: redirect a phone to its open store, draw the page for the
 * others, 404 when there is nothing to say.
 */
function yf_app_route() {
	if ( ! yf_app_is_route() ) {
		return;
	}
	$state = yf_app_state();
	if ( '' === $state ) {
		global $wp_query;
		$wp_query->set_404();
		status_header( 404 );
		nocache_headers();
		return;
	}
	$store = yf_app_store_for();
	$links = yf_app_links();
	if ( '' !== $store && isset( $links[ $store ] ) ) {
		nocache_headers();
		header( 'Vary: User-Agent' );
		wp_redirect( $links[ $store ], 302, 'Yalla Flora' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- the shop's own store link.
		exit;
	}
	if ( 'preview' === $state ) {
		nocache_headers();
	}
	header( 'Vary: User-Agent' );
	status_header( 200 );
	add_action( 'wp_enqueue_scripts', 'yf_app_page_enqueue', 45 );
	add_filter( 'pre_get_document_title', 'yf_app_document_title', 120 );
	add_filter( 'body_class', 'yf_app_page_body_class' );
	get_header();
	echo '<div class="yf-app-page">';
	if ( function_exists( 'yf_section' ) ) {
		yf_section( 'app', array(), array( 'builder' => 'page' ) );
	}
	echo '</div>';
	get_footer();
	exit;
}
add_action( 'template_redirect', 'yf_app_route', 5 );

/**
 * The page's files, at their usual turn: after WordPress's and the shop's
 * own, so that the template's rules win as they do on every other page.
 */
function yf_app_page_enqueue() {
	yf_app_section_enqueue();
	if ( function_exists( 'yf_sections_enqueue' ) ) {
		yf_sections_enqueue();
	}
}

/**
 * The page's title.
 *
 * @return string
 */
function yf_app_document_title() {
	/* translators: %s: app name */
	return sprintf( __( 'Get the %s app', 'yalla-flora' ), yf_app_name() ) . ' – ' . get_bloginfo( 'name' );
}

/**
 * The page's body class.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_app_page_body_class( $classes ) {
	$classes[] = 'yf-app-route';
	return $classes;
}

/**
 * The language switcher and hreflang point at /app in each language.
 *
 * @param array $urls code => url.
 * @return array
 */
function yf_app_lang_urls( $urls ) {
	if ( ! yf_app_is_route() || ! is_array( $urls ) ) {
		return $urls;
	}
	foreach ( array_keys( $urls ) as $code ) {
		$urls[ $code ] = yf_app_url( $code );
	}
	return $urls;
}
add_filter( 'yf_lang_urls', 'yf_app_lang_urls' );
