<?php
/**
 * A TrueType font for the PDF writer: reads the character map, glyph
 * widths and metrics, and makes a subset that keeps only the glyphs used
 * (glyph numbers unchanged, other glyphs left empty), so the PDF stays small.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

defined( 'ABSPATH' ) || exit;

final class Ttf {

	/** @var string Font file bytes. */
	private $data;

	/** @var array<string,array{0:int,1:int}> Table offset and length. */
	private $tables = array();

	/** @var array<int,int> Unicode => glyph. */
	public $cmap = array();

	/** @var int[] Advance widths by glyph, in font units. */
	public $widths = array();

	public $units      = 1000;
	public $ascent     = 800;
	public $descent    = -200;
	public $cap        = 700;
	public $bbox       = array( 0, -200, 1000, 900 );
	public $glyphs     = 0;
	private $long_loca = false;

	/** @var array<string,Ttf> Loaded fonts. */
	private static $cache = array();

	/** A font file, read once per request. */
	public static function load( $file ) {
		if ( ! isset( self::$cache[ $file ] ) ) {
			self::$cache[ $file ] = new self( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled font.
		}
		return self::$cache[ $file ];
	}

	public function __construct( $data ) {
		$this->data = $data;
		$n          = $this->u16( 4 );
		for ( $i = 0; $i < $n; $i++ ) {
			$o                                      = 12 + 16 * $i;
			$this->tables[ substr( $data, $o, 4 ) ] = array( $this->u32( $o + 8 ), $this->u32( $o + 12 ) );
		}
		$head            = $this->tables['head'][0];
		$this->units     = $this->u16( $head + 18 );
		$this->bbox      = array( $this->s16( $head + 36 ), $this->s16( $head + 38 ), $this->s16( $head + 40 ), $this->s16( $head + 42 ) );
		$this->long_loca = 1 === $this->s16( $head + 50 );
		$hhea            = $this->tables['hhea'][0];
		$this->ascent    = $this->s16( $hhea + 4 );
		$this->descent   = $this->s16( $hhea + 6 );
		$metrics         = $this->u16( $hhea + 34 );
		$this->glyphs    = $this->u16( $this->tables['maxp'][0] + 4 );
		$hmtx            = $this->tables['hmtx'][0];
		$last            = 0;
		for ( $g = 0; $g < $this->glyphs; $g++ ) {
			if ( $g < $metrics ) {
				$last = $this->u16( $hmtx + 4 * $g );
			}
			$this->widths[ $g ] = $last;
		}
		if ( isset( $this->tables['OS/2'] ) && $this->tables['OS/2'][1] > 90 ) {
			$this->cap = $this->s16( $this->tables['OS/2'][0] + 88 );
		}
		$this->read_cmap();
	}

	private function u16( $o ) {
		return unpack( 'n', $this->data, $o )[1];
	}

	private function s16( $o ) {
		$v = $this->u16( $o );
		return $v >= 0x8000 ? $v - 0x10000 : $v;
	}

	private function u32( $o ) {
		return unpack( 'N', $this->data, $o )[1];
	}

	/** Unicode to glyph from cmap format 4 (and 12 when present). */
	private function read_cmap() {
		$base = $this->tables['cmap'][0];
		$n    = $this->u16( $base + 2 );
		$f4   = 0;
		$f12  = 0;
		for ( $i = 0; $i < $n; $i++ ) {
			$pid = $this->u16( $base + 4 + 8 * $i );
			$eid = $this->u16( $base + 6 + 8 * $i );
			$off = $base + $this->u32( $base + 8 + 8 * $i );
			$fmt = $this->u16( $off );
			if ( 3 === $pid && 1 === $eid && 4 === $fmt ) {
				$f4 = $off;
			} elseif ( 3 === $pid && 10 === $eid && 12 === $fmt ) {
				$f12 = $off;
			} elseif ( 0 === $pid && 4 === $fmt && ! $f4 ) {
				$f4 = $off;
			}
		}
		if ( $f12 ) {
			$groups = $this->u32( $f12 + 12 );
			for ( $i = 0; $i < $groups; $i++ ) {
				$o     = $f12 + 16 + 12 * $i;
				$start = $this->u32( $o );
				$end   = min( $this->u32( $o + 4 ), $start + 70000 );
				$gid   = $this->u32( $o + 8 );
				for ( $c = $start; $c <= $end; $c++ ) {
					$this->cmap[ $c ] = $gid + $c - $start;
				}
			}
			return;
		}
		if ( ! $f4 ) {
			return;
		}
		$segs   = $this->u16( $f4 + 6 ) / 2;
		$ends   = $f4 + 14;
		$starts = $ends + 2 * $segs + 2;
		$deltas = $starts + 2 * $segs;
		$ranges = $deltas + 2 * $segs;
		for ( $i = 0; $i < $segs; $i++ ) {
			$end   = $this->u16( $ends + 2 * $i );
			$start = $this->u16( $starts + 2 * $i );
			$delta = $this->s16( $deltas + 2 * $i );
			$ro    = $this->u16( $ranges + 2 * $i );
			for ( $c = $start; $c <= $end && 0xFFFF !== $c; $c++ ) {
				if ( 0 === $ro ) {
					$g = ( $c + $delta ) & 0xFFFF;
				} else {
					$p = $ranges + 2 * $i + $ro + 2 * ( $c - $start );
					$g = $this->u16( $p );
					if ( 0 !== $g ) {
						$g = ( $g + $delta ) & 0xFFFF;
					}
				}
				if ( $g ) {
					$this->cmap[ $c ] = $g;
				}
			}
		}
	}

	/** Has the font a glyph for this code point? */
	public function has( $cp ) {
		return isset( $this->cmap[ $cp ] );
	}

	/** Advance width of a code point in 1/1000 em. */
	public function advance( $cp ) {
		$g = $this->cmap[ $cp ] ?? 0;
		return (int) round( ( $this->widths[ $g ] ?? 0 ) * 1000 / $this->units );
	}

	/** Glyph offsets from loca. */
	private function loca() {
		$o   = $this->tables['loca'][0];
		$out = array();
		for ( $g = 0; $g <= $this->glyphs; $g++ ) {
			$out[ $g ] = $this->long_loca ? $this->u32( $o + 4 * $g ) : 2 * $this->u16( $o + 2 * $g );
		}
		return $out;
	}

	/**
	 * The font with only these glyphs drawn (others empty).
	 *
	 * @param int[] $keep Glyph ids.
	 * @return string Font file bytes.
	 */
	public function subset( array $keep ) {
		$loca = $this->loca();
		$glyf = $this->tables['glyf'][0];
		$want = array( 0 => true );
		foreach ( $keep as $g ) {
			$want[ (int) $g ] = true;
		}
		// Composite glyphs need their parts.
		$todo = array_keys( $want );
		while ( $todo ) {
			$g = array_pop( $todo );
			if ( ! isset( $loca[ $g + 1 ] ) || $loca[ $g + 1 ] <= $loca[ $g ] ) {
				continue;
			}
			$p = $glyf + $loca[ $g ];
			if ( $this->s16( $p ) >= 0 ) {
				continue;
			}
			$p += 10;
			do {
				$flags = $this->u16( $p );
				$part  = $this->u16( $p + 2 );
				if ( ! isset( $want[ $part ] ) ) {
					$want[ $part ] = true;
					$todo[]        = $part;
				}
				$p += 4 + ( ( $flags & 1 ) ? 4 : 2 );
				if ( $flags & 8 ) {
					$p += 2;
				} elseif ( $flags & 0x40 ) {
					$p += 4;
				} elseif ( $flags & 0x80 ) {
					$p += 8;
				}
			} while ( $flags & 0x20 );
		}
		$new_glyf = '';
		$new_loca = '';
		for ( $g = 0; $g < $this->glyphs; $g++ ) {
			$new_loca .= pack( 'N', strlen( $new_glyf ) );
			if ( isset( $want[ $g ] ) && $loca[ $g + 1 ] > $loca[ $g ] ) {
				$new_glyf .= substr( $this->data, $glyf + $loca[ $g ], $loca[ $g + 1 ] - $loca[ $g ] );
				$new_glyf .= str_repeat( "\0", ( 4 - strlen( $new_glyf ) % 4 ) % 4 );
			}
		}
		$new_loca .= pack( 'N', strlen( $new_glyf ) );
		$out       = array();
		foreach ( array( 'head', 'hhea', 'maxp', 'hmtx', 'cvt ', 'fpgm', 'prep', 'OS/2', 'post' ) as $t ) {
			if ( isset( $this->tables[ $t ] ) ) {
				$out[ $t ] = substr( $this->data, $this->tables[ $t ][0], $this->tables[ $t ][1] );
			}
		}
		// Long offsets in the new loca; no checksum adjustment (readers do not need it).
		$out['head'] = substr_replace( $out['head'], pack( 'n', 1 ), 50, 2 );
		$out['head'] = substr_replace( $out['head'], "\0\0\0\0", 8, 4 );
		if ( isset( $out['post'] ) ) {
			// Version 3: no glyph names.
			$out['post'] = pack( 'N', 0x00030000 ) . substr( $out['post'], 4, 28 );
		}
		$out['loca'] = $new_loca;
		$out['glyf'] = $new_glyf;
		ksort( $out, SORT_STRING );
		$num  = count( $out );
		$sel  = (int) floor( log( $num, 2 ) );
		$head = pack( 'Nnnnn', 0x00010000, $num, 16 * ( 1 << $sel ), $sel, 16 * $num - 16 * ( 1 << $sel ) );
		$dir  = '';
		$body = '';
		$off  = 12 + 16 * $num;
		foreach ( $out as $tag => $bytes ) {
			$len   = strlen( $bytes );
			$pad   = $bytes . str_repeat( "\0", ( 4 - $len % 4 ) % 4 );
			$dir  .= $tag . pack( 'NNN', self::checksum( $pad ), $off + strlen( $body ), $len );
			$body .= $pad;
		}
		return $head . $dir . $body;
	}

	private static function checksum( $bytes ) {
		$sum = 0;
		foreach ( unpack( 'N*', $bytes ) as $v ) {
			$sum = ( $sum + $v ) & 0xFFFFFFFF;
		}
		return $sum;
	}
}
