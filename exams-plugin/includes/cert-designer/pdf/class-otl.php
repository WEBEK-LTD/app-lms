<?php
/**
 * OpenType layout for the PDF: applies a font's GSUB and GPOS lookups to a
 * run of glyphs the way browsers do (HarfBuzz's order of stages and
 * features), so letters join, required ligatures and contextual forms
 * appear, and marks and cursive letters sit where the browser puts them.
 *
 * Features applied are a browser's defaults: ccmp, locl, Arabic forms
 * (isol, fina, medi, init), rlig, rclt, calt, liga, clig, mset (GSUB;
 * liga and clig off with letter spacing, as browsers do); kern, curs, mark,
 * mkmk, abvm, blwm, dist (GPOS).
 *
 * Lookup types: GSUB 1, 2, 4, 5, 6, 7; GPOS 1, 2, 3, 4, 5, 6, 9.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Pdf;

defined( 'ABSPATH' ) || exit;

final class Otl {

	/** Joining-form features: applied only to letters in that form. */
	const FORMS = array( 'isol', 'fina', 'medi', 'init' );

	/** GSUB stages for Arabic text (each stage's lookups run in lookup order). */
	const ARAB = array( array( 'rvrn' ), array( 'ccmp', 'locl' ), array( 'isol' ), array( 'fina' ), array( 'medi' ), array( 'init' ), array( 'rlig' ), array( 'rclt', 'calt' ), array( 'mset', 'rtla', 'liga', 'clig', 'abvm', 'blwm', 'mark', 'mkmk', 'curs', 'dist', 'kern' ) );

	/** GSUB stages for other text. */
	const LATN = array( array( 'rvrn' ), array( 'ltra', 'ccmp', 'locl', 'rlig', 'rclt', 'calt', 'liga', 'clig', 'abvm', 'blwm', 'mark', 'mkmk', 'curs', 'dist', 'kern' ) );

	/** GPOS features. */
	const POS = array( 'abvm', 'blwm', 'curs', 'dist', 'kern', 'mark', 'mkmk' );

	/** @var string Font bytes. */
	private $d;

	/** @var array Table offsets. */
	private $t;

	/** @var array Cached coverage tables: offset => [ glyph => index ]. */
	private $cov = array();

	/** @var array Cached class definitions: offset => [ glyph => class ]. */
	private $cls = array();

	/** @var array|null GDEF: class, mark attachment class, mark sets. */
	private $gdef = null;

	/** @var array Cached feature lookups: table/script/tag => int[]. */
	private $feat = array();

	/** @var array Cached lookups: table/index => [ type, flag, set, subs ]. */
	private $lk = array();

	/** @var array The run being shaped. */
	private $buf = array();

	/** @var array Positions of the run. */
	private $pos = array();

	/** @var bool Right to left. */
	private $rtl = false;

	/** @var int Ligature ids. */
	private $lig_id = 0;

	/** @var int Nesting depth of contextual lookups. */
	private $depth = 0;

	public function __construct( $data, array $tables ) {
		$this->d = $data;
		$this->t = $tables;
	}

	private function u16( $o ) {
		return unpack( 'n', $this->d, $o )[1];
	}

	private function s16( $o ) {
		$v = unpack( 'n', $this->d, $o )[1];
		return $v >= 0x8000 ? $v - 0x10000 : $v;
	}

	private function u32( $o ) {
		return unpack( 'N', $this->d, $o )[1];
	}

	/* ------------------------------------------------------------ reading */

	/** Coverage table: glyph => coverage index. */
	private function coverage( $o ) {
		if ( isset( $this->cov[ $o ] ) ) {
			return $this->cov[ $o ];
		}
		$out = array();
		$n   = $this->u16( $o + 2 );
		if ( 1 === $this->u16( $o ) ) {
			$v   = $n ? array_values( unpack( 'n' . $n, $this->d, $o + 4 ) ) : array();
			$out = array_flip( $v );
		} else {
			for ( $i = 0; $i < $n; $i++ ) {
				$r  = $o + 4 + 6 * $i;
				$a  = $this->u16( $r );
				$b  = $this->u16( $r + 2 );
				$ci = $this->u16( $r + 4 );
				for ( $g = $a; $g <= $b; $g++ ) {
					$out[ $g ] = $ci + $g - $a;
				}
			}
		}
		$this->cov[ $o ] = $out;
		return $out;
	}

	/** Class definition table: glyph => class (missing: 0). */
	private function classdef( $o ) {
		if ( isset( $this->cls[ $o ] ) ) {
			return $this->cls[ $o ];
		}
		$out = array();
		if ( $o ) {
			if ( 1 === $this->u16( $o ) ) {
				$start = $this->u16( $o + 2 );
				$n     = $this->u16( $o + 4 );
				for ( $i = 0; $i < $n; $i++ ) {
					$c = $this->u16( $o + 6 + 2 * $i );
					if ( $c ) {
						$out[ $start + $i ] = $c;
					}
				}
			} else {
				$n = $this->u16( $o + 2 );
				for ( $i = 0; $i < $n; $i++ ) {
					$r = $o + 4 + 6 * $i;
					$c = $this->u16( $r + 4 );
					for ( $g = $this->u16( $r ), $e = $this->u16( $r + 2 ); $g <= $e; $g++ ) {
						$out[ $g ] = $c;
					}
				}
			}
		}
		$this->cls[ $o ] = $out;
		return $out;
	}

	private function gdef() {
		if ( null !== $this->gdef ) {
			return $this->gdef;
		}
		$g = array(
			'has'   => false,
			'class' => array(),
			'mac'   => array(),
			'sets'  => array(),
		);
		if ( isset( $this->t['GDEF'] ) ) {
			$o          = $this->t['GDEF'][0];
			$minor      = $this->u16( $o + 2 );
			$g['has']   = true;
			$co         = $this->u16( $o + 4 );
			$g['class'] = $co ? $this->classdef( $o + $co ) : array();
			$mo         = $this->u16( $o + 10 );
			$g['mac']   = $mo ? $this->classdef( $o + $mo ) : array();
			if ( $minor >= 2 && $this->t['GDEF'][1] >= 14 ) {
				$so = $this->u16( $o + 12 );
				if ( $so ) {
					for ( $i = 0, $n = $this->u16( $o + $so + 2 ); $i < $n; $i++ ) {
						$g['sets'][ $i ] = $this->coverage( $o + $so + $this->u32( $o + $so + 4 + 4 * $i ) );
					}
				}
			}
		}
		$this->gdef = $g;
		return $g;
	}

	/**
	 * Lookup indexes of a feature for a script's default language.
	 *
	 * @param string $table  GSUB or GPOS.
	 * @param string $script Script tag.
	 * @param string $tag    Feature tag.
	 * @return int[]
	 */
	private function feature( $table, $script, $tag ) {
		$key = $table . $script;
		if ( ! isset( $this->feat[ $key ] ) ) {
			$this->feat[ $key ] = $this->read_features( $table, $script );
		}
		return $this->feat[ $key ][ $tag ] ?? array();
	}

	private function read_features( $table, $script ) {
		$out = array();
		if ( ! isset( $this->t[ $table ] ) ) {
			return $out;
		}
		$g        = $this->t[ $table ][0];
		$scripts  = $g + $this->u16( $g + 4 );
		$features = $g + $this->u16( $g + 6 );
		$found    = array();
		for ( $i = 0, $n = $this->u16( $scripts ); $i < $n; $i++ ) {
			$found[ substr( $this->d, $scripts + 2 + 6 * $i, 4 ) ] = $scripts + $this->u16( $scripts + 6 + 6 * $i );
		}
		$langsys = 0;
		foreach ( array( $script, 'DFLT', 'dflt', 'latn' ) as $s ) {
			if ( isset( $found[ $s ] ) && $this->u16( $found[ $s ] ) ) {
				$langsys = $found[ $s ] + $this->u16( $found[ $s ] );
				break;
			}
		}
		if ( ! $langsys ) {
			return $out;
		}
		$idx = array();
		for ( $i = 0, $n = $this->u16( $langsys + 4 ); $i < $n; $i++ ) {
			$idx[] = $this->u16( $langsys + 6 + 2 * $i );
		}
		foreach ( $idx as $fi ) {
			$rec = $features + 2 + 6 * $fi;
			$tag = substr( $this->d, $rec, 4 );
			$ft  = $features + $this->u16( $rec + 4 );
			for ( $j = 0, $m = $this->u16( $ft + 2 ); $j < $m; $j++ ) {
				$out[ $tag ][] = $this->u16( $ft + 4 + 2 * $j );
			}
		}
		return $out;
	}

	/** A lookup: [ type, flag, set, subtable offsets ]. */
	private function lookup( $table, $i ) {
		$key = $table . $i;
		if ( isset( $this->lk[ $key ] ) ) {
			return $this->lk[ $key ];
		}
		$g    = $this->t[ $table ][0];
		$list = $g + $this->u16( $g + 8 );
		$l    = null;
		if ( $i < $this->u16( $list ) ) {
			$o    = $list + $this->u16( $list + 2 + 2 * $i );
			$type = $this->u16( $o );
			$flag = $this->u16( $o + 2 );
			$n    = $this->u16( $o + 4 );
			$subs = array();
			$ext  = 'GSUB' === $table ? 7 : 9;
			for ( $s = 0; $s < $n; $s++ ) {
				$st = $o + $this->u16( $o + 6 + 2 * $s );
				if ( $ext === $type ) {
					$t2     = $this->u16( $st + 2 );
					$subs[] = array( $t2, $st + $this->u32( $st + 4 ) );
				} else {
					$subs[] = array( $type, $st );
				}
			}
			$l = array(
				'flag' => $flag,
				'set'  => ( $flag & 0x10 ) ? $this->u16( $o + 6 + 2 * $n ) : -1,
				'subs' => $subs,
			);
		}
		$this->lk[ $key ] = $l;
		return $l;
	}

	/** Has the font Arabic joining forms in GSUB? */
	public function has_forms() {
		foreach ( self::FORMS as $f ) {
			if ( $this->feature( 'GSUB', 'arab', $f ) ) {
				return true;
			}
		}
		return false;
	}

	/* ------------------------------------------------------------ shaping */

	/**
	 * Shapes a run.
	 *
	 * @param array[] $glyphs Logical order: g (glyph), u (code points), form ('' or isol|fina|medi|init), m (mark when the font has no GDEF).
	 * @param bool    $arabic Arabic script (else Latin / default).
	 * @param bool    $rtl    Right to left.
	 * @param int[]   $widths Advance widths by glyph (font units).
	 * @param bool    $liga   Common ligatures (off when letters are spaced).
	 * @return array[] Logical order: g, u, ax (advance), dx, dy (offsets, y up), m (mark), all in font units.
	 */
	public function shape( array $glyphs, $arabic, $rtl, array $widths, $liga = true ) {
		$this->rtl    = (bool) $rtl;
		$this->buf    = array();
		$this->lig_id = 0;
		foreach ( $glyphs as $gl ) {
			$this->buf[] = array(
				'g'    => (int) $gl['g'],
				'u'    => $gl['u'],
				'form' => (string) ( $gl['form'] ?? '' ),
				'm0'   => ! empty( $gl['m'] ),
				'lid'  => 0,
				'lc'   => 0,
				'nc'   => 0,
			);
		}
		$script = $arabic ? 'arab' : 'latn';
		if ( isset( $this->t['GSUB'] ) ) {
			$done = array();
			foreach ( $arabic ? self::ARAB : self::LATN as $stage ) {
				$lookups = array();
				foreach ( $stage as $tag ) {
					if ( isset( $done[ $tag ] ) || ( ! $liga && in_array( $tag, array( 'liga', 'clig' ), true ) ) ) {
						continue;
					}
					$done[ $tag ] = true;
					$masked       = in_array( $tag, self::FORMS, true );
					foreach ( $this->feature( 'GSUB', $script, $tag ) as $li ) {
						$lookups[ $li ][] = $masked ? $tag : '*';
					}
				}
				ksort( $lookups );
				foreach ( $lookups as $li => $tags ) {
					$this->apply_gsub( $li, in_array( '*', $tags, true ) ? null : $tags );
				}
			}
		}
		$this->pos = array();
		foreach ( $this->buf as $b ) {
			$this->pos[] = array(
				'ax'    => $widths[ $b['g'] ] ?? 0,
				'dx'    => 0,
				'dy'    => 0,
				'chain' => 0,
				'type'  => 0,
			);
		}
		if ( isset( $this->t['GPOS'] ) ) {
			$lookups = array();
			foreach ( self::POS as $tag ) {
				foreach ( $this->feature( 'GPOS', $script, $tag ) as $li ) {
					$lookups[ $li ] = true;
				}
			}
			ksort( $lookups );
			foreach ( array_keys( $lookups ) as $li ) {
				$this->apply_gpos( $li );
			}
		}
		$n = count( $this->buf );
		for ( $i = 0; $i < $n; $i++ ) {
			if ( $this->is_mark( $i ) ) {
				$this->pos[ $i ]['ax'] = 0;
			}
		}
		for ( $i = 0; $i < $n; $i++ ) {
			$this->propagate( $i, 0 );
		}
		$out = array();
		foreach ( $this->buf as $i => $b ) {
			$out[] = array(
				'g'  => $b['g'],
				'u'  => $b['u'],
				'ax' => $this->pos[ $i ]['ax'],
				'dx' => $this->pos[ $i ]['dx'],
				'dy' => $this->pos[ $i ]['dy'],
				'm'  => $this->is_mark( $i ),
			);
		}
		return $out;
	}

	/** GDEF class of a buffer glyph: 1 base, 2 ligature, 3 mark, 4 component. */
	private function gclass( $i ) {
		$gd = $this->gdef();
		if ( $gd['has'] ) {
			return $gd['class'][ $this->buf[ $i ]['g'] ] ?? 0;
		}
		return $this->buf[ $i ]['m0'] ? 3 : 1;
	}

	private function is_mark( $i ) {
		return 3 === $this->gclass( $i );
	}

	/** Does a lookup skip this glyph (its lookup flag)? */
	private function skip( $i, array $l ) {
		$f = $l['flag'];
		$c = $this->gclass( $i );
		if ( ( 1 === $c && ( $f & 2 ) ) || ( 2 === $c && ( $f & 4 ) ) || ( 3 === $c && ( $f & 8 ) ) ) {
			return true;
		}
		if ( 3 === $c ) {
			$gd = $this->gdef();
			$g  = $this->buf[ $i ]['g'];
			if ( $f & 0x10 ) {
				return ! isset( $gd['sets'][ $l['set'] ][ $g ] );
			}
			if ( $f & 0xFF00 ) {
				return ( $gd['mac'][ $g ] ?? 0 ) !== ( $f >> 8 );
			}
		}
		return false;
	}

	/** The next (step 1) or previous (step -1) glyph the lookup doesn't skip, or -1. */
	private function next( $i, $step, array $l ) {
		$n = count( $this->buf );
		for ( $j = $i + $step; $j >= 0 && $j < $n; $j += $step ) {
			if ( ! $this->skip( $j, $l ) ) {
				return $j;
			}
		}
		return -1;
	}

	/* --------------------------------------------------------------- GSUB */

	private function apply_gsub( $li, $forms ) {
		$l = $this->lookup( 'GSUB', $li );
		if ( ! $l ) {
			return;
		}
		$i = 0;
		while ( $i < count( $this->buf ) ) { // phpcs:ignore Squiz.PHP.DisallowSizeFunctionsInLoops.Found -- lookups change the buffer's length.
			if ( ( null === $forms || in_array( $this->buf[ $i ]['form'], $forms, true ) ) && ! $this->skip( $i, $l ) ) {
				$r = $this->sub_at( $l, $i );
				if ( false !== $r ) {
					$i = max( $r, $i + 1 );
					continue;
				}
			}
			++$i;
		}
	}

	/** Applies a GSUB lookup's first matching subtable at a position: the next position, or false. */
	private function sub_at( array $l, $i ) {
		foreach ( $l['subs'] as $s ) {
			$r = $this->sub_one( $s[0], $s[1], $l, $i );
			if ( false !== $r ) {
				return $r;
			}
		}
		return false;
	}

	private function sub_one( $type, $st, array $l, $i ) {
		$g = $this->buf[ $i ]['g'];
		switch ( $type ) {
			case 1:
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				if ( ! isset( $cov[ $g ] ) ) {
					return false;
				}
				$this->buf[ $i ]['g'] = 1 === $this->u16( $st ) ? ( $g + $this->s16( $st + 4 ) ) & 0xFFFF : $this->u16( $st + 6 + 2 * $cov[ $g ] );
				return $i + 1;
			case 2:
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				if ( ! isset( $cov[ $g ] ) ) {
					return false;
				}
				$seq = $st + $this->u16( $st + 6 + 2 * $cov[ $g ] );
				$n   = $this->u16( $seq );
				$new = array();
				for ( $k = 0; $k < $n; $k++ ) {
					$b      = $this->buf[ $i ];
					$b['g'] = $this->u16( $seq + 2 + 2 * $k );
					if ( $k > 0 ) {
						$b['u'] = array();
					}
					$new[] = $b;
				}
				array_splice( $this->buf, $i, 1, $new );
				return $i + max( 1, $n );
			case 4:
				return $this->ligature( $st, $l, $i );
			case 5:
				return $this->context( $st, $l, $i, false, 'GSUB' );
			case 6:
				return $this->context( $st, $l, $i, true, 'GSUB' );
		}
		return false;
	}

	private function ligature( $st, array $l, $i ) {
		$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
		$g   = $this->buf[ $i ]['g'];
		if ( ! isset( $cov[ $g ] ) ) {
			return false;
		}
		$set = $st + $this->u16( $st + 6 + 2 * $cov[ $g ] );
		for ( $k = 0, $n = $this->u16( $set ); $k < $n; $k++ ) {
			$lig   = $set + $this->u16( $set + 2 + 2 * $k );
			$count = $this->u16( $lig + 2 );
			$pos   = array( $i );
			$j     = $i;
			$ok    = true;
			for ( $c = 1; $c < $count; $c++ ) {
				$j = $this->next( $j, 1, $l );
				if ( $j < 0 || $this->buf[ $j ]['g'] !== $this->u16( $lig + 2 + 2 * $c ) ) {
					$ok = false;
					break;
				}
				$pos[] = $j;
			}
			if ( ! $ok ) {
				continue;
			}
			$id = ++$this->lig_id;
			$u  = array();
			foreach ( $pos as $p ) {
				$u = array_merge( $u, $this->buf[ $p ]['u'] );
			}
			// Marks between the components stay, attached to their component.
			$comp = 1;
			$last = end( $pos );
			for ( $p = $i + 1; $p <= $last; $p++ ) {
				if ( in_array( $p, $pos, true ) ) {
					++$comp;
				} else {
					$this->buf[ $p ]['lid'] = $id;
					$this->buf[ $p ]['lc']  = $comp;
				}
			}
			$this->buf[ $i ]['g']   = $this->u16( $lig );
			$this->buf[ $i ]['u']   = $u;
			$this->buf[ $i ]['lid'] = $id;
			$this->buf[ $i ]['nc']  = $count;
			foreach ( array_reverse( array_slice( $pos, 1 ) ) as $p ) {
				array_splice( $this->buf, $p, 1 );
			}
			return $i + 1;
		}
		return false;
	}

	/**
	 * Contextual and chained contextual lookups (GSUB 5, 6; GPOS 7, 8), formats 1–3.
	 *
	 * @return int|false Position after the matched input, or false.
	 */
	private function context( $st, array $l, $i, $chain, $table ) {
		$fmt = $this->u16( $st );
		$g   = $this->buf[ $i ]['g'];
		if ( 3 === $fmt ) {
			$p  = $st + 2;
			$bt = array();
			$la = array();
			if ( $chain ) {
				$n = $this->u16( $p );
				for ( $k = 0; $k < $n; $k++ ) {
					$bt[] = array( 'c', $st + $this->u16( $p + 2 + 2 * $k ) );
				}
				$p += 2 + 2 * $n;
				$n  = $this->u16( $p );
				$in = array();
				for ( $k = 0; $k < $n; $k++ ) {
					$in[] = array( 'c', $st + $this->u16( $p + 2 + 2 * $k ) );
				}
				$p += 2 + 2 * $n;
				$n  = $this->u16( $p );
				for ( $k = 0; $k < $n; $k++ ) {
					$la[] = array( 'c', $st + $this->u16( $p + 2 + 2 * $k ) );
				}
				$p  += 2 + 2 * $n;
				$rn  = $this->u16( $p );
				$rec = $p + 2;
			} else {
				$n  = $this->u16( $p );
				$rn = $this->u16( $p + 2 );
				$in = array();
				for ( $k = 0; $k < $n; $k++ ) {
					$in[] = array( 'c', $st + $this->u16( $p + 4 + 2 * $k ) );
				}
				$rec = $p + 4 + 2 * $n;
			}
			if ( ! $in || ! isset( $this->coverage( $in[0][1] )[ $g ] ) ) {
				return false;
			}
			return $this->rule( $l, $i, $bt, array_slice( $in, 1 ), $la, $rec, $rn, $table );
		}
		$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
		if ( ! isset( $cov[ $g ] ) ) {
			return false;
		}
		$cd = array( 0, 0, 0 );
		if ( 1 === $fmt ) {
			$set_i = $cov[ $g ];
			$nsets = $this->u16( $st + 4 );
			$sets  = $st + 6;
		} else {
			if ( $chain ) {
				$cd    = array( $this->u16( $st + 4 ), $this->u16( $st + 6 ), $this->u16( $st + 8 ) );
				$cd    = array_map(
					function ( $o ) use ( $st ) {
						return $o ? $st + $o : 0;
					},
					$cd
				);
				$nsets = $this->u16( $st + 10 );
				$sets  = $st + 12;
			} else {
				$o     = $this->u16( $st + 4 );
				$cd    = array( 0, $o ? $st + $o : 0, 0 );
				$nsets = $this->u16( $st + 6 );
				$sets  = $st + 8;
			}
			$set_i = $this->classdef( $cd[1] )[ $g ] ?? 0;
		}
		if ( $set_i >= $nsets ) {
			return false;
		}
		$so = $this->u16( $sets + 2 * $set_i );
		if ( ! $so ) {
			return false;
		}
		$set  = $st + $so;
		$kind = 1 === $fmt ? 'g' : 'k';
		for ( $r = 0, $rn = $this->u16( $set ); $r < $rn; $r++ ) {
			$p  = $set + $this->u16( $set + 2 + 2 * $r );
			$bt = array();
			$la = array();
			$in = array();
			if ( $chain ) {
				$n = $this->u16( $p );
				for ( $k = 0; $k < $n; $k++ ) {
					$bt[] = array( $kind, $this->u16( $p + 2 + 2 * $k ), $cd[0] );
				}
				$p += 2 + 2 * $n;
				$n  = $this->u16( $p );
				for ( $k = 1; $k < $n; $k++ ) {
					$in[] = array( $kind, $this->u16( $p + 2 * $k ), $cd[1] );
				}
				$p += 2 * max( 1, $n );
				$n  = $this->u16( $p );
				for ( $k = 0; $k < $n; $k++ ) {
					$la[] = array( $kind, $this->u16( $p + 2 + 2 * $k ), $cd[2] );
				}
				$p  += 2 + 2 * $n;
				$cnt = $this->u16( $p );
				$rec = $p + 2;
			} else {
				$n   = $this->u16( $p );
				$cnt = $this->u16( $p + 2 );
				for ( $k = 1; $k < $n; $k++ ) {
					$in[] = array( $kind, $this->u16( $p + 2 + 2 * $k ), $cd[1] );
				}
				$rec = $p + 2 + 2 * max( 1, $n );
			}
			$res = $this->rule( $l, $i, $bt, $in, $la, $rec, $cnt, $table );
			if ( false !== $res ) {
				return $res;
			}
		}
		return false;
	}

	/** Does a buffer glyph match a rule item (glyph, class or coverage)? */
	private function matches( $j, array $m ) {
		$g = $this->buf[ $j ]['g'];
		if ( 'g' === $m[0] ) {
			return $g === $m[1];
		}
		if ( 'k' === $m[0] ) {
			return ( $this->classdef( $m[2] )[ $g ] ?? 0 ) === $m[1];
		}
		return isset( $this->coverage( $m[1] )[ $g ] );
	}

	/** Matches one rule at a position and applies its nested lookups. */
	private function rule( array $l, $i, array $bt, array $in, array $la, $rec, $cnt, $table ) {
		$pos = array( $i );
		$j   = $i;
		foreach ( $in as $m ) {
			$j = $this->next( $j, 1, $l );
			if ( $j < 0 || ! $this->matches( $j, $m ) ) {
				return false;
			}
			$pos[] = $j;
		}
		$k = $i;
		foreach ( $bt as $m ) {
			$k = $this->next( $k, -1, $l );
			if ( $k < 0 || ! $this->matches( $k, $m ) ) {
				return false;
			}
		}
		$k = $j;
		foreach ( $la as $m ) {
			$k = $this->next( $k, 1, $l );
			if ( $k < 0 || ! $this->matches( $k, $m ) ) {
				return false;
			}
		}
		if ( $this->depth > 8 ) {
			return end( $pos ) + 1;
		}
		++$this->depth;
		for ( $r = 0; $r < $cnt; $r++ ) {
			$seq = $this->u16( $rec + 4 * $r );
			$li  = $this->u16( $rec + 4 * $r + 2 );
			if ( ! isset( $pos[ $seq ] ) ) {
				continue;
			}
			$nl = $this->lookup( $table, $li );
			if ( ! $nl ) {
				continue;
			}
			$before = count( $this->buf );
			if ( 'GSUB' === $table ) {
				$this->sub_at( $nl, $pos[ $seq ] );
			} else {
				$this->pos_at( $nl, $pos[ $seq ] );
			}
			$delta = count( $this->buf ) - $before;
			if ( $delta ) {
				$at = $pos[ $seq ];
				foreach ( $pos as $q => $v ) {
					if ( $q > $seq ) {
						$pos[ $q ] = max( $at + 1, $v + $delta );
					}
				}
				if ( $delta > 0 ) {
					// A multiple substitution: the new glyphs come right after.
					$extra = range( $at + 1, $at + $delta );
					array_splice( $pos, $seq + 1, 0, $extra );
				}
			}
		}
		--$this->depth;
		return min( count( $this->buf ), end( $pos ) + 1 );
	}

	/* --------------------------------------------------------------- GPOS */

	private function apply_gpos( $li ) {
		$l = $this->lookup( 'GPOS', $li );
		if ( ! $l ) {
			return;
		}
		$n = count( $this->buf );
		for ( $i = 0; $i < $n; $i++ ) {
			if ( ! $this->skip( $i, $l ) ) {
				$this->pos_at( $l, $i );
			}
		}
	}

	private function pos_at( array $l, $i ) {
		foreach ( $l['subs'] as $s ) {
			if ( $this->pos_one( $s[0], $s[1], $l, $i ) ) {
				return true;
			}
		}
		return false;
	}

	/** Reads a value record and adds it to a glyph's position; returns its size in bytes. */
	private function value( $o, $fmt, $i ) {
		$p = $o;
		foreach ( array(
			1 => 'dx',
			2 => 'dy',
			4 => 'ax',
			8 => '',
		) as $bit => $k ) {
			if ( $fmt & $bit ) {
				if ( '' !== $k && $i >= 0 ) {
					$this->pos[ $i ][ $k ] += $this->s16( $p );
				}
				$p += 2;
			}
		}
		for ( $bit = 0x10; $bit <= 0x80; $bit <<= 1 ) {
			if ( $fmt & $bit ) {
				$p += 2;
			}
		}
		return $p - $o;
	}

	private function vsize( $fmt ) {
		$n = 0;
		for ( $b = 1; $b <= 0x80; $b <<= 1 ) {
			if ( $fmt & $b ) {
				$n += 2;
			}
		}
		return $n;
	}

	private function anchor( $o ) {
		return array( $this->s16( $o + 2 ), $this->s16( $o + 4 ) );
	}

	private function pos_one( $type, $st, array $l, $i ) {
		$g   = $this->buf[ $i ]['g'];
		$fmt = $this->u16( $st );
		switch ( $type ) {
			case 1:
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				if ( ! isset( $cov[ $g ] ) ) {
					return false;
				}
				$vf = $this->u16( $st + 4 );
				$this->value( 1 === $fmt ? $st + 6 : $st + 8 + $cov[ $g ] * $this->vsize( $vf ), $vf, $i );
				return true;
			case 2:
				$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
				if ( ! isset( $cov[ $g ] ) ) {
					return false;
				}
				$j = $this->next( $i, 1, $l );
				if ( $j < 0 ) {
					return false;
				}
				$g2  = $this->buf[ $j ]['g'];
				$vf1 = $this->u16( $st + 4 );
				$vf2 = $this->u16( $st + 6 );
				if ( 1 === $fmt ) {
					$set = $st + $this->u16( $st + 10 + 2 * $cov[ $g ] );
					$rs  = 2 + $this->vsize( $vf1 ) + $this->vsize( $vf2 );
					for ( $k = 0, $n = $this->u16( $set ); $k < $n; $k++ ) {
						$r = $set + 2 + $k * $rs;
						if ( $this->u16( $r ) === $g2 ) {
							$this->value( $r + 2 + $this->value( $r + 2, $vf1, $i ), $vf2, $j );
							return true;
						}
					}
					return false;
				}
				$c1 = $this->classdef( $st + $this->u16( $st + 8 ) )[ $g ] ?? 0;
				$c2 = $this->classdef( $st + $this->u16( $st + 10 ) )[ $g2 ] ?? 0;
				$n1 = $this->u16( $st + 12 );
				$n2 = $this->u16( $st + 14 );
				if ( $c1 >= $n1 || $c2 >= $n2 ) {
					return false;
				}
				$rs = $this->vsize( $vf1 ) + $this->vsize( $vf2 );
				$r  = $st + 16 + ( $c1 * $n2 + $c2 ) * $rs;
				$this->value( $r + $this->value( $r, $vf1, $i ), $vf2, $j );
				return true;
			case 3:
				return $this->cursive( $st, $l, $i );
			case 4:
			case 5:
			case 6:
				return $this->mark( $type, $st, $l, $i );
			case 7:
				return false !== $this->context( $st, $l, $i, false, 'GPOS' );
			case 8:
				return false !== $this->context( $st, $l, $i, true, 'GPOS' );
		}
		return false;
	}

	private function cursive( $st, array $l, $j ) {
		$cov = $this->coverage( $st + $this->u16( $st + 2 ) );
		$g   = $this->buf[ $j ]['g'];
		if ( ! isset( $cov[ $g ] ) ) {
			return false;
		}
		$entry = $this->u16( $st + 6 + 4 * $cov[ $g ] );
		if ( ! $entry ) {
			return false;
		}
		$i = $this->next( $j, -1, $l );
		if ( $i < 0 ) {
			return false;
		}
		$gi = $this->buf[ $i ]['g'];
		if ( ! isset( $cov[ $gi ] ) ) {
			return false;
		}
		$exit = $this->u16( $st + 6 + 4 * $cov[ $gi ] + 2 );
		if ( ! $exit ) {
			return false;
		}
		list( $ex, $ey ) = $this->anchor( $st + $exit );
		list( $nx, $ny ) = $this->anchor( $st + $entry );
		$p               = &$this->pos;
		if ( $this->rtl ) {
			$d              = $ex + $p[ $i ]['dx'];
			$p[ $i ]['ax'] -= $d;
			$p[ $i ]['dx'] -= $d;
			$p[ $j ]['ax']  = $nx + $p[ $j ]['dx'];
		} else {
			$p[ $i ]['ax']  = $ex + $p[ $i ]['dx'];
			$d              = $nx + $p[ $j ]['dx'];
			$p[ $j ]['ax'] -= $d;
			$p[ $j ]['dx'] -= $d;
		}
		$child  = $i;
		$parent = $j;
		$y      = $ny - $ey;
		if ( ! ( $l['flag'] & 1 ) ) {
			$child  = $j;
			$parent = $i;
			$y      = -$y;
		}
		$p[ $child ]['type']  = 2;
		$p[ $child ]['chain'] = $parent - $child;
		$p[ $child ]['dy']    = $y;
		return true;
	}

	private function mark( $type, $st, array $l, $i ) {
		$mcov = $this->coverage( $st + $this->u16( $st + 2 ) );
		$g    = $this->buf[ $i ]['g'];
		if ( ! isset( $mcov[ $g ] ) ) {
			return false;
		}
		// The glyph the mark attaches to.
		if ( 6 === $type ) {
			$j = $this->next( $i, -1, $l );
			if ( $j < 0 || ! $this->is_mark( $j ) ) {
				return false;
			}
			$bi = $this->buf[ $i ];
			$bj = $this->buf[ $j ];
			if ( $bi['lid'] !== $bj['lid'] || $bi['lc'] !== $bj['lc'] ) {
				if ( ! ( $bj['lid'] && ! $bj['lc'] ) ) {
					return false;
				}
			}
		} else {
			$j = $i - 1;
			while ( $j >= 0 && $this->is_mark( $j ) ) {
				--$j;
			}
			if ( $j < 0 ) {
				return false;
			}
		}
		$bcov = $this->coverage( $st + $this->u16( $st + 4 ) );
		$gb   = $this->buf[ $j ]['g'];
		if ( ! isset( $bcov[ $gb ] ) ) {
			return false;
		}
		$classes = $this->u16( $st + 6 );
		$marks   = $st + $this->u16( $st + 8 );
		$bases   = $st + $this->u16( $st + 10 );
		$mrec    = $marks + 2 + 4 * $mcov[ $g ];
		$class   = $this->u16( $mrec );
		$ma      = $marks + $this->u16( $mrec + 2 );
		if ( 5 === $type ) {
			$att   = $bases + $this->u16( $bases + 2 + 2 * $bcov[ $gb ] );
			$comps = $this->u16( $att );
			if ( ! $comps ) {
				return false;
			}
			$bi   = $this->buf[ $i ];
			$comp = $bi['lid'] && $bi['lid'] === $this->buf[ $j ]['lid'] && $bi['lc'] ? min( $bi['lc'], $comps ) - 1 : $comps - 1;
			$ao   = $this->u16( $att + 2 + 2 * ( $comp * $classes + $class ) );
			if ( ! $ao ) {
				return false;
			}
			$ba = $att + $ao;
		} else {
			$ao = $this->u16( $bases + 2 + 2 * ( $bcov[ $gb ] * $classes + $class ) );
			if ( ! $ao ) {
				return false;
			}
			$ba = $bases + $ao;
		}
		list( $bx, $by )          = $this->anchor( $ba );
		list( $mx, $my )          = $this->anchor( $ma );
		$this->pos[ $i ]['dx']    = $bx - $mx;
		$this->pos[ $i ]['dy']    = $by - $my;
		$this->pos[ $i ]['type']  = 1;
		$this->pos[ $i ]['chain'] = $j - $i;
		return true;
	}

	/** Turns attachments into offsets (HarfBuzz's propagate_attachment_offsets). */
	private function propagate( $i, $depth ) {
		$chain = $this->pos[ $i ]['chain'];
		$type  = $this->pos[ $i ]['type'];
		if ( ! $chain || $depth > 64 ) {
			return;
		}
		$this->pos[ $i ]['chain'] = 0;
		$j                        = $i + $chain;
		if ( $j < 0 || $j >= count( $this->pos ) ) {
			return;
		}
		$this->propagate( $j, $depth + 1 );
		if ( 2 === $type ) {
			$this->pos[ $i ]['dy'] += $this->pos[ $j ]['dy'];
			return;
		}
		$this->pos[ $i ]['dx'] += $this->pos[ $j ]['dx'];
		$this->pos[ $i ]['dy'] += $this->pos[ $j ]['dy'];
		if ( ! $this->rtl ) {
			for ( $k = $j; $k < $i; $k++ ) {
				$this->pos[ $i ]['dx'] -= $this->pos[ $k ]['ax'];
			}
		} else {
			for ( $k = $j + 1; $k <= $i; $k++ ) {
				$this->pos[ $i ]['dx'] += $this->pos[ $k ]['ax'];
			}
		}
	}
}
