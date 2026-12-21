<?php
/**
 * Store tags: the shop's own details inside page text, read from Flora
 * Admin › General › Shop details when the page is drawn.
 *
 *   [yf_store field="legal_name"]
 *       One detail, escaped. Fields: name, legal_name (the legal name, or
 *       the one set in SEO, or the shop's name), email, phone, whatsapp
 *       (the WhatsApp number, or the phone), address, legal_form, rc, ice,
 *       if, cndp, payment_provider, host_provider, messaging_provider.
 *       name, legal_name, legal_form and address follow the visitor's
 *       language. Several fields, field="email,phone", print the ones
 *       filled in, separated by commas.
 *       link="1"     email, phone and WhatsApp become mailto:, tel: and
 *                    wa.me links (the default calling code is added).
 *       fallback="…" plain text printed when the field is empty.
 *
 *   [yf_store_if field="cndp"]…[/yf_store_if]
 *       Its content, only when the field has a value: field="a,b" needs
 *       both, field="a|b" either. not="1" turns the test around.
 *       legal_name is tested on the legal name itself. The same tag cannot
 *       be nested in itself: write the conditions one after the other.
 *
 * The demo's policies, terms, cookies, refund and contact pages are written
 * with them, so they never show a placeholder: what the owner has not
 * filled in is left out of the sentence. Classic content is resolved on
 * the_content before wpautop (as WordPress does for embeds), the Majorelle
 * and Herbier section texts through yf_store_tags(), and anywhere else
 * do_shortcode() works too.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The fields the tags know: field => setting key ('' for the computed ones).
 *
 * @return array<string,string>
 */
function yf_store_fields() {
	return array(
		'name'               => 'store.name',
		'legal_name'         => 'store.legal_name',
		'email'              => 'store.email',
		'phone'              => '',
		'whatsapp'           => '',
		'address'            => 'store.address',
		'legal_form'         => 'store.legal_form',
		'rc'                 => 'store.rc',
		'ice'                => 'store.ice',
		'if'                 => 'store.if',
		'cndp'               => 'store.cndp',
		'payment_provider'   => 'store.payment_provider',
		'host_provider'      => 'store.host_provider',
		'messaging_provider' => 'store.messaging_provider',
	);
}

/**
 * The comma between items, in the visitor's script.
 *
 * @return string
 */
function yf_store_comma() {
	return function_exists( 'yf_rtl' ) && yf_rtl() ? '، ' : ', ';
}

/**
 * The shop's phone or WhatsApp number.
 *
 * phone is the Phone setting; whatsapp is the WhatsApp number (typed, or
 * read from a wa.me link in Shop details or Social links), else the phone.
 *
 * @param string $field phone | whatsapp.
 * @return array{0:string,1:string,2:string} Text as typed, E.164 number, the owner's WhatsApp link.
 */
function yf_store_number( $field ) {
	$keys = 'whatsapp' === $field ? array( 'store.whatsapp', 'social.whatsapp', 'store.phone' ) : array( 'store.phone' );
	foreach ( $keys as $key ) {
		$raw = trim( (string) yf_opt( $key, '' ) );
		if ( '' === $raw ) {
			continue;
		}
		if ( preg_match( '#^https?://#i', $raw ) ) {
			if ( 'store.phone' !== $key && preg_match( '#(?:wa\.me/|[?&]phone=)\+?(\d{8,15})(?!\d)#', $raw, $m ) ) {
				return array( '+' . $m[1], '+' . $m[1], $raw );
			}
			continue;
		}
		$e164 = yf_phone( $raw );
		if ( '' !== $e164 ) {
			return array( $raw, $e164, '' );
		}
	}
	return array( '', '', '' );
}

/**
 * A field's value as plain text ('' when empty).
 *
 * @param string $field  Field (see yf_store_fields()).
 * @param bool   $strict legal_name without the shop's name standing in.
 * @return string
 */
