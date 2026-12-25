<?php
/**
 * What an email is made of: rows of one to four columns that hold blocks.
 *
 * A design:
 *   look, style{}         A look and what the shop changed in it.
 *   langs[]               The languages it is written in, the main one first.
 *   subject{}, pre{}      The subject and the line after it, per language.
 *   from                  Sender name, when not the shop's.
 *   motion                Gentle motion where the mailbox can show it.
 *   rows[]                id, cols[] (percent), its ground and spacing, cells[][].
 *   foot{}                The end of the email: social links, a note per language.
 *
 * Text fields hold a text per language. The definitions below also build the
 * editor's settings, and everything the editor sends is cleaned against them.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The blocks: name, icon, and fields as type, default and limits.
 *
 * Field types: rich, line, html (texts; rich and line are per language), url,
 * int (min, max), pick (choices), color, img, products, product, flag, day, moment, code, review.
 *
 * @return array<string,array>
 */
function yf_cmp_blocks() {
	$align = array( 'pick', '', array( '', 'start', 'center', 'end' ) );
	$ratio = array( 'pick', '', array( '', '1:1', '4:5', '3:4', '4:3', '3:2', '16:9' ) );
	return array(
		'logo'    => array(
			'name' => __( 'Logo', 'yalla-flora' ),
			'icon' => 'sparkles',
			'set'  => 'shop',
			'f'    => array(
				'w'     => array( 'int', 120, 40, 320 ),
				'align' => $align,
				'mb'    => array( 'int', 0, 0, 120 ),
			),
		),
		'heading' => array(
			'name' => __( 'Heading', 'yalla-flora' ),
			'icon' => 'type',
			'set'  => 'words',
			'f'    => array(
				'text'  => array( 'rich', '' ),
				'size'  => array( 'int', 44, 16, 110 ),
				'up'    => array( 'flag', false ),
				'color' => array( 'color', '' ),
				'align' => $align,
				'mb'    => array( 'int', 16, 0, 120 ),
			),
		),
		'text'    => array(
			'name' => __( 'Text', 'yalla-flora' ),
			'icon' => 'align-left',
			'set'  => 'words',
			'f'    => array(
				'text'  => array( 'rich', '' ),
				'size'  => array( 'int', 17, 11, 30 ),
				'color' => array( 'color', '' ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'button'  => array(
			'name' => __( 'Button', 'yalla-flora' ),
			'icon' => 'rectangle',
			'set'  => 'words',
			'f'    => array(
				'text'  => array( 'line', '' ),
				'url'   => array( 'url', '' ),
				'kind'  => array( 'pick', 'solid', array( 'solid', 'outline', 'link' ) ),
				'size'  => array( 'pick', 'm', array( 's', 'm', 'l' ) ),
				'wide'  => array( 'flag', false ),
				'arrow' => array( 'flag', false ),
				'color' => array( 'color', '' ),
				'align' => $align,
				'mb'    => array( 'int', 0, 0, 120 ),
			),
		),
		'scene'   => array(
			'name' => __( 'Flowers on a stage', 'yalla-flora' ),
			'icon' => 'layers',
			'set'  => 'pictures',
			'f'    => array(
				'flower' => array( 'product', 0 ),
				'shape'  => array( 'pick', 'halo', array( 'halo', 'sun', 'bloom', 'ribbon', 'steps', 'orbit' ) ),
				'ratio'  => array( 'pick', '4:3', array( '1:1', '4:5', '4:3', '3:2', '16:9' ) ),
				'zoom'   => array( 'int', 100, 60, 150 ),
				'side'   => array( 'pick', 'center', array( 'start', 'center', 'end' ) ),
				'c1'     => array( 'color', '' ),
				'c2'     => array( 'color', '' ),
				'url'    => array( 'url', '' ),
				'r'      => array( 'flag', false ),
				'mb'     => array( 'int', 0, 0, 120 ),
			),
		),
		'image'   => array(
			'name' => __( 'Picture', 'yalla-flora' ),
			'icon' => 'image',
			'set'  => 'pictures',
			'f'    => array(
				'img'   => array( 'img', 0 ),
				'alt'   => array( 'line', '' ),
				'url'   => array( 'url', '' ),
				'ratio' => $ratio,
				'w'     => array( 'int', 100, 15, 100 ),
				'r'     => array( 'pick', 'look', array( 'none', 'look', 'round' ) ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'petals'  => array(
			'name' => __( 'Falling petals', 'yalla-flora' ),
			'icon' => 'sparkles',
			'set'  => 'pictures',
			'f'    => array(
				'h'  => array( 'int', 90, 40, 200 ),
				'n'  => array( 'pick', 'm', array( 's', 'm', 'l' ) ),
				'mb' => array( 'int', 0, 0, 120 ),
			),
		),
		'products' => array(
			'name' => __( 'Bouquets', 'yalla-flora' ),
			'icon' => 'shopping-bag',
			'set'  => 'shop',
			'f'    => array(
				'src'    => array( 'pick', 'best', array( 'best', 'new', 'sale', 'cat', 'pick' ) ),
				'cat'    => array( 'int', 0, 0, 999999999 ),
				'ids'    => array( 'products', array() ),
				'n'      => array( 'int', 4, 1, 12 ),
				'look'   => array( 'pick', 'pair', array( 'pair', 'trio', 'rows', 'one' ) ),
				'pic'    => array( 'pick', 'stage', array( 'stage', 'photo' ) ),
				'price'  => array( 'flag', true ),
				'button' => array( 'line', '' ),
				'mb'     => array( 'int', 8, 0, 120 ),
			),
		),
		'coupon'  => array(
			'name' => __( 'Coupon', 'yalla-flora' ),
			'icon' => 'ticket',
			'set'  => 'shop',
			'f'    => array(
				'code'   => array( 'code', '' ),
				'label'  => array( 'line', '' ),
				'text'   => array( 'rich', '' ),
				'button' => array( 'line', '' ),
				'until'  => array( 'flag', true ),
				'bg'     => array( 'color', 'soft' ),
				'mb'     => array( 'int', 20, 0, 120 ),
			),
		),
		'count'   => array(
			'name' => __( 'Countdown', 'yalla-flora' ),
			'icon' => 'timer',
			'set'  => 'shop',
			'f'    => array(
				'until' => array( 'moment', '' ),
				'text'  => array( 'line', '' ),
				'color' => array( 'color', '' ),
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'date'    => array(
			'name' => __( 'A date', 'yalla-flora' ),
			'icon' => 'calendar-days',
			'set'  => 'shop',
			'f'    => array(
				'day'   => array( 'day', '' ),
				'text'  => array( 'rich', '' ),
				'look'  => array( 'pick', 'big', array( 'big', 'side' ) ),
				'color' => array( 'color', '' ),
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'card'    => array(
			'name' => __( 'Handwritten card', 'yalla-flora' ),
			'icon' => 'mail',
			'set'  => 'words',
			'f'    => array(
				'text' => array( 'rich', '' ),
				'sign' => array( 'line', '' ),
				'size' => array( 'int', 24, 15, 44 ),
				'bg'   => array( 'color', '' ),
				'mb'   => array( 'int', 20, 0, 120 ),
			),
		),
		'review'  => array(
			'name' => __( 'A customer’s words', 'yalla-flora' ),
			'icon' => 'star',
			'set'  => 'shop',
			'f'    => array(
				'rv'    => array( 'review', '' ),
				'size'  => array( 'int', 26, 15, 48 ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'app'     => array(
			'name' => __( 'The app', 'yalla-flora' ),
			'icon' => 'smartphone',
			'set'  => 'shop',
			'f'    => array(
				'qr'    => array( 'flag', true ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'links'   => array(
			'name' => __( 'Links in a row', 'yalla-flora' ),
			'icon' => 'link',
			'set'  => 'words',
			'f'    => array(
				't1'    => array( 'line', '' ),
				'u1'    => array( 'url', '' ),
				't2'    => array( 'line', '' ),
				'u2'    => array( 'url', '' ),
				't3'    => array( 'line', '' ),
				'u3'    => array( 'url', '' ),
				't4'    => array( 'line', '' ),
				'u4'    => array( 'url', '' ),
				'size'  => array( 'int', 15, 11, 26 ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'social'  => array(
			'name' => __( 'Social links', 'yalla-flora' ),
			'icon' => 'users',
			'set'  => 'shop',
			'f'    => array(
				'size'  => array( 'int', 26, 16, 44 ),
				'color' => array( 'color', '' ),
				'align' => $align,
				'mb'    => array( 'int', 20, 0, 120 ),
			),
		),
		'line'    => array(
			'name' => __( 'Line', 'yalla-flora' ),
			'icon' => 'horizontal-rule',
			'set'  => 'space',
			'f'    => array(
				'kind'  => array( 'pick', 'hair', array( 'hair', 'bold', 'dots', 'short' ) ),
				'color' => array( 'color', '' ),
				'align' => $align,
				'mb'    => array( 'int', 24, 0, 120 ),
			),
		),
		'space'   => array(
			'name' => __( 'Space', 'yalla-flora' ),
			'icon' => 'arrow-up-down',
			'set'  => 'space',
			'f'    => array(
				'h' => array( 'int', 32, 4, 200 ),
			),
		),
		'html'    => array(
			'name' => __( 'Your own HTML', 'yalla-flora' ),
			'icon' => 'hash',
			'set'  => 'space',
			'f'    => array(
				'html' => array( 'html', '' ),
				'mb'   => array( 'int', 20, 0, 120 ),
			),
		),
	);
}

/**
 * The fields of a row.
 *
 * @return array<string,array>
 */
function yf_cmp_row_fields() {
	return array(
		'bg'    => array( 'color', 'paper' ),
		'bg2'   => array( 'color', '' ),
		'full'  => array( 'flag', false ),
		'img'   => array( 'img', 0 ),
		'pt'    => array( 'int', 32, 0, 160 ),
		'pb'    => array( 'int', 32, 0, 160 ),
		'px'    => array( 'int', 44, 0, 80 ),
		'gap'   => array( 'int', 24, 0, 60 ),
		'r'     => array( 'pick', '', array( '', 'top', 'bottom', 'all' ) ),
		'va'    => array( 'pick', 'top', array( 'top', 'middle', 'bottom' ) ),
		'align' => array( 'pick', 'center', array( 'start', 'center', 'end' ) ),
		'stack' => array( 'flag', true ),
		'flip'  => array( 'flag', false ),
		'hm'    => array( 'flag', false ),
	);
}

/**
 * The column layouts a row can take.
 *
 * @return int[][]
 */
function yf_cmp_columns() {
	return array( array( 100 ), array( 50, 50 ), array( 40, 60 ), array( 60, 40 ), array( 33, 67 ), array( 67, 33 ), array( 34, 33, 33 ), array( 25, 25, 25, 25 ) );
}

/**
 * An empty design in the shop's own look.
 *
 * @param string $look Look, '' for the shop's.
 * @return array
 */
function yf_cmp_blank( $look = '' ) {
	return yf_cmp_design_clean(
		array(
			'look'  => '' !== $look ? $look : yf_cmp_shop_look(),
			'langs' => array_keys( yf_langs() ),
			'rows'  => array(),
		)
	);
}

/* ---------------------------------------------------------------- cleaning */

/**
 * Text with the few marks an email text can carry, always written the same
 * way: <strong> <em> <u> <s> <a href=""> <span style="color:#rrggbb"> <ul>
 * <ol> <li> <br>.
 *
 * @param string $html Text.
 * @return string
 */
function yf_cmp_rich( $html ) {
	$html = preg_replace( array( '#<b(\s[^>]*)?>#i', '#</b>#i', '#<i(\s[^>]*)?>#i', '#</i>#i', '#</(p|div)>\s*<(p|div)[^>]*>#i', '#</?(p|div)[^>]*>#i', '#<br[^>]*>#i', '/[\r\n\t]+/' ), array( '<strong>', '</strong>', '<em>', '</em>', '<br>', '', '<br>', ' ' ), (string) $html );
	$html = wp_kses(
		$html,
		array(
			'strong' => array(),
			'em'     => array(),
			'u'      => array(),
			's'      => array(),
			'br'     => array(),
			'ul'     => array(),
			'ol'     => array(),
			'li'     => array(),
			'a'      => array( 'href' => true ),
			'span'   => array( 'style' => true ),
		),
		array( 'http', 'https', 'mailto', 'tel' )
	);
	$html = preg_replace_callback(
		'/<(a|span)(\s[^>]*)?>/i',
		function ( $m ) {
			$attr = $m[2] ?? '';
			if ( 'a' === strtolower( $m[1] ) ) {
				$url = preg_match( '/href\s*=\s*"([^"]*)"|href\s*=\s*\'([^\']*)\'/i', $attr, $h ) ? yf_cmp_url( wp_specialchars_decode( ! empty( $h[1] ) ? $h[1] : ( $h[2] ?? '' ), ENT_QUOTES ) ) : '';
				return '<a href="' . yf_cmp_e( $url ) . '">';
			}
			$hex = preg_match( '/color\s*:\s*(#[0-9a-f]{6})\b/i', $attr, $h ) ? strtolower( $h[1] ) : '';
			return '' !== $hex ? '<span style="color:' . $hex . '">' : '<span>';
		},
		$html
	);
	$html = balanceTags( $html, true );
	$html = preg_replace( array( '#<br\s*/>#', '#<span>(.*?)</span>#s', '/(<br>|\s)+$/u' ), array( '<br>', '$1', '' ), $html );
	return trim( strlen( $html ) > 20000 ? mb_substr( wp_strip_all_tags( $html ), 0, 6000 ) : $html );
}

/**
 * Escapes text for the email's HTML.
 *
 * @param string $s Text.
 * @return string
 */
function yf_cmp_e( $s ) {
	return htmlspecialchars( (string) $s, ENT_QUOTES, 'UTF-8' );
}

/**
 * A link an email may carry: http(s), mailto, tel, or a path on the shop.
 *
 * @param string $url Address.
 * @return string
 */
function yf_cmp_url( $url ) {
	$url = trim( (string) $url );
	if ( '' === $url || '#' === $url ) {
		return '';
	}
	if ( '/' === $url[0] && '/' !== ( $url[1] ?? '' ) ) {
		$url = untrailingslashit( home_url() ) . $url;
	} elseif ( ! preg_match( '/^(https?:|mailto:|tel:)/i', $url ) && preg_match( '/^[\w-]+(\.[\w-]+)+/', $url ) ) {
		$url = 'https://' . $url;
	}
	return esc_url_raw( $url, array( 'http', 'https', 'mailto', 'tel' ) );
}

/**
 * The shop's own HTML, with what mailboxes understand and nothing that runs.
 *
 * @param string $html HTML.
 * @return string
 */
function yf_cmp_own_html( $html ) {
	$a    = array_fill_keys( array( 'style', 'class', 'align', 'valign', 'width', 'height', 'bgcolor', 'dir', 'lang', 'title', 'role' ), true );
	$tags = array_fill_keys( array( 'div', 'p', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'center', 'tbody', 'thead', 'tr', 'sup', 'sub', 'small', 'blockquote' ), $a );
	$tags['a']     = $a + array( 'href' => true, 'target' => true );
	$tags['img']   = $a + array( 'src' => true, 'alt' => true, 'border' => true );
	$tags['table'] = $a + array( 'cellpadding' => true, 'cellspacing' => true, 'border' => true );
	$tags['td']    = $a + array( 'colspan' => true, 'rowspan' => true );
	$tags['th']    = $tags['td'];
	$css           = function ( $p ) {
		return array_merge( $p, array( 'display', 'max-width', 'min-width', 'mso-hide', 'mso-line-height-rule', 'opacity', 'letter-spacing', 'word-break' ) );
	};
	add_filter( 'safe_style_css', $css );
	$html = wp_kses( (string) $html, $tags, array( 'http', 'https', 'mailto', 'tel' ) );
	remove_filter( 'safe_style_css', $css );
	return trim( balanceTags( strlen( $html ) > 60000 ? mb_strcut( $html, 0, 60000, 'UTF-8' ) : $html, true ) );
}

/**
 * One line of plain text (braces and emoji stay).
 *
 * @param string $s   Text.
 * @param int    $max Characters.
 * @return string
 */
function yf_cmp_line( $s, $max = 300 ) {
	$s = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( (string) $s ) ) );
	return function_exists( 'mb_substr' ) ? mb_substr( $s, 0, $max ) : substr( $s, 0, $max );
}

/**
 * French puts a space before ? ! : ; and inside « »: one that never breaks the
 * line, so that the mark does not fall alone onto the next one.
 *
 * @param string $t French words.
 * @return string
 */
function yf_cmp_french( $t ) {
	return (string) preg_replace( array( '/ ([?!:;»])/u', '/« /u' ), array( "\xC2\xA0$1", "«\xC2\xA0" ), $t );
}

/**
 * Cleans a value against its field.
 *
 * @param array $f Field: type, default, limits.
 * @param mixed $v Value (null = not set).
 * @return mixed
 */
function yf_cmp_field_clean( array $f, $v ) {
	$type = $f[0];
	if ( null === $v && ! in_array( $type, array( 'rich', 'line' ), true ) ) {
		return $f[1];
	}
	switch ( $type ) {
		case 'rich':
		case 'line':
			$out = array();
			foreach ( array_keys( yf_all_langs() ) as $l ) {
				$t = is_array( $v ) ? ( $v[ $l ] ?? '' ) : '';
				$t = 'rich' === $type ? yf_cmp_rich( $t ) : yf_cmp_line( $t );
				$t = 'fr' === $l ? yf_cmp_french( $t ) : $t;
				if ( '' !== $t ) {
					$out[ $l ] = $t;
				}
			}
			return $out;
		case 'html':
			return yf_cmp_own_html( $v );
		case 'url':
			return yf_cmp_url( is_string( $v ) ? $v : '' );
		case 'int':
			return max( $f[2], min( $f[3], (int) $v ) );
		case 'img':
		case 'product':
			return absint( $v );
		case 'products':
			return array_slice( array_values( array_unique( array_filter( array_map( 'absint', (array) $v ) ) ) ), 0, 12 );
		case 'pick':
			return in_array( (string) $v, $f[2], true ) ? (string) $v : $f[1];
		case 'flag':
			return (bool) $v;
		case 'color':
			$v = strtolower( trim( (string) $v ) );
			return '' === $v || preg_match( '/^#[0-9a-f]{6}$/', $v ) || in_array( $v, array( 'none', 'bg', 'paper', 'soft', 'tint', 'ink', 'ink2', 'line', 'accent', 'acct', 'btn' ), true ) ? $v : $f[1];
		case 'day':
			return preg_match( '/^\d{4}-\d\d-\d\d$/', (string) $v ) && strtotime( $v ) ? (string) $v : '';
		case 'moment':
			$v = substr( str_replace( ' ', 'T', (string) $v ), 0, 16 );
			return preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d$/', $v ) && strtotime( $v ) ? $v : '';
		case 'review':
			return preg_match( '/^(woo|shop)-[A-Za-z0-9_-]{1,40}$/', (string) $v ) ? (string) $v : '';
		case 'code':
			return function_exists( 'wc_format_coupon_code' ) ? (string) wc_format_coupon_code( substr( sanitize_text_field( (string) $v ), 0, 60 ) ) : '';
	}
	return $f[1];
}

/**
 * An id for a row or a block.
 *
 * @param mixed $id Id.
 * @return string
 */
function yf_cmp_id( $id ) {
	return is_string( $id ) && preg_match( '/^[a-z0-9]{3,12}$/', $id ) ? $id : 'b' . strtolower( wp_generate_password( 6, false, false ) );
}

/**
 * A clean design: every part present, checked and written one way.
 *
 * @param array $d Design.
 * @return array
 */
function yf_cmp_design_clean( array $d ) {
	$looks = yf_cmp_looks();
	$fonts = yf_cmp_fonts();
	$all   = yf_all_langs();
	$langs = array_values( array_unique( array_intersect( array_map( 'strval', (array) ( $d['langs'] ?? array() ) ), array_keys( $all ) ) ) );
	$style = array();
	foreach ( array( 'bg', 'paper', 'soft', 'tint', 'ink', 'ink2', 'line', 'accent', 'acct', 'btn', 'btnt' ) as $k ) {
		$v = strtolower( (string) ( $d['style'][ $k ] ?? '' ) );
		if ( preg_match( '/^#[0-9a-f]{6}$/', $v ) ) {
			$style[ $k ] = $v;
		}
	}
	foreach ( array( 'head', 'text' ) as $k ) {
		$v = (string) ( $d['style'][ $k ] ?? '' );
		if ( isset( $fonts[ $v ]['ar'] ) ) {
			$style[ $k ] = $v;
		}
	}
	if ( isset( $d['style']['em'] ) && in_array( $d['style']['em'], array( 'light', 'italic', 'colour' ), true ) ) {
		$style['em'] = $d['style']['em'];
	}
	foreach ( array( 'r' => 60, 'br' => 99 ) as $k => $max ) {
		if ( isset( $d['style'][ $k ] ) && is_numeric( $d['style'][ $k ] ) ) {
			$style[ $k ] = max( 0, min( $max, (int) $d['style'][ $k ] ) );
		}
	}
	$defs = yf_cmp_blocks();
	$seen = array();
	$uid  = function ( $id ) use ( &$seen ) {
		$id = yf_cmp_id( $id );
		while ( isset( $seen[ $id ] ) ) {
			$id = yf_cmp_id( null );
		}
		$seen[ $id ] = true;
		return $id;
	};
	$rows = array();
	foreach ( array_slice( array_values( (array) ( $d['rows'] ?? array() ) ), 0, 60 ) as $r ) {
		if ( ! is_array( $r ) ) {
			continue;
		}
		$cols = array_map( 'intval', (array) ( $r['cols'] ?? array( 100 ) ) );
		$cols = in_array( $cols, yf_cmp_columns(), true ) ? $cols : array( 100 );
		$row  = array(
			'id'   => $uid( $r['id'] ?? '' ),
			'cols' => $cols,
		);
		foreach ( yf_cmp_row_fields() as $k => $f ) {
			$row[ $k ] = yf_cmp_field_clean( $f, $r[ $k ] ?? null );
		}
		$row['cells'] = array();
		foreach ( $cols as $i => $w ) {
			$cell = array();
			foreach ( array_slice( array_values( (array) ( $r['cells'][ $i ] ?? array() ) ), 0, 30 ) as $b ) {
				$t = is_array( $b ) ? (string) ( $b['t'] ?? '' ) : '';
				if ( ! isset( $defs[ $t ] ) ) {
					continue;
				}
				$block = array(
					'id' => $uid( $b['id'] ?? '' ),
					't'  => $t,
				);
				foreach ( $defs[ $t ]['f'] as $k => $f ) {
					$block[ $k ] = yf_cmp_field_clean( $f, $b[ $k ] ?? null );
				}
				$block['hm'] = ! empty( $b['hm'] );
				$cell[]      = $block;
			}
			$row['cells'][] = $cell;
		}
		$rows[] = $row;
	}
	$line = array( 'line', '' );
	return array(
		'v'       => 1,
		'look'    => isset( $looks[ $d['look'] ?? '' ] ) ? $d['look'] : yf_cmp_shop_look(),
		'style'   => $style,
		'langs'   => $langs ? $langs : array( yf_default_lang() ),
		'subject' => yf_cmp_field_clean( $line, $d['subject'] ?? null ),
		'pre'     => yf_cmp_field_clean( $line, $d['pre'] ?? null ),
		'from'    => yf_cmp_line( $d['from'] ?? '', 80 ),
		'motion'  => ! isset( $d['motion'] ) || $d['motion'],
		'rows'    => $rows,
		'foot'    => array(
			'social' => ! isset( $d['foot']['social'] ) || $d['foot']['social'],
			'note'   => yf_cmp_field_clean( array( 'rich', '' ), $d['foot']['note'] ?? null ),
		),
	);
}

/**
 * Calls a function on every block of a design.
 *
 * @param array    $d  Design.
 * @param callable $fn ( $block, $width of its column, $row ).
 */
function yf_cmp_walk( array $d, callable $fn ) {
	foreach ( $d['rows'] as $r ) {
		$w = yf_cmp_widths( $r );
		foreach ( $r['cells'] as $i => $cell ) {
			foreach ( $cell as $b ) {
				$fn( $b, $w[ $i ], $r );
			}
		}
	}
}

/**
 * The width of each column of a row, in pixels.
 *
 * @param array $r Row.
 * @return int[]
 */
function yf_cmp_widths( array $r ) {
	$n     = count( $r['cols'] );
	$inner = 640 - 2 * $r['px'] - ( $n - 1 ) * $r['gap'];
	$out   = array();
	$left  = $inner;
	foreach ( $r['cols'] as $i => $c ) {
		$w     = $i === $n - 1 ? $left : intdiv( $inner * $c, 100 );
		$left -= $w;
		$out[] = $w;
	}
	return $out;
}
