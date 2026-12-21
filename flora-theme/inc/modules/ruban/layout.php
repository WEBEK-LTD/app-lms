<?php
/**
 * Ruban's shared pieces: the bow mark and logo, the strip, the send chip,
 * the send sentence (home and dialog), two-tone titles and the leaf card.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A two-tone title: the words in {braces} are the italic key word.
 *
 * @param string $text Text with one {key word}.
 * @return string Safe HTML.
 */
function yf_rb_two_tone( $text ) {
	$out = esc_html( (string) $text );
	return (string) preg_replace( '/\{([^{}]+)\}/u', '<em>$1</em>', $out );
}

/**
 * The bow mark (logo, small places). The engine draws the larger bows.
 *
 * @param int $w Width in px.
 * @return string Safe SVG.
 */
function yf_rb_bow_mark( $w = 40 ) {
	$id = 'rbg' . wp_rand( 100, 999999 );
	$h  = (int) round( $w * 0.75 );
	return '<svg class="rb-bowmark" width="' . (int) $w . '" height="' . $h . '" viewBox="0 0 40 30" aria-hidden="true" focusable="false"><defs><linearGradient id="' . esc_attr( $id ) . '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB892"/><stop offset=".55" stop-color="#FF8A5B"/><stop offset="1" stop-color="#E25F37"/></linearGradient></defs><path d="M20 14C14 4 2 2 3 10s11 6 17 4zM20 14c6-10 18-12 17-4s-11 6-17 4z" fill="url(#' . esc_attr( $id ) . ')"/><path d="M19 15l-7 14 4-1 2 2 3-14zM21 15l7 14-4-1-2 2-3-14z" fill="#F2693F"/><circle cx="20" cy="14.5" r="3.6" fill="#E25F37"/></svg>';
}

/**
 * The logo: the custom logo when the shop has one, else the bow mark and
 * the site's name with its last word in italic apricot.
 *
 * @return string Safe HTML.
 */
function yf_rb_logo() {
	$home = esc_url( home_url( '/' ) );
	if ( has_custom_logo() ) {
		$id  = (int) get_theme_mod( 'custom_logo' );
		$img = wp_get_attachment_image( $id, 'medium', false, array( 'class' => 'rb-logo__img', 'alt' => get_bloginfo( 'name' ) ) );
		return '<a class="rb-logo" href="' . $home . '" rel="home">' . $img . '</a>';
	}
	$name  = function_exists( 'yf_opt_t' ) ? (string) yf_opt_t( 'general.shop_name', get_bloginfo( 'name' ) ) : get_bloginfo( 'name' );
	$name  = '' !== trim( $name ) ? $name : get_bloginfo( 'name' );
	$words = preg_split( '/\s+/u', trim( $name ) );
	$last  = count( $words ) > 1 ? array_pop( $words ) : '';
	$html  = esc_html( implode( ' ', $words ) ) . ( '' !== $last ? ' <i>' . esc_html( $last ) . '</i>' : '' );
	return '<a class="rb-logo" href="' . $home . '" rel="home">' . yf_rb_bow_mark() . '<span class="rb-logo__t">' . $html . '</span></a>';
}

/**
 * The header's links: the home's own sections, then the shop.
 *
 * @return array<int,array{label:string,url:string,id:string}>
 */
function yf_rb_nav_items() {
	$home  = home_url( '/' );
	$items = array(
		array(
			'id'    => 'send',
			'label' => __( 'Send flowers', 'yalla-flora' ),
			'url'   => $home . '#send',
		),
		array(
			'id'    => 'today',
			'label' => __( 'Arriving today', 'yalla-flora' ),
			'url'   => $home . '#today',
		),
	);
	// What can arrive today needs the shop's send search.
	if ( ! ( function_exists( 'yf_send_on' ) && yf_send_on() ) ) {
		unset( $items[1] );
		$items = array_values( $items );
	}
	if ( yf_wc() ) {
		$items[] = array(
			'id'    => 'shop',
			'label' => __( 'All gifts', 'yalla-flora' ),
			'url'   => wc_get_page_permalink( 'shop' ),
		);
	}
	/**
	 * Filters the header's links (later stages add the home's sections).
	 *
	 * @param array $items Items {id, label, url}.
	 */
	return (array) apply_filters( 'yf_rb_nav_items', $items );
}

/**
 * The languages as short links: "EN · FR · العربية".
 *
 * @param string $cls Class.
 * @return string Safe HTML.
 */
