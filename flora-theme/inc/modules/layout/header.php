<?php
/**
 * Header builder: the four layouts, the top bar with rotating
 * announcements, the delivery promise strip, the sticky / transparent
 * behaviour and the header tools (hook "yf_header_tools").
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Header layouts.
 *
 * @return array<string,string>
 */
function yf_layout_header_layouts() {
	return array(
		'atelier'  => __( 'Atelier', 'yalla-flora' ),
		'maison'   => __( 'Maison', 'yalla-flora' ),
		'boutique' => __( 'Boutique', 'yalla-flora' ),
		'minimal'  => __( 'Minimal', 'yalla-flora' ),
	);
}

/**
 * How the header is drawn on this request.
 *
 * @return array{layout:string,sticky:bool,shrink:bool,over:bool,topbar:bool,promise:string}
 */
function yf_layout_header_state() {
	static $state = null;
	if ( null !== $state ) {
		return $state;
	}
	$layout = (string) yf_opt( 'header.layout', 'atelier' );
	$layout = isset( yf_layout_header_layouts()[ $layout ] ) ? $layout : 'atelier';
	$over   = yf_on( 'header.transparent' ) && is_front_page() && ! is_paged();
	$promise = (string) yf_opt( 'header.promise', 'strip' );
	if ( ! function_exists( 'yf_delivery_promise' ) ) {
		$promise = 'off';
	} elseif ( $over && 'strip' === $promise ) {
		$promise = 'topbar'; // A strip would sit on the hero photo.
	}
	$state = array(
		'layout'  => $layout,
		'sticky'  => yf_on( 'header.sticky' ),
		'shrink'  => yf_on( 'header.shrink' ),
		'over'    => $over,
		'topbar'  => yf_on( 'header.topbar' ) && ( yf_layout_announcements() || 'topbar' === $promise || yf_layout_topbar_has_extras() ),
		'promise' => $promise,
	);
	/**
	 * Filters how the header is drawn on this request.
	 *
	 * @param array $state Layout, sticky, shrink, over (transparent), topbar, promise.
	 */
	$state = (array) apply_filters( 'yf_header_state', $state );
	return $state;
}

/**
 * Body classes of the header.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_layout_header_body_class( $classes ) {
	$s         = yf_layout_header_state();
	$classes[] = 'yf-h-' . $s['layout'];
	if ( $s['over'] ) {
		$classes[] = 'yf-header-over';
	}
	if ( $s['sticky'] ) {
		$classes[] = 'yf-header-sticky';
	}
	if ( $s['topbar'] ) {
		$classes[] = 'yf-has-topbar';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_layout_header_body_class' );

/**
 * The announcements switched on, in the visitor's language.
 *
 * @return array<int,array{text:string,link:string}>
 */
function yf_layout_announcements() {
	static $list = null;
	if ( null !== $list ) {
		return $list;
	}
	$list = array();
	foreach ( (array) yf_opt( 'header.announcements', array() ) as $row ) {
		if ( ! is_array( $row ) || ( isset( $row['on'] ) && ! $row['on'] ) ) {
			continue;
		}
		$text = trim( yf_pick( isset( $row['text'] ) ? $row['text'] : '' ) );
		if ( '' !== $text ) {
			$list[] = array(
				'text' => $text,
				'link' => isset( $row['link'] ) ? (string) $row['link'] : '',
			);
		}
	}
	return $list;
}

/**
 * Does the top bar have something besides announcements (menu, switchers)?
 *
 * @return bool
 */
function yf_layout_topbar_has_extras() {
	return ( yf_on( 'header.topbar_menu' ) && has_nav_menu( 'secondary' ) ) || ( 'topbar' === yf_opt( 'header.switchers', 'topbar' ) && ( function_exists( 'yf_lang_switcher' ) || function_exists( 'yf_currency_switcher' ) ) );
}

/**
 * A fingerprint of the announcements, so a dismissed bar comes back when
 * they change.
 *
 * @return string
 */
function yf_layout_topbar_hash() {
	return substr( md5( wp_json_encode( yf_opt( 'header.announcements', array() ) ) . yf_lang() ), 0, 10 );
}

