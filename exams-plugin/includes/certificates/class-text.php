<?php
/**
 * Text for the PDF writer: Arabic letters joined (presentation forms,
 * lam-alef), and a simple right-to-left reordering so Arabic and mixed
 * lines read correctly on a page that only draws left to right.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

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

	private static function transparent( $c ) {
		return ( $c >= 0x064B && $c <= 0x065F ) || 0x0670 === $c || ( $c >= 0x06D6 && $c <= 0x06ED );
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
		return (bool) preg_match( '/\p{L}/u', self::utf8( array( $c ) ) );
	}

	/** Does the text start (first strong letter) right to left? */
	public static function rtl( $s ) {
		foreach ( self::points( $s ) as $c ) {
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
	 * Arabic letters in their joined forms.
	 *
	 * @param int[]    $cps Code points (logical order).
	 * @param callable $has fn( code point ) => bool, glyph in the font.
	 * @return int[]
	 */
	public static function shape( array $cps, callable $has ) {
		$n          = count( $cps );
		$out        = array();
		$joins_next = function ( $i ) use ( $cps, $n ) {
			for ( $j = $i + 1; $j < $n; $j++ ) {
				if ( self::transparent( $cps[ $j ] ) ) {
					continue;
				}
				return isset( self::FORMS[ $cps[ $j ] ] ) && 0x0621 !== $cps[ $j ];
			}
			return false;
		};
		$prev_dual  = false;
		for ( $i = 0; $i < $n; $i++ ) {
			$c = $cps[ $i ];
			if ( self::transparent( $c ) ) {
				$out[] = $c;
				continue;
			}
			if ( ! isset( self::FORMS[ $c ] ) ) {
				$out[]     = $c;
				$prev_dual = false;
				continue;
			}
			$f = self::FORMS[ $c ];
			// Lam followed by an alef: one ligature.
			if ( 0x0644 === $c ) {
				$j = $i + 1;
				while ( $j < $n && self::transparent( $cps[ $j ] ) ) {
					++$j;
				}
				if ( $j < $n && isset( self::LAM_ALEF[ $cps[ $j ] ] ) ) {
					$lig = self::LAM_ALEF[ $cps[ $j ] ][ $prev_dual ? 1 : 0 ];
					if ( $has( $lig ) ) {
						$out[] = $lig;
						for ( $k = $i + 1; $k < $j; $k++ ) {
							$out[] = $cps[ $k ];
						}
						$i         = $j;
						$prev_dual = false;
						continue;
					}
				}
			}
			$dual      = 4 === count( $f );
			$next      = $dual && $joins_next( $i );
			$prev      = $prev_dual && count( $f ) > 1;
			$index     = $prev && $next ? 3 : ( $prev ? 1 : ( $next ? 2 : 0 ) );
			$g         = $f[ $index ];
			$out[]     = $has( $g ) ? $g : $c;
			$prev_dual = $dual;
		}
		return $out;
	}

	/**
	 * Visual order (left to right) of one line.
	 *
	 * @param int[]     $cps Code points (logical order, already shaped).
	 * @param bool|null $rtl Paragraph direction (null: from the first strong letter).
	 * @return int[]
	 */
	public static function visual( array $cps, $rtl = null ) {
		$n = count( $cps );
		if ( ! $n ) {
			return $cps;
		}
		$has_r = false;
		foreach ( $cps as $c ) {
			if ( self::is_r( $c ) ) {
				$has_r = true;
				break;
			}
		}
		if ( null === $rtl ) {
			$rtl = self::rtl( self::utf8( $cps ) );
		}
		if ( ! $has_r && ! $rtl ) {
			return $cps;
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
			$runs[ count( $runs ) - 1 ]['c'][] = $cps[ $i ];
		}
		foreach ( $runs as &$r ) {
			if ( 'R' === $r['d'] ) {
				$r['c'] = self::reverse_clusters( $r['c'] );
			}
		}
		unset( $r );
		if ( $rtl ) {
			$runs = array_reverse( $runs );
		}
		$out = array();
		foreach ( $runs as $r ) {
			foreach ( $r['c'] as $c ) {
				$out[] = $c;
			}
		}
		return $out;
	}

	/** Reverses letters but keeps each mark after its letter; mirrors brackets. */
	private static function reverse_clusters( array $cps ) {
		$clusters = array();
		foreach ( $cps as $c ) {
			if ( self::transparent( $c ) && $clusters ) {
				$clusters[ count( $clusters ) - 1 ][] = $c;
			} else {
				$ch         = self::utf8( array( $c ) );
				$clusters[] = array( isset( self::MIRROR[ $ch ] ) ? self::points( self::MIRROR[ $ch ] )[0] : $c );
			}
		}
		$out = array();
		foreach ( array_reverse( $clusters ) as $cl ) {
			foreach ( $cl as $c ) {
				$out[] = $c;
			}
		}
		return $out;
	}
}