function yf_rb_langs( $cls = 'rb-langs' ) {
	if ( ! function_exists( 'yf_i18n_switcher_items' ) || ! function_exists( 'yf_i18n_codes' ) || count( yf_i18n_codes() ) < 2 ) {
		return '';
	}
	$out = array();
	foreach ( yf_i18n_switcher_items( 'code' ) as $it ) {
		$code  = substr( (string) $it['lang'], 0, 2 );
		$label = 'ar' === $code ? 'العربية' : strtoupper( $code );
		$out[] = '<a href="' . esc_url( $it['url'] ) . '" hreflang="' . esc_attr( $it['hreflang'] ) . '" lang="' . esc_attr( $it['lang'] ) . '"' . ( $it['active'] ? ' aria-current="true"' : '' ) . '>' . esc_html( $label ) . '</a>';
	}
	return '<nav class="' . esc_attr( $cls ) . '" aria-label="' . esc_attr__( 'Language', 'yalla-flora' ) . '">' . implode( '<span aria-hidden="true">·</span>', $out ) . '</nav>';
}

/**
 * The currency switcher, when the shop sells in several.
 *
 * @return string Safe HTML.
 */
function yf_rb_currency() {
	if ( ! function_exists( 'yf_currency_switcher' ) ) {
		return '';
	}
	return (string) yf_currency_switcher(
		array(
			'style' => 'dropdown',
			'class' => 'rb-cur',
			'echo'  => false,
		)
	);
}

/**
 * A duration for people: "3 h 12 min".
 *
 * @param int $s Seconds.
 * @return string
 */
function yf_rb_duration( $s ) {
	$m = (int) floor( max( 0, (int) $s ) / 60 );
	$h = (int) floor( $m / 60 );
	$m = $m % 60;
	/* translators: 1: hours, 2: minutes ("3 h 12 min") */
	return $h ? sprintf( __( '%1$s h %2$s min', 'yalla-flora' ), $h, $m ) : sprintf( /* translators: %s: minutes */ __( '%s min', 'yalla-flora' ), $m );
}

/**
 * The strip's two messages: free delivery from the zone's threshold and
 * the same-day countdown.
 *
 * @return array{free:string,cut:int,city:string}
 */
function yf_rb_strip_data() {
	$st   = yf_rb_state();
	$zone = $st['zone'];
	$free = '';
	$city = '' !== $st['area'] ? $st['area'] : $st['city'];
	if ( is_array( $zone ) && ! empty( $zone['free_over'] ) && function_exists( 'yf_delivery_money_text' ) ) {
		/* translators: 1: area or city, 2: amount */
		$free = sprintf( __( 'Free delivery in %1$s from %2$s', 'yalla-flora' ), $city, '{' . yf_delivery_money_text( (float) $zone['free_over'] ) . '}' );
	}
	return array(
		'free' => $free,
		'cut'  => (int) $st['cutoff'],
		'city' => $city,
	);
}

/**
 * The send chip's words for an intent.
 *
 * @param array $st State (yf_rb_state()).
 * @return array{name:string,rest:string}
 */
function yf_rb_chip_words( array $st ) {
	$name = (string) $st['intent']['name'];
	$bits = array();
	if ( '' !== $st['area'] ) {
		$bits[] = $st['area'];
	}
	if ( '' !== $st['when'] ) {
		$bits[] = $st['when'];
	}
	return array(
		'name' => $name,
		'rest' => $bits ? '· ' . implode( ' · ', $bits ) : '',
	);
}

/**
 * The send sentence: four blanks the visitor fills, each a satin answer
 * that opens its tray (docs/RUBAN.md §6.2–6.3).
 *
 * @param array $args { tag: h1|p, id: string, anchors: bool }.
 * @return string Safe HTML.
 */
