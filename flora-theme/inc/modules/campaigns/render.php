<?php
/**
 * Turns a design into an email: tables, styles on every element, pictures
 * every mailbox shows, plain colours for Outlook, a second size for phones
 * and, where the mailbox allows it, falling petals.
 *
 * assets/js/mail-render.js does the same in the editor, line by line. A
 * change here is a change there: bin/check-mail-render.sh compares them.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_CMP_TABLE = '<table role="presentation" cellpadding="0" cellspacing="0" border="0"';

/**
 * Draws one design in one language.
 */
class YF_Cmp_Draw {

	/**
	 * Keys of the data that is still missing (see yf_cmp_fetch()).
	 *
	 * @var array<string,int>
	 */
	public $want = array();

	private $d;
	private $l;
	private $s;
	private $t;
	private $base;
	private $got;
	private $first = true;    // The next heading is the title of the email.
	private $auto  = 0;       // Flowers chosen by themselves so far.
	private $sizes = array(); // Heading sizes and row spaces used: phones get smaller ones.
	private $tall  = array();
	private $nums  = array(); // Very large numbers: they stay larger on phones than words do.
	private $leafs = array(); // Petals that fall, by colour.
	private $grow  = '';      // Pictures in a column that takes the whole phone grow with it.

	/**
	 * Start.
	 *
	 * @param array  $design Clean design.
	 * @param string $lang   Language.
	 * @param array  $data   base: yf_cmp_base(); get: key => yf_cmp_fetch().
	 */
	public function __construct( array $design, $lang, array $data ) {
		$this->d    = $design;
		$this->l    = $lang;
		$this->s    = yf_cmp_style( $design, $lang );
		$this->base = $data['base'];
		$this->t    = $data['base']['l'][ $lang ];
		$this->got  = $data['get'];
	}

	/* ---------------------------------------------------------- the whole */

	/**
	 * The email.
	 *
	 * @return string HTML.
	 */
	public function html() {
		$s    = $this->s;
		$dir  = $s['rtl'] ? 'rtl' : 'ltr';
		$rows = '';
		foreach ( $this->rows() as $r ) {
			$rows .= $this->row( $r );
		}
		$rows .= $this->foot();
		$pre   = $this->tr( $this->d['pre'] );
		return '<!doctype html>' . "\n" . '<html lang="' . $this->l . '" dir="' . $dir . '" xmlns:o="urn:schemas-microsoft-com:office:office">' . "\n<head>\n"
			. '<meta charset="utf-8">' . "\n" . '<meta name="viewport" content="width=device-width,initial-scale=1">' . "\n"
			. '<meta name="x-apple-disable-message-reformatting">' . "\n" . '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">' . "\n"
			. '<meta name="color-scheme" content="light">' . "\n" . '<meta name="supported-color-schemes" content="light">' . "\n"
			. '<title>' . yf_cmp_e( $this->tr( $this->d['subject'] ) ) . "</title>\n"
			. '<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>table{border-collapse:collapse}td,a,div,p,li,.t{font-family:' . $s['tm'] . ' !important}.h,.h em{font-family:' . $s['hm'] . ' !important}</style><![endif]-->' . "\n"
			. $this->css()
			. "</head>\n" . '<body class="yfm" style="margin:0;padding:0;width:100%;background:' . $s['bg'] . '">' . "\n"
			. ( '' !== $pre ? '<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;color:' . $s['bg'] . ';mso-hide:all">' . yf_cmp_e( $pre ) . str_repeat( ' &#8199;&#65279;&#847;', 60 ) . "</div>\n" : '' )
			. YF_CMP_TABLE . ' width="100%" dir="' . $dir . '" bgcolor="' . $s['bg'] . '" style="width:100%;background:' . $s['bg'] . '"><tr><td align="center">' . "\n"
			. $rows . "</td></tr></table>\n</body>\n</html>\n";
	}

	/**
	 * The style sheets: fonts, phones, motion. Apart, so that a mailbox that
	 * refuses one keeps the others.
	 *
	 * @return string
	 */
	private function css() {
		$out = '';
		if ( $this->base['fonts'] ) {
			$f = '';
			foreach ( yf_cmp_faces( $this->s ) as $x ) {
				$f .= yf_cmp_face_css( $x, $this->base['root'] . '/?yf-font=' . $x[1] ) . "\n";
			}
			$out .= '' !== $f ? "<style>\n" . $f . "</style>\n" : '';
		}
		$out .= "<style>\nbody{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table{border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0}img{border:0;-ms-interpolation-mode:bicubic}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}\n"
			. "@media only screen and (max-width:620px){\n"
			. ".x{padding-left:24px!important;padding-right:24px!important}.c{display:block!important;width:100%!important;box-sizing:border-box}.g{display:block!important;width:100%!important;height:24px!important}.hm{display:none!important}.z{font-size:14px!important;line-height:20px!important}.m{max-width:100%!important}.h,.t{word-break:break-word}\n";
		ksort( $this->sizes );
		foreach ( array_keys( $this->sizes ) as $n ) {
			$p = $this->small( $n );
			if ( $p !== $n ) {
				$out .= '.f' . $n . '{font-size:' . $p . 'px!important;line-height:' . $this->lead( $p ) . "px!important}\n";
			}
		}
		ksort( $this->nums );
		foreach ( array_keys( $this->nums ) as $n ) {
			$p    = intdiv( $n * 72, 100 );
			$out .= '.n' . $n . '{font-size:' . $p . 'px!important;line-height:' . $this->lead( $p ) . "px!important}\n";
		}
		ksort( $this->tall );
		foreach ( array_keys( $this->tall ) as $n ) {
			$p    = 40 + intdiv( ( $n - 40 ) * 4, 10 );
			$out .= '.u' . $n . '{padding-top:' . $p . 'px!important}.d' . $n . '{padding-bottom:' . $p . "px!important}\n";
		}
		$out .= "}\n</style>\n";
		if ( $this->d['motion'] ) {
			$out .= "<style>\n@keyframes yfu{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}@keyframes yfz{from{transform:scale(1.07)}to{transform:none}}@keyframes yff{0%{transform:translate(0,0) rotate(0);opacity:0}7%{opacity:1}90%{opacity:1}100%{transform:translate(-70px,620px) rotate(320deg);opacity:0}}\n"
				. '@media screen and (-webkit-min-device-pixel-ratio:0) and (prefers-reduced-motion:no-preference){.h{animation:yfu 1s cubic-bezier(.16,.8,.24,1) both}.sc{position:relative!important;overflow:hidden!important}.sc img{animation:yfz 2.4s cubic-bezier(.16,.8,.24,1) both}.fx{display:block!important;position:absolute!important;top:0;left:0;right:0;bottom:0;max-height:none!important;overflow:hidden;pointer-events:none}.fx i{position:absolute;top:-44px;width:34px;height:34px;background-size:contain;background-repeat:no-repeat;animation:yff 9s linear infinite both}';
			$n    = 0;
			foreach ( array_keys( $this->leafs ) as $key ) {
				$p = $this->pic( $key );
				if ( $p ) {
					$out .= '.fx .l' . $n . '{background-image:url(' . $p[0] . ')}';
				}
				++$n;
			}
			$out .= '.fx i:nth-child(1){left:7%;animation-delay:-1s}.fx i:nth-child(2){left:24%;width:22px;height:22px;animation-duration:12s;animation-delay:-7s}.fx i:nth-child(3){left:43%;width:26px;height:26px;animation-duration:10.5s;animation-delay:-4s}.fx i:nth-child(4){left:62%;width:20px;height:20px;animation-duration:13s;animation-delay:-9.5s}.fx i:nth-child(5){left:79%;animation-delay:-5.5s}.fx i:nth-child(6){left:95%;width:24px;height:24px;animation-duration:11s;animation-delay:-2.5s}}' . "\n</style>\n";
		}
		return $out;
	}

