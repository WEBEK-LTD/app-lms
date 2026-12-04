<?php
/**
 * Text for the PDF writer: font fallback per character, Arabic letters
 * joined (the font's GSUB forms, else presentation forms; lam-alef
 * ligatures) and right-to-left reordering of a line, so Arabic, Latin and
 * mixed lines read the way a browser shows them.
 *
 * Started from Yalla Exams' certificate text helper.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Pdf;

defined( 'ABSPATH' ) || exit;

final class Text {

	/** Letter => isolated, final, initial, medial (two forms: joins on the right only). */
	const FORMS = array(
		0x0621 => array( 0xFE80 ),
		0x0622 => array( 0xFE81, 0xFE82 ),
		0x0623 => array( 0xFE83, 0xFE84 ),
		0x0624 => array( 0xFE85, 0xFE86 ),
		0x0625 => array( 0xFE87, 0xFE88 ),
		0x0626 => array( 0xFE89, 0xFE8A, 0xFE8B, 0xFE8C ),
		0x0627 => array( 0xFE8D, 0xFE8E ),
		0x0628 => array( 0xFE8F, 0xFE90, 0xFE91, 0xFE92 ),
		0x0629 => array( 0xFE93, 0xFE94 ),
		0x062A => array( 0xFE95, 0xFE96, 0xFE97, 0xFE98 ),
		0x062B => array( 0xFE99, 0xFE9A, 0xFE9B, 0xFE9C ),
		0x062C => array( 0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0 ),
		0x062D => array( 0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4 ),
		0x062E => array( 0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8 ),
		0x062F => array( 0xFEA9, 0xFEAA ),
		0x0630 => array( 0xFEAB, 0xFEAC ),
		0x0631 => array( 0xFEAD, 0xFEAE ),
		0x0632 => array( 0xFEAF, 0xFEB0 ),
		0x0633 => array( 0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4 ),
		0x0634 => array( 0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8 ),
		0x0635 => array( 0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC ),
		0x0636 => array( 0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0 ),
		0x0637 => array( 0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4 ),
		0x0638 => array( 0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8 ),
		0x0639 => array( 0xFEC9, 0xFECA, 0xFECB, 0xFECC ),
		0x063A => array( 0xFECD, 0xFECE, 0xFECF, 0xFED0 ),
		0x0640 => array( 0x0640, 0x0640, 0x0640, 0x0640 ),
		0x0641 => array( 0xFED1, 0xFED2, 0xFED3, 0xFED4 ),
		0x0642 => array( 0xFED5, 0xFED6, 0xFED7, 0xFED8 ),
		0x0643 => array( 0xFED9, 0xFEDA, 0xFEDB, 0xFEDC ),
		0x0644 => array( 0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0 ),
		0x0645 => array( 0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4 ),
		0x0646 => array( 0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8 ),
		0x0647 => array( 0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC ),
		0x0648 => array( 0xFEED, 0xFEEE ),
		0x0649 => array( 0xFEEF, 0xFEF0 ),
		0x064A => array( 0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4 ),
		0x067E => array( 0xFB56, 0xFB57, 0xFB58, 0xFB59 ),
		0x0686 => array( 0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D ),
		0x0698 => array( 0xFB8A, 0xFB8B ),
		0x06A9 => array( 0xFB8E, 0xFB8F, 0xFB90, 0xFB91 ),
		0x06AF => array( 0xFB92, 0xFB93, 0xFB94, 0xFB95 ),
		0x06CC => array( 0xFBFC, 0xFBFD, 0xFBFE, 0xFBFF ),
	);

	/** Alef => lam-alef isolated, final. */
	const LAM_ALEF = array(
		0x0622 => array( 0xFEF5, 0xFEF6 ),
		0x0623 => array( 0xFEF7, 0xFEF8 ),
		0x0625 => array( 0xFEF9, 0xFEFA ),
		0x0627 => array( 0xFEFB, 0xFEFC ),
	);

	const MIRROR = array(
		'(' => ')',
		')' => '(',
		'[' => ']',
		']' => '[',
		'{' => '}',
		'}' => '{',
		'<' => '>',
		'>' => '<',
		'«' => '»',
		'»' => '«',
	);

		/** UTF-8 to code points. */
	public static function points( $s ) {
		$s = (string) $s;
		if ( '' === $s ) {
			return array();
		}
		$u = mb_convert_encoding( $s, 'UTF-32BE', 'UTF-8' );
		return array_values( unpack( 'N*', $u ) );
	}

	/** Code points to UTF-8. */
	public static function utf8( array $cps ) {
		return $cps ? mb_convert_encoding( pack( 'N*', ...$cps ), 'UTF-8', 'UTF-32BE' ) : '';
	}

	/** Combining mark (drawn on the letter before it). */
	public static function transparent( $c ) {
		return ( $c >= 0x064B && $c <= 0x065F ) || 0x0670 === $c || ( $c >= 0x06D6 && $c <= 0x06ED ) || ( $c >= 0x0300 && $c <= 0x036F );
	}

	/** Strong right-to-left letter (Hebrew, Arabic and their forms). */
	public static function is_r( $c ) {
		return ( $c >= 0x0590 && $c <= 0x08FF && ! ( $c >= 0x0660 && $c <= 0x0669 ) && ! ( $c >= 0x06F0 && $c <= 0x06F9 ) ) || ( $c >= 0xFB1D && $c <= 0xFDFF ) || ( $c >= 0xFE70 && $c <= 0xFEFF );
	}

	private static function is_digit( $c ) {
		return ( $c >= 0x30 && $c <= 0x39 ) || ( $c >= 0x0660 && $c <= 0x0669 ) || ( $c >= 0x06F0 && $c <= 0x06F9 );
	}

	private static function is_l( $c ) {
		if ( self::is_r( $c ) || self::is_digit( $c ) || self::transparent( $c ) ) {
			return false;
		}
		if ( $c < 0x80 ) {
			return ( $c >= 0x41 && $c <= 0x5A ) || ( $c >= 0x61 && $c <= 0x7A );
		}
		return (bool) preg_match( '/\p{L}/u', self::utf8( array( $c ) ) );
	}

	/** Does the text start (first strong letter) right to left? */
	public static function rtl( $s ) {
		foreach ( is_array( $s ) ? $s : self::points( $s ) as $c ) {
			if ( self::is_r( $c ) ) {
				return true;
			}
			if ( self::is_l( $c ) ) {
				return false;
			}
		}
		return false;
	}

	/**
	 * Arabic harakat in the order browsers shape them (canonical order, with
	 * shadda first, as HarfBuzz does), so fonts find their mark combinations.
	 *
	 * @param int[] $cps Code points.
	 * @return int[]
	 */
	private static function reorder_marks( array $cps ) {
		$cc = array(
			0x0651 => 27,
			0x064B => 28,
			0x064C => 29,
			0x064D => 30,
			0x064E => 31,
			0x064F => 32,
			0x0650 => 33,
			0x0652 => 34,
			0x0670 => 35,
		);
		$n  = count( $cps );
		for ( $i = 0; $i < $n; $i++ ) {
			if ( ! isset( $cc[ $cps[ $i ] ] ) ) {
				continue;
			}
			$j = $i;
			while ( $j < $n && isset( $cc[ $cps[ $j ] ] ) ) {
				++$j;
			}
			if ( $j - $i > 1 ) {
				$seq = array_slice( $cps, $i, $j - $i );
				$key = array();
				foreach ( $seq as $k => $c ) {
					$key[] = $cc[ $c ] * 100 + $k;
				}
				array_multisort( $key, $seq );
				array_splice( $cps, $i, $j - $i, $seq );
			}
			$i = $j;
		}
		return $cps;
	}

	/** Joining type: D (dual), R (right only), T (transparent) or U (none). */
	private static function joining( $c ) {
		if ( self::transparent( $c ) ) {
			return 'T';
		}
		if ( ! isset( self::FORMS[ $c ] ) ) {
			return 'U';
		}
		$n = count( self::FORMS[ $c ] );
		return 4 === $n ? 'D' : ( 2 === $n ? 'R' : 'U' );
	}

	/**
	 * Shapes a run of text into glyphs: picks the first font of the chain that
	 * has each character, joins Arabic letters and makes lam-alef ligatures.
	 *
	 * @param int[] $cps   Code points (logical order).
	 * @param Ttf[] $fonts Font chain (primary first).
	 * @param bool  $liga  Common ligatures (browsers turn them off for spaced letters).
	 * @return array[] Items: c (code point), u (code points), f (font index), g (glyph), a (advance, 1/1000 em), m (mark).
	 */
	public static function shape( array $cps, array $fonts, $liga = true ) {
		$cps   = self::reorder_marks( $cps );
		$n     = count( $cps );
		$items = array();
		$last  = count( $fonts ) - 1;
		for ( $i = 0; $i < $n; $i++ ) {
			$c = $cps[ $i ];
			$f = -1;
			if ( self::transparent( $c ) && $items && $fonts[ end( $items )['f'] ]->has( $c ) ) {
				$f = end( $items )['f'];
			}
			for ( $k = 0; $f < 0 && $k <= $last; $k++ ) {
				if ( $fonts[ $k ]->has( $c ) ) {
					$f = $k;
				}
			}
			$q = $c;
			if ( $f < 0 ) {
				$f = 0;
				$q = 0x3F;
			}
			$items[] = array(
				'c' => $c,
				'u' => array( $c ),
				'f' => $f,
				'g' => $fonts[ $f ]->glyph( $q ),
				'a' => 0,
				'm' => self::transparent( $c ),
			);
		}
		// Joining forms.
		$jt = array();
		foreach ( $items as $i => $it ) {
			$jt[ $i ] = self::joining( $it['c'] );
		}
		$near = function ( $i, $step ) use ( $jt, $n ) {
			for ( $j = $i + $step; $j >= 0 && $j < $n; $j += $step ) {
				if ( 'T' !== $jt[ $j ] ) {
					return $j;
				}
			}
			return -1;
		};
		$form = array();
		for ( $i = 0; $i < $n; $i++ ) {
			if ( 'D' !== $jt[ $i ] && 'R' !== $jt[ $i ] ) {
				continue;
			}
			$p          = $near( $i, -1 );
			$x          = $near( $i, 1 );
			$prev       = $p >= 0 && 'D' === $jt[ $p ] && $items[ $p ]['f'] === $items[ $i ]['f'];
			$next       = $x >= 0 && 'D' === $jt[ $i ] && ( 'D' === $jt[ $x ] || 'R' === $jt[ $x ] ) && $items[ $x ]['f'] === $items[ $i ]['f'];
			$form[ $i ] = $prev && $next ? 3 : ( $prev ? 1 : ( $next ? 2 : 0 ) );
		}
		// Runs of one font and one direction, shaped with the font's OpenType tables.
		$out  = array();
		$i    = 0;
		$arab = false;
		while ( $i < $n ) {
			$f   = $items[ $i ]['f'];
			$dir = '';
			$j   = $i;
			for ( ; $j < $n && $items[ $j ]['f'] === $f; $j++ ) {
				$c = $items[ $j ]['c'];
				$d = self::is_r( $c ) ? 'R' : ( self::is_l( $c ) || self::is_digit( $c ) ? 'L' : '' );
				if ( '' !== $d && '' !== $dir && $d !== $dir ) {
					break;
				}
				if ( '' !== $d ) {
					$dir = $d;
				}
			}
			$run = array_slice( $items, $i, $j - $i );
			$rf  = array();
			for ( $k = $i; $k < $j; $k++ ) {
				if ( isset( $form[ $k ] ) ) {
					$rf[ $k - $i ] = $form[ $k ];
				}
			}
			// Digits and signs take the script of the text before them (as browsers do).
			$script = null;
			foreach ( $run as $it ) {
				if ( $it['c'] >= 0x0600 && $it['c'] <= 0x08FF ) {
					$script = true;
					break;
				}
				if ( self::is_l( $it['c'] ) ) {
					$script = false;
				}
			}
			$script = null === $script ? $arab : $script;
			$arab   = $script;
			foreach ( self::run( $run, $rf, $fonts, 'R' === $dir, $script, $liga ) as $it ) {
				$out[] = $it;
			}
			$i = $j;
		}
		return $out;
	}

	/** Shapes one run (one font, one direction). */
	private static function run( array $items, array $form, array $fonts, $rtl, $arabic, $liga ) {
		$font = $fonts[ $items[0]['f'] ];
		$otl  = $font->otl();
		if ( ! $otl || ( $arabic && ! $otl->has_forms() ) ) {
			$items = self::legacy( $items, $form, $fonts );
			if ( ! $otl ) {
				return $items;
			}
			$form = array();
		}
		$tags = array( 'isol', 'fina', 'init', 'medi' );
		$in   = array();
		foreach ( $items as $k => $it ) {
			$in[] = array(
				'g'    => $it['g'],
				'u'    => $it['u'],
				'form' => isset( $form[ $k ] ) ? $tags[ $form[ $k ] ] : '',
				'm'    => $it['m'],
			);
		}
		$k   = 1000 / $font->units;
		$out = array();
		$c   = $items[0]['c'];
		foreach ( $otl->shape( $in, $arabic, $rtl, $font->widths, $liga ) as $g ) {
			if ( $g['u'] ) {
				$c = $g['u'][0];
			}
			$out[] = array(
				'c'  => $c,
				'u'  => $g['u'],
				'f'  => $items[0]['f'],
				'g'  => $g['g'],
				'a'  => $g['m'] ? 0 : $g['ax'] * $k,
				'm'  => $g['m'],
				'dx' => $g['dx'] * $k,
				'dy' => $g['dy'] * $k,
				'p'  => true,
			);
		}
		return $out;
	}

	/** Joining forms from presentation forms and lam-alef ligatures, for fonts without OpenType forms. */
	private static function legacy( array $items, array $form, array $fonts ) {
		$n    = count( $items );
		$tags = array( 'isol', 'fina', 'init', 'medi' );
		foreach ( $form as $i => $k ) {
			$font = $fonts[ $items[ $i ]['f'] ];
			$base = $items[ $i ]['g'];
			$feat = $font->feature( $tags[ $k ] );
			$g    = $feat['single'][ $base ] ?? $base;
			if ( $g === $base && $k > 0 ) {
				$pf = self::FORMS[ $items[ $i ]['c'] ][ $k ] ?? 0;
				if ( $pf && $font->has( $pf ) ) {
					$g = $font->glyph( $pf );
				}
			}
			$items[ $i ]['g'] = $g;
		}
		// Lam-alef: the font's required ligatures, else the presentation forms.
		$out = array();
		for ( $i = 0; $i < $n; $i++ ) {
			$it   = $items[ $i ];
			$font = $fonts[ $it['f'] ];
			$liga = $font->feature( 'rlig' )['liga'];
			$done = false;
			if ( ! $it['m'] && isset( $liga[ $it['g'] ] ) ) {
				foreach ( $liga[ $it['g'] ] as $l ) {
					$j     = $i;
					$marks = array();
					$ok    = true;
					foreach ( $l[0] as $comp ) {
						++$j;
						while ( $j < $n && $items[ $j ]['m'] ) {
							$marks[] = $items[ $j ];
							++$j;
						}
						if ( $j >= $n || $items[ $j ]['g'] !== $comp || $items[ $j ]['f'] !== $it['f'] ) {
							$ok = false;
							break;
						}
					}
					if ( $ok ) {
						$u = array();
						for ( $k = $i; $k <= $j; $k++ ) {
							if ( ! $items[ $k ]['m'] ) {
								$u = array_merge( $u, $items[ $k ]['u'] );
							}
						}
						$it['g'] = $l[1];
						$it['u'] = $u;
						$out[]   = $it;
						foreach ( $marks as $mk ) {
							$out[] = $mk;
						}
						$i    = $j;
						$done = true;
						break;
					}
				}
			}
			if ( ! $done && 0x0644 === $it['c'] && ! $font->has_feature( 'rlig' ) ) {
				$j = $i + 1;
				while ( $j < $n && $items[ $j ]['m'] ) {
					++$j;
				}
				if ( $j < $n && isset( self::LAM_ALEF[ $items[ $j ]['c'] ] ) && $items[ $j ]['f'] === $it['f'] ) {
					$lig = self::LAM_ALEF[ $items[ $j ]['c'] ][ in_array( $form[ $i ] ?? 0, array( 1, 3 ), true ) ? 1 : 0 ];
					if ( $font->has( $lig ) ) {
						$it['g'] = $font->glyph( $lig );
						$it['u'] = array( 0x0644, $items[ $j ]['c'] );
						$out[]   = $it;
						for ( $k = $i + 1; $k < $j; $k++ ) {
							$out[] = $items[ $k ];
						}
						$i    = $j;
						$done = true;
					}
				}
			}
			if ( ! $done ) {
				$out[] = $it;
			}
		}
		foreach ( $out as &$it ) {
			$it['a'] = $it['m'] ? 0 : $fonts[ $it['f'] ]->gadvance( $it['g'] );
		}
		unset( $it );
		return $out;
	}

	/**
	 * Visual order (left to right) of one line of shaped items.
	 *
	 * @param array[]   $items Items from shape() (logical order).
	 * @param bool|null $rtl   Paragraph direction (null: from the first strong letter).
	 * @param Ttf[]     $fonts Font chain (to mirror brackets).
	 * @return array[]
	 */
	public static function visual( array $items, $rtl = null, array $fonts = array() ) {
		$n = count( $items );
		if ( ! $n ) {
			return $items;
		}
		$cps = array_column( $items, 'c' );
		if ( null === $rtl ) {
			$rtl = self::rtl( $cps );
		}
		$has_r = false;
		foreach ( $cps as $c ) {
			if ( self::is_r( $c ) ) {
				$has_r = true;
				break;
			}
		}
		if ( ! $has_r && ! $rtl ) {
			return $items;
		}
		// Direction of each character: R, L, N (neutral) or M (mark).
		$d = array();
		for ( $i = 0; $i < $n; $i++ ) {
			$c = $cps[ $i ];
			if ( self::transparent( $c ) ) {
				$d[ $i ] = 'M';
			} elseif ( self::is_r( $c ) ) {
				$d[ $i ] = 'R';
			} elseif ( self::is_digit( $c ) || self::is_l( $c ) ) {
				$d[ $i ] = 'L';
			} else {
				$d[ $i ] = 'N';
			}
		}
		// Separators inside numbers (1,000.50 · 12:30 · 3/4 · 50%) stay with the number.
		for ( $i = 1; $i < $n - 1; $i++ ) {
			if ( 'N' === $d[ $i ] && in_array( $cps[ $i ], array( 0x2C, 0x2E, 0x3A, 0x2F, 0x2D ), true ) && self::is_digit( $cps[ $i - 1 ] ) && self::is_digit( $cps[ $i + 1 ] ) ) {
				$d[ $i ] = 'L';
			}
		}
		for ( $i = 1; $i < $n; $i++ ) {
			if ( 0x25 === $cps[ $i ] && self::is_digit( $cps[ $i - 1 ] ) ) {
				$d[ $i ] = 'L';
			}
		}
		// Marks take the direction before them; neutrals between equal sides take it, else the paragraph's.
		for ( $i = 0; $i < $n; $i++ ) {
			if ( 'M' === $d[ $i ] ) {
				$d[ $i ] = $i ? $d[ $i - 1 ] : ( $rtl ? 'R' : 'L' );
			}
		}
		$para = $rtl ? 'R' : 'L';
		for ( $i = 0; $i < $n; $i++ ) {
			if ( 'N' !== $d[ $i ] ) {
				continue;
			}
			$j = $i;
			while ( $j < $n && 'N' === $d[ $j ] ) {
				++$j;
			}
			$before = $i > 0 ? $d[ $i - 1 ] : $para;
			$after  = $j < $n ? $d[ $j ] : $para;
			$dir    = $before === $after ? $before : $para;
			for ( $k = $i; $k < $j; $k++ ) {
				$d[ $k ] = $dir;
			}
			$i = $j - 1;
		}
		// Runs.
		$runs = array();
		for ( $i = 0; $i < $n; $i++ ) {
			if ( ! $runs || end( $runs )['d'] !== $d[ $i ] ) {
				$runs[] = array(
					'd' => $d[ $i ],
					'c' => array(),
				);
			}
			$runs[ count( $runs ) - 1 ]['c'][] = $items[ $i ];
		}
		foreach ( $runs as &$r ) {
			if ( 'R' === $r['d'] ) {
				$r['c'] = self::reverse_clusters( $r['c'], $fonts );
			}
		}
		unset( $r );
		if ( $rtl ) {
			$runs = array_reverse( $runs );
		}
		$out = array();
		foreach ( $runs as $r ) {
			foreach ( $r['c'] as $it ) {
				$out[] = $it;
			}
		}
		return $out;
	}

	/** Reverses items but keeps each mark after its letter; mirrors brackets. */
	private static function reverse_clusters( array $items, array $fonts ) {
		$clusters = array();
		foreach ( $items as $it ) {
			// Positioned glyphs (OpenType) keep their own offsets: plain reversal.
			if ( $it['m'] && $clusters && empty( $it['p'] ) ) {
				$clusters[ count( $clusters ) - 1 ][] = $it;
				continue;
			}
			$ch = self::utf8( array( $it['c'] ) );
			if ( isset( self::MIRROR[ $ch ] ) && isset( $fonts[ $it['f'] ] ) ) {
				$m = self::points( self::MIRROR[ $ch ] )[0];
				if ( $fonts[ $it['f'] ]->has( $m ) ) {
					$it['g'] = $fonts[ $it['f'] ]->glyph( $m );
				}
			}
			$clusters[] = array( $it );
		}
		$out = array();
		foreach ( array_reverse( $clusters ) as $cl ) {
			foreach ( $cl as $it ) {
				$out[] = $it;
			}
		}
		return $out;
	}
}