function yf_rb_sentence_html( array $args = array() ) {
	$args = wp_parse_args(
		$args,
		array(
			'tag'     => 'h1',
			'id'      => 'rb-sent',
			'anchors' => false,
		)
	);
	$st   = yf_rb_state();
	$vals = array(
		'name'   => (string) $st['intent']['name'],
		'moment' => (string) $st['moment'],
		'area'   => (string) $st['area'],
		'when'   => (string) $st['when'],
	);
	$ph   = array(
		'name'   => __( 'their name', 'yalla-flora' ),
		'moment' => __( 'anything', 'yalla-flora' ),
		'area'   => __( 'which area', 'yalla-flora' ),
		'when'   => __( 'which day', 'yalla-flora' ),
	);
	$what = array(
		'name'   => __( 'Recipient:', 'yalla-flora' ),
		'moment' => __( 'Occasion:', 'yalla-flora' ),
		'area'   => __( 'Area:', 'yalla-flora' ),
		'when'   => __( 'Day and time:', 'yalla-flora' ),
	);
	$tag  = in_array( $args['tag'], array( 'h1', 'h2', 'p' ), true ) ? $args['tag'] : 'p';
	$html = '<' . $tag . ' class="rb-sent" id="' . esc_attr( $args['id'] ) . '" data-rb-sentence>';
	$i    = 0;
	foreach ( yf_rb_sentence_lines() as $line ) {
		++$i;
		$k     = $line['key'];
		$empty = '' === $vals[ $k ];
		$chev  = in_array( $k, array( 'area', 'when', 'moment' ), true ) ? yf_icon( 'expand_more', 20, 'rb-ans__chev' ) : '';
		$anch  = $args['anchors'] ? ' data-rb-anchor="main:' . $i . '" data-rb-at="0,0.5"' : '';
		$html .= '<span class="rb-sent__l">' . ( '' !== $line['before'] ? '<span class="rb-sent__w">' . esc_html( $line['before'] ) . '</span> ' : '' );
		$html .= '<span class="rb-answ' . ( $empty ? ' is-empty' : '' ) . '" data-rb-answ="' . esc_attr( $k ) . '"' . $anch . '>';
		$html .= '<button type="button" class="rb-ans" data-rb-ans="' . esc_attr( $k ) . '" aria-haspopup="dialog" aria-expanded="false" aria-controls="rb-tray">';
		$html .= '<span class="screen-reader-text" data-rb-ignore>' . esc_html( $what[ $k ] ) . ' </span>';
		$html .= '<span class="rb-ans__t" data-rb-val' . ( $empty ? ' data-rb-ph="' . esc_attr( $ph[ $k ] ) . '"' : '' ) . '>' . esc_html( $empty ? $ph[ $k ] : $vals[ $k ] ) . '</span>' . $chev . '</button></span>';
		$html .= esc_html( $line['after'] ) . '</span> ';
	}
	return $html . '</' . $tag . '>';
}

/**
 * Earliest arrival for a chip: "Today 13–16".
 *
 * @param array|null $earliest {date, label, slot}.
 * @return string
 */
function yf_rb_chip_when( $earliest ) {
	if ( ! is_array( $earliest ) || empty( $earliest['date'] ) ) {
		return '';
	}
	$day = (string) ( $earliest['label'] ?? '' );
	$s   = $earliest['slot'] ?? null;
	if ( is_array( $s ) && ! empty( $s['start'] ) ) {
		$f = static function ( $t ) {
			return ':00' === substr( (string) $t, -3 ) ? (string) (int) substr( (string) $t, 0, 2 ) : (string) $t;
		};
		return $day . ' ' . $f( $s['start'] ) . '–' . $f( $s['end'] );
	}
	return $day;
}

/**
 * A leaf card (docs/RUBAN.md §5, §6.7): the product as a cut-out in a leaf
 * tinted with its own colour, its earliest arrival, "+" and the price.
 *
 * @param array $p    Product from the send answer (id, name, url, image, earliest).
 * @param array $args { lazy: bool, flip: string }.
 * @return string Safe HTML.
 */