	/* -------------------------------------------------------- small things */

	/**
	 * Data by its key; noted when it is not here yet.
	 *
	 * @param string $key Key.
	 * @return mixed Null when missing.
	 */
	private function need( $key ) {
		if ( isset( $this->got[ $key ] ) ) {
			return $this->got[ $key ];
		}
		$this->want[ $key ] = 1;
		return null;
	}

	/**
	 * A picture by its key.
	 *
	 * @param string $key Key.
	 * @return array|null Address, width, height.
	 */
	private function pic( $key ) {
		$p = $this->need( $key );
		return $p && '' !== $p[0] ? $p : null;
	}

	/**
	 * A text in the language of the email, or in the design's first one.
	 *
	 * @param array $map Language => text.
	 * @return string
	 */
	private function tr( $map ) {
		if ( isset( $map[ $this->l ] ) && '' !== $map[ $this->l ] ) {
			return $map[ $this->l ];
		}
		foreach ( $this->d['langs'] as $l ) {
			if ( isset( $map[ $l ] ) && '' !== $map[ $l ] ) {
				return $map[ $l ];
			}
		}
		return '';
	}

	/**
	 * The way some words run when it is not the email's own: an Arabic review in
	 * an English email, or words that are not translated yet.
	 *
	 * @param string $t Words (HTML).
	 * @return string An attribute, or ''.
	 */
	private function way( $t ) {
		$t = (string) preg_replace( '/<[^>]*>|\{[^{}]*\}|&[a-z0-9#]+;/i', '', $t );
		$n = preg_match_all( '/[\x{0590}-\x{08FF}\x{FB1D}-\x{FEFC}]/u', $t ) - preg_match_all( '/[A-Za-z\x{00C0}-\x{024F}]/u', $t );
		if ( 0 === $n || ( $n > 0 ) === (bool) $this->s['rtl'] ) {
			return '';
		}
		return $n > 0 ? ' dir="rtl"' : ' dir="ltr"';
	}

	/**
	 * Left, center or right for start, center or end.
	 *
	 * @param string $a Alignment.
	 * @return string
	 */
	private function side( $a ) {
		if ( 'center' === $a ) {
			return 'center';
		}
		return ( 'end' === $a ) === $this->s['rtl'] ? 'left' : 'right';
	}

	/**
	 * The size of a heading in the look's face.
	 *
	 * @param int $n Size in the design.
	 * @return int Pixels.
	 */
	private function px( $n ) {
		$k = $this->s['hk'];
		return intdiv( $n * $k * 4 + max( 0, 84 - $n ) * ( 100 - $k ) + 200, 400 );
	}

	/**
	 * The same heading on a phone.
	 *
	 * @param int $px Pixels.
	 * @return int
	 */
	private function small( $px ) {
		return $px <= 28 ? $px : 28 + intdiv( ( $px - 28 ) * 42 + 50, 100 );
	}

	/**
	 * The line height of a heading.
	 *
	 * @param int $px Size.
	 * @return int
	 */
	private function lead( $px ) {
		return intdiv( $px * ( $this->s['hl'] + ( $px < 24 ? 18 : ( $px < 40 ? 8 : 0 ) ) ) + 50, 100 );
	}

	/**
	 * Letters of a heading.
	 *
	 * @param int    $px  Size.
	 * @param string $hex Colour.
	 * @return string CSS.
	 */
	private function hcss( $px, $hex ) {
		$s                  = $this->s;
		$this->sizes[ $px ] = 1;
		return 'font-family:' . $s['hf'] . ';font-size:' . $px . 'px;line-height:' . $this->lead( $px ) . 'px;font-weight:' . $s['hw'] . ';'
			. ( $s['ht'] ? 'letter-spacing:-0.0' . -$s['ht'] . 'em;' : '' ) . ( $s['hs'] ? 'font-stretch:' . $s['hs'] . '%;' : '' ) . 'color:' . $hex . ';';
	}

	/**
	 * Letters of a text.
	 *
	 * @param int    $px     Size.
	 * @param string $hex    Colour.
	 * @param bool   $strong Heavier.
	 * @return string CSS.
	 */
	private function tcss( $px, $hex, $strong = false ) {
		$s = $this->s;
		return 'font-family:' . $s['tf'] . ';font-size:' . $px . 'px;line-height:' . intdiv( $px * ( $s['rtl'] ? 180 : 158 ) + 50, 100 ) . 'px;font-weight:' . ( $strong ? $s['tb'] : $s['tw'] ) . ';color:' . $hex . ';';
	}

	/**
	 * Gives a text's marks their look.
	 *
	 * @param string $html Clean text (yf_cmp_rich()).
	 * @param array  $on   Colours that read here.
	 * @param bool   $head In a heading.
	 * @return string
	 */
	private function words( $html, array $on, $head = false ) {
		$s    = $this->s;
		$acct = $on[ $head ? 'big' : 'acct' ];
		$acct = $acct === $on['ink'] ? yf_cmp_mix( $on['ink'], $on['bg'], 58 ) : $acct;
		$em   = 'font-style:normal;color:' . $acct;
		if ( $head && 'light' === $s['he'] ) {
			$em = 'font-style:normal;font-weight:' . $s['hh'];
		} elseif ( ( $head && 'italic' === $s['he'] ) || ( ! $head && ! $s['rtl'] ) ) {
			$em = 'font-style:italic';
		}
		$side = $s['rtl'] ? 'right' : 'left';
		$list = 'margin:0;padding:0 0 0 0;padding-' . $side . ':22px;text-align:' . $side;
		return str_replace(
			array( '<a href="', '<strong>', '<em>', '<ul>', '<ol>', '<li>' ),
			array( '<a target="_blank" style="color:' . $on['acct'] . ';text-decoration:underline" href="', '<strong style="font-weight:' . ( $head ? $s['hb'] : $s['tb'] ) . '">', '<em style="' . $em . '">', '<ul style="' . $list . '">', '<ol style="' . $list . '">', '<li style="margin:0 0 6px">' ),
			$html
		);
	}

	/**
	 * A picture.
	 *
	 * @param array  $p   Address, width, height.
	 * @param string $alt Description.
	 * @param string $r   Corners (CSS).
	 * @param string $url Where it leads.
	 * @return string
	 */
	private function img( array $p, $alt, $r = '', $url = '' ) {
		$i = '<img' . $this->grow . ' src="' . yf_cmp_e( $p[0] ) . '" width="' . $p[1] . '" alt="' . yf_cmp_e( $alt ) . '" style="display:block;width:100%;max-width:' . $p[1] . 'px;height:auto;border:0;' . ( '' !== $r ? 'border-radius:' . $r . ';' : '' ) . $this->tcss( 14, $this->s['ink2'] ) . '">';
		return '' !== $url ? '<a href="' . yf_cmp_e( $url ) . '" target="_blank" style="display:block;text-decoration:none">' . $i . '</a>' : $i;
	}

