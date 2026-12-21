<?php
/**
 * Ruban on the front end: its fonts, tokens, stylesheet and script, the
 * data the script needs, the bag count, and the pieces printed on every
 * page (the send bar on phones and the sentence dialog).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

require YF_RB_DIR . 'data.php';
require YF_RB_DIR . 'layout.php';

remove_action( 'yf_after_header', 'yf_layout_promise_strip' ); // Ruban's strip says it.

/**
 * Body classes.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_rb_body_class( $classes ) {
	$classes[] = 'rb';
	if ( yf_on( 'ruban.ribbon' ) ) {
		$classes[] = 'rb-has-ribbon';
	}
	if ( ! ( function_exists( 'is_checkout' ) && is_checkout() ) && yf_rb_state()['on'] ) {
		$classes[] = 'rb-has-sendbar';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_rb_body_class' );

/**
 * The tokens (docs/RUBAN.md §2) from the settings.
 *
 * @return string CSS.
 */
function yf_rb_tokens_css() {
	$map = array(
		'bg'           => 'ruban.bg',
		'bg2'          => 'ruban.bg2',
		'bg3'          => 'ruban.bg3',
		'ink'          => 'ruban.ink',
		'ink2'         => 'ruban.ink2',
		'mute'         => 'ruban.mute',
		'apricot'      => 'ruban.apricot',
		'apricot-deep' => 'ruban.apricot_deep',
		'apricot-text' => 'ruban.apricot_text',
		'berry'        => 'ruban.berry',
		'ok'           => 'ruban.ok',
	);
	$d   = yf_defaults();
	$css = '';
	foreach ( $map as $var => $key ) {
		$v = sanitize_hex_color( (string) yf_opt( $key, $d[ $key ] ?? '' ) );
		if ( $v && strtolower( $v ) !== strtolower( (string) ( $d[ $key ] ?? '' ) ) ) {
			$css .= '--rb-' . $var . ':' . $v . ';';
		}
	}
	$w = (int) yf_opt( 'ruban.ribbon_w', 30 );
	if ( 30 !== $w && $w >= 12 && $w <= 60 ) {
		$css .= '--rb-ribbon-width:' . $w . ';';
	}
	return '' !== $css ? ':root{' . $css . '}' : '';
}

/**
 * Fonts, stylesheet and script.
 */
function yf_rb_assets() {
	wp_enqueue_style( 'yf-rb-fonts', YF_URI . 'assets/ruban/css/rb-fonts.css', array(), YF_VERSION );
	wp_enqueue_style( 'yf-rb', YF_URI . 'assets/ruban/css/rb-base.css', array( 'yf-base', 'yf-rb-fonts' ), YF_VERSION );
	$tok = yf_rb_tokens_css();
	if ( '' !== $tok ) {
		wp_add_inline_style( 'yf-rb', $tok );
	}
	// The ribbon engine (core, docs/RUBAN-RIBBON.md): its own handle, before Ruban's script. It also ties the bows.
	wp_enqueue_script( 'yf-rb-ribbon', YF_URI . 'assets/js/ruban/ribbon.js', array(), YF_VERSION, true );
	wp_enqueue_script( 'yf-rb', YF_URI . 'assets/ruban/js/ruban.js', array( 'yf-rb-ribbon' ), YF_VERSION, true );
	// Each home section's own stylesheet and script, when it has them (assets/ruban/{css,js}/rb-<id>.{css,js}).
	foreach ( yf_rb_home_sections() as $sec ) {
		if ( ! is_front_page() && ! in_array( $sec, (array) apply_filters( 'yf_rb_sections_everywhere', array() ), true ) ) {
			continue;
		}
		if ( is_readable( YF_DIR . 'assets/ruban/css/rb-' . $sec . '.css' ) ) {
			wp_enqueue_style( 'yf-rb-' . $sec, YF_URI . 'assets/ruban/css/rb-' . $sec . '.css', array( 'yf-rb' ), YF_VERSION );
		}
		if ( is_readable( YF_DIR . 'assets/ruban/js/rb-' . $sec . '.js' ) ) {
			wp_enqueue_script( 'yf-rb-' . $sec, YF_URI . 'assets/ruban/js/rb-' . $sec . '.js', array( 'yf-rb' ), YF_VERSION, true );
		}
	}
	wp_localize_script( 'yf-rb', 'yfRb', yf_rb_js_config() );
}
add_action( 'wp_enqueue_scripts', 'yf_rb_assets', 30 );

