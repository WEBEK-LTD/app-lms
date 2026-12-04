<?php
/**
 * A vector path in page points (y down): built from shapes or SVG path
 * data (all commands, arcs included), written out as SVG path data for the
 * page and as PDF path operators for the PDF, so both draw the same curves.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

defined( 'ABSPATH' ) || exit;

final class Path {

	/** Bezier handle length for a quarter circle. */
	const K = 0.5522847498;

	/** @var array[] Segments: [ 'M', x, y ] | [ 'L', x, y ] | [ 'C', x1, y1, x2, y2, x, y ] | [ 'Z' ]. */
	public $seg = array();

	public function move( $x, $y ) {
		$this->seg[] = array( 'M', (float) $x, (float) $y );
		return $this;
	}

	public function line( $x, $y ) {
		$this->seg[] = array( 'L', (float) $x, (float) $y );
		return $this;
	}

	public function curve( $x1, $y1, $x2, $y2, $x, $y ) {
		$this->seg[] = array( 'C', (float) $x1, (float) $y1, (float) $x2, (float) $y2, (float) $x, (float) $y );
		return $this;
	}

	public function close() {
		$this->seg[] = array( 'Z' );
		return $this;
	}

	/** Adds another path's segments. */
	public function add( Path $p ) {
		foreach ( $p->seg as $s ) {
			$this->seg[] = $s;
		}
		return $this;
	}

	public function is_empty() {
		return ! $this->seg;
	}

	/* ---------------------------------------------------------------- shapes */

	/** A rectangle with rounded corners (radius clamped to half the shorter side). */
	public static function rect( $x, $y, $w, $h, $r = 0 ) {
		$p = new self();
		if ( $w <= 0 || $h <= 0 ) {
			return $p;
		}
		$r = max( 0, min( (float) $r, $w / 2, $h / 2 ) );
		if ( $r <= 0.001 ) {
			return $p->move( $x, $y )->line( $x + $w, $y )->line( $x + $w, $y + $h )->line( $x, $y + $h )->close();
		}
		$k  = self::K * $r;
		$x2 = $x + $w;
		$y2 = $y + $h;
		return $p->move( $x + $r, $y )->line( $x2 - $r, $y )->curve( $x2 - $r + $k, $y, $x2, $y + $r - $k, $x2, $y + $r )
			->line( $x2, $y2 - $r )->curve( $x2, $y2 - $r + $k, $x2 - $r + $k, $y2, $x2 - $r, $y2 )
			->line( $x + $r, $y2 )->curve( $x + $r - $k, $y2, $x, $y2 - $r + $k, $x, $y2 - $r )
			->line( $x, $y + $r )->curve( $x, $y + $r - $k, $x + $r - $k, $y, $x + $r, $y )->close();
	}

	/** An ellipse by centre and radii. */
	public static function ellipse( $cx, $cy, $rx, $ry ) {
		$p = new self();
		if ( $rx <= 0 || $ry <= 0 ) {
			return $p;
		}
		$kx = self::K * $rx;
		$ky = self::K * $ry;
		return $p->move( $cx + $rx, $cy )
			->curve( $cx + $rx, $cy + $ky, $cx + $kx, $cy + $ry, $cx, $cy + $ry )
			->curve( $cx - $kx, $cy + $ry, $cx - $rx, $cy + $ky, $cx - $rx, $cy )
			->curve( $cx - $rx, $cy - $ky, $cx - $kx, $cy - $ry, $cx, $cy - $ry )
			->curve( $cx + $kx, $cy - $ry, $cx + $rx, $cy - $ky, $cx + $rx, $cy )->close();
	}

	/**
	 * A closed polygon.
	 *
	 * @param float[][] $pts Points [ x, y ].
	 */
	public static function polygon( array $pts ) {
		$p = new self();
		foreach ( array_values( $pts ) as $i => $q ) {
			if ( $i ) {
				$p->line( $q[0], $q[1] );
			} else {
				$p->move( $q[0], $q[1] );
			}
		}
		return $pts ? $p->close() : $p;
	}

	/** An open line through points. */
	public static function polyline( array $pts ) {
		$p = new self();
		foreach ( array_values( $pts ) as $i => $q ) {
			if ( $i ) {
				$p->line( $q[0], $q[1] );
			} else {
				$p->move( $q[0], $q[1] );
			}
		}
		return $p;
	}

	/** A circular arc (degrees, clockwise from 3 o'clock, y down) as curves. */
	public static function arc( $cx, $cy, $r, $a1, $a2, $move = true ) {
		$p     = new self();
		$steps = max( 1, (int) ceil( abs( $a2 - $a1 ) / 90 ) );
		$step  = deg2rad( ( $a2 - $a1 ) / $steps );
		$t     = deg2rad( $a1 );
		if ( $move ) {
			$p->move( $cx + $r * cos( $t ), $cy + $r * sin( $t ) );
		} else {
			$p->line( $cx + $r * cos( $t ), $cy + $r * sin( $t ) );
		}
		for ( $i = 0; $i < $steps; $i++ ) {
			$t0 = $t + $i * $step;
			$t1 = $t0 + $step;
			$k  = 4 / 3 * tan( $step / 4 ) * $r;
			$p->curve(
				$cx + $r * cos( $t0 ) - $k * sin( $t0 ),
				$cy + $r * sin( $t0 ) + $k * cos( $t0 ),
				$cx + $r * cos( $t1 ) + $k * sin( $t1 ),
				$cy + $r * sin( $t1 ) - $k * cos( $t1 ),
				$cx + $r * cos( $t1 ),
				$cy + $r * sin( $t1 )
			);
		}
		return $p;
	}

	/* ------------------------------------------------------------ SVG input */

	/**
	 * Parses SVG path data (M L H V C S Q T A Z, absolute and relative).
	 *
	 * @param string $d Path data.
	 * @return self
	 */
	public static function svg( $d ) {
		$p = new self();
		preg_match_all( '/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/', (string) $d, $m );
		$tok = $m[0];
		$n   = count( $tok );
		$i   = 0;
		$cmd = '';
		$x   = 0.0;
		$y   = 0.0;
		$sx  = 0.0;
		$sy  = 0.0;
		$cx  = null; // Last cubic control point.
		$cy  = null;
		$qx  = null; // Last quadratic control point.
		$qy  = null;
		$num = function () use ( &$i, $tok, $n ) {
			while ( $i < $n && ! is_numeric( $tok[ $i ] ) ) {
				return null;
			}
			return $i < $n ? (float) $tok[ $i++ ] : null;
		};
		// Arc flags may be written without separators ("a1 1 0 01 1 1").
		$flag = function () use ( &$i, &$tok, $n ) {
			if ( $i >= $n ) {
				return null;
			}
			$t = $tok[ $i ];
			if ( '0' === $t[0] || '1' === $t[0] ) {
				if ( strlen( $t ) > 1 && '.' !== $t[1] ) {
					$tok[ $i ] = substr( $t, 1 );
					return (int) $t[0];
				}
				++$i;
				return (int) $t[0];
			}
			++$i;
			return (int) (float) $t;
		};
		while ( $i < $n ) {
			if ( ! is_numeric( $tok[ $i ] ) ) {
				$cmd = $tok[ $i++ ];
				if ( 'Z' === $cmd || 'z' === $cmd ) {
					$p->close();
					$x  = $sx;
					$y  = $sy;
					$cx = null;
					$qx = null;
					continue;
				}
			} elseif ( '' === $cmd ) {
				++$i;
				continue;
			}
			$rel = ctype_lower( $cmd );
			$ox  = $rel ? $x : 0;
			$oy  = $rel ? $y : 0;
			switch ( strtoupper( $cmd ) ) {
				case 'M':
					$a = $num();
					$b = $num();
					if ( null === $b ) {
						break 2;
					}
					$x  = $ox + $a;
					$y  = $oy + $b;
					$sx = $x;
					$sy = $y;
					$p->move( $x, $y );
					$cmd = $rel ? 'l' : 'L';
					$cx  = null;
					$qx  = null;
					continue 2;
				case 'L':
					$a = $num();
					$b = $num();
					if ( null === $b ) {
						break 2;
					}
					$x = $ox + $a;
					$y = $oy + $b;
					$p->line( $x, $y );
					$cx = null;
					$qx = null;
					continue 2;
				case 'H':
					$a = $num();
					if ( null === $a ) {
						break 2;
					}
					$x = $ox + $a;
					$p->line( $x, $y );
					$cx = null;
					$qx = null;
					continue 2;
				case 'V':
					$a = $num();
					if ( null === $a ) {
						break 2;
					}
					$y = $oy + $a;
					$p->line( $x, $y );
					$cx = null;
					$qx = null;
					continue 2;
				case 'C':
				case 'S':
					if ( 'C' === strtoupper( $cmd ) ) {
						$x1 = $num();
						$y1 = $num();
						$x1 = null === $x1 ? null : $ox + $x1;
						$y1 = null === $y1 ? null : $oy + $y1;
					} else {
						$x1 = null === $cx ? $x : 2 * $x - $cx;
						$y1 = null === $cx ? $y : 2 * $y - $cy;
					}
					$x2 = $num();
					$y2 = $num();
					$ex = $num();
					$ey = $num();
					if ( null === $ey || null === $y1 ) {
						break 2;
					}
					$p->curve( $x1, $y1, $ox + $x2, $oy + $y2, $ox + $ex, $oy + $ey );
					$cx = $ox + $x2;
					$cy = $oy + $y2;
					$x  = $ox + $ex;
					$y  = $oy + $ey;
					$qx = null;
					continue 2;
				case 'Q':
				case 'T':
					if ( 'Q' === strtoupper( $cmd ) ) {
						$q1 = $num();
						$q2 = $num();
						if ( null === $q2 ) {
							break 2;
						}
						$q1 += $ox;
						$q2 += $oy;
					} else {
						$q1 = null === $qx ? $x : 2 * $x - $qx;
						$q2 = null === $qx ? $y : 2 * $y - $qy;
					}
					$ex = $num();
					$ey = $num();
					if ( null === $ey ) {
						break 2;
					}
					$ex += $ox;
					$ey += $oy;
					$p->curve( $x + 2 / 3 * ( $q1 - $x ), $y + 2 / 3 * ( $q2 - $y ), $ex + 2 / 3 * ( $q1 - $ex ), $ey + 2 / 3 * ( $q2 - $ey ), $ex, $ey );
					$qx = $q1;
					$qy = $q2;
					$x  = $ex;
					$y  = $ey;
					$cx = null;
					continue 2;
				case 'A':
					$rx  = $num();
					$ry  = $num();
					$rot = $num();
					$la  = $flag();
					$sw  = $flag();
					$ex  = $num();
					$ey  = $num();
					if ( null === $ey ) {
						break 2;
					}
					$p->arc_to( $x, $y, $rx, $ry, $rot, $la, $sw, $ox + $ex, $oy + $ey );
					$x  = $ox + $ex;
					$y  = $oy + $ey;
					$cx = null;
					$qx = null;
					continue 2;
				default:
					++$i;
			}
		}
		return $p;
	}

	/** SVG elliptical arc to cubic curves (endpoint to centre form). */
	private function arc_to( $x1, $y1, $rx, $ry, $phi, $fa, $fs, $x2, $y2 ) {
		$rx = abs( $rx );
		$ry = abs( $ry );
		if ( ( abs( $x1 - $x2 ) < 1e-9 && abs( $y1 - $y2 ) < 1e-9 ) ) {
			return;
		}
		if ( $rx < 1e-9 || $ry < 1e-9 ) {
			$this->line( $x2, $y2 );
			return;
		}
		$phi = deg2rad( fmod( $phi, 360 ) );
		$cs  = cos( $phi );
		$sn  = sin( $phi );
		$dx  = ( $x1 - $x2 ) / 2;
		$dy  = ( $y1 - $y2 ) / 2;
		$x1p = $cs * $dx + $sn * $dy;
		$y1p = -$sn * $dx + $cs * $dy;
		$lam = ( $x1p * $x1p ) / ( $rx * $rx ) + ( $y1p * $y1p ) / ( $ry * $ry );
		if ( $lam > 1 ) {
			$rx *= sqrt( $lam );
			$ry *= sqrt( $lam );
		}
		$num = $rx * $rx * $ry * $ry - $rx * $rx * $y1p * $y1p - $ry * $ry * $x1p * $x1p;
		$den = $rx * $rx * $y1p * $y1p + $ry * $ry * $x1p * $x1p;
		$co  = ( $fa === $fs ? -1 : 1 ) * sqrt( max( 0, $num / $den ) );
		$cxp = $co * $rx * $y1p / $ry;
		$cyp = -$co * $ry * $x1p / $rx;
		$cx  = $cs * $cxp - $sn * $cyp + ( $x1 + $x2 ) / 2;
		$cy  = $sn * $cxp + $cs * $cyp + ( $y1 + $y2 ) / 2;
		$ang = function ( $ux, $uy, $vx, $vy ) {
			$a = atan2( $ux * $vy - $uy * $vx, $ux * $vx + $uy * $vy );
			return $a;
		};
		$t1  = $ang( 1, 0, ( $x1p - $cxp ) / $rx, ( $y1p - $cyp ) / $ry );
		$dt  = $ang( ( $x1p - $cxp ) / $rx, ( $y1p - $cyp ) / $ry, ( -$x1p - $cxp ) / $rx, ( -$y1p - $cyp ) / $ry );
		if ( ! $fs && $dt > 0 ) {
			$dt -= 2 * M_PI;
		} elseif ( $fs && $dt < 0 ) {
			$dt += 2 * M_PI;
		}
		$segs = max( 1, (int) ceil( abs( $dt ) / ( M_PI / 2 ) - 1e-9 ) );
		$d    = $dt / $segs;
		$k    = 4 / 3 * tan( $d / 4 );
		$pt   = function ( $t ) use ( $cx, $cy, $rx, $ry, $cs, $sn ) {
			return array( $cx + $rx * cos( $t ) * $cs - $ry * sin( $t ) * $sn, $cy + $rx * cos( $t ) * $sn + $ry * sin( $t ) * $cs );
		};
		$dv   = function ( $t ) use ( $rx, $ry, $cs, $sn ) {
			return array( -$rx * sin( $t ) * $cs - $ry * cos( $t ) * $sn, -$rx * sin( $t ) * $sn + $ry * cos( $t ) * $cs );
		};
		$t    = $t1;
		for ( $i = 0; $i < $segs; $i++ ) {
			$a  = $pt( $t );
			$da = $dv( $t );
			$b  = $pt( $t + $d );
			$db = $dv( $t + $d );
			$this->curve( $a[0] + $k * $da[0], $a[1] + $k * $da[1], $b[0] - $k * $db[0], $b[1] - $k * $db[1], $b[0], $b[1] );
			$t += $d;
		}
	}

	/* ------------------------------------------------------------ transform */

	/** The path through an affine matrix [ a, b, c, d, e, f ]: x' = a x + c y + e, y' = b x + d y + f. */
	public function transform( array $m ) {
		$out = new self();
		foreach ( $this->seg as $s ) {
			$t = array( $s[0] );
			for ( $i = 1, $c = count( $s ); $i < $c; $i += 2 ) {
				$t[] = $m[0] * $s[ $i ] + $m[2] * $s[ $i + 1 ] + $m[4];
				$t[] = $m[1] * $s[ $i ] + $m[3] * $s[ $i + 1 ] + $m[5];
			}
			$out->seg[] = $t;
		}
		return $out;
	}

	/** Matrix that fits a view box into a box, keeping the aspect (centred). */
	public static function fit( array $vb, $x, $y, $w, $h ) {
		$s = min( $w / max( 1e-9, $vb[2] ), $h / max( 1e-9, $vb[3] ) );
		return array( $s, 0, 0, $s, $x + ( $w - $vb[2] * $s ) / 2 - $vb[0] * $s, $y + ( $h - $vb[3] * $s ) / 2 - $vb[1] * $s );
	}

	/* --------------------------------------------------------------- output */

	public static function n( $v ) {
		$s = rtrim( rtrim( sprintf( '%.2F', $v ), '0' ), '.' );
		return '-0' === $s ? '0' : $s;
	}

	/** SVG path data. */
	public function d() {
		$out = '';
		foreach ( $this->seg as $s ) {
			$out .= $s[0];
			for ( $i = 1, $c = count( $s ); $i < $c; $i++ ) {
				$out .= ( $i > 1 ? ' ' : '' ) . self::n( $s[ $i ] );
			}
		}
		return $out;
	}

	/** PDF path operators (coordinates as given: the writer draws with y down). */
	public function pdf() {
		$ops = array(
			'M' => 'm',
			'L' => 'l',
			'C' => 'c',
		);
		$out = array();
		foreach ( $this->seg as $s ) {
			if ( 'Z' === $s[0] ) {
				$out[] = 'h';
				continue;
			}
			$nums = array();
			for ( $i = 1, $c = count( $s ); $i < $c; $i++ ) {
				$nums[] = self::n( $s[ $i ] );
			}
			$out[] = implode( ' ', $nums ) . ' ' . $ops[ $s[0] ];
		}
		return implode( ' ', $out );
	}
}