	/**
	 * A button.
	 *
	 * @param string $text  Words.
	 * @param string $url   Where it leads ('' = the shop).
	 * @param array  $on    Colours that read here.
	 * @param string $kind  solid | outline | link.
	 * @param string $size  s | m | l.
	 * @param array  $o     color, arrow, wide.
	 * @return string
	 */
	private function button( $text, $url, array $on, $kind = 'solid', $size = 'm', array $o = array() ) {
		$s   = $this->s;
		$url = yf_cmp_e( '' !== $url ? $url : $this->t['shop'] );
		$t   = yf_cmp_e( $text ) . ( ! empty( $o['arrow'] ) ? '&nbsp;&nbsp;' . ( $s['rtl'] ? '&larr;' : '&rarr;' ) : '' );
		$hex = $o['color'] ?? '';
		$px  = 's' === $size ? 14 : ( 'l' === $size ? 19 : 16 );
		if ( 'link' === $kind ) {
			$ink = '' !== $hex ? $hex : $on['ink'];
			return '<a class="t" href="' . $url . '" target="_blank" style="display:inline-block;' . $this->tcss( $px, $ink, true ) . 'text-decoration:none;border-bottom:2px solid ' . ( '' !== $hex ? $hex : $on['acct'] ) . '">' . $t . '</a>';
		}
		$y    = 's' === $size ? 10 : ( 'l' === $size ? 21 : 16 );
		$x    = 's' === $size ? 20 : ( 'l' === $size ? 42 : 30 );
		$bg   = '' !== $hex ? $hex : $on['btn'];
		$ink  = '' !== $hex ? ( yf_cmp_dark( $hex ) ? '#ffffff' : ( yf_cmp_dark( $s['ink'] ) ? $s['ink'] : '#141414' ) ) : $on['btnt'];
		$line = 'border-radius:' . $s['br'] . 'px;';
		$fill = ' bgcolor="' . $bg . '"';
		$look = 'background:' . $bg . ';';
		if ( 'outline' === $kind ) {
			$ink  = '' !== $hex ? $hex : $on['ink'];
			$fill = '';
			$look = 'border:2px solid ' . $ink . ';';
			$y   -= 2;
		}
		return YF_CMP_TABLE . ( ! empty( $o['wide'] ) ? ' width="100%"' : '' ) . '><tr><td align="center"' . $fill . ' style="' . $line . $look . 'mso-padding-alt:' . $y . 'px ' . $x . 'px"><a class="t" href="' . $url . '" target="_blank" style="display:block;padding:' . $y . 'px ' . $x . 'px;' . $this->tcss( $px, $ink, true ) . 'line-height:' . ( $px + 6 ) . 'px;text-decoration:none;' . $line . '">' . $t . '</a></td></tr></table>';
	}

	/**
	 * Blocks under one another.
	 *
	 * @param array[] $list Inner HTML, space under it, alignment, class.
	 * @return string
	 */
	private function pile( array $list ) {
		$out = '';
		$n   = count( $list );
		foreach ( $list as $i => $x ) {
			$gap  = $i === $n - 1 ? 0 : $x[1];
			$out .= '<tr><td' . ( '' !== $x[3] ? ' class="' . $x[3] . '"' : '' ) . ' align="' . $x[2] . '"' . ( $gap ? ' style="padding-bottom:' . $gap . 'px"' : '' ) . '>' . $x[0] . "</td></tr>\n";
		}
		return '' !== $out ? YF_CMP_TABLE . ' width="100%" style="width:100%">' . $out . '</table>' : '';
	}

	/**
	 * Things side by side.
	 *
	 * @param string[] $cells Inner HTML.
	 * @param int[]    $ws    Widths.
	 * @param int      $gap   Between them.
	 * @param string   $va    top | middle | bottom.
	 * @param bool     $stack One under the other on phones.
	 * @param bool     $flip  On phones, the last one first.
	 * @return string
	 */
	private function beside( array $cells, array $ws, $gap, $va = 'top', $stack = false, $flip = false ) {
		$all  = array_sum( $ws ) + $gap * ( count( $ws ) - 1 );
		$part = function ( $n ) use ( $all ) {
			$n = intdiv( $n * 10000 + intdiv( $all, 2 ), $all );
			return intdiv( $n, 100 ) . '.' . ( $n % 100 < 10 ? '0' : '' ) . ( $n % 100 ) . '%';
		};
		$dir  = $this->s['rtl'] ? 'rtl' : 'ltr';
		$list = array_keys( $cells );
		if ( $flip ) { // Written the other way round and read backwards: a computer shows no difference.
			$list = array_reverse( $list );
		}
		$out = '';
		foreach ( $list as $k => $i ) {
			if ( $k && $gap ) {
				$out .= '<td' . ( $stack ? ' class="g"' : '' ) . ' width="' . $gap . '" style="width:' . $part( $gap ) . ';font-size:0;line-height:0">&nbsp;</td>' . "\n";
			}
			$out .= '<td' . ( $stack ? ' class="c"' : '' ) . ( $flip ? ' dir="' . $dir . '"' : '' ) . ' width="' . $ws[ $i ] . '" valign="' . $va . '" style="width:' . $part( $ws[ $i ] ) . ';vertical-align:' . $va . '">' . $cells[ $i ] . "</td>\n";
		}
		return YF_CMP_TABLE . ' width="100%" dir="' . ( $flip ? ( $this->s['rtl'] ? 'ltr' : 'rtl' ) : $dir ) . '" style="width:100%;table-layout:fixed"><tr>' . "\n" . $out . '</tr></table>';
	}

	/* ------------------------------------------------------------ the rows */

	/**
	 * The rows. When the first or the last row of a sheet has nothing to show,
	 * the row that now stands at that end takes its corners.
	 *
	 * @return array[]
	 */
	private function rows() {
		$rows = $this->d['rows'];
		$try  = clone $this;
		$show = array();
		foreach ( $rows as $i => $r ) {
			$show[ $i ] = '' !== $try->row( $r );
		}
		foreach ( $rows as $i => $r ) {
			if ( $show[ $i ] || ( 'top' !== $r['r'] && 'bottom' !== $r['r'] ) ) {
				continue;
			}
			$step = 'top' === $r['r'] ? 1 : -1;
			$k    = $i + $step;
			while ( isset( $rows[ $k ] ) && ! $show[ $k ] ) {
				$k += $step;
			}
			if ( isset( $rows[ $k ] ) && ! $rows[ $k ]['full'] && '' !== yf_cmp_color( $rows[ $k ]['bg'], $this->s ) ) {
				$has             = $rows[ $k ]['r'];
				$rows[ $k ]['r'] = '' === $has || $has === $r['r'] ? $r['r'] : 'all';
			}
		}
		return $rows;
	}

