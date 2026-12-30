<?php
/**
 * Herbier's frame: the <html> attributes, the numbered navigation, the
 * header tools and the footer's columns.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * <html> carries the Herbier class and the time of day even without JS.
 *
 * @param string $out Attributes.
 * @return string
 */
function yf_hb_language_attributes( $out ) {
	if ( ! yf_hb_active() || is_admin() ) {
		return $out;
	}
	return $out . ' class="hb-root' . ( yf_hb_night_on() ? ' hb-dark' : '' ) . '" data-hb-tod="' . esc_attr( yf_hb_tod() ) . '"';
}
add_filter( 'language_attributes', 'yf_hb_language_attributes', 30 );

/**
 * Menu items of a location as a tree (translated by the i18n module).
 *
 * @param string $location Theme location.
 * @return array[] [ [title, url, current, children[]], … ]
 */
function yf_hb_menu_tree( $location ) {
	$locs = get_nav_menu_locations();
	if ( empty( $locs[ $location ] ) ) {
		return array();
	}
	$items = wp_get_nav_menu_items( $locs[ $location ] );
	if ( ! is_array( $items ) ) {
		return array();
	}
	_wp_menu_item_classes_by_context( $items );
	$by   = array();
	$tree = array();
	foreach ( $items as $i ) {
		$by[ $i->ID ] = array(
			'id'       => (int) $i->ID,
			'title'    => (string) $i->title,
			'url'      => (string) $i->url,
			'current'  => ! empty( $i->current ) || ! empty( $i->current_item_ancestor ),
			'parent'   => (int) $i->menu_item_parent,
			'children' => array(),
		);
	}
	foreach ( $by as $id => $node ) {
		if ( $node['parent'] && isset( $by[ $node['parent'] ] ) ) {
			$by[ $node['parent'] ]['children'][] = &$by[ $id ];
		}
	}
	foreach ( $by as $id => $node ) {
		if ( ! $node['parent'] || ! isset( $by[ $node['parent'] ] ) ) {
			$tree[] = &$by[ $id ];
		}
	}
	return $tree;
}

/**
 * The main navigation: a numbered index ("01 Flowers"), each top item
 * opening a panel of its entries with the count of specimens it holds.
 *
 * @return string Safe HTML.
 */
function yf_hb_nav() {
	$tree = yf_hb_menu_tree( 'primary' );
	if ( ! $tree ) {
		$tree = array();
		if ( yf_wc() ) {
			$tree[] = array(
				'title'    => __( 'Shop', 'yalla-flora' ),
				'url'      => wc_get_page_permalink( 'shop' ),
				'current'  => is_shop(),
				'children' => array(),
			);
		}
	}
	$html = '<ol class="hb-nav__list">';
	$n    = 0;
	foreach ( $tree as $item ) {
		++$n;
		$has  = ! empty( $item['children'] );
		$pid  = 'hb-nav-p' . $n;
		$html .= '<li class="hb-nav__item' . ( $item['current'] ? ' is-current' : '' ) . ( $has ? ' has-panel' : '' ) . '">';
		$html .= '<a class="hb-nav__link" href="' . esc_url( $item['url'] ) . '"' . ( $item['current'] ? ' aria-current="page"' : '' ) . '>';
		$html .= '<span class="hb-nav__no">' . esc_html( str_pad( (string) $n, 2, '0', STR_PAD_LEFT ) ) . '</span>';
		$html .= '<span class="hb-nav__t">' . esc_html( $item['title'] ) . '</span></a>';
		if ( $has ) {
			$html .= '<button type="button" class="hb-nav__open" aria-expanded="false" aria-controls="' . esc_attr( $pid ) . '"><span class="screen-reader-text">' . esc_html(
				/* translators: %s: menu item */
				sprintf( __( 'Open %s', 'yalla-flora' ), $item['title'] )
			) . '</span>' . yf_hb_icon( 'chevron-down', 16 ) . '</button>';
			$html .= '<div class="hb-nav__panel" id="' . esc_attr( $pid ) . '"><div class="hb-wrap hb-nav__panel-in">';
			$html .= '<p class="hb-nav__panel-head"><span class="hb-mono">' . esc_html( str_pad( (string) $n, 2, '0', STR_PAD_LEFT ) ) . '</span> ' . esc_html( $item['title'] ) . '</p>';
			$html .= '<ol class="hb-nav__sub">';
			$m     = 0;
			foreach ( $item['children'] as $c ) {
				++$m;
				$html .= '<li><a href="' . esc_url( $c['url'] ) . '"' . ( $c['current'] ? ' aria-current="page"' : '' ) . '><span class="hb-nav__no">' . esc_html( $n . '.' . $m ) . '</span><span>' . esc_html( $c['title'] ) . '</span></a>';
				if ( ! empty( $c['children'] ) ) {
					$html .= '<ul class="hb-nav__sub2">';
					foreach ( $c['children'] as $g ) {
						$html .= '<li><a href="' . esc_url( $g['url'] ) . '">' . esc_html( $g['title'] ) . '</a></li>';
					}
					$html .= '</ul>';
				}
				$html .= '</li>';
			}
			$html .= '</ol></div></div>';
		}
		$html .= '</li>';
	}
	return $html . '</ol>';
}

