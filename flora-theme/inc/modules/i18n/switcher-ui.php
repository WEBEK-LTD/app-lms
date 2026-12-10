<?php
/**
 * The switcher component shared by the language and currency switchers
 * (assets/css/switchers.css, assets/js/switchers.js).
 *
 * Styles:
 *   dropdown  a small button that opens a list of links (keyboard: arrows,
 *             Home/End, Esc; closes on outside click or when focus leaves)
 *   inline    the choices side by side, the current one underlined
 *   minimal   short labels separated by a middle dot: "EN · FR · ع"
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_switcher_html' ) ) :

	/**
	 * Switcher markup.
	 *
	 * @param array $items Each: url, label (full), short, active (bool), hreflang, lang, dir, rel, sub (small text).
	 * @param array $args  style, kind (lang|currency), label (accessible name), class, id.
	 * @return string Safe HTML.
	 */
	function yf_switcher_html( array $items, array $args = array() ) {
		static $n = 0;
		++$n;
		$args  = wp_parse_args(
			$args,
			array(
				'style' => 'dropdown',
				'kind'  => 'lang',
				'label' => '',
				'class' => '',
				'id'    => '',
			)
		);
		$style = in_array( $args['style'], array( 'dropdown', 'inline', 'minimal' ), true ) ? $args['style'] : 'dropdown';
		if ( count( $items ) < 2 ) {
			return '';
		}
		$id      = '' !== $args['id'] ? sanitize_html_class( $args['id'] ) : 'yf-switch-' . sanitize_html_class( $args['kind'] ) . '-' . $n;
		$classes = 'yf-switch yf-switch--' . $style . ' yf-switch--' . sanitize_html_class( $args['kind'] ) . ( '' !== $args['class'] ? ' ' . esc_attr( $args['class'] ) : '' );
		$current = null;
		foreach ( $items as $it ) {
			if ( ! empty( $it['active'] ) ) {
				$current = $it;
				break;
			}
		}
		if ( null === $current ) {
			$current = reset( $items );
		}

		$link = function ( $it, $class, $show ) {
			$attrs  = ' href="' . esc_url( $it['url'] ) . '" class="' . esc_attr( $class ) . '"';
			$attrs .= ! empty( $it['hreflang'] ) ? ' hreflang="' . esc_attr( $it['hreflang'] ) . '"' : '';
			$attrs .= ! empty( $it['lang'] ) ? ' lang="' . esc_attr( $it['lang'] ) . '"' : '';
			$attrs .= ! empty( $it['dir'] ) ? ' dir="' . esc_attr( $it['dir'] ) . '"' : '';
			$attrs .= ! empty( $it['rel'] ) ? ' rel="' . esc_attr( $it['rel'] ) . '"' : '';
			$attrs .= ! empty( $it['active'] ) ? ' aria-current="true"' : '';
			$long   = 'short' === $show && ! empty( $it['label'] ) && $it['label'] !== $it['short'];
			$attrs .= $long ? ' title="' . esc_attr( $it['label'] ) . '"' : '';
			if ( 'short' === $show ) {
				$inner = esc_html( $it['short'] ) . ( $long ? '<span class="screen-reader-text"> — ' . esc_html( $it['label'] ) . '</span>' : '' );
			} else {
				$inner = '<span class="yf-switch__name">' . esc_html( $it['label'] ) . '</span>';
				if ( ! empty( $it['sub'] ) ) {
					$inner .= '<span class="yf-switch__sub">' . esc_html( $it['sub'] ) . '</span>';
				}
			}
			return '<a' . $attrs . '>' . $inner . '</a>';
		};

		if ( 'minimal' === $style || 'inline' === $style ) {
			$out = '<nav class="' . esc_attr( $classes ) . '" aria-label="' . esc_attr( $args['label'] ) . '"><ul class="yf-switch__list">';
			$i   = 0;
			foreach ( $items as $it ) {
				if ( 'minimal' === $style && $i > 0 ) {
					$out .= '<li class="yf-switch__sep" aria-hidden="true">&middot;</li>';
				}
				$out .= '<li>' . $link( $it, 'yf-switch__opt' . ( ! empty( $it['active'] ) ? ' is-on' : '' ), 'minimal' === $style ? 'short' : 'full' ) . '</li>';
				++$i;
			}
			return $out . '</ul></nav>';
		}

		$chev = '<svg class="yf-switch__chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 3.75l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
		$out  = '<div class="' . esc_attr( $classes ) . '" data-yf-switch>';
		$out .= '<button type="button" class="yf-switch__btn" aria-expanded="false" aria-controls="' . esc_attr( $id ) . '" aria-label="' . esc_attr( $current['short'] . ( $current['label'] !== $current['short'] ? ', ' . $current['label'] : '' ) . ( '' !== $args['label'] ? ' — ' . $args['label'] : '' ) ) . '">';
		$out .= '<span class="yf-switch__cur" aria-hidden="true">' . esc_html( $current['short'] ) . '</span>' . $chev . '</button>';
		$out .= '<ul class="yf-switch__menu" id="' . esc_attr( $id ) . '" hidden>';
		foreach ( $items as $it ) {
			$out .= '<li>' . $link( $it, 'yf-switch__opt' . ( ! empty( $it['active'] ) ? ' is-on' : '' ), 'full' ) . '</li>';
		}
		return $out . '</ul></div>';
	}

	/**
	 * Registers and enqueues the switcher assets (once).
	 */
	function yf_switcher_assets() {
		static $done = false;
		if ( $done || is_admin() ) {
			return;
		}
		$done = true;
		$deps = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
		wp_enqueue_style( 'yf-switchers', yf_asset( 'css/switchers.css' ), $deps, YF_VERSION );
		wp_enqueue_script(
			'yf-switchers',
			yf_asset( 'js/switchers.js' ),
			array(),
			YF_VERSION,
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
	}

endif;