	/**
	 * A row.
	 *
	 * @param array $r Row.
	 * @return string
	 */
	private function row( array $r ) {
		$s   = $this->s;
		$bg  = yf_cmp_color( $r['bg'], $s );
		$g   = '' !== $bg ? $bg : $s['bg'];
		$bg2 = '' !== $bg ? yf_cmp_color( $r['bg2'], $s ) : '';
		$c   = array(
			'g'     => $g,
			'to'    => '' !== $bg2 ? $bg2 : $g,
			'flush' => 0 === $r['px'] && 1 === count( $r['cols'] ),
			'open'  => $r['full'] || '' === $bg ? 1 : 0,
		);
		$on  = yf_cmp_on( '' !== $bg2 ? yf_cmp_mix( $g, $bg2, 50 ) : $g, $s );
		if ( '' !== $bg2 ) {
			foreach ( array( 'accent', 'tint', 'soft', 'paper' ) as $k ) { // The colours of the stronger half.
				if ( $g === $s[ $k ] || $bg2 === $s[ $k ] ) {
					$on = yf_cmp_on( $s[ $k ], $s );
					break;
				}
			}
		}
		$ws         = yf_cmp_widths( $r );
		$cells      = array();
		$full       = false;
		$this->grow = $r['stack'] && count( $ws ) > 1 ? ' class="m"' : '';
		foreach ( $r['cells'] as $i => $blocks ) {
			$cells[ $i ] = $this->cell( $blocks, $ws[ $i ], $r, $on, $c );
			$full        = $full || '' !== $cells[ $i ];
		}
		$this->grow = '';
		if ( ! $full ) {
			return '';
		}
		$pad = '';
		$cls = $r['px'] > 24 ? 'x' : '';
		foreach ( array( 'pt' => 'u', 'pb' => 'd' ) as $k => $x ) {
			if ( $r[ $k ] > 40 ) {
				$this->tall[ $r[ $k ] ] = 1;
				$cls                   .= ( '' !== $cls ? ' ' : '' ) . $x . $r[ $k ];
			}
		}
		$paint = '';
		if ( '' !== $bg ) {
			$paint = 'background-color:' . $bg . ';' . ( '' !== $bg2 ? 'background-image:linear-gradient(' . $bg . ',' . $bg2 . ');' : '' );
		}
		$photo = $r['img'] ? $this->pic( 'photo|' . $r['img'] . '|640x0' ) : null;
		if ( $photo ) {
			$paint .= 'background-image:url(' . yf_cmp_e( $photo[0] ) . ');background-size:cover;background-position:center;';
		}
		$fill  = '' !== $bg ? ' bgcolor="' . $bg . '"' : '';
		$round = '';
		if ( '' !== $r['r'] ) {
			$n     = $s['r'];
			$round = 'border-radius:' . ( 'all' === $r['r'] ? $n . 'px' : ( 'top' === $r['r'] ? $n . 'px ' . $n . 'px 0 0' : '0 0 ' . $n . 'px ' . $n . 'px' ) ) . ';';
		}
		$in = 1 === count( $cells ) ? $cells[0] : $this->beside( $cells, $ws, $r['gap'], $r['va'], $r['stack'], $r['stack'] && $r['flip'] );
		$w  = $r['full'];
		return YF_CMP_TABLE . ' width="100%"' . ( $r['hm'] ? ' class="hm"' : '' ) . ( $w ? $fill : '' ) . ' style="width:100%;' . ( $w ? $paint : '' ) . '"><tr><td align="center">'
			. '<!--[if mso]><table role="presentation" width="640" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td' . $fill . '><![endif]-->' . "\n"
			. YF_CMP_TABLE . ' width="100%"' . ( $w ? '' : $fill ) . ' style="width:100%;max-width:640px;margin:0 auto;' . ( $w ? '' : $paint . $round ) . '"><tr><td' . ( '' !== $cls ? ' class="' . $cls . '"' : '' ) . ' style="padding:' . $r['pt'] . 'px ' . $r['px'] . 'px ' . $r['pb'] . 'px">' . "\n"
			. $in . "\n</td></tr></table>\n<!--[if mso]></td></tr></table><![endif]--></td></tr></table>\n";
	}

	/**
	 * A column: its blocks.
	 *
	 * @param array[] $blocks Blocks.
	 * @param int     $w      Its width.
	 * @param array   $r      Row.
	 * @param array   $on     Colours that read here.
	 * @param array   $c      The row's ground: g, to, flush, open.
	 * @return string
	 */
	private function cell( array $blocks, $w, array $r, array $on, array $c ) {
		$list = array();
		$n    = count( $blocks );
		foreach ( $blocks as $i => $b ) {
			$c['first'] = 0 === $i;
			$c['last']  = $i === $n - 1;
			$c['row']   = $r;
			$c['a']     = $this->side( ! empty( $b['align'] ) ? $b['align'] : $r['align'] );
			$html       = $this->{'b_' . $b['t']}( $b, $w, $on, $c );
			if ( '' !== $html ) {
				$list[] = array( $html, $b['mb'] ?? 0, $c['a'], $b['hm'] ? 'hm' : '' );
			}
		}
		return $this->pile( $list );
	}

	/**
	 * The end of the email: who writes, why, and the way out.
	 *
	 * @return string
	 */
	private function foot() {
		$s    = $this->s;
		$on   = yf_cmp_on( $s['bg'], $s );
		$ink  = $on['ink2'];
		$list = array();
		if ( $this->d['foot']['social'] && $this->base['social'] ) {
			$list[] = array( $this->marks( 22, $ink ), 26, 'center', '' );
		}
		$note = $this->tr( $this->d['foot']['note'] );
		if ( '' !== $note ) {
			$list[] = array( '<div class="t" style="' . $this->tcss( 14, $ink ) . '">' . $this->words( $note, $on ) . '</div>', 18, 'center', '' );
		}
		if ( '' !== $this->t['why'] ) {
			$list[] = array( '<div class="t" style="' . $this->tcss( 13, $ink ) . '">' . yf_cmp_e( $this->t['why'] ) . '</div>', 12, 'center', '' );
		}
		$list[] = array( '<div class="t" style="' . $this->tcss( 13, $ink ) . '"><strong style="font-weight:' . $s['tb'] . ';color:' . $on['ink'] . '">' . yf_cmp_e( $this->t['site'] ) . '</strong>' . ( '' !== $this->t['addr'] ? '<br>' . str_replace( "\n", '<br>', yf_cmp_e( $this->t['addr'] ) ) : '' ) . '</div>', 16, 'center', '' );
		$link   = function ( $url, $text ) use ( $on ) {
			return '<a href="' . $url . '" target="_blank" style="color:' . $on['ink'] . ';text-decoration:underline">' . yf_cmp_e( $text ) . '</a>';
		};
		$list[] = array( '<div class="t" style="' . $this->tcss( 13, $ink ) . '">' . $link( '%%YFV%%', $this->t['view'] ) . '<span>&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>' . $link( '%%YFU%%', $this->t['unsub'] ) . '</div>', 0, 'center', '' );
		return YF_CMP_TABLE . ' width="100%" style="width:100%"><tr><td align="center">' . YF_CMP_TABLE . ' width="100%" style="width:100%;max-width:560px;margin:0 auto"><tr><td class="x" style="padding:44px 30px 52px">' . "\n" . $this->pile( $list ) . "</td></tr></table></td></tr></table>\n";
	}

	/* ---------------------------------------------------------- the blocks */

	private function b_logo( array $b, $w, array $on, array $c ) {
		$p = $this->base['logo'] ? $this->pic( 'logo|' . $this->base['logo'] . '|' . min( $b['w'], $w ) ) : null;
		if ( $p ) {
			return '<a href="' . yf_cmp_e( $this->t['home'] ) . '" target="_blank" style="text-decoration:none"><img src="' . yf_cmp_e( $p[0] ) . '" width="' . $p[1] . '" alt="' . yf_cmp_e( $this->t['site'] ) . '" style="display:inline-block;width:' . $p[1] . 'px;max-width:100%;height:auto;border:0;' . $this->tcss( 20, $on['ink'], true ) . '"></a>';
		}
		$px = $this->px( max( 20, intdiv( $b['w'] * 24, 100 ) ) );
		return '<a class="h" href="' . yf_cmp_e( $this->t['home'] ) . '" target="_blank" style="' . $this->hcss( $px, $on['ink'] ) . 'text-decoration:none">' . yf_cmp_e( $this->t['site'] ) . '</a>';
	}

	private function b_heading( array $b, $w, array $on, array $c ) {
		$t = $this->tr( $b['text'] );
		if ( '' === $t ) {
			return '';
		}
		$px          = $this->px( $b['size'] );
		$tag         = $this->first ? 'h1' : 'h2';
		$this->first = false;
		return '<' . $tag . ' class="h f' . $px . '"' . $this->way( $t ) . ' style="margin:0;padding:0 0 ' . ( $this->s['rtl'] ? '.18' : '.08' ) . 'em;' . $this->hcss( $px, yf_cmp_color( $b['color'], $this->s, $on['ink'] ) ) . ( $b['up'] ? 'text-transform:uppercase;' : '' ) . '">' . $this->words( $t, $on, true ) . '</' . $tag . '>';
	}