/**
 * Language links as a short row: EN · FR · ع.
 *
 * @return string Safe HTML.
 */
function yf_hb_langs() {
	if ( ! function_exists( 'yf_i18n_switcher_items' ) || ! function_exists( 'yf_i18n_codes' ) || count( yf_i18n_codes() ) < 2 ) {
		return '';
	}
	$html = '<nav class="hb-langs" aria-label="' . esc_attr__( 'Language', 'yalla-flora' ) . '"><ul>';
	foreach ( yf_i18n_switcher_items( 'code' ) as $it ) {
		$short = 'ar' === substr( $it['lang'], 0, 2 ) ? 'ع' : strtoupper( substr( $it['lang'], 0, 2 ) );
		$html .= '<li><a href="' . esc_url( $it['url'] ) . '" hreflang="' . esc_attr( $it['hreflang'] ) . '" lang="' . esc_attr( $it['lang'] ) . '"' . ( $it['active'] ? ' aria-current="true" class="is-on"' : '' ) . ' title="' . esc_attr( $it['label'] ) . '">' . esc_html( $short ) . '</a></li>';
	}
	return $html . '</ul></nav>';
}

/**
 * The cart's count (a cart fragment keeps it fresh).
 *
 * @return string Safe HTML.
 */
function yf_hb_cart_count_html() {
	$n = ( yf_wc() && WC()->cart ) ? (int) WC()->cart->get_cart_contents_count() : 0;
	return '<span class="hb-bag__n' . ( $n ? '' : ' is-empty' ) . '" data-hb-cart-count>' . esc_html( str_pad( (string) $n, 2, '0', STR_PAD_LEFT ) ) . '</span>';
}

/**
 * Cart fragment for Herbier's bag count.
 *
 * @param array $f Fragments.
 * @return array
 */
function yf_hb_fragments( $f ) {
	$f['[data-hb-cart-count]'] = yf_hb_cart_count_html();
	return $f;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'yf_hb_fragments', 30 );

/**
 * The header's right side: Shop, the language pill, Menu and the bag.
 * Search and the account live in the menu sheet.
 *
 * @return string Safe HTML.
 */
function yf_hb_tools() {
	$html = '<div class="hb-hdr__rt">';
	if ( yf_wc() ) {
		$html .= '<a class="hb-pill hb-pill--shop hb-glass" href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html__( 'Shop', 'yalla-flora' ) . '</a>';
	}
	$html .= yf_hb_lang_pill();
	$html .= '<button type="button" class="hb-pill hb-pill--menu hb-glass" data-yf-open="hb-menu" aria-controls="hb-menu" aria-haspopup="dialog">' . esc_html__( 'Menu', 'yalla-flora' ) . '<span class="hb-pill__dot" aria-hidden="true"></span></button>';
	if ( yf_wc() && ! ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) {
		$html .= '<a class="hb-bag" href="' . esc_url( wc_get_cart_url() ) . '" data-yf-cart-open aria-controls="yf-minicart" aria-haspopup="dialog" data-hb-bag><span class="hb-vh">' . esc_html__( 'Basket', 'yalla-flora' ) . '</span>' . yf_hb_cart_count_html() . '</a>';
	}
	return $html . '</div>';
}

/**
 * The language pill: the current language, opening the others.
 *
 * @return string Safe HTML.
 */
function yf_hb_lang_pill() {
	if ( ! function_exists( 'yf_i18n_switcher_items' ) || ! function_exists( 'yf_i18n_codes' ) || count( yf_i18n_codes() ) < 2 ) {
		return '';
	}
	$items = yf_i18n_switcher_items( 'code' );
	$cur   = '';
	$list  = '';
	foreach ( $items as $it ) {
		$code = strtoupper( substr( $it['lang'], 0, 2 ) );
		if ( $it['active'] ) {
			$cur = $code;
		}
		$list .= '<li><a href="' . esc_url( $it['url'] ) . '" hreflang="' . esc_attr( $it['hreflang'] ) . '" lang="' . esc_attr( $it['lang'] ) . '"' . ( $it['active'] ? ' aria-current="true"' : '' ) . '>' . esc_html( $it['label'] ) . '</a></li>';
	}
	return '<details class="hb-lang" data-hb-lang><summary class="hb-pill hb-glass" aria-label="' . esc_attr__( 'Language', 'yalla-flora' ) . '"><span aria-hidden="true">' . esc_html( $cur ) . '</span></summary><ul class="hb-lang__list hb-glass">' . $list . '</ul></details>';
}