function yf_rb_card_html( array $p, array $args = array() ) {
	$id = (int) ( $p['id'] ?? 0 );
	if ( ! $id ) {
		return '';
	}
	$x     = isset( $p['rb'] ) && is_array( $p['rb'] ) ? $p['rb'] : yf_rb_product_extra( $id );
	$lazy  = ! isset( $args['lazy'] ) || $args['lazy'];
	$tint  = ! empty( $x['tint'] ) ? '--t1:' . $x['tint'][0] . ';--t2:' . $x['tint'][1] . ';' : '';
	$when  = yf_rb_chip_when( yf_rb_arrival( $p['earliest'] ?? null ) );
	$name  = (string) ( $p['name'] ?? '' );
	$url   = (string) ( $p['url'] ?? '' );
	$img   = '';
	if ( ! empty( $x['cut']['url'] ) ) {
		$img = '<img class="rb-card__cut" src="' . esc_url( $x['cut']['url'] ) . '" alt="' . esc_attr( $name ) . '"' . ( $x['cut']['w'] ? ' width="' . (int) $x['cut']['w'] . '" height="' . (int) $x['cut']['h'] . '"' : '' ) . ( $lazy ? ' loading="lazy" decoding="async"' : '' ) . '>';
	} elseif ( ! empty( $p['image']['url'] ) ) {
		$img = '<img class="rb-card__photo" src="' . esc_url( $p['image']['url'] ) . '" alt="' . esc_attr( (string) ( $p['image']['alt'] ?? $name ) ) . '"' . ( $lazy ? ' loading="lazy" decoding="async"' : '' ) . '>';
	}
	$add   = ! empty( $x['add'] );
	$html  = '<article class="rb-card" data-rb-card="' . $id . '"' . ( '' !== $tint ? ' style="' . esc_attr( $tint ) . '"' : '' ) . '>';
	$html .= '<div class="rb-card__leaf">';
	$html .= '<a class="rb-card__img" href="' . esc_url( $url ) . '" tabindex="-1" aria-hidden="true">' . $img . '</a>';
	if ( '' !== $when ) {
		$html .= '<span class="rb-card__when">' . yf_icon( 'bolt', 16 ) . '<bdi>' . esc_html( $when ) . '</bdi></span>';
	}
	if ( $add ) {
		$html .= '<button type="button" class="rb-card__plus" data-rb-add="' . $id . '" aria-label="' . esc_attr( sprintf( /* translators: %s: product */ __( 'Add %s to the bag', 'yalla-flora' ), $name ) ) . '">' . yf_icon( 'add', 22 ) . '</button>';
		$html .= '<button type="button" class="rb-card__qa" data-rb-add="' . $id . '" data-rb-card-msg tabindex="-1">' . yf_icon( 'redeem', 18 ) . esc_html__( 'Add with a card', 'yalla-flora' ) . '</button>';
	} else {
		$html .= '<a class="rb-card__plus" href="' . esc_url( $url ) . '" aria-label="' . esc_attr( sprintf( /* translators: %s: product */ __( 'Choose %s', 'yalla-flora' ), $name ) ) . '">' . yf_icon( 'add', 22 ) . '</a>';
	}
	$html .= '</div>';
	$html .= '<h3 class="rb-card__n"><a href="' . esc_url( $url ) . '">' . esc_html( $name ) . '</a></h3>';
	$html .= '<p class="rb-card__pr"><b>' . esc_html( (string) ( $x['price'] ?? '' ) ) . '</b>' . ( ! empty( $x['old'] ) ? ' <s><span class="screen-reader-text">' . esc_html__( 'Was', 'yalla-flora' ) . ' </span>' . esc_html( $x['old'] ) . '</s>' : '' ) . '</p>';
	return $html . '</article>';
}

/**
 * The strip's countdown: "3h 12m 40s" (Arabic "3 س 12 د 40 ث").
 *
 * @param int $s Seconds.
 * @return string
 */
function yf_rb_tick( $s ) {
	$s = max( 0, (int) $s );
	/* translators: the strip's live countdown: 1: hours, 2: minutes, 3: seconds ("3h 12m 40s") */
	return sprintf( __( '%1$sh %2$sm %3$ss', 'yalla-flora' ), (int) floor( $s / 3600 ), (int) floor( $s % 3600 / 60 ), str_pad( (string) ( $s % 60 ), 2, '0', STR_PAD_LEFT ) );
}


/**
 * A hidden section's hint, for the shop's managers only: a slim dashed card
 * where the section will show, saying what makes it appear and linking to
 * the screen that does it. Never drawn for visitors.
 *
 * @param string $text  What makes the section appear.
 * @param string $url   The Flora Admin screen.
 * @param string $label The link's words.
 * @return string Safe HTML ('' for anyone who can't manage options).
 */
function yf_rb_admin_hint( $text, $url, $label ) {
	if ( ! is_user_logged_in() || ! current_user_can( 'manage_options' ) ) {
		return '';
	}
	return '<aside class="rb-hint" aria-label="' . esc_attr__( 'Note for the shop’s managers', 'yalla-flora' ) . '"><div class="rb-hint__in">'
		. yf_icon( 'visibility_off', 20 )
		. '<p><small>' . esc_html__( 'Only you see this note', 'yalla-flora' ) . '</small>' . esc_html( $text ) . '</p>'
		. '<a class="rb-hint__go" href="' . esc_url( $url ) . '">' . esc_html( $label ) . yf_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 18 ) . '</a>'
		. '</div></aside>';
}