	private function b_text( array $b, $w, array $on, array $c ) {
		$t = $this->tr( $b['text'] );
		return '' !== $t ? '<div class="t"' . $this->way( $t ) . ' style="' . $this->tcss( $b['size'], yf_cmp_color( $b['color'], $this->s, $on['ink2'] ) ) . '">' . $this->words( $t, $on ) . '</div>' : '';
	}

	private function b_button( array $b, $w, array $on, array $c ) {
		$t = $this->tr( $b['text'] );
		return '' !== $t ? $this->button( $t, $b['url'], $on, $b['kind'], $b['size'], array( 'color' => yf_cmp_color( $b['color'], $this->s ), 'arrow' => $b['arrow'], 'wide' => $b['wide'] ) ) : '';
	}

	/**
	 * The height of a picture for its width and shape.
	 *
	 * @param int    $w Width.
	 * @param string $r "4:3".
	 * @return int 0 = its own.
	 */
	private function tall( $w, $r ) {
		if ( '' === $r ) {
			return 0;
		}
		$p = explode( ':', $r );
		return intdiv( $w * (int) $p[1] * 2 + (int) $p[0], (int) $p[0] * 2 );
	}

	/**
	 * The corners of a picture that fills its row.
	 *
	 * @param array $c   Where it is.
	 * @param bool  $own It has its own corners.
	 * @return string CSS, '' for none.
	 */
	private function corners( array $c, $own ) {
		$n = $this->s['r'];
		$r = $c['row'];
		if ( $own ) {
			return $n . 'px';
		}
		if ( ! $c['flush'] || $r['full'] || ! $n ) {
			return '';
		}
		$top = $c['first'] && 0 === $r['pt'] && in_array( $r['r'], array( 'top', 'all' ), true ) ? $n . 'px' : '0';
		$end = $c['last'] && 0 === $r['pb'] && in_array( $r['r'], array( 'bottom', 'all' ), true ) ? $n . 'px' : '0';
		return '0' === $top && '0' === $end ? '' : $top . ' ' . $top . ' ' . $end . ' ' . $end;
	}

	private function b_scene( array $b, $w, array $on, array $c ) {
		$s  = $this->s;
		$id = $b['flower'];
		if ( ! $id ) {
			$all = $this->need( 'l|flowers|0|8' );
			if ( ! $all ) {
				return '';
			}
			$id = $all[ $this->auto % count( $all ) ];
			++$this->auto;
		}
		$c1  = yf_cmp_color( $b['c1'], $s, $s['tint'] );
		$c2  = yf_cmp_color( $b['c2'], $s );
		$pet = '' !== $c2 ? array( yf_cmp_mix( $c2, '#ffffff', 12 ), yf_cmp_mix( $c2, '#ffffff', 52 ), $c2 ) : $s['petal'];
		$mid = $c['g'] === $c['to'] ? $c['g'] : yf_cmp_mix( $c['g'], $c['to'], 50 );
		$own = $b['r'];
		$dw  = '' !== $this->grow ? max( $w, 330 ) : $w;
		$p   = $this->pic( 'scene|' . $id . '|' . $b['shape'] . '|' . $dw . 'x' . $this->tall( $dw, $b['ratio'] ) . '|' . $b['zoom'] . '|' . $b['side'] . '|' . ( $c['first'] ? $c['g'] : $mid ) . '|' . ( $c['last'] ? $c['to'] : $mid ) . '|' . $c1 . '|' . implode( ',', $pet ) . '|' . ( $s['rtl'] ? 1 : 0 ) . '|' . $c['open'] );
		$it  = $this->need( 'p|' . $id );
		if ( ! $p ) {
			return '';
		}
		$p[1] = $w;
		$it   = $it && $it['ok'] ? $it : null;
		$r    = $this->corners( $c, $own );
		$img = $this->img( $p, $it ? $it['n'][ $this->l ] : '', $r, '' !== $b['url'] ? $b['url'] : ( $it ? $it['u'][ $this->l ] : '' ) );
		if ( ! $this->d['motion'] ) {
			return $img;
		}
		$fall = '';
		foreach ( array( 3, 7, 1, 10, 5, 8 ) as $i => $pose ) {
			$key = 'leaf|' . $pose . '|' . $pet[ ( $i + 1 ) % 3 ];
			if ( ! isset( $this->leafs[ $key ] ) ) {
				$this->leafs[ $key ] = count( $this->leafs );
			}
			$fall .= '<i class="l' . $this->leafs[ $key ] . '"></i>';
		}
		return '<div class="sc"' . ( '' !== $r ? ' style="border-radius:' . $r . '"' : '' ) . '>' . $img . '<div class="fx" aria-hidden="true" style="display:none;max-height:0;overflow:hidden;mso-hide:all">' . $fall . '</div></div>';
	}

	private function b_image( array $b, $w, array $on, array $c ) {
		if ( ! $b['img'] ) {
			return '';
		}
		$pw   = intdiv( $w * $b['w'] + 50, 100 );
		$more = '' !== $this->grow && 100 === $b['w'];
		$dw   = $more ? max( $pw, 330 ) : $pw;
		$p    = $this->pic( 'photo|' . $b['img'] . '|' . $dw . 'x' . $this->tall( $dw, $b['ratio'] ) );
		if ( ! $p ) {
			return '';
		}
		$p[1] = $more ? min( $pw, $p[1] ) : $p[1];
		$r = 'round' === $b['r'] ? '999px' : ( 'look' === $b['r'] && ! $c['flush'] ? $this->s['r'] . 'px' : $this->corners( $c, false ) );
		return $this->img( $p, $this->tr( $b['alt'] ), $r, $b['url'] );
	}

	private function b_petals( array $b, $w, array $on, array $c ) {
		$p = $this->pic( 'petals|' . $w . 'x' . $b['h'] . '|' . $b['n'] . '|' . $c['g'] . '|' . implode( ',', $this->s['petal'] ) );
		return $p ? $this->img( $p, '' ) : '';
	}