/**
 * The fonts the first screen needs, preloaded.
 */
function yf_rb_preload_fonts() {
	$fonts = yf_rtl()
		? array( 'aref-ruqaa-arabic-400-normal.woff2', 'almarai-arabic-400-normal.woff2', 'almarai-arabic-700-normal.woff2' )
		: array( 'instrument-serif-latin-400-normal.woff2', 'instrument-serif-latin-400-italic.woff2', 'instrument-sans-latin-600-normal.woff2' );
	foreach ( $fonts as $f ) {
		echo '<link rel="preload" href="' . esc_url( YF_URI . 'assets/fonts/ruban/' . $f ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}
}
add_action( 'wp_head', 'yf_rb_preload_fonts', 2 );

/**
 * What the script needs: the send API, the intent, the words of the
 * sentence and of its trays.
 *
 * @return array
 */
function yf_rb_js_config() {
	$st   = yf_rb_state();
	$cfg  = function_exists( 'yf_send_js_config' ) ? yf_send_js_config() : array();
	$moms = array();
	foreach ( yf_rb_moments() as $m ) {
		$moms[] = $m;
	}
	return array(
		'send'     => $cfg,
		'on'       => $st['on'],
		'days'     => esc_url_raw( rest_url( 'yalla-flora/v1/delivery/days' ) ),
		'lang'     => yf_lang(),
		'rtl'      => yf_rtl(),
		'home'     => esc_url_raw( home_url( '/' ) ),
		'isHome'   => is_front_page(),
		'shop'     => yf_wc() ? esc_url_raw( wc_get_page_permalink( 'shop' ) ) : '',
		'addUrl'   => yf_wc() ? esc_url_raw( WC_AJAX::get_endpoint( 'add_to_cart' ) ) : '',
		'intent'   => $st['intent'],
		'names'    => yf_rb_names(),
		'moments'  => $moms,
		'areas'    => yf_rb_areas(),
		'zoneDef'  => is_array( $st['zone'] ) ? (string) ( $st['zone']['path'] ?? '' ) : '',
		'cutoff'   => $st['cutoff'] ? (int) $st['cutoff'] : 0,
		'now'      => time(),
		'count'    => $st['count'],
		'all'      => $st['all'],
		'cityName' => '' !== $st['city'] ? $st['city'] : $st['area'],
		'reduced'  => false,
		't'        => yf_rb_js_words(),
		'pl'       => yf_rb_js_plurals(),
	);
}

/**
 * The script's words (formats with %1$s… are filled in by the script).
 *
 * @return array<string,string>
 */
function yf_rb_js_words() {
	return array(
		'today'       => __( 'today', 'yalla-flora' ),
		'tomorrow'    => __( 'tomorrow', 'yalla-flora' ),
		'Today'       => __( 'Today', 'yalla-flora' ),
		'Tomorrow'    => __( 'Tomorrow', 'yalla-flora' ),
		/* translators: 1: start hour, 2: end hour, e.g. "13–16 h" */
		'hours'       => __( '%1$s–%2$s h', 'yalla-flora' ),
		/* translators: 1: day ("today"), 2: hours ("13–16 h") */
		'dayHours'    => __( '%1$s, %2$s', 'yalla-flora' ),
		/* translators: %s: first name */
		'chipFor'     => __( 'For %s', 'yalla-flora' ),
		'chipEmpty'   => __( 'Who are the flowers for?', 'yalla-flora' ),
		/* translators: 1: area, 2: day word */
		'seal'        => __( 'Gifts can reach %1$s %2$s', 'yalla-flora' ),
		/* translators: 1: area or city, 2: day word */
		'titleZero'   => __( 'Nothing can reach %1$s {%2$s}', 'yalla-flora' ),
		/* translators: %s: day */
		'next'        => __( 'The next day we can deliver: %s.', 'yalla-flora' ),
		'nameQ'       => __( 'Who are the flowers {for}?', 'yalla-flora' ),
		'nameHelp'    => __( 'Their first name, as it goes on the card.', 'yalla-flora' ),
		'momentQ'     => __( 'What do the flowers {say}?', 'yalla-flora' ),
		'anything'    => __( 'Anything, show me all', 'yalla-flora' ),
		'areaQ'       => __( 'Where do they {go}?', 'yalla-flora' ),
		'areaFind'    => __( 'Find an area', 'yalla-flora' ),
		'free'        => __( 'Free', 'yalla-flora' ),
		/* translators: %s: amount */
		'freeFrom'    => __( 'free from %s', 'yalla-flora' ),
		/* translators: %s: area */
		'whenQ'       => __( 'When should it {arrive} in %s?', 'yalla-flora' ),
		'whenQ0'      => __( 'When should it {arrive}?', 'yalla-flora' ),
		/* translators: %s: duration ("3 h 12 min") */
		'within'      => __( 'Order within %s', 'yalla-flora' ),
		/* translators: %s: time */
		'before'      => __( 'Order before %s', 'yalla-flora' ),
		/* translators: %s: time */
		'from'        => __( 'From %s', 'yalla-flora' ),
		'included'    => __( 'Included', 'yalla-flora' ),
		'otherDay'    => __( 'Another day', 'yalla-flora' ),
		'pickDay'     => __( 'Pick a day', 'yalla-flora' ),
		'full'        => __( 'Full', 'yalla-flora' ),
		'close'       => __( 'Close', 'yalla-flora' ),
		'back'        => __( 'Back', 'yalla-flora' ),
		'prevMonth'   => __( 'Previous month', 'yalla-flora' ),
		'nextMonth'   => __( 'Next month', 'yalla-flora' ),
		'noArea'      => __( 'No area matches.', 'yalla-flora' ),
		'error'       => __( 'We couldn’t check right now. Please try again.', 'yalla-flora' ),
		'added'       => __( 'Added to your bag', 'yalla-flora' ),
		'h'           => __( 'h', 'yalla-flora' ),
		'min'         => __( 'min', 'yalla-flora' ),
		/* translators: 1: hours, 2: minutes ("3 h 12 min") */
		'dur'         => __( '%1$s h %2$s min', 'yalla-flora' ),
		/* translators: %s: minutes */
		'durM'        => __( '%s min', 'yalla-flora' ),
		'closed'      => __( 'Same-day orders have closed for today.', 'yalla-flora' ),
		/* translators: the strip's live countdown: 1: hours, 2: minutes, 3: seconds ("3h 12m 40s") */
		'tick'        => __( '%1$sh %2$sm %3$ss', 'yalla-flora' ),
		/* translators: %s: day ("today", "tomorrow") */
		'arrives'     => __( 'Arrives %s', 'yalla-flora' ),
		/* translators: %s: first name */
		'cardFor'     => __( 'A card for %s', 'yalla-flora' ),
		'months'      => wp_json_encode( yf_rb_month_names() ),
	);
}

/**
 * Month names for the calendar.
 *
 * @return string[]
 */
function yf_rb_month_names() {
	global $wp_locale;
	$out = array();
	for ( $i = 1; $i <= 12; $i++ ) {
		$out[] = $wp_locale ? $wp_locale->get_month( $i ) : gmdate( 'F', gmmktime( 0, 0, 0, $i, 1 ) );
	}
	return $out;
}

/**
 * Ruban's fields on each product of the send answer (colour, cut-out,
 * prices as text, straight into the bag), added per response so the shared
 * cache stays the same for every template.
 *
 * @param WP_REST_Response|WP_Error $res     Response.
 * @param WP_REST_Server            $server  Server.
 * @param WP_REST_Request           $request Request.
 * @return WP_REST_Response|WP_Error
 */
function yf_rb_rest_extra( $res, $server, $request ) {
	if ( ! $res instanceof WP_REST_Response || '/yalla-flora/v1/send' !== $request->get_route() || ! yf_wc() ) {
		return $res;
	}
	$data = $res->get_data();
	if ( ! is_array( $data ) || empty( $data['products'] ) ) {
		return $res;
	}
	foreach ( $data['products'] as $i => $p ) {
		if ( is_array( $p ) && ! empty( $p['id'] ) ) {
			$data['products'][ $i ]['rb'] = yf_rb_product_extra( (int) $p['id'] );
		}
	}
	$res->set_data( $data );
	return $res;
}
add_filter( 'rest_post_dispatch', 'yf_rb_rest_extra', 10, 3 );

/**
 * The bag's count.
 *
 * @return string Safe HTML.
 */
function yf_rb_bag_count_html() {
	$n = ( yf_wc() && WC()->cart ) ? (int) WC()->cart->get_cart_contents_count() : 0;
	return '<span class="rb-bag__n' . ( $n ? '' : ' is-empty' ) . '" data-rb-bag-n>' . esc_html( yf_num( $n ) ) . '</span>';
}

/**
 * Cart fragment for the bag's count.
 *
 * @param array $f Fragments.
 * @return array
 */
function yf_rb_fragments( $f ) {
	$f['[data-rb-bag-n]'] = yf_rb_bag_count_html();
	return $f;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'yf_rb_fragments', 30 );

/**
 * The send bar on phones and, away from the home page, the sentence in a
 * dialog (the send chip and the bar open it).
 */
function yf_rb_footer_pieces() {
	if ( ! yf_rb_state()['on'] ) {
		return;
	}
	if ( ! ( function_exists( 'is_checkout' ) && is_checkout() ) ) {
		yf_part( 'ruban/layout/sendbar' );
	}
	if ( ! is_front_page() ) {
		yf_part( 'ruban/layout/send-dialog' );
	}
	yf_part( 'ruban/layout/tray' );
}
add_action( 'wp_footer', 'yf_rb_footer_pieces', 5 );

/**
 * The runs of the home's page ribbon, for its root (data-rb-runs); none when
 * the owner turned the ribbon off (the bows still tie).
 *
 * @return string Attribute markup.
 */
function yf_rb_runs_attr() {
	if ( ! yf_on( 'ruban.ribbon' ) ) {
		return '';
	}
	/**
	 * Filters the home's ribbon runs (docs/RUBAN-RIBBON.md §3): sections add
	 * their own, such as the tags line and the pull tab on phones.
	 *
	 * @param array $runs Runs by name.
	 */
	$runs = (array) apply_filters( 'yf_rb_runs', array( 'main' => array( 'notch' => 'none' ) ) );
	return ' data-rb-runs="' . esc_attr( wp_json_encode( $runs ) ) . '"';
}

/**
 * The counted strings, with their plural forms for the script.
 *
 * @return array<string,string[]>
 */
function yf_rb_js_plurals() {
	return array(
		/* translators: 1: number of gifts, 2: first name, 3: day word ("today") */
		'titleName' => yf_rb_plural_forms( '%1$s can reach %2$s {%3$s}', '%1$s can reach %2$s {%3$s}' ),
		/* translators: 1: number of gifts, 2: day word, 3: area or city */
		'titleNone' => yf_rb_plural_forms( '%1$s can arrive {%2$s} in %3$s', '%1$s can arrive {%2$s} in %3$s' ),
		/* translators: %s: number of gifts */
		'canMake'   => yf_rb_plural_forms( '%s gift can make it', '%s gifts can make it' ),
		/* translators: %s: number of gifts */
		'showMe'    => yf_rb_plural_forms( 'Show me the %s gift', 'Show me the %s gifts' ),
		/* translators: %s: number of gifts */
		'done'      => yf_rb_plural_forms( 'Done · %s gift can make it', 'Done · %s gifts can make it' ),
		/* translators: %s: number of gifts */
		'gifts'     => yf_rb_plural_forms( '%s gift', '%s gifts' ),
		/* translators: %s: number of delivery times */
		'slots'     => yf_rb_plural_forms( '%s delivery time', '%s delivery times' ),
	);
}

/**
 * The home's sections after the hero and "can reach today", in order
 * (docs/RUBAN.md §6). Filter yf_rb_home_sections.
 *
 * @return string[]
 */
function yf_rb_home_sections() {
	return (array) apply_filters( 'yf_rb_home_sections', array( 'moments', 'tags', 'flash', 'best', 'shop', 'reviews', 'app' ) );
}

