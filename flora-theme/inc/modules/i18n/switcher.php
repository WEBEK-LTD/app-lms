<?php
/**
 * The language switcher (the header calls yf_lang_switcher()).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Short label of a language for compact switchers.
 *
 * @param string $code Code.
 * @return string
 */
function yf_i18n_short( $code ) {
	$short = array(
		'en' => 'EN',
		'fr' => 'FR',
		'ar' => 'ع',
	);
	return isset( $short[ $code ] ) ? $short[ $code ] : strtoupper( $code );
}

/**
 * The switcher's items.
 *
 * @param string $label code|native: what the compact button shows.
 * @return array
 */
function yf_i18n_switcher_items( $label = 'code' ) {
	$all   = yf_all_langs();
	$urls  = yf_lang_urls();
	$items = array();
	foreach ( yf_i18n_codes() as $code ) {
		$items[] = array(
			'url'      => isset( $urls[ $code ] ) ? $urls[ $code ] : yf_url( home_url( '/' ), $code ),
			'label'    => $all[ $code ]['native'],
			'short'    => 'native' === $label ? $all[ $code ]['native'] : yf_i18n_short( $code ),
			'active'   => yf_lang() === $code,
			'hreflang' => $all[ $code ]['hreflang'],
			'lang'     => str_replace( '_', '-', $all[ $code ]['locale'] ),
			'dir'      => $all[ $code ]['dir'],
			'rel'      => yf_lang() === $code ? '' : 'alternate',
		);
	}
	return $items;
}

/**
 * Echoes (or returns) the language switcher. Nothing when only one language is on.
 *
 * @param array $args style (dropdown|inline|minimal; "flags" is read as minimal),
 *                    label (code|native), class, echo (bool, default true).
 * @return string HTML.
 */
function yf_lang_switcher( $args = array() ) {
	$args = wp_parse_args(
		(array) $args,
		array(
			'style' => (string) yf_opt( 'i18n.switcher_style', 'dropdown' ),
			'label' => (string) yf_opt( 'i18n.switcher_label', 'code' ),
			'class' => '',
			'echo'  => true,
		)
	);
	if ( 'flags' === $args['style'] ) {
		$args['style'] = 'minimal'; // No flag pictures: languages are not countries.
	}
	$html = '';
	if ( count( yf_i18n_codes() ) > 1 ) {
		yf_switcher_assets();
		$html = yf_switcher_html(
			yf_i18n_switcher_items( $args['label'] ),
			array(
				'style' => $args['style'],
				'kind'  => 'lang',
				'label' => __( 'Language', 'yalla-flora' ),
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
 * Switcher assets in the head when the site has several languages.
 */
function yf_i18n_enqueue() {
	if ( count( yf_i18n_codes() ) > 1 ) {
		yf_switcher_assets();
	}
}
add_action( 'wp_enqueue_scripts', 'yf_i18n_enqueue', 20 );