	private function b_products( array $b, $w, array $on, array $c ) {
		$s   = $this->s;
		$ids = 'pick' === $b['src'] ? $b['ids'] : $this->need( 'l|' . $b['src'] . '|' . ( 'cat' === $b['src'] ? $b['cat'] : 0 ) . '|' . $b['n'] );
		$all = array();
		foreach ( $ids ? $ids : array() as $id ) {
			$p = $this->need( 'p|' . $id );
			if ( $p && $p['ok'] ) {
				$all[] = array( $id, $p );
			}
		}
		if ( ! $all ) {
			return '';
		}
		$btn  = $this->tr( $b['button'] );
		$list = array();
		$tile = function ( $i, $tw, $th, $r ) use ( $all, $b, $s ) {
			list( $id, $p ) = $all[ $i ];
			$light = array( $s['soft'], yf_cmp_mix( $s['petal'][1], '#ffffff', 34 ), yf_cmp_mix( $s['petal'][2], '#ffffff', 16 ) )[ $i % 3 ];
			$deep  = array( $s['tint'], yf_cmp_mix( $s['petal'][1], '#ffffff', 82 ), yf_cmp_mix( $s['petal'][2], '#ffffff', 44 ) )[ $i % 3 ];
			$pic   = $this->pic( 'stage' === $b['pic'] ? 'stage|' . $id . '|' . $tw . 'x' . $th . '|' . $light . '|' . $deep : 'photo|' . $p['att'] . '|' . $tw . 'x' . $th );
			return $pic ? $this->img( $pic, $p['n'][ $this->l ], $r . 'px', $p['u'][ $this->l ] ) : '';
		};
		$cost = function ( $p, $px, $cls = '' ) use ( $b, $on ) {
			if ( ! $b['price'] || '' === $p['now'][ $this->l ] ) {
				return '';
			}
			$was = $p['was'][ $this->l ];
			return '<div class="t' . $cls . '" style="' . $this->tcss( $px, '' !== $was ? $on['acct'] : $on['ink2'], '' !== $was ) . '">' . yf_cmp_e( $p['now'][ $this->l ] ) . ( '' !== $was ? ' <s style="font-weight:' . $this->s['tw'] . ';color:' . $on['ink2'] . '">' . yf_cmp_e( $was ) . '</s>' : '' ) . '</div>';
		};
		$name = function ( $p, $css, $cls ) {
			return '<a class="' . $cls . '" href="' . yf_cmp_e( $p['u'][ $this->l ] ) . '" target="_blank" style="' . $css . 'text-decoration:none">' . yf_cmp_e( $p['n'][ $this->l ] ) . '</a>';
		};
		if ( 'one' === $b['look'] ) {
			foreach ( $all as $i => $x ) {
				$px  = $this->px( 46 );
				$one = array( array( $tile( $i, $w, $this->tall( $w, '4:3' ), $s['r'] ), 24, $c['a'], '' ), array( $name( $x[1], $this->hcss( $px, $on['ink'] ), 'h f' . $px ), 10, $c['a'], '' ) );
				foreach ( array( $cost( $x[1], 18 ), '' !== $btn ? $this->button( $btn, $x[1]['u'][ $this->l ], $on ) : '' ) as $k => $h ) {
					if ( '' !== $h ) {
						$one[] = array( $h, 22, $c['a'], '' );
					}
				}
				$list[] = array( $this->pile( $one ), 48, $c['a'], '' );
			}
			return $this->pile( $list );
		}
		if ( 'rows' === $b['look'] ) {
			$pw = intdiv( $w * 46, 100 );
			$px = $this->px( 34 );
			foreach ( $all as $i => $x ) {
				$side = $this->side( 'start' );
				$text = array( array( $name( $x[1], $this->hcss( $px, $on['ink'] ), 'h f' . $px ), 8, $side, '' ) );
				foreach ( array( $cost( $x[1], 16 ), '' !== $btn ? $this->button( $btn, $x[1]['u'][ $this->l ], $on, 'link', 's', array( 'arrow' => true ) ) : '' ) as $h ) {
					if ( '' !== $h ) {
						$text[] = array( $h, 14, $side, '' );
					}
				}
				$pic    = $tile( $i, $pw, $this->tall( $pw, '1:1' ), intdiv( $s['r'] * 8, 10 ) );
				$text   = $this->pile( $text );
				$rest   = $w - $pw - 28;
				$list[] = array( $i % 2 ? $this->beside( array( $text, $pic ), array( $rest, $pw ), 28, 'middle' ) : $this->beside( array( $pic, $text ), array( $pw, $rest ), 28, 'middle' ), 24, $c['a'], '' );
			}
			return $this->pile( $list );
		}
		$per = 'trio' === $b['look'] ? 3 : 2;
		$gap = 3 === $per ? 16 : 20;
		$tw  = intdiv( $w - $gap * ( $per - 1 ), $per );
		for ( $i = 0; $i < count( $all ); $i += $per ) {
			$cells = array();
			for ( $k = $i; $k < $i + $per; $k++ ) {
				if ( ! isset( $all[ $k ] ) ) {
					$cells[] = '&nbsp;';
					continue;
				}
				$x    = $all[ $k ][1];
				$card = array( array( $tile( $k, $tw, $this->tall( $tw, '4:5' ), intdiv( $s['r'] * 8, 10 ) ), 14, $c['a'], '' ), array( $name( $x, $this->tcss( 3 === $per ? 15 : 17, $on['ink'], true ), 't z' ), 2, $c['a'], '' ) );
				foreach ( array( $cost( $x, 3 === $per ? 14 : 16, ' z' ), '' !== $btn ? $this->button( $btn, $x['u'][ $this->l ], $on, 'link', 's' ) : '' ) as $h ) {
					if ( '' !== $h ) {
						$card[] = array( $h, 10, $c['a'], '' );
					}
				}
				$cells[] = $this->pile( $card );
			}
			$list[] = array( $this->beside( $cells, array_fill( 0, $per, $tw ), $gap ), 30, $c['a'], '' );
		}
		return $this->pile( $list );
	}

	private function b_coupon( array $b, $w, array $on, array $c ) {
		$x = '' !== $b['code'] ? $this->need( 'c|' . $b['code'] ) : null;
		if ( ! $x || ! $x['ok'] ) {
			return '';
		}
		$s    = $this->s;
		$bg   = yf_cmp_color( $b['bg'], $s, $s['soft'] );
		$in   = yf_cmp_on( $bg, $s );
		$text = $this->tr( $b['text'] );
		$lab  = $this->tr( $b['label'] );
		$btn  = $this->tr( $b['button'] );
		$top  = array();
		if ( '' !== $lab ) {
			$top[] = array( '<div class="t" style="' . $this->tcss( 16, $in['ink'], true ) . '">' . yf_cmp_e( $lab ) . '</div>', 6, 'center', '' );
		}
		if ( '' !== $x['off'][ $this->l ] ) {
			$px    = $this->px( preg_match_all( '/./us', $x['off'][ $this->l ] ) > 9 ? 64 : 120 );
			$top[] = array( '<div class="h f' . $px . '" dir="auto" style="' . $this->hcss( $px, $in['big'] ) . '">' . yf_cmp_e( $x['off'][ $this->l ] ) . '</div>', 12, 'center', '' );
		}
		if ( '' !== $text ) {
			$top[] = array( '<div class="t" style="' . $this->tcss( 16, $in['ink2'] ) . '">' . $this->words( $text, $in ) . '</div>', 0, 'center', '' );
		}
		// The ticket's edge: two bites out of the sides and dots between them.
		$bite = function ( $side ) use ( $c ) {
			return '<td width="16" style="width:16px"><div style="width:16px;height:32px;font-size:0;line-height:0;background:' . $c['g'] . ';border-radius:' . ( 'left' === $side ? '0 16px 16px 0' : '16px 0 0 16px' ) . '">&nbsp;</div></td>';
		};
		$tear = YF_CMP_TABLE . ' width="100%" dir="ltr" style="width:100%"><tr>' . $bite( 'left' ) . '<td style="padding:0 12px"><div style="border-top:3px dotted ' . $in['line'] . ';font-size:0;line-height:0;height:0">&nbsp;</div></td>' . $bite( 'right' ) . '</tr></table>';
		$end  = array( array( YF_CMP_TABLE . '><tr><td align="center" bgcolor="' . $s['paper'] . '" style="border-radius:' . min( 20, $s['r'] ) . 'px;background:' . $s['paper'] . ';padding:14px 26px"><div class="t" dir="ltr" style="' . $this->tcss( 22, $s['ink'], true ) . 'letter-spacing:.16em">' . yf_cmp_e( $x['code'] ) . '</div></td></tr></table>', 18, 'center', '' ) );
		if ( '' !== $btn ) {
			$end[] = array( $this->button( $btn, $this->base['root'] . '/?yf_coupon=' . rawurlencode( $x['code'] ), $in ), 14, 'center', '' );
		}
		$fine = trim( $x['min'][ $this->l ] . ' ' . ( $b['until'] ? $x['until'][ $this->l ] : '' ) );
		if ( '' !== $fine ) {
			$end[] = array( '<div class="t" style="' . $this->tcss( 13, $in['ink2'] ) . '">' . yf_cmp_e( $fine ) . '</div>', 0, 'center', '' );
		}
		return YF_CMP_TABLE . ' width="100%" bgcolor="' . $bg . '" style="width:100%;background:' . $bg . ';border-radius:' . $s['r'] . 'px">' . ( $top ? '<tr><td style="padding:34px 32px 26px">' . $this->pile( $top ) . '</td></tr><tr><td>' . $tear . '</td></tr>' : '' ) . '<tr><td style="padding:26px 32px 34px">' . $this->pile( $end ) . '</td></tr></table>';
	}