/**
 * The delivery promise text (delivery module), or ''.
 *
 * @return string Safe HTML.
 */
function yf_layout_promise_text() {
	if ( ! function_exists( 'yf_delivery_promise' ) ) {
		return '';
	}
	return trim( wp_kses_post( yf_layout_capture( 'yf_delivery_promise' ) ) );
}

/**
 * The language and currency switchers (when those modules are on).
 *
 * @param string $context topbar | tools | drawer.
 * @return string
 */
function yf_layout_switchers( $context = 'topbar' ) {
	$style = 'drawer' === $context ? 'inline' : 'dropdown';
	$html  = '';
	if ( yf_on( 'header.lang' ) && function_exists( 'yf_lang_switcher' ) && count( yf_langs() ) > 1 ) {
		$html .= yf_layout_capture( 'yf_lang_switcher', array( 'style' => $style, 'context' => $context ) );
	}
	if ( yf_on( 'header.currency' ) && function_exists( 'yf_currency_switcher' ) ) {
		$html .= yf_layout_capture( 'yf_currency_switcher', array( 'style' => $style, 'context' => $context ) );
	}
	return '' === trim( $html ) ? '' : '<div class="yf-switchers yf-switchers--' . esc_attr( $context ) . '">' . $html . '</div>';
}

/*
 * Header tools, in this order: search, account, wishlist, cart, WhatsApp.
 * Other modules may add their own on "yf_header_tools".
 */

/**
 * Search button (opens the overlay).
 */