function yf_store_value( $field, $strict = false ) {
	$fields = yf_store_fields();
	if ( ! isset( $fields[ $field ] ) ) {
		return '';
	}
	switch ( $field ) {
		case 'phone':
		case 'whatsapp':
			$n = yf_store_number( $field );
			return $n[0];
		case 'email':
			return sanitize_email( (string) yf_opt( 'store.email', '' ) );
		case 'address':
			$lines = preg_split( '/\R+/u', (string) yf_opt_t( 'store.address', '' ) );
			$parts = array();
			foreach ( (array) $lines as $line ) {
				$line = trim( (string) preg_replace( '/[\s,،]+$/u', '', trim( $line ) ) );
				if ( '' !== $line ) {
					$parts[] = $line;
				}
			}
			return implode( yf_store_comma(), $parts );
		case 'legal_name':
			$v = yf_store_clean( yf_opt_t( 'store.legal_name', '' ) );
			if ( '' === $v ) {
				$v = yf_store_clean( yf_opt( 'seo.org_legal', '' ) ); // SEO › Knowledge graph.
			}
			return ( '' !== $v || $strict ) ? $v : yf_store_value( 'name' );
		case 'name':
		case 'legal_form':
			return yf_store_clean( yf_opt_t( $fields[ $field ], '' ) );
		default:
			return yf_store_clean( yf_opt( $fields[ $field ], '' ) );
	}
}

/**
 * A setting as one line of text.
 *
 * @param mixed $v Value.
 * @return string
 */
function yf_store_clean( $v ) {
	return is_scalar( $v ) ? trim( (string) preg_replace( '/\s+/u', ' ', (string) $v ) ) : '';
}

/**
 * Square brackets of a printed value as entities, so no later pass reads
 * a detail as a shortcode.
 *
 * @param string $html Escaped HTML.
 * @return string
 */
function yf_store_inert( $html ) {
	return str_replace( array( '[', ']' ), array( '&#91;', '&#93;' ), (string) $html );
}

/**
 * One field as safe HTML ('' when empty).
 *
 * @param string $field Field.
 * @param bool   $link  Email, phone and WhatsApp as links.
 * @return string
 */
function yf_store_html( $field, $link = false ) {
	if ( 'phone' === $field || 'whatsapp' === $field ) {
		list( $text, $e164, $url ) = yf_store_number( $field );
		if ( '' === $text ) {
			return '';
		}
		$text = yf_store_inert( esc_html( $text ) );
		if ( ! $link || '' === $e164 ) {
			return '<span dir="ltr">' . $text . '</span>';
		}
		if ( 'phone' === $field ) {
			return '<a href="' . esc_url( 'tel:' . $e164 ) . '" dir="ltr">' . $text . '</a>';
		}
		$url = '' !== $url ? $url : 'https://wa.me/' . ltrim( $e164, '+' );
		return '<a href="' . esc_url( $url ) . '" target="_blank" rel="noopener" dir="ltr">' . $text . '</a>';
	}
	$v = yf_store_value( $field );
	if ( '' === $v ) {
		return '';
	}
	$text = yf_store_inert( esc_html( $v ) );
	if ( $link && 'email' === $field ) {
		return '<a href="' . esc_url( 'mailto:' . $v ) . '" dir="ltr">' . $text . '</a>';
	}
	return $text;
}

/**
 * The field names of an attribute ("email,phone", "a|b"), known ones only.
 *
 * @param string $list Attribute.
 * @param string $sep  , or |.
 * @return string[]
 */
function yf_store_field_list( $list, $sep = ',' ) {
	$fields = yf_store_fields();
	$out    = array();
	foreach ( explode( $sep, strtolower( (string) $list ) ) as $f ) {
		$f = trim( $f );
		if ( isset( $fields[ $f ] ) ) {
			$out[] = $f;
		}
	}
	return $out;
}

/**
 * Is an attribute switched on (1, yes, true)?
 *
 * @param mixed $v Attribute.
 * @return bool
 */
function yf_store_att_on( $v ) {
	return in_array( strtolower( trim( (string) $v ) ), array( '1', 'yes', 'true', 'on' ), true );
}

/**
 * [yf_store]: one or more details, escaped.
 *
 * @param array|string $atts Attributes.
 * @return string
 */
function yf_store_shortcode( $atts ) {
	$a    = shortcode_atts(
		array(
			'field'    => '',
			'link'     => '',
			'fallback' => '',
		),
		is_array( $atts ) ? $atts : array(),
		'yf_store'
	);
	$link = yf_store_att_on( $a['link'] );
	$out  = array();
	foreach ( yf_store_field_list( $a['field'] ) as $f ) {
		$h = yf_store_html( $f, $link );
		if ( '' !== $h ) {
			$out[] = $h;
		}
	}
	if ( ! $out ) {
		return yf_store_inert( esc_html( trim( (string) $a['fallback'] ) ) );
	}
	return implode( yf_store_comma(), $out );
}

/**
 * Does the condition of a [yf_store_if] hold?
 *
 * @param array|string $atts Attributes.
 * @return bool
 */