	private function b_count( array $b, $w, array $on, array $c ) {
		if ( '' === $b['until'] ) {
			return '';
		}
		$s  = $this->s;
		$cw = min( $w, 552 );
		$p  = $this->pic( 'clock|' . $b['until'] . '|' . $s['head'] . '|' . yf_cmp_color( $b['color'], $s, $on['ink'] ) . '|' . $on['acct'] . '|' . $c['g'] . '|' . ( $s['rtl'] ? 1 : 0 ) . '|' . $cw );
		$at = $this->need( 'm|' . $b['until'] );
		if ( ! $p || ! $at || ! $at['ok'] ) {
			return '';
		}
		$t     = $this->tr( $b['text'] );
		$cells = array();
		foreach ( $this->t['units'] as $u ) {
			$cells[] = '<div class="t" align="center" aria-hidden="true" style="' . $this->tcss( 13, $on['ink2'] ) . '">' . yf_cmp_e( $u ) . '</div>';
		}
		$q    = intdiv( $cw, 4 );
		$list = array();
		if ( '' !== $t ) {
			$list[] = array( '<div class="t" style="' . $this->tcss( 17, $on['ink'], true ) . '">' . yf_cmp_e( $t ) . '</div>', 14, 'center', '' );
		}
		$list[] = array( $this->img( $p, $at['f'][ $this->l ] ), 2, 'center', '' );
		$list[] = array( YF_CMP_TABLE . ' width="100%" style="width:100%;max-width:' . $cw . 'px;margin:0 auto"><tr><td>' . $this->beside( $cells, array( $q, $q, $q, $q ), 0 ) . '</td></tr></table>', 0, 'center', '' );
		return $this->pile( $list );
	}

	private function b_date( array $b, $w, array $on, array $c ) {
		$x = '' !== $b['day'] ? $this->need( 'd|' . $b['day'] ) : null;
		if ( ! $x || ! $x['ok'] ) {
			return '';
		}
		$s   = $this->s;
		$hex = yf_cmp_color( $b['color'], $s, $on['acct'] );
		$t   = $this->tr( $b['text'] );
		if ( 'side' === $b['look'] ) {
			$tint = yf_cmp_on( $s['tint'], $s );
			$px   = $this->px( 76 );
			$tile = YF_CMP_TABLE . ' width="100%" bgcolor="' . $s['tint'] . '" style="width:100%;background:' . $s['tint'] . ';border-radius:' . intdiv( $s['r'] * 8, 10 ) . 'px"><tr><td align="center" style="padding:20px 8px 18px"><div class="h f' . $px . '" style="' . $this->hcss( $px, $tint['ink'] ) . '">' . $x['d'] . '</div><div class="t" style="' . $this->tcss( 15, $tint['ink'], true ) . '">' . yf_cmp_e( $x['m'][ $this->l ] ) . '</div></td></tr></table>';
			$text = '<div class="t" style="' . $this->tcss( 14, $on['ink2'] ) . '">' . yf_cmp_e( $x['w'][ $this->l ] ) . '</div>' . ( '' !== $t ? '<div class="t" style="' . $this->tcss( 18, $on['ink'] ) . '">' . $this->words( $t, $on ) . '</div>' : '' );
			return $this->beside( array( $tile, $this->pile( array( array( $text, 0, $this->side( 'start' ), '' ) ) ) ), array( 140, $w - 164 ), 24, 'middle' );
		}
		$big  = $this->px( 190 );

		$this->nums[ $big ] = 1;
		$px   = $this->px( 44 );
		$list = array(
			array( '<div class="t" style="' . $this->tcss( 16, $on['ink2'] ) . '">' . yf_cmp_e( $x['w'][ $this->l ] ) . '</div>', 0, $c['a'], '' ),
			array( '<div class="h n' . $big . '" style="' . $this->hcss( $big, $hex ) . '">' . $x['d'] . '</div>', 2, $c['a'], '' ),
			array( '<div class="h f' . $px . '" style="' . $this->hcss( $px, $on['ink'] ) . '">' . yf_cmp_e( $x['m'][ $this->l ] ) . '</div>', 16, $c['a'], '' ),
		);
		if ( '' !== $t ) {
			$list[] = array( '<div class="t" style="' . $this->tcss( 17, $on['ink2'] ) . '">' . $this->words( $t, $on ) . '</div>', 0, $c['a'], '' );
		}
		return $this->pile( $list );
	}

	private function b_card( array $b, $w, array $on, array $c ) {
		$t = $this->tr( $b['text'] );
		if ( '' === $t ) {
			return '';
		}
		$s    = $this->s;
		$bg   = yf_cmp_color( $b['bg'], $s, '#ffffff' );
		$in   = yf_cmp_on( $bg, $s );
		$sign = $this->tr( $b['sign'] );
		$face = $s['rtl'] ? $this->tcss( $b['size'], $in['ink'] ) : "font-family:'Instrument Serif',Georgia,'Times New Roman',serif;font-style:italic;font-weight:400;font-size:" . $b['size'] . 'px;line-height:' . intdiv( $b['size'] * 142 + 50, 100 ) . 'px;color:' . $in['ink'] . ';';
		if ( ! $s['rtl'] ) {
			$this->s['faces'][] = array( 'iserif-i', '400', 'italic', '' );
		}
		$side = $this->side( 'start' );
		$list = array( array( '<div' . $this->way( $t ) . ' style="' . $face . '">' . str_replace( '<em style="font-style:italic">', '<em style="font-style:normal">', $this->words( $t, $in ) ) . '</div>', 26, $side, '' ) );
		if ( '' !== $sign ) {
			$list[] = array( '<div class="t" style="' . $this->tcss( 15, $in['ink2'], true ) . '">' . yf_cmp_e( $sign ) . '</div>', 0, $side, '' );
		}
		return YF_CMP_TABLE . ' width="100%" bgcolor="' . $bg . '" style="width:100%;background:' . $bg . ';border-radius:' . min( 14, $s['r'] ) . 'px;border:1px solid ' . $in['line'] . ';box-shadow:0 26px 50px -30px ' . yf_cmp_mix( $s['ink'], $c['g'], 60 ) . '"><tr><td class="x" style="padding:38px 40px 34px">' . $this->pile( $list ) . '</td></tr></table>';
	}

	private function b_review( array $b, $w, array $on, array $c ) {
		$x = $this->need( 'r|' . $b['rv'] );
		if ( ! $x || ! $x['ok'] ) {
			return '';
		}
		$l    = isset( $x['t'][ $this->l ] ) ? $this->l : (string) key( $x['t'] );
		$t    = $x['t'][ $l ];
		$px   = $this->px( $b['size'] + 8 );
		$who  = '<strong style="font-weight:' . $this->s['tb'] . ';color:' . $on['ink'] . '">' . yf_cmp_e( $x['by'][ $l ] ) . '</strong>' . ( '' !== $x['city'][ $l ] ? ' &middot; ' . yf_cmp_e( $x['city'][ $l ] ) : '' );
		$list = array(
			array( '<div class="t" style="' . $this->tcss( 20, $on['acct'] ) . 'letter-spacing:.14em">' . str_repeat( '&#9733;', $x['stars'][ $l ] ) . '</div>', 12, $c['a'], '' ),
			array( '<div class="h f' . $px . '"' . $this->way( $t ) . ' style="' . $this->hcss( $px, $on['ink'] ) . 'line-height:' . intdiv( $px * ( $this->s['rtl'] ? 150 : 122 ) + 50, 100 ) . 'px">' . yf_cmp_e( $t ) . '</div>', 18, $c['a'], '' ),
			array( '<div class="t" style="' . $this->tcss( 15, $on['ink2'] ) . '">' . $who . '</div>', 0, $c['a'], '' ),
		);
		return $this->pile( $list );
	}

