<?php
/**
 * A TrueType font for the PDF writer: character map, glyph widths and
 * boxes, line metrics the way browsers read them, the Arabic joining forms
 * and lam-alef ligatures of its GSUB table, and a subset that keeps only the
 * glyphs used (glyph numbers unchanged, others left empty).
 *
 * Started from Yalla Exams' certificate font reader.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Pdf;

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

	public $units   = 1000;
	public $ascent  = 800;
	public $descent = -200;
	public $cap     = 700;
	public $xheight = 500;
	public $bbox    = array( 0, -200, 1000, 900 );
	public $glyphs  = 0;

	/** @var int Line ascent and descent (positive) a browser uses, font units. */
	public $line_ascent  = 800;
	public $line_descent = 200;

	/** @var string PostScript-safe name. */
	public $name = 'Font';

	private $long_loca = false;

	/** @var array<int,int>|null Glyph offsets. */
	private $loca_cache = null;

	/** @var array<string,array>|null GSUB maps: feature tag => [ single => [g=>g], liga => [first=>[[comps],lig]] ]. */
	private $gsub = null;

	/** @var Otl|false|null The font's OpenType layout (false: none). */
	private $otl = null;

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
		$this->line_ascent  = $this->ascent;
		$this->line_descent = -$this->descent;
		if ( isset( $this->tables['OS/2'] ) ) {
			$os2 = $this->tables['OS/2'][0];
			$sel = $this->u16( $os2 + 62 );
			$ta  = $this->s16( $os2 + 68 );
			$td  = $this->s16( $os2 + 70 );
			if ( $this->tables['OS/2'][1] > 90 ) {
				$this->xheight = $this->s16( $os2 + 86 );
				$this->cap     = $this->s16( $os2 + 88 );
			}
			// Browsers use the typographic metrics when the font asks for them (USE_TYPO_METRICS).
			if ( ( $sel & 0x80 ) || ( 0 === $this->ascent && 0 === $this->descent ) ) {
				$this->line_ascent  = $ta;
				$this->line_descent = -$td;
			}
		}
		$this->name = $this->ps_name();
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

	/** The PostScript name (name id 6), letters and digits only. */
	private function ps_name() {
		if ( ! isset( $this->tables['name'] ) ) {
			return 'Font';
		}
		$base  = $this->tables['name'][0];
		$count = $this->u16( $base + 2 );
		$store = $base + $this->u16( $base + 4 );
		for ( $i = 0; $i < $count; $i++ ) {
			$r = $base + 6 + 12 * $i;
			if ( 6 !== $this->u16( $r + 6 ) ) {
				continue;
			}
			$raw = substr( $this->data, $store + $this->u16( $r + 10 ), $this->u16( $r + 8 ) );
			if ( 3 === $this->u16( $r ) ) {
				$raw = (string) mb_convert_encoding( $raw, 'UTF-8', 'UTF-16BE' );
			}
			$raw = preg_replace( '/[^A-Za-z0-9-]/', '', $raw );
			if ( '' !== $raw ) {
				return $raw;
			}
		}
		return 'Font';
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

	/**
	 * The font's OpenType layout tables (GSUB, GPOS, GDEF), or null when it has none.
	 *
	 * @return Otl|null
	 */
	public function otl() {
		if ( null === $this->otl ) {
			$this->otl = isset( $this->tables['GSUB'] ) || isset( $this->tables['GPOS'] ) ? new Otl( $this->data, $this->tables ) : false;
		}
		return $this->otl ? $this->otl : null;
	}

	/** Has the font a glyph for this code point? */
	public function has( $cp ) {
		return isset( $this->cmap[ $cp ] );
	}

	/** Glyph of a code point (0 when missing). */
	public function glyph( $cp ) {
		return $this->cmap[ $cp ] ?? 0;
	}

	/** Advance width of a code point in 1/1000 em. */
	public function advance( $cp ) {
		return $this->gadvance( $this->cmap[ $cp ] ?? 0 );
	}

	/** Advance width of a glyph in 1/1000 em. */
	public function gadvance( $g ) {
		return ( $this->widths[ $g ] ?? 0 ) * 1000 / $this->units;
	}

	/** Glyph box [xMin, yMin, xMax, yMax] in 1/1000 em (zeros for an empty glyph). */
	public function gbox( $g ) {
		$loca = $this->loca();
		if ( ! isset( $loca[ $g + 1 ] ) || $loca[ $g + 1 ] <= $loca[ $g ] ) {
			return array( 0, 0, 0, 0 );
		}
		$p = $this->tables['glyf'][0] + $loca[ $g ];
		$k = 1000 / $this->units;
		return array( $this->s16( $p + 2 ) * $k, $this->s16( $p + 4 ) * $k, $this->s16( $p + 6 ) * $k, $this->s16( $p + 8 ) * $k );
	}

	/* ------------------------------------------------------------------ GSUB */

	/**
	 * A GSUB feature of the Arabic script (or the default script).
	 *
	 * @param string $tag Feature: isol, init, medi, fina, rlig.
	 * @return array{single:array<int,int>,liga:array<int,array>}
	 */
	public function feature( $tag ) {
		if ( null === $this->gsub ) {
			$this->gsub = $this->read_gsub();
		}
		return $this->gsub[ $tag ] ?? array(
			'single' => array(),
			'liga'   => array(),
		);
	}

	/** Does the font have this GSUB feature? */
	public function has_feature( $tag ) {
		$f = $this->feature( $tag );
		return $f['single'] || $f['liga'];
	}

	private function read_gsub() {
		$out = array();
		if ( ! isset( $this->tables['GSUB'] ) ) {
			return $out;
		}
		$g        = $this->tables['GSUB'][0];
		$scripts  = $g + $this->u16( $g + 4 );
		$features = $g + $this->u16( $g + 6 );
		$lookups  = $g + $this->u16( $g + 8 );
		// The Arabic script's default language, else the default script's.
		$langsys = 0;
		$found   = array();
		for ( $i = 0, $n = $this->u16( $scripts ); $i < $n; $i++ ) {
			$found[ substr( $this->data, $scripts + 2 + 6 * $i, 4 ) ] = $scripts + $this->u16( $scripts + 6 + 6 * $i );
		}
		foreach ( array( 'arab', 'DFLT', 'latn' ) as $tag ) {
			if ( isset( $found[ $tag ] ) && $this->u16( $found[ $tag ] ) ) {
				$langsys = $found[ $tag ] + $this->u16( $found[ $tag ] );
				break;
			}
		}
		if ( ! $langsys ) {
			return $out;
		}
		$idx = array();
		$req = $this->u16( $langsys + 2 );
		if ( 0xFFFF !== $req ) {
			$idx[] = $req;
		}
		for ( $i = 0, $n = $this->u16( $langsys + 4 ); $i < $n; $i++ ) {
			$idx[] = $this->u16( $langsys + 6 + 2 * $i );
		}
		$want = array( 'isol', 'init', 'medi', 'fina', 'rlig' );
		foreach ( $idx as $fi ) {
			$rec = $features + 2 + 6 * $fi;
			$tag = substr( $this->data, $rec, 4 );
			if ( ! in_array( $tag, $want, true ) ) {
				continue;
			}
			$ft = $features + $this->u16( $rec + 4 );
			if ( ! isset( $out[ $tag ] ) ) {
				$out[ $tag ] = array(
					'single' => array(),
					'liga'   => array(),
				);
			}
			for ( $j = 0, $m = $this->u16( $ft + 2 ); $j < $m; $j++ ) {
				$this->read_lookup( $lookups + $this->u16( $lookups + 2 + 2 * $this->u16( $ft + 4 + 2 * $j ) ), $out[ $tag ] );
			}
		}
		return $out;
	}

	private function read_lookup( $lk, array &$into ) {
		$type = $this->u16( $lk );
		for ( $s = 0, $n = $this->u16( $lk + 4 ); $s < $n; $s++ ) {
			$st = $lk + $this->u16( $lk + 6 + 2 * $s );
			$t  = $type;
			if ( 7 === $t ) {
				$t   = $this->u16( $st + 2 );
				$st += $this->u32( $st + 4 );
			}
			if ( 1 === $t ) {
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				$fmt = $this->u16( $st );
				foreach ( $cov as $i => $gl ) {
					if ( isset( $into['single'][ $gl ] ) ) {
						continue;
					}
					$into['single'][ $gl ] = 1 === $fmt ? ( $gl + $this->s16( $st + 4 ) ) & 0xFFFF : $this->u16( $st + 6 + 2 * $i );
				}
			} elseif ( 4 === $t ) {
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				foreach ( $cov as $i => $first ) {
					$set = $st + $this->u16( $st + 6 + 2 * $i );
					for ( $l = 0, $ln = $this->u16( $set ); $l < $ln; $l++ ) {
						$lig   = $set + $this->u16( $set + 2 + 2 * $l );
						$comps = array();
						for ( $c = 1, $cn = $this->u16( $lig + 2 ); $c < $cn; $c++ ) {
							$comps[] = $this->u16( $lig + 2 + 2 * $c );
						}
						$into['liga'][ $first ][] = array( $comps, $this->u16( $lig ) );
					}
				}
			}
		}
	}

	/** Coverage table: index => glyph. */
	private function coverage( $o ) {
		$out = array();
		if ( 1 === $this->u16( $o ) ) {
			for ( $i = 0, $n = $this->u16( $o + 2 ); $i < $n; $i++ ) {
				$out[] = $this->u16( $o + 4 + 2 * $i );
			}
			return $out;
		}
		for ( $i = 0, $n = $this->u16( $o + 2 ); $i < $n; $i++ ) {
			$r     = $o + 4 + 6 * $i;
			$start = $this->u16( $r );
			$end   = $this->u16( $r + 2 );
			$ci    = $this->u16( $r + 4 );
			for ( $gl = $start; $gl <= $end; $gl++ ) {
				$out[ $ci + $gl - $start ] = $gl;
			}
		}
		return $out;
	}

	/* ---------------------------------------------------------------- subset */

	/** Glyph offsets from loca. */
	private function loca() {
		if ( null !== $this->loca_cache ) {
			return $this->loca_cache;
		}
		$o   = $this->tables['loca'][0];
		$out = array();
		if ( $this->long_loca ) {
			$out = array_values( unpack( 'N' . ( $this->glyphs + 1 ), $this->data, $o ) );
		} else {
			foreach ( array_values( unpack( 'n' . ( $this->glyphs + 1 ), $this->data, $o ) ) as $v ) {
				$out[] = 2 * $v;
			}
		}
		$this->loca_cache = $out;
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