function yf_layout_tool_search() {
	if ( ! yf_on( 'header.search' ) ) {
		return;
	}
	echo yf_layout_icon_btn( 'f-search-line', __( 'Search', 'yalla-flora' ), array( 'class' => 'yf-tool yf-tool--search', 'data-yf-open' => 'yf-search', 'aria-controls' => 'yf-search', 'aria-haspopup' => 'dialog' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
}
add_action( 'yf_header_tools', 'yf_layout_tool_search', 10 );

/**
 * Switchers inside the tools (when not in the top bar).
 */
function yf_layout_tool_switchers() {
	$topbar = yf_layout_header_state()['topbar'] && 'topbar' === yf_opt( 'header.switchers', 'topbar' );
	if ( $topbar ) {
		return;
	}
	echo yf_layout_switchers( 'tools' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules.
}
add_action( 'yf_header_tools', 'yf_layout_tool_switchers', 15 );

/**
 * Account link (auth module, or WooCommerce's account page).
 */
function yf_layout_tool_account() {
	if ( ! yf_on( 'header.account' ) ) {
		return;
	}
	if ( function_exists( 'yf_account_link' ) ) {
		echo '<span class="yf-tool yf-tool--account">' . yf_layout_capture( 'yf_account_link' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the auth module.
		return;
	}
	if ( yf_wc() && function_exists( 'wc_get_page_permalink' ) ) {
		$label = is_user_logged_in() ? __( 'My account', 'yalla-flora' ) : __( 'Sign in', 'yalla-flora' );
		echo yf_layout_icon_btn( 'f-user-line', $label, array( 'class' => 'yf-tool yf-tool--account', 'href' => wc_get_page_permalink( 'myaccount' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
}
add_action( 'yf_header_tools', 'yf_layout_tool_account', 20 );

/**
 * Wishlist link (shop module's page, or the page chosen in Header › Tools).
 */
function yf_layout_tool_wishlist() {
	if ( ! yf_on( 'header.wishlist' ) ) {
		return;
	}
	$url = function_exists( 'yf_wishlist_url' ) ? (string) yf_layout_capture( 'yf_wishlist_url' ) : '';
	if ( '' === $url && (int) yf_opt( 'header.wishlist_page', 0 ) ) {
		$url = (string) get_permalink( (int) yf_opt( 'header.wishlist_page', 0 ) );
	}
	if ( '' === $url ) {
		return;
	}
	$count = function_exists( 'yf_wishlist_ids' ) ? count( (array) yf_wishlist_ids() ) : 0;
	$badge = '<span class="yf-count" data-yf-wishlist-count' . ( $count ? '' : ' hidden' ) . '>' . esc_html( yf_num( $count ) ) . '</span>';
	echo yf_layout_icon_btn( 'f-heart-line', __( 'Wishlist', 'yalla-flora' ), array( 'class' => 'yf-tool yf-tool--wishlist yf-hide-sm', 'href' => $url ), $badge ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
}
add_action( 'yf_header_tools', 'yf_layout_tool_wishlist', 30 );

/**
 * Cart button (shop module's mini cart, or a link to the cart).
 */
function yf_layout_tool_cart() {
	if ( ! yf_on( 'header.cart' ) || ! yf_wc() ) {
		return;
	}
	if ( function_exists( 'yf_mini_cart_button' ) ) {
		echo '<span class="yf-tool yf-tool--cart">' . yf_layout_capture( 'yf_mini_cart_button' ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the shop module.
		return;
	}
	$count = ( function_exists( 'WC' ) && WC()->cart ) ? (int) WC()->cart->get_cart_contents_count() : 0;
	$badge = '<span class="yf-count"' . ( $count ? '' : ' hidden' ) . '>' . esc_html( yf_num( $count ) ) . '</span>';
	echo yf_layout_icon_btn( 'f-bag-line', __( 'Basket', 'yalla-flora' ), array( 'class' => 'yf-tool yf-tool--cart', 'href' => wc_get_cart_url() ), $badge ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
}
add_action( 'yf_header_tools', 'yf_layout_tool_cart', 40 );

/**
 * WhatsApp button in the header.
 */
function yf_layout_tool_whatsapp() {
	if ( ! yf_on( 'header.whatsapp' ) ) {
		return;
	}
	$url = yf_layout_whatsapp_url( (string) yf_opt_t( 'footer.wa_msg', '' ) );
	if ( '' !== $url ) {
		echo yf_layout_icon_btn( 'f-whatsapp', __( 'Order on WhatsApp', 'yalla-flora' ), array( 'class' => 'yf-tool yf-tool--wa yf-hide-sm', 'href' => $url, 'target' => '_blank', 'rel' => 'noopener' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	}
}
add_action( 'yf_header_tools', 'yf_layout_tool_whatsapp', 50 );

/**
 * The tools group.
 *
 * @return string
 */
function yf_layout_tools() {
	ob_start();
	/**
	 * Header tools (search, account, wishlist, cart). Echo your button.
	 *
	 * @param array $state Header state (yf_layout_header_state()).
	 */
	do_action( 'yf_header_tools', yf_layout_header_state() );
	return '<div class="yf-header__tools">' . ob_get_clean() . '</div>';
}

/**
 * The burger button that opens the menu drawer.
 *
 * @param string $class Extra class.
 * @return string
 */
function yf_layout_burger( $class = '' ) {
	return yf_layout_icon_btn(
		'f-menu-line',
		__( 'Menu', 'yalla-flora' ),
		array(
			'class'         => trim( 'yf-burger ' . $class ),
			'data-yf-open'  => 'yf-menu',
			'aria-controls' => 'yf-menu',
			'aria-haspopup' => 'dialog',
		)
	);
}

/**
 * Popular product categories (search overlay, 404).
 *
 * @param int $number How many.
 * @return WP_Term[]
 */
function yf_layout_popular_cats( $number = 6 ) {
	if ( ! yf_wc() ) {
		return array();
	}
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'number'     => (int) $number,
			'orderby'    => 'count',
			'order'      => 'DESC',
			'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
		)
	);
	return is_array( $terms ) ? $terms : array();
}

/**
 * The delivery promise strip under the header.
 */
function yf_layout_promise_strip() {
	if ( 'strip' !== yf_layout_header_state()['promise'] ) {
		return;
	}
	$text = yf_layout_promise_text();
	if ( '' !== $text ) {
		echo '<div class="yf-promise" role="note"><div class="yf-wrap yf-promise__in">' . yf_icon( 'f-delivery-bike', 18 ) . '<span>' . $text . '</span></div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- kses'd in yf_layout_promise_text().
	}
}
add_action( 'yf_after_header', 'yf_layout_promise_strip' );
