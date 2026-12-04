<?php
/**
 * QR codes for certificates: byte mode (UTF-8), error correction level M,
 * versions 1 to 10 (up to 213 bytes), the mask with the lowest penalty.
 * Gives the module grid, an SVG for pages and rectangles for the PDF.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Qr;

defined( 'ABSPATH' ) || exit;

final class Qr {

	/** Level M per version: [ data codewords per block list, EC codewords per block ]. */
	const BLOCKS = array(
		1  => array( array( 16 ), 10 ),
		2  => array( array( 28 ), 16 ),
		3  => array( array( 44 ), 26 ),
		4  => array( array( 32, 32 ), 18 ),
		5  => array( array( 43, 43 ), 24 ),
		6  => array( array( 27, 27, 27, 27 ), 16 ),
		7  => array( array( 31, 31, 31, 31 ), 18 ),
		8  => array( array( 38, 38, 39, 39 ), 22 ),
		9  => array( array( 36, 36, 36, 37, 37 ), 22 ),
		10 => array( array( 43, 43, 43, 43, 44 ), 26 ),
	);

	const ALIGN = array(
		1  => array(),
		2  => array( 6, 18 ),
		3  => array( 6, 22 ),
		4  => array( 6, 26 ),
		5  => array( 6, 30 ),
		6  => array( 6, 34 ),
		7  => array( 6, 22, 38 ),
		8  => array( 6, 24, 42 ),
		9  => array( 6, 26, 46 ),
		10 => array( 6, 28, 50 ),
	);

	const MAX_VERSION = 10;

	/** @var bool[][] Modules [row][col], true = dark. */
	private $m = array();

	/** @var bool[][] Function modules (not data). */
	private $func = array();

	private $size = 0;

	/** @var int Version used. */
	public $version = 0;

	/** @var int Mask used. */
	public $mask = 0;

	/**
	 * Encodes a text.
	 *
	 * @param string   $text Text (UTF-8, at most 213 bytes).
	 * @param int|null $mask Mask 0..7 (null: the best).
	 * @return self|null Null when the text is too long.
	 */
	public static function encode( $text, $mask = null ) {
		$bytes = array_values( unpack( 'C*', (string) $text ) ?: array() ); // phpcs:ignore Universal.Operators.DisallowShortTernary.Found
		$ver   = 0;
		for ( $v = 1; $v <= self::MAX_VERSION; $v++ ) {
			$cap = array_sum( self::BLOCKS[ $v ][0] ) * 8;
			if ( 4 + ( $v < 10 ? 8 : 16 ) + 8 * count( $bytes ) <= $cap ) {
				$ver = $v;
				break;
			}
		}
		if ( ! $ver ) {
			return null;
		}
		$q = new self();
		$q->build( $ver, $bytes, $mask );
		return $q;
	}

	/** Modules per side. */
	public function size() {
		return $this->size;
	}

	/** @return bool[][] Rows of modules (true = dark). */
	public function modules() {
		return $this->m;
	}

	/** Is the module at row, column dark? */
	public function dark( $row, $col ) {
		return ! empty( $this->m[ $row ][ $col ] );
	}

	/* ------------------------------------------------------------- building */

	private function build( $ver, array $bytes, $mask ) {
		$this->version = $ver;
		$this->size    = 17 + 4 * $ver;
		$n             = $this->size;
		$this->m       = array_fill( 0, $n, array_fill( 0, $n, false ) );
		$this->func    = $this->m;
		$this->functions();
		$this->place( $this->codewords( $ver, $bytes ) );
		if ( null === $mask ) {
			$best = PHP_INT_MAX;
			for ( $k = 0; $k < 8; $k++ ) {
				$this->apply_mask( $k );
				$this->format( $k );
				$p = $this->penalty();
				if ( $p < $best ) {
					$best = $p;
					$mask = $k;
				}
				$this->apply_mask( $k );
			}
		}
		$this->mask = (int) $mask;
		$this->apply_mask( $this->mask );
		$this->format( $this->mask );
	}

	private function set( $row, $col, $dark ) {
		$this->m[ $row ][ $col ]    = (bool) $dark;
		$this->func[ $row ][ $col ] = true;
	}

	/** Finders, separators, timing, alignment, dark module, reserved format and version areas. */
	private function functions() {
		$n = $this->size;
		for ( $i = 0; $i < $n; $i++ ) {
			$this->set( 6, $i, 0 === $i % 2 );
			$this->set( $i, 6, 0 === $i % 2 );
		}
		foreach ( array( array( 3, 3 ), array( 3, $n - 4 ), array( $n - 4, 3 ) ) as $c ) {
			for ( $dy = -4; $dy <= 4; $dy++ ) {
				for ( $dx = -4; $dx <= 4; $dx++ ) {
					$r = $c[0] + $dy;
					$k = $c[1] + $dx;
					if ( $r < 0 || $r >= $n || $k < 0 || $k >= $n ) {
						continue;
					}
					$d = max( abs( $dx ), abs( $dy ) );
					$this->set( $r, $k, 2 !== $d && 4 !== $d );
				}
			}
		}
		$al = self::ALIGN[ $this->version ];
		$na = count( $al );
		for ( $i = 0; $i < $na; $i++ ) {
			for ( $j = 0; $j < $na; $j++ ) {
				if ( ( 0 === $i && 0 === $j ) || ( 0 === $i && $na - 1 === $j ) || ( $na - 1 === $i && 0 === $j ) ) {
					continue;
				}
				for ( $dy = -2; $dy <= 2; $dy++ ) {
					for ( $dx = -2; $dx <= 2; $dx++ ) {
						$this->set( $al[ $i ] + $dy, $al[ $j ] + $dx, max( abs( $dx ), abs( $dy ) ) !== 1 );
					}
				}
			}
		}
		// Reserve the format areas (written later) and the version areas.
		$this->format( 0 );
		if ( $this->version >= 7 ) {
			$rem = $this->version;
			for ( $i = 0; $i < 12; $i++ ) {
				$rem = ( $rem << 1 ) ^ ( ( $rem >> 11 ) * 0x1F25 );
			}
			$bits = ( $this->version << 12 ) | $rem;
			for ( $i = 0; $i < 18; $i++ ) {
				$bit = ( $bits >> $i ) & 1;
				$a   = $n - 11 + $i % 3;
				$b   = intdiv( $i, 3 );
				$this->set( $b, $a, $bit );
				$this->set( $a, $b, $bit );
			}
		}
	}

	/** Format bits (level M = 00) for a mask. */
	private function format( $mask ) {
		$data = ( 0 << 3 ) | $mask;
		$rem  = $data;
		for ( $i = 0; $i < 10; $i++ ) {
			$rem = ( $rem << 1 ) ^ ( ( $rem >> 9 ) * 0x537 );
		}
		$bits = ( ( $data << 10 ) | $rem ) ^ 0x5412;
		$n    = $this->size;
		$bit  = function ( $i ) use ( $bits ) {
			return ( $bits >> $i ) & 1;
		};
		for ( $i = 0; $i <= 5; $i++ ) {
			$this->set( $i, 8, $bit( $i ) );
		}
		$this->set( 7, 8, $bit( 6 ) );
		$this->set( 8, 8, $bit( 7 ) );
		$this->set( 8, 7, $bit( 8 ) );
		for ( $i = 9; $i < 15; $i++ ) {
			$this->set( 8, 14 - $i, $bit( $i ) );
		}
		for ( $i = 0; $i < 8; $i++ ) {
			$this->set( 8, $n - 1 - $i, $bit( $i ) );
		}
		for ( $i = 8; $i < 15; $i++ ) {
			$this->set( $n - 15 + $i, 8, $bit( $i ) );
		}
		$this->set( $n - 8, 8, true );
	}

	/** Data and error correction codewords, interleaved. */
	private function codewords( $ver, array $bytes ) {
		$blocks = self::BLOCKS[ $ver ][0];
		$ecn    = self::BLOCKS[ $ver ][1];
		$cap    = array_sum( $blocks );
		$bits   = '0100' . str_pad( decbin( count( $bytes ) ), $ver < 10 ? 8 : 16, '0', STR_PAD_LEFT );
		foreach ( $bytes as $b ) {
			$bits .= str_pad( decbin( $b ), 8, '0', STR_PAD_LEFT );
		}
		$bits .= str_repeat( '0', min( 4, $cap * 8 - strlen( $bits ) ) );
		$bits .= str_repeat( '0', ( 8 - strlen( $bits ) % 8 ) % 8 );
		$data  = array_map( 'bindec', str_split( $bits, 8 ) );
		$pad   = 0xEC;
		$have  = count( $data );
		for ( ; $have < $cap; $have++ ) {
			$data[] = $pad;
			$pad   ^= 0xEC ^ 0x11;
		}
		$gen = self::generator( $ecn );
		$dat = array();
		$ecc = array();
		$off = 0;
		foreach ( $blocks as $len ) {
			$d     = array_slice( $data, $off, $len );
			$off  += $len;
			$dat[] = $d;
			$ecc[] = self::remainder( $d, $gen );
		}
		$out = array();
		for ( $i = 0, $max = max( $blocks ); $i < $max; $i++ ) {
			foreach ( $dat as $d ) {
				if ( isset( $d[ $i ] ) ) {
					$out[] = $d[ $i ];
				}
			}
		}
		for ( $i = 0; $i < $ecn; $i++ ) {
			foreach ( $ecc as $e ) {
				$out[] = $e[ $i ];
			}
		}
		return $out;
	}

	/** GF(256) multiply (polynomial 0x11D). */
	private static function mul( $x, $y ) {
		$z = 0;
		for ( $i = 7; $i >= 0; $i-- ) {
			$z  = ( $z << 1 ) ^ ( ( $z >> 7 ) * 0x11D );
			$z ^= ( ( $y >> $i ) & 1 ) * $x;
		}
		return $z & 0xFF;
	}

	/** Reed-Solomon generator polynomial of a degree (coefficients, highest first, leading 1 dropped). */
	private static function generator( $degree ) {
		$r                = array_fill( 0, $degree, 0 );
		$r[ $degree - 1 ] = 1;
		$root             = 1;
		for ( $i = 0; $i < $degree; $i++ ) {
			for ( $j = 0; $j < $degree; $j++ ) {
				$r[ $j ] = self::mul( $r[ $j ], $root );
				if ( $j + 1 < $degree ) {
					$r[ $j ] ^= $r[ $j + 1 ];
				}
			}
			$root = self::mul( $root, 2 );
		}
		return $r;
	}

	private static function remainder( array $data, array $gen ) {
		$res = array_fill( 0, count( $gen ), 0 );
		foreach ( $data as $b ) {
			$f     = $b ^ array_shift( $res );
			$res[] = 0;
			foreach ( $gen as $i => $g ) {
				$res[ $i ] ^= self::mul( $g, $f );
			}
		}
		return $res;
	}

	/** Zigzag placement of the codewords. */
	private function place( array $data ) {
		$n     = $this->size;
		$total = count( $data ) * 8;
		$i     = 0;
		for ( $right = $n - 1; $right >= 1; $right -= 2 ) {
			if ( 6 === $right ) {
				$right = 5;
			}
			for ( $vert = 0; $vert < $n; $vert++ ) {
				for ( $j = 0; $j < 2; $j++ ) {
					$x  = $right - $j;
					$up = 0 === ( ( $right + 1 ) & 2 );
					$y  = $up ? $n - 1 - $vert : $vert;
					if ( ! $this->func[ $y ][ $x ] && $i < $total ) {
						$this->m[ $y ][ $x ] = (bool) ( ( $data[ $i >> 3 ] >> ( 7 - ( $i & 7 ) ) ) & 1 );
						++$i;
					}
				}
			}
		}
	}

	/** Flips data modules by a mask (twice restores them). */
	private function apply_mask( $k ) {
		$n = $this->size;
		for ( $y = 0; $y < $n; $y++ ) {
			for ( $x = 0; $x < $n; $x++ ) {
				if ( $this->func[ $y ][ $x ] ) {
					continue;
				}
				switch ( $k ) {
					case 0:
						$inv = 0 === ( $x + $y ) % 2;
						break;
					case 1:
						$inv = 0 === $y % 2;
						break;
					case 2:
						$inv = 0 === $x % 3;
						break;
					case 3:
						$inv = 0 === ( $x + $y ) % 3;
						break;
					case 4:
						$inv = 0 === ( intdiv( $x, 3 ) + intdiv( $y, 2 ) ) % 2;
						break;
					case 5:
						$inv = 0 === $x * $y % 2 + $x * $y % 3;
						break;
					case 6:
						$inv = 0 === ( $x * $y % 2 + $x * $y % 3 ) % 2;
						break;
					default:
						$inv = 0 === ( ( $x + $y ) % 2 + $x * $y % 3 ) % 2;
				}
				if ( $inv ) {
					$this->m[ $y ][ $x ] = ! $this->m[ $y ][ $x ];
				}
			}
		}
	}

	/** Penalty score (ISO 18004 rules N1 to N4). */
	public function penalty() {
		$n    = $this->size;
		$pen  = 0;
		$dark = 0;
		for ( $pass = 0; $pass < 2; $pass++ ) {
			for ( $a = 0; $a < $n; $a++ ) {
				$line = array();
				for ( $b = 0; $b < $n; $b++ ) {
					$line[] = $pass ? $this->m[ $b ][ $a ] : $this->m[ $a ][ $b ];
				}
				// N1: runs of five or more.
				$run = 1;
				for ( $b = 1; $b <= $n; $b++ ) {
					if ( $b < $n && $line[ $b ] === $line[ $b - 1 ] ) {
						++$run;
						continue;
					}
					if ( $run >= 5 ) {
						$pen += 3 + $run - 5;
					}
					$run = 1;
				}
				// N3: 1:1:3:1:1 with four light modules on a side.
				$s = '';
				foreach ( $line as $v ) {
					$s .= $v ? '1' : '0';
				}
				$s   = '0000' . $s . '0000';
				$pos = 0;
				while ( false !== ( $p = strpos( $s, '1011101', $pos ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.FoundInWhileCondition
					if ( '0000' === substr( $s, $p - 4, 4 ) || '0000' === substr( $s, $p + 7, 4 ) ) {
						$pen += 40;
					}
					$pos = $p + 1;
				}
			}
		}
		for ( $y = 0; $y < $n; $y++ ) {
			for ( $x = 0; $x < $n; $x++ ) {
				$c = $this->m[ $y ][ $x ];
				if ( $c ) {
					++$dark;
				}
				if ( $y + 1 < $n && $x + 1 < $n && $c === $this->m[ $y ][ $x + 1 ] && $c === $this->m[ $y + 1 ][ $x ] && $c === $this->m[ $y + 1 ][ $x + 1 ] ) {
					$pen += 3;
				}
			}
		}
		$pen += 10 * intdiv( (int) abs( $dark * 100 / ( $n * $n ) - 50 ), 5 );
		return $pen;
	}

	/* --------------------------------------------------------------- output */

	/**
	 * Dark modules as rectangles, joined along rows: [ col, row, length ].
	 *
	 * @return int[][]
	 */
	public function runs() {
		$out = array();
		$n   = $this->size;
		for ( $y = 0; $y < $n; $y++ ) {
			for ( $x = 0; $x < $n; $x++ ) {
				if ( ! $this->m[ $y ][ $x ] ) {
					continue;
				}
				$s = $x;
				while ( $x + 1 < $n && $this->m[ $y ][ $x + 1 ] ) {
					++$x;
				}
				$out[] = array( $s, $y, $x - $s + 1 );
			}
		}
		return $out;
	}

	/** SVG path data of the dark modules in module units, offset by a quiet zone. */
	public function path_d( $quiet = 4 ) {
		$d = '';
		foreach ( $this->runs() as $r ) {
			$d .= 'M' . ( $r[0] + $quiet ) . ' ' . ( $r[1] + $quiet ) . 'h' . $r[2] . 'v1h-' . $r[2] . 'z';
		}
		return $d;
	}

	/**
	 * A standalone SVG of a text's QR code.
	 *
	 * @param string $text  Text.
	 * @param string $color Dark colour (#RRGGBB).
	 * @param string $bg    Light colour ('' = transparent).
	 * @param bool   $quiet Keep the four-module quiet zone.
	 * @return string SVG markup ('' when the text is too long).
	 */
	public static function svg( $text, $color = '#000000', $bg = '#FFFFFF', $quiet = true ) {
		$q = self::encode( $text );
		if ( ! $q ) {
			return '';
		}
		$z    = $quiet ? 4 : 0;
		$full = $q->size() + 2 * $z;
		$c    = preg_match( '/^#[0-9a-f]{6}$/i', (string) $color ) ? $color : '#000000';
		$b    = preg_match( '/^#[0-9a-f]{6}$/i', (string) $bg ) ? $bg : '';
		return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' . $full . ' ' . $full . '" shape-rendering="crispEdges" role="img">'
			. ( '' !== $b ? '<rect width="' . $full . '" height="' . $full . '" fill="' . $b . '"/>' : '' )
			. '<path fill="' . $c . '" d="' . $q->path_d( $z ) . '"/></svg>';
	}
}
