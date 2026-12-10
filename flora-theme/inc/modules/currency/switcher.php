<?php
/**
 * The currency switcher (the header calls yf_currency_switcher()). A plain
 * link with ?currency=EUR: no nonce, the code is checked against the list,
 * and the page stays where it is (no redirect, so carts never jump).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The current address without one-off arguments, to add ?currency= to.
 *
 * @return string
 */
function yf_currency_here() {
	if ( function_exists( 'yf_i18n_current_url' ) ) {
		$url = yf_i18n_current_url();
	} else {
		$host = isset( $_SERVER['HTTP_HOST'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_HOST'] ) ) : (string) wp_parse_url( home_url(), PHP_URL_HOST );
		$uri  = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/';
		$url  = ( is_ssl() ? 'https://' : 'http://' ) . $host . $uri;
	}
	if ( wp_doing_ajax() || ( function_exists( 'yf_i18n_background' ) && yf_i18n_background() ) ) {
		$ref = (string) wp_get_raw_referer();
		$url = '' !== $ref ? $ref : home_url( '/' );
	}
	return remove_query_arg( array( 'currency', 'add-to-cart', 'added-to-cart', 'removed_item', 'undo_item', '_wpnonce', 'wc-ajax' ), $url );
}

/**
 * Echoes (or returns) the currency switcher. Nothing with a single currency.
 *
 * @param array $args style (dropdown|inline|minimal), class, echo (bool, default true).
 * @return string HTML.
 */
function yf_currency_switcher( $args = array() ) {
	$args = wp_parse_args(
		(array) $args,
		array(
			'style' => (string) yf_opt( 'currency.switcher_style', 'dropdown' ),
			'class' => '',
			'echo'  => true,
		)
	);
	$list = yf_currencies();
	$html = '';
	if ( count( $list ) > 1 && yf_on( 'currency.show_switcher' ) && function_exists( 'yf_switcher_html' ) ) {
		$names = function_exists( 'get_woocommerce_currencies' ) ? (array) get_woocommerce_currencies() : array();
		$here  = yf_currency_here();
		$cur   = yf_currency();
		$items = array();
		foreach ( $list as $code => $c ) {
			$full    = 'dropdown' === $args['style'];
			$items[] = array(
				'url'    => add_query_arg( 'currency', $code, $here ),
				'label'  => $full && isset( $names[ $code ] ) ? $names[ $code ] : $code,
				'short'  => $code,
				'sub'    => $c['symbol'] !== $code ? ( $full ? $code . ' ' . $c['symbol'] : $c['symbol'] ) : ( $full ? $code : '' ),
				'active' => $code === $cur,
				'rel'    => 'nofollow',
			);
		}
		if ( function_exists( 'yf_switcher_assets' ) ) {
			yf_switcher_assets();
		}
		$html = yf_switcher_html(
			$items,
			array(
				'style' => $args['style'],
				'kind'  => 'currency',
				'label' => __( 'Currency', 'yalla-flora' ),
				'class' => $args['class'],
			)
		);
	}
	if ( $args['echo'] ) {
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in yf_switcher_html().
	}
	return $html;
}

/**
 * Switcher assets in the head when several currencies are on.
 */
function yf_currency_enqueue() {
	if ( count( yf_currencies() ) > 1 && yf_on( 'currency.show_switcher' ) && function_exists( 'yf_switcher_assets' ) ) {
		yf_switcher_assets();
	}
}
add_action( 'wp_enqueue_scripts', 'yf_currency_enqueue', 20 );