/**
 * The small arrow after a link's words, pointing the way the page is read.
 *
 * @param bool $back Back instead of on.
 * @return string
 */
function yf_hb_arrow( $back = false ) {
	return yf_rtl() === (bool) $back ? '→' : '←';
}

/**
 * The wordmark: the shop's name in lower case, its words joined by a
 * poppy middle dot ("kech·flora").
 *
 * @param string $tag  Element.
 * @param string $cls  Class.
 * @return string Safe HTML.
 */
function yf_hb_wordmark( $tag = 'span', $cls = 'hb-logo' ) {
	$name  = trim( wp_strip_all_tags( yf_hb_shop_name() ) );
	$lower = function_exists( 'mb_strtolower' ) ? mb_strtolower( $name ) : strtolower( $name );
	$parts = preg_split( '/\s+/u', $lower );
	$html  = implode(
		'<i aria-hidden="true">·</i>',
		array_map(
			function ( $p ) {
				return '<b>' . esc_html( $p ) . '</b>';
			},
			(array) $parts
		)
	);
	$len = function_exists( 'mb_strlen' ) ? mb_strlen( $lower ) : strlen( $lower );
	$fit = 'hb-footer__word' === $cls ? ' data-hb-fit style="--hb-len:' . (int) max( 4, $len ) . '"' : '';
	$label = 'span' === $tag ? ' role="img" aria-label="' . esc_attr( $name ) . '"' : ' aria-hidden="true"';
	return '<' . tag_escape( $tag ) . ' class="' . esc_attr( $cls ) . '"' . $label . $fit . '><span aria-hidden="true">' . $html . '</span></' . tag_escape( $tag ) . '>';
}

/**
 * The sky behind the top of the page: four phases (CSS blends them over a
 * minute) and the sun at its height for this hour.
 *
 * @param string $mod Modifier ('' or 'short').
 * @return string Safe HTML.
 */
function yf_hb_sky_html( $mod = '' ) {
	$sun = yf_hb_sun();
	$f   = (float) $sun['f'];
	if ( $f >= 0 && $f <= 1 ) {
		$x = 8 + 84 * $f;
		$y = 330 - 230 * sin( M_PI * $f );
	} else {
		$x = 78;
		$y = 120;
	}
	if ( yf_rtl() ) {
		$x = 100 - $x;
	}
	$html = '<div class="hb-sky' . ( '' !== $mod ? ' hb-sky--' . esc_attr( $mod ) : '' ) . '" aria-hidden="true" data-hb-sky>';
	foreach ( array( 'dawn', 'day', 'dusk', 'night' ) as $p ) {
		$html .= '<i class="hb-sky__l hb-sky__l--' . $p . '"></i>';
	}
	$html .= '<i class="hb-sky__sun" data-hb-sun data-yf-fx-light style="--hb-sun-x:' . round( $x, 2 ) . '%;--hb-sun-y:' . round( $y ) . 'px"></i>';
	return $html . '</div>';
}

/**
 * The shop's name as Herbier sets it.
 *
 * @return string
 */
function yf_hb_shop_name() {
	return function_exists( 'yf_layout_shop_name' ) ? (string) yf_layout_shop_name() : get_bloginfo( 'name' );
}

/**
 * Number of published products (the herbarium's count of specimens).
 *
 * @return int
 */
function yf_hb_specimen_count() {
	if ( ! yf_wc() ) {
		return 0;
	}
	$c = wp_count_posts( 'product' );
	return isset( $c->publish ) ? (int) $c->publish : 0;
}

/**
 * The legal and footer menus as flat lists.
 *
 * @param string $location Location.
 * @return array[]
 */
function yf_hb_menu_flat( $location ) {
	$out = array();
	foreach ( yf_hb_menu_tree( $location ) as $i ) {
		$out[] = $i;
		foreach ( $i['children'] as $c ) {
			$out[] = $c;
		}
	}
	return $out;
}

/**
 * The page's main heading block (title band) shared by content templates.
 *
 * @param array $a eyebrow, title (safe HTML), lead, no, meta (safe HTML), crumbs (bool).
 */
function yf_hb_title_band( array $a ) {
	yf_hb_part( 'layout/title', $a );
}
