<?php
/**
 * Design-system helpers: the wax seal, the stem divider, the botanical line
 * drawings, the logo, social and payment rows, contact lists and the search
 * form. Every function returns safe HTML.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Output of a function from another module, whether it echoes or returns.
 *
 * @param callable $fn   Function.
 * @param mixed    ...$args Arguments.
 * @return string
 */
function yf_layout_capture( $fn, ...$args ) {
	if ( ! is_callable( $fn ) ) {
		return '';
	}
	ob_start();
	$ret = call_user_func_array( $fn, $args );
	$out = (string) ob_get_clean();
	if ( '' === trim( $out ) && is_string( $ret ) ) {
		$out = $ret;
	}
	return $out;
}

/**
 * The shop's name in the visitor's language.
 *
 * @return string
 */
function yf_layout_shop_name() {
	$name = (string) yf_opt_t( 'store.name', '' );
	return '' !== trim( $name ) ? $name : get_bloginfo( 'name' );
}

/**
 * Non-empty lines of a text.
 *
 * @param string $text Text.
 * @return string[]
 */
function yf_layout_lines( $text ) {
	return array_values( array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', (string) $text ) ), 'strlen' ) );
}

/**
 * Replaces {year} and {site} in an admin-typed text.
 *
 * @param string $text Text.
 * @return string
 */
function yf_layout_vars( $text ) {
	return strtr(
		(string) $text,
		array(
			'{year}' => wp_date( 'Y' ),
			'{site}' => yf_layout_shop_name(),
		)
	);
}

/**
 * The wax seal: a round badge with its text on a circle (SVG textPath),
 * turning once every 30 seconds (not with reduced motion).
 *
 * @param string $text Text around the circle ("Same-day delivery").
 * @param array  $args {
 *     @type string $tone   pollen | rose | wine | moss | paper.
 *     @type int    $size   Pixel size (default 112).
 *     @type string $center Short text in the middle ("−20%"); else an icon.
 *     @type string $icon   Icon key for the middle (default f-flower).
 *     @type bool   $spin   Turn slowly.
 *     @type string $class  Extra classes.
 * }
 * @return string
 */
function yf_seal( $text, $args = array() ) {
	static $n = 0;
	++$n;
	$a    = wp_parse_args(
		(array) $args,
		array(
			'tone'   => 'pollen',
			'size'   => 112,
			'center' => '',
			'icon'   => 'f-flower',
			'spin'   => true,
			'class'  => '',
		)
	);
	$text = trim( wp_strip_all_tags( (string) $text ) );
	if ( '' === $text ) {
		return '';
	}
	$ring = $text;
	// Repeat short texts so they go round the whole circle.
	while ( ( function_exists( 'mb_strlen' ) ? mb_strlen( $ring ) : strlen( $ring ) ) < 24 ) {
		$ring .= ' · ' . $text;
	}
	$ring .= ' · ';
	$long  = ( function_exists( 'mb_strlen' ) ? mb_strlen( $ring ) : strlen( $ring ) ) > 40;
	$id    = 'yf-seal-path-' . $n;
	$tone  = in_array( $a['tone'], array( 'pollen', 'rose', 'wine', 'moss', 'paper' ), true ) ? $a['tone'] : 'pollen';
	$mid   = '' !== (string) $a['center'] ? '<span class="yf-seal__c">' . esc_html( $a['center'] ) . '</span>' : '<span class="yf-seal__c yf-seal__c--icon">' . yf_icon( (string) $a['icon'], 22 ) . '</span>';
	$class = 'yf-seal yf-seal--' . $tone . ( $a['spin'] ? ' yf-seal--spin' : '' ) . ( $a['class'] ? ' ' . $a['class'] : '' );

	return '<span class="' . esc_attr( $class ) . '" style="--yf-seal-size:' . (int) $a['size'] . 'px" role="img" aria-label="' . esc_attr( $text ) . '">'
		. '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">'
		. '<path class="yf-seal__wax" d="M114.2 60C114.2 66.8 111.9 73.9 109.4 80.5C106.9 87 104.2 94.6 99.4 99.4C94.5 104.1 86.9 106.4 80.3 109.1C73.8 111.7 66.9 115 60 115.2C53.1 115.4 45.4 113.2 39.2 110.3C32.9 107.3 27.5 102.4 22.5 97.5C17.5 92.6 11.7 87.3 9.2 81.1C6.6 74.8 7 67 7 60C7.1 53 6.9 45.3 9.5 39.1C12 32.8 17.4 27.1 22.4 22.4C27.5 17.7 33.4 13.7 39.6 10.9C45.9 8 53 5.8 60 5.3C67 4.8 75.3 5 81.6 7.9C87.9 10.7 93 17 97.7 22.3C102.4 27.5 106.9 33.1 109.7 39.4C112.4 45.7 114.3 53.2 114.2 60Z"/>'
		. '<circle class="yf-seal__ring" cx="60" cy="60" r="48"/><circle class="yf-seal__ring" cx="60" cy="60" r="28"/>'
		. '<g class="yf-seal__spin"><path id="' . esc_attr( $id ) . '" d="M60 60m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" fill="none"/>'
		. '<text class="yf-seal__t"><textPath href="#' . esc_attr( $id ) . '" textLength="236" lengthAdjust="' . ( $long ? 'spacingAndGlyphs' : 'spacing' ) . '">' . esc_html( $ring ) . '</textPath></text></g>'
		. '</svg>' . $mid . '</span>';
}

/**
 * The stem divider: a thin hand-drawn stem with two leaves between hairlines.
 *
 * @param array $args { @type string $class Extra classes. }
 * @return string
 */
function yf_stem( $args = array() ) {
	$a = wp_parse_args( (array) $args, array( 'class' => '' ) );
	return '<div class="yf-stem' . ( $a['class'] ? ' ' . esc_attr( $a['class'] ) : '' ) . '" role="presentation">'
		. '<svg viewBox="0 0 160 28" width="160" height="28" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">'
		. '<path d="M4 15C34 13 56 16 80 14C104 12 126 15 156 13M58 15C61 7 69 3 78 2C75 10 68 14 58 15M102 13C99 21 91 25 82 26C85 18 92 14 102 13M80 14C81 10 83 8 86 7C87 9 86 11 80 14"/>'
		. '</svg></div>';
}

/**
 * Single-line botanical drawings (stroke currentColor), for section corners
 * and empty states. Very light by default (.yf-bot).
 *
 * @return array<string,array{0:string,1:string}> name => [viewBox, path].
 */
function yf_layout_botanicals() {
	return array(
		'rose'       => array( '0 0 200 320', 'M101 316C97 276 105 232 100 172M101 254C84 252 64 238 58 214C80 214 96 230 101 254M101 254C88 242 74 228 62 218M100 216C114 206 132 204 150 190C132 182 112 192 100 216M100 216C114 204 130 196 146 192M99 288L92 283M103 238L109 233M100 172C90 168 80 172 70 182M100 172C111 167 123 170 132 179M64 106C62 140 80 170 100 170C122 170 140 140 136 106M64 106C66 86 80 74 96 80C104 68 126 72 130 88C135 92 137 98 136 106M64 106C70 124 84 134 100 134M136 106C132 126 118 138 102 138M86 102C86 88 110 84 115 98C118 110 108 118 98 116C89 114 89 102 98 101C104 100 106 107 101 109M84 150C92 158 108 160 118 152' ),
		'eucalyptus' => array( '0 0 200 320', 'M96 316C101 262 91 204 103 146C111 104 104 62 112 16M99 288C88 296 64 294 61 278C58 262 82 256 99 288M97 248C110 256 134 254 137 238C140 222 116 216 97 248M97 206C86 214 62 212 59 196C56 180 80 174 97 206M103 166C116 174 138 170 141 154C144 138 120 134 103 166M106 124C95 132 74 128 72 113C70 98 92 94 106 124M107 84C119 91 138 86 140 72C142 58 121 55 107 84M110 44C101 50 84 46 83 34C82 22 100 20 110 44' ),
		'peony'      => array( '0 0 200 320', 'M52 118C44 92 62 64 88 66C96 52 120 54 126 68C150 64 162 92 150 112C162 132 144 158 120 152C110 166 86 164 78 150C56 154 42 136 52 118M66 112C70 98 80 92 92 94M134 104C128 92 116 88 106 92M72 136C82 126 96 124 106 130M112 142C120 134 130 130 142 132M92 110C93 100 105 97 110 104C113 112 105 119 97 117C91 115 90 109 94 106M100 158C97 204 104 254 100 316M101 238C120 228 140 232 158 212C140 204 118 212 101 238M101 238C122 226 140 220 152 214M100 272C82 264 62 268 44 250C62 240 86 248 100 272M100 272C82 260 62 254 50 250' ),
		'olive'      => array( '0 0 320 200', 'M12 160C86 148 168 116 308 36M62 152C70 128 92 114 116 108C102 130 84 146 62 152M70 152C88 168 114 174 140 170C120 154 96 148 70 152M150 126C160 102 184 88 208 84C194 106 174 120 150 126M160 122C180 136 206 140 230 134C210 120 184 116 160 122M232 82C244 62 266 50 290 48C276 68 256 80 232 82M196 102C204 112 206 124 200 134M200 134C210 134 220 142 220 154C220 166 206 170 198 162C190 154 192 138 200 134M108 140C112 150 110 160 104 166M104 166C113 167 120 175 118 186C116 196 103 197 98 190C93 182 96 168 104 166' ),
	);
}

/**
 * A botanical line drawing.
 *
 * @param string $name rose | eucalyptus | peony | olive.
 * @param array  $args {
 *     @type string $class    Extra classes (yf-bot--corner-end, yf-bot--corner-start…).
 *     @type float  $opacity  0–1 (default from CSS, .1).
 *     @type bool   $flip     Mirror it.
 * }
 * @return string
 */
function yf_botanical( $name, $args = array() ) {
	$all = yf_layout_botanicals();
	if ( ! isset( $all[ $name ] ) ) {
		return '';
	}
	$a     = wp_parse_args(
		(array) $args,
		array(
			'class'   => '',
			'opacity' => null,
			'flip'    => false,
		)
	);
	$style = null !== $a['opacity'] ? ' style="opacity:' . esc_attr( (string) min( 1, max( 0, (float) $a['opacity'] ) ) ) . '"' : '';
	$class = 'yf-bot yf-bot--' . $name . ( $a['flip'] ? ' yf-bot--flip' : '' ) . ( $a['class'] ? ' ' . $a['class'] : '' );
	return '<svg class="' . esc_attr( $class ) . '" viewBox="' . esc_attr( $all[ $name ][0] ) . '" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"' . $style . '><path vector-effect="non-scaling-stroke" d="' . esc_attr( $all[ $name ][1] ) . '"/></svg>';
}

/**
 * The shop's logo: the uploaded image, the light version for transparent
 * headers, or a typeset wordmark ("Kech <em>Flora</em>").
 *
 * @param string $context header | footer | drawer.
 * @return string
 */
function yf_layout_logo( $context = 'header' ) {
	$name  = yf_layout_shop_name();
	$id    = (int) yf_opt( 'header.logo', 0 );
	$id    = $id ? $id : (int) get_theme_mod( 'custom_logo' );
	$light = (int) yf_opt( 'store.logo_light', 0 );
	$inner = '';
	$attrs = array(
		'loading'  => 'header' === $context ? 'eager' : 'lazy',
		'decoding' => 'async',
		'alt'      => $name,
		'sizes'    => '240px',
	);
	if ( 'footer' === $context && $light ) {
		$inner = wp_get_attachment_image( $light, 'medium', false, array_merge( $attrs, array( 'class' => 'yf-logo__img' ) ) );
	} elseif ( $id ) {
		$inner = wp_get_attachment_image( $id, 'medium', false, array_merge( $attrs, array( 'class' => 'yf-logo__img' ) ) );
		if ( 'header' === $context && $light ) {
			$inner .= wp_get_attachment_image(
				$light,
				'medium',
				false,
				array_merge(
					$attrs,
					array(
						'class' => 'yf-logo__img yf-logo__light',
						'alt'   => '',
					)
				)
			);
		}
	}
	if ( '' === $inner ) {
		$inner = '<span class="yf-logo__word">' . yf_layout_wordmark( $name ) . '</span>';
	}
	$duo = 'header' === $context && $id && $light;
	return '<a class="yf-logo yf-logo--' . esc_attr( $context ) . ( $duo ? ' yf-logo--duo' : '' ) . '" href="' . esc_url( home_url( '/' ) ) . '" rel="home"' . ( 'header' === $context ? ' aria-label="' . esc_attr( sprintf( /* translators: %s: shop name */ __( '%s — home', 'yalla-flora' ), $name ) ) . '"' : '' ) . '>' . $inner . '</a>';
}

/**
 * The shop's name typeset as a wordmark: braces mark the italic part, else
 * the last word is set in italic ("Kech Flora" → Kech <em>Flora</em>).
 *
 * @param string $name Name.
 * @return string Escaped HTML.
 */
function yf_layout_wordmark( $name ) {
	$name = trim( (string) $name );
	if ( false !== strpos( $name, '{' ) ) {
		return yf_accent( $name );
	}
	$words = preg_split( '/\s+/u', $name );
	if ( count( $words ) < 2 ) {
		return esc_html( $name );
	}
	$last = array_pop( $words );
	return esc_html( implode( ' ', $words ) ) . ' <em class="yf-accent">' . esc_html( $last ) . '</em>';
}

/**
 * WhatsApp chat address for the shop's number.
 *
 * @param string $message Pre-filled message.
 * @return string '' when no number is set.
 */
function yf_layout_whatsapp_url( $message = '' ) {
	$raw = (string) yf_opt( 'store.whatsapp', '' );
	$raw = '' !== trim( $raw ) ? $raw : (string) yf_opt( 'social.whatsapp', '' );
	if ( '' === trim( $raw ) ) {
		return '';
	}
	if ( preg_match( '#^https?://#i', $raw ) ) {
		$url = $raw;
	} else {
		$phone = yf_phone( $raw );
		if ( '' === $phone ) {
			return '';
		}
		$url = 'https://wa.me/' . ltrim( $phone, '+' );
	}
	return '' !== $message ? add_query_arg( 'text', rawurlencode( $message ), $url ) : $url;
}

/**
 * Social links row.
 *
 * @param array $args { @type string $class Extra class. @type int $size Icon size. }
 * @return string
 */
function yf_layout_socials( $args = array() ) {
	$a     = wp_parse_args( (array) $args, array( 'class' => '', 'size' => 20 ) );
	$items = '';
	foreach ( yf_social_networks() as $key => $label ) {
		$url = (string) yf_opt( 'social.' . $key, '' );
		if ( '' === $url ) {
			continue;
		}
		$items .= '<li><a href="' . esc_url( $url ) . '" target="_blank" rel="noopener me" aria-label="' . esc_attr( $label ) . '">' . yf_icon( 'social-' . $key, (int) $a['size'] ) . '</a></li>';
	}
	return '' === $items ? '' : '<ul class="yf-social' . ( $a['class'] ? ' ' . esc_attr( $a['class'] ) : '' ) . '">' . $items . '</ul>';
}

/**
 * Whether a WooCommerce gateway takes bank cards, going by its id: Stripe
 * (any Stripe plugin), WooPayments, CMI, Payzone, YouCan Pay, Paymob, and the
 * card gateways of PayPal, Square, Braintree, Mollie, Checkout.com and the like.
 *
 * @param string $id Gateway id.
 * @return bool
 */
function yf_payment_is_card_gateway( $id ) {
	$id   = strtolower( (string) $id );
	$card = in_array( $id, array( 'stripe', 'woocommerce_payments', 'cmi', 'payzone', 'youcanpay', 'paymob' ), true )
		|| false !== strpos( $id, 'stripe' )
		|| (bool) preg_match( '/credit[_-]?card|(^|[_-])(cards?|cc)([_-]|$)/', $id );
	/**
	 * Filters whether a payment gateway shows the card marks in the footer.
	 *
	 * @param bool   $card Takes cards.
	 * @param string $id   Gateway id.
	 */
	return (bool) apply_filters( 'yf_payment_card_gateway', $card, $id );
}

/**
 * Is this payment gateway cash on delivery (WooCommerce's own "cod", or a
 * plugin's cash gateway)? The footer never shows it.
 *
 * @param string $id Gateway id.
 * @return bool
 */
function yf_payment_is_cash_gateway( $id ) {
	$id   = strtolower( (string) $id );
	$cash = 'cod' === $id || (bool) preg_match( '/(^|[_-])(cod|cash)([_-]|$)|cash[_-]?on[_-]?delivery|cashondelivery/', $id );
	/**
	 * Filters whether a payment gateway counts as cash on delivery (never shown in the footer).
	 *
	 * @param bool   $cash Cash on delivery.
	 * @param string $id   Gateway id.
	 */
	return (bool) apply_filters( 'yf_payment_cash_gateway', $cash, $id );
}

/**
 * The ways to pay that the footer shows. By default, what WooCommerce really
 * offers at checkout: a card gateway shows the Visa and Mastercard marks and
 * any other gateway shows its own title. Cash on delivery is never shown in
 * the footer, even while it is switched on. Without WooCommerce, or when the
 * owner picks the marks by hand (Flora Admin › Footer › Bottom row), the
 * marks ticked there.
 *
 * @return array<int,array{0:string,1:string}> [ key: visa | mastercard | apple-pay | text, label ].
 */
function yf_payment_marks() {
	$labels = array(
		'visa'       => 'Visa',
		'mastercard' => 'Mastercard',
		'apple-pay'  => 'Apple Pay',
	);
	$cards = array();
	$rest  = array();
	if ( 'manual' !== (string) yf_opt( 'footer.payments_from', 'shop' ) && yf_wc() && function_exists( 'WC' ) && WC()->payment_gateways() ) {
		foreach ( (array) WC()->payment_gateways()->payment_gateways() as $key => $g ) {
			if ( ! is_object( $g ) || 'yes' !== ( $g->enabled ?? 'no' ) ) {
				continue;
			}
			$id    = (string) ( $g->id ?? $key );
			$title = trim( wp_strip_all_tags( html_entity_decode( (string) $g->get_title(), ENT_QUOTES, 'UTF-8' ) ) );
			if ( yf_payment_is_cash_gateway( $id ) ) {
				continue;
			}
			if ( yf_payment_is_card_gateway( $id ) ) {
				$cards = array(
					array( 'visa', $labels['visa'] ),
					array( 'mastercard', $labels['mastercard'] ),
				);
			} elseif ( '' !== $title ) {
				$rest[ 'text:' . $title ] = array( 'text', $title );
			}
		}
		return array_merge( $cards, array_values( $rest ) );
	}
	foreach ( (array) yf_opt( 'footer.payments', array() ) as $k ) {
		if ( isset( $labels[ $k ] ) ) {
			$rest[ $k ] = array( $k, $labels[ $k ] );
		}
	}
	return array_values( $rest );
}

/**
 * Payment marks the shop accepts.
 *
 * @return string
 */
function yf_layout_payments() {
	$items = '';
	foreach ( yf_payment_marks() as $m ) {
		if ( 'text' === $m[0] ) {
			$items .= '<li class="yf-pay__t">' . esc_html( $m[1] ) . '</li>';
			continue;
		}
		$items .= '<li title="' . esc_attr( $m[1] ) . '">' . yf_icon( 'f-' . $m[0], 34 ) . '<span class="screen-reader-text">' . esc_html( $m[1] ) . '</span></li>';
	}
	return '' === $items ? '' : '<ul class="yf-pay" aria-label="' . esc_attr__( 'Payment methods', 'yalla-flora' ) . '">' . $items . '</ul>';
}

/**
 * The shop's contact details as a list.
 *
 * @param array $args { @type bool $hours Include opening hours. @type bool $address Include the address. }
 * @return string
 */
function yf_layout_contact( $args = array() ) {
	$a     = wp_parse_args( (array) $args, array( 'hours' => true, 'address' => true ) );
	$items = '';
	$phone = (string) yf_opt( 'store.phone', '' );
	if ( '' !== $phone ) {
		$tel    = yf_phone( $phone );
		$items .= '<li>' . yf_icon( 'f-phone-line', 18 ) . '<a href="' . esc_url( 'tel:' . ( '' !== $tel ? $tel : preg_replace( '/[^\d+]/', '', $phone ) ) ) . '" dir="ltr">' . esc_html( $phone ) . '</a></li>';
	}
	$wa = yf_layout_whatsapp_url();
	if ( '' !== $wa ) {
		$items .= '<li>' . yf_icon( 'f-whatsapp', 18 ) . '<a href="' . esc_url( $wa ) . '" target="_blank" rel="noopener">' . esc_html__( 'WhatsApp us', 'yalla-flora' ) . '</a></li>';
	}
	$email = (string) yf_opt( 'store.email', '' );
	if ( is_email( $email ) && ! yf_is_placeholder_email( $email ) ) {
		$items .= '<li>' . yf_icon( 'f-mail-line', 18 ) . '<a href="' . esc_url( 'mailto:' . antispambot( $email ) ) . '">' . esc_html( antispambot( $email ) ) . '</a></li>';
	}
	$address = trim( (string) yf_opt_t( 'store.address', '' ) );
	if ( $a['address'] && '' !== $address ) {
		$map    = (string) yf_opt( 'store.map', '' );
		$text   = nl2br( esc_html( $address ) );
		$items .= '<li>' . yf_icon( 'f-location-pin', 18 ) . ( '' !== $map ? '<a href="' . esc_url( $map ) . '" target="_blank" rel="noopener">' . $text . '</a>' : '<span>' . $text . '</span>' ) . '</li>';
	}
	$hours = trim( (string) yf_opt_t( 'store.hours', '' ) );
	if ( $a['hours'] && '' !== $hours ) {
		$items .= '<li>' . yf_icon( 'f-clock-24', 18 ) . '<span>' . esc_html( $hours ) . '</span></li>';
	}
	return '' === $items ? '' : '<ul class="yf-contact">' . $items . '</ul>';
}

/**
 * The search form (header bar, overlay, 404). Searches products and posts;
 * the overlay adds live product suggestions.
 *
 * @param array $args { @type string $id Input id. @type string $class Form class. @type bool $suggest Live suggestions. }
 * @return string
 */
function yf_layout_search_form( $args = array() ) {
	static $n = 0;
	++$n;
	$a  = wp_parse_args(
		(array) $args,
		array(
			'id'      => 'yf-s-' . $n,
			'class'   => '',
			'suggest' => false,
		)
	);
	$ph = yf_wc() ? __( 'Roses, peonies, a birthday…', 'yalla-flora' ) : __( 'Search the site', 'yalla-flora' );
	return '<form role="search" method="get" class="yf-searchform' . ( $a['class'] ? ' ' . esc_attr( $a['class'] ) : '' ) . '" action="' . esc_url( home_url( '/' ) ) . '">'
		. '<label class="screen-reader-text" for="' . esc_attr( $a['id'] ) . '">' . esc_html__( 'Search for', 'yalla-flora' ) . '</label>'
		. yf_icon( 'f-search-line', 20, 'yf-searchform__i' )
		. '<input class="yf-searchform__input" type="search" id="' . esc_attr( $a['id'] ) . '" name="s" value="' . esc_attr( get_search_query() ) . '" placeholder="' . esc_attr( $ph ) . '" autocomplete="off" enterkeyhint="search"' . ( $a['suggest'] ? ' data-yf-suggest-input role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="' . esc_attr( $a['id'] ) . '-list"' : '' ) . '>'
		. '<button class="yf-searchform__go" type="submit">' . esc_html__( 'Search', 'yalla-flora' ) . '</button>'
		. '</form>';
}

/**
 * Accessible icon button.
 *
 * @param string $icon  Icon key.
 * @param string $label Label.
 * @param array  $attrs Extra attributes (name => value), href makes it a link.
 * @param string $extra Extra inner HTML (a count badge), already safe.
 * @return string
 */
function yf_layout_icon_btn( $icon, $label, array $attrs = array(), $extra = '' ) {
	$is_link = isset( $attrs['href'] );
	$class   = 'yf-icon-btn' . ( isset( $attrs['class'] ) ? ' ' . $attrs['class'] : '' );
	unset( $attrs['class'] );
	$html = '<' . ( $is_link ? 'a' : 'button type="button"' ) . ' class="' . esc_attr( $class ) . '" aria-label="' . esc_attr( $label ) . '"';
	foreach ( $attrs as $k => $v ) {
		$html .= ' ' . esc_attr( $k ) . '="' . ( 'href' === $k ? esc_url( $v ) : esc_attr( $v ) ) . '"';
	}
	return $html . '>' . yf_icon( $icon, 22 ) . $extra . '</' . ( $is_link ? 'a' : 'button' ) . '>';
}

/**
 * True for an address that is not a real inbox: the example domains, the
 * reserved test TLDs and localhost (a fresh install's admin address).
 * Such an address is never shown to visitors.
 *
 * @param string $email Address.
 * @return bool
 */
function yf_is_placeholder_email( $email ) {
	$host = strtolower( (string) substr( strrchr( (string) $email, '@' ), 1 ) );
	$fake = '' === $host || 'localhost' === $host || (bool) preg_match( '/(^|\.)example\.(com|net|org)$|\.(test|example|invalid|localhost|local)$/', $host );
	return (bool) apply_filters( 'yf_is_placeholder_email', $fake, $email );
}