function yf_store_if_holds( $atts ) {
	$a      = shortcode_atts(
		array(
			'field' => '',
			'not'   => '',
		),
		is_array( $atts ) ? $atts : array(),
		'yf_store_if'
	);
	$any    = false !== strpos( (string) $a['field'], '|' );
	$fields = yf_store_field_list( $a['field'], $any ? '|' : ',' );
	$ok     = (bool) $fields && ! $any;
	foreach ( $fields as $f ) {
		$has = '' !== yf_store_value( $f, true );
		if ( $any && $has ) {
			$ok = true;
			break;
		}
		if ( ! $any && ! $has ) {
			$ok = false;
			break;
		}
	}
	return yf_store_att_on( $a['not'] ) ? ! $ok : $ok;
}

/**
 * [yf_store_if]…[/yf_store_if]: the content through do_shortcode() when the
 * condition holds.
 *
 * @param array|string $atts    Attributes.
 * @param string|null  $content Content.
 * @return string
 */
function yf_store_if_shortcode( $atts, $content = null ) {
	if ( null === $content || '' === $content || ! yf_store_if_holds( $atts ) ) {
		return '';
	}
	return do_shortcode( $content );
}

/**
 * Resolves the store tags of a text, and no other shortcode: for section
 * texts that are drawn without do_shortcode(), and for the_content before
 * wpautop. A tag inside an HTML tag (an attribute) is left to
 * do_shortcode(), which knows how to handle attributes.
 *
 * @param string $text  Text or HTML (escaped or kses'd already).
 * @param bool   $final No do_shortcode() follows: [[yf_store]] is unescaped here.
 * @return string
 */
function yf_store_tags( $text, $final = true ) {
	$text = (string) $text;
	if ( false === strpos( $text, '[yf_store' ) ) {
		return $text;
	}
	// A condition's tag alone in a paragraph or list item (as a visual editor
	// leaves it) stands for itself.
	$text = (string) preg_replace( '#<(p|li)>(?:\s|&nbsp;)*(\[/?yf_store_if\b[^\]]*\])(?:\s|&nbsp;)*</\1>#i', '$2', $text );
	$re   = '/' . get_shortcode_regex( array( 'yf_store', 'yf_store_if' ) ) . '/';
	$out  = '';
	$pos  = 0;
	$gone = false;
	if ( ! preg_match_all( $re, $text, $all, PREG_SET_ORDER | PREG_OFFSET_CAPTURE ) ) {
		return $text;
	}
	foreach ( $all as $mm ) {
		$at   = $mm[0][1];
		$out .= substr( $text, $pos, $at - $pos );
		$pos  = $at + strlen( $mm[0][0] );
		$m    = array_fill( 0, 7, '' );
		foreach ( $mm as $k => $g ) {
			$m[ $k ] = is_array( $g ) && $g[1] >= 0 ? $g[0] : '';
		}
		$before = substr( $text, 0, $at );
		$lt     = strrpos( $before, '<' );
		if ( false !== $lt && $lt > (int) strrpos( $before, '>' ) ) {
			$out .= $m[0]; // Inside an HTML tag.
			continue;
		}
		if ( '[' === $m[1] && ']' === $m[6] ) {
			$out .= $final ? substr( $m[0], 1, -1 ) : $m[0];
			continue;
		}
		$atts = shortcode_parse_atts( html_entity_decode( $m[3], ENT_QUOTES, 'UTF-8' ) );
		$atts = is_array( $atts ) ? $atts : array();
		if ( 'yf_store_if' === $m[2] ) {
			$holds = yf_store_if_holds( $atts );
			$html  = $holds ? yf_store_tags( $m[5], $final ) : '';
			$gone  = $gone || ! $holds;
		} else {
			$html = yf_store_shortcode( $atts );
		}
		$out .= $m[1] . $html . $m[6];
	}
	$out .= substr( $text, $pos );
	// A list whose items were all left out goes too.
	return $gone ? (string) preg_replace( '#<(ul|ol)\b[^>]*>\s*</\1>#i', '', $out ) : $out;
}

/**
 * the_content, before wpautop: a condition around whole paragraphs or list
 * items leaves no empty paragraph behind. do_shortcode() still runs later
 * for every other shortcode.
 *
 * @param string $content Content.
 * @return string
 */
function yf_store_tags_content( $content ) {
	return yf_store_tags( $content, false );
}

add_shortcode( 'yf_store', 'yf_store_shortcode' );
add_shortcode( 'yf_store_if', 'yf_store_if_shortcode' );
add_filter( 'the_content', 'yf_store_tags_content', 8 );