	private function b_app( array $b, $w, array $on, array $c ) {
		$links = $this->base['app']['links'];
		if ( ! $links ) {
			return '';
		}
		$s    = $this->s;
		$out  = '';
		$bg   = yf_cmp_dark( $c['g'] ) ? '#ffffff' : $s['ink'];
		$ink  = yf_cmp_dark( $bg ) ? '#ffffff' : '#141414';
		$list = array();
		foreach ( $links as $x ) {
			$logo = $this->pic( 'icon|store-' . $x[0] . '|' . ( 'android' === $x[0] ? 'own' : $ink ) );
			$pad  = $logo ? 0 : 24;
			$at   = $s['rtl'] ? '16px 18px 16px 12px' : '16px 12px 16px 18px';
			$to   = $s['rtl'] ? '12px ' . $pad . 'px 13px 24px' : '12px 24px 13px ' . $pad . 'px';
			$href = ' href="' . yf_cmp_e( $x[2] ) . '" target="_blank"';
			$out .= '<div style="display:inline-block;margin:0 5px 10px;vertical-align:top">' . YF_CMP_TABLE . ' bgcolor="' . $bg . '" style="background:' . $bg . ';border-radius:' . min( 20, $s['br'] ) . 'px"><tr>'
				. ( $logo ? '<td style="mso-padding-alt:' . $at . '"><a' . $href . ' aria-hidden="true" tabindex="-1" style="display:block;padding:' . $at . '"><img src="' . yf_cmp_e( $logo[0] ) . '" width="26" height="26" alt="" style="display:block;border:0"></a></td>' : '' )
				. '<td align="' . $this->side( 'start' ) . '" style="mso-padding-alt:' . $to . '"><a class="t"' . $href . ' style="display:block;padding:' . $to . ';text-decoration:none;text-align:' . $this->side( 'start' ) . ';' . $this->tcss( 12, $ink ) . 'line-height:16px">' . yf_cmp_e( $this->t['app'][ $x[0] ] ) . '<br><span style="font-size:19px;line-height:24px;font-weight:' . $s['tb'] . '">' . yf_cmp_e( $x[1] ) . "</span></a></td></tr></table></div>\n";
		}
		$list[] = array( '<div class="t">' . $out . '</div>', 18, $c['a'], '' );
		$qr     = $b['qr'] ? $this->pic( 'qr|132|' . $s['ink'] . '|#ffffff' ) : null;
		if ( $qr ) {
			$list[] = array( YF_CMP_TABLE . '><tr><td align="center" bgcolor="#ffffff" style="background:#ffffff;border-radius:' . min( 24, $s['r'] ) . 'px;padding:14px">' . $this->img( $qr, $this->t['scan'], '', $this->base['app']['url'][ $this->l ] ) . '</td></tr></table>', 12, $c['a'], 'hm' );
			$list[] = array( '<div class="t" style="' . $this->tcss( 13, $on['ink2'] ) . '">' . yf_cmp_e( $this->t['scan'] ) . '</div>', 0, $c['a'], 'hm' );
		}
		return $this->pile( $list );
	}

	private function b_links( array $b, $w, array $on, array $c ) {
		$out = '';
		for ( $i = 1; $i < 5; $i++ ) {
			$t = $this->tr( $b[ 't' . $i ] );
			if ( '' !== $t ) {
				$out .= '<a class="t" href="' . yf_cmp_e( '' !== $b[ 'u' . $i ] ? $b[ 'u' . $i ] : $this->t['shop'] ) . '" target="_blank" style="display:inline-block;padding:4px 12px;' . $this->tcss( $b['size'], $on['ink'], true ) . 'text-decoration:none">' . yf_cmp_e( $t ) . "</a>\n";
			}
		}
		return '' !== $out ? '<div class="t">' . $out . '</div>' : '';
	}

	/**
	 * The social marks in a row.
	 *
	 * @param int    $size Size.
	 * @param string $hex  Colour.
	 * @return string
	 */
	private function marks( $size, $hex ) {
		$out = '';
		foreach ( $this->base['social'] as $x ) {
			$p = $this->pic( 'icon|' . $x[0] . '|' . $hex );
			if ( $p ) {
				$out .= '<a href="' . yf_cmp_e( $x[2] ) . '" target="_blank" style="display:inline-block;padding:0 ' . intdiv( $size, 2 ) . 'px;text-decoration:none"><img src="' . yf_cmp_e( $p[0] ) . '" width="' . $size . '" height="' . $size . '" alt="' . yf_cmp_e( $x[1] ) . '" style="display:inline-block;border:0;vertical-align:middle"></a>' . "\n";
			}
		}
		return '' !== $out ? '<div class="t">' . $out . '</div>' : '';
	}

	private function b_social( array $b, $w, array $on, array $c ) {
		return $this->marks( $b['size'], yf_cmp_color( $b['color'], $this->s, $on['ink'] ) );
	}

	private function b_line( array $b, $w, array $on, array $c ) {
		$hex = yf_cmp_color( $b['color'], $this->s, 'hair' === $b['kind'] ? $on['line'] : $on['ink'] );
		if ( 'dots' === $b['kind'] ) {
			$dot = '<td width="8" style="width:8px"><div style="width:8px;height:8px;border-radius:8px;background:' . $hex . ';font-size:0;line-height:0">&nbsp;</div></td>';
			$gap = '<td width="12" style="width:12px;font-size:0;line-height:0">&nbsp;</td>';
			return YF_CMP_TABLE . '><tr>' . $dot . $gap . $dot . $gap . $dot . '</tr></table>';
		}
		$h  = 'hair' === $b['kind'] ? 1 : 3;
		$lw = 'short' === $b['kind'] ? 56 : $w;
		return YF_CMP_TABLE . ' width="' . ( 'short' === $b['kind'] ? '56' : '100%' ) . '" style="width:' . ( 'short' === $b['kind'] ? '56px' : '100%' ) . ';max-width:' . $lw . 'px"><tr><td height="' . $h . '" bgcolor="' . $hex . '" style="height:' . $h . 'px;background:' . $hex . ';font-size:0;line-height:' . $h . 'px">&nbsp;</td></tr></table>';
	}

	private function b_space( array $b, $w, array $on, array $c ) {
		return '<div style="height:' . $b['h'] . 'px;line-height:' . $b['h'] . 'px;font-size:0">&nbsp;</div>';
	}

	private function b_html( array $b, $w, array $on, array $c ) {
		return $b['html'];
	}
}

/* ------------------------------------------------------------- one language */

/**
 * Draws a design in a language with everything it needs, fetched on the way.
 *
 * @param array  $d    Clean design.
 * @param string $lang Language.
 * @param array  $data Data so far (base, get); grows.
 * @return string HTML with %%YFU%% and %%YFV%% for the way out and the browser version.
 */
function yf_cmp_render( array $d, $lang, array &$data ) {
	if ( ! isset( $data['base'] ) ) {
		$data = array(
			'base' => yf_cmp_base(),
			'get'  => $data['get'] ?? array(),
		);
	}
	$html = '';
	for ( $i = 0; $i < 6; $i++ ) {
		$x    = new YF_Cmp_Draw( $d, $lang, $data );
		$html = $x->html();
		$new  = false;
		foreach ( array_keys( $x->want ) as $key ) {
			$got = yf_cmp_fetch( $key );
			if ( null !== $got ) {
				$data['get'][ $key ] = $got;
				$new                 = true;
			}
		}
		if ( ! $new ) {
			break;
		}
	}
	return $html;
}
