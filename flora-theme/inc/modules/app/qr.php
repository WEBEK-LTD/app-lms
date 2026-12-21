<?php
/**
 * A small QR code encoder (ISO/IEC 18004), written for the theme: byte mode,
 * error correction level M, versions 1–15 (up to 412 bytes), automatic mask.
 * It draws the /app smart link as inline SVG, with no request to anyone.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Level M blocks per version: [ EC codewords per block, [ blocks, data codewords per block ], … ].
 *
 * @return array<int,array>
 */
function yf_app_qr_blocks() {
	return array(
		1  => array( 10, array( 1, 16 ) ),
		2  => array( 16, array( 1, 28 ) ),
		3  => array( 26, array( 1, 44 ) ),
		4  => array( 18, array( 2, 32 ) ),
		5  => array( 24, array( 2, 43 ) ),
		6  => array( 16, array( 4, 27 ) ),
		7  => array( 18, array( 4, 31 ) ),
		8  => array( 22, array( 2, 38 ), array( 2, 39 ) ),
		9  => array( 22, array( 3, 36 ), array( 2, 37 ) ),
		10 => array( 26, array( 4, 43 ), array( 1, 44 ) ),
		11 => array( 30, array( 1, 50 ), array( 4, 51 ) ),
		12 => array( 22, array( 6, 36 ), array( 2, 37 ) ),
		13 => array( 22, array( 8, 37 ), array( 1, 38 ) ),
		14 => array( 24, array( 4, 40 ), array( 5, 41 ) ),
		15 => array( 24, array( 5, 41 ), array( 5, 42 ) ),
	);
}

/**
 * Centres of the alignment patterns per version.
 *
 * @param int $v Version.
 * @return int[]
 */
function yf_app_qr_align( $v ) {
	$t = array(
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
		11 => array( 6, 30, 54 ),
		12 => array( 6, 32, 58 ),
		13 => array( 6, 34, 62 ),
		14 => array( 6, 26, 46, 66 ),
		15 => array( 6, 26, 48, 70 ),
	);
	return $t[ $v ];
}

/**
 * Multiplication in GF(256), polynomial 0x11D.
 *
 * @param int $x Factor.
 * @param int $y Factor.
 * @return int
 */
function yf_app_qr_mul( $x, $y ) {
	$z = 0;
	for ( $i = 7; $i >= 0; $i-- ) {
		$z  = ( $z << 1 ) ^ ( ( $z >> 7 ) * 0x11D );
		$z ^= ( ( $y >> $i ) & 1 ) * $x;
	}
	return $z & 0xFF;
}

/**
 * Reed–Solomon error correction codewords for a block.
 *
 * @param int[] $data   Data codewords.
 * @param int   $degree Number of EC codewords.
 * @return int[]
 */
function yf_app_qr_ec( array $data, $degree ) {
	$div  = array_fill( 0, $degree, 0 );
	$div[ $degree - 1 ] = 1;
	$root = 1;
	for ( $i = 0; $i < $degree; $i++ ) {
		for ( $j = 0; $j < $degree; $j++ ) {
			$div[ $j ] = yf_app_qr_mul( $div[ $j ], $root );
			if ( $j + 1 < $degree ) {
				$div[ $j ] ^= $div[ $j + 1 ];
			}
		}
		$root = yf_app_qr_mul( $root, 2 );
	}
	$res = array_fill( 0, $degree, 0 );
	foreach ( $data as $b ) {
		$f = $b ^ array_shift( $res );
		$res[] = 0;
		for ( $i = 0; $i < $degree; $i++ ) {
			$res[ $i ] ^= yf_app_qr_mul( $div[ $i ], $f );
		}
	}
	return $res;
}

/**
 * Encodes text into a matrix of modules.
 *
 * @param string $text Text (bytes, UTF-8).
 * @return array|null List of rows of booleans (true = dark), or null when too long.
 */
function yf_app_qr_matrix( $text ) {
	$bytes  = array_values( unpack( 'C*', (string) $text ) ?: array() );
	$n      = count( $bytes );
	$blocks = yf_app_qr_blocks();
	$ver    = 0;
	foreach ( $blocks as $v => $b ) {
		$cap = 0;
		for ( $g = 1; $g < count( $b ); $g++ ) {
			$cap += $b[ $g ][0] * $b[ $g ][1];
		}
		$need = 4 + ( $v < 10 ? 8 : 16 ) + 8 * $n;
		if ( $need <= $cap * 8 ) {
			$ver = $v;
			break;
		}
	}
	if ( ! $ver ) {
		return null;
	}
	$def      = $blocks[ $ver ];
	$data_cap = 0;
	for ( $g = 1; $g < count( $def ); $g++ ) {
		$data_cap += $def[ $g ][0] * $def[ $g ][1];
	}

	// Bit stream: mode, count, bytes, terminator, padding.
	$bits = array();
	$put  = static function ( $val, $len ) use ( &$bits ) {
		for ( $i = $len - 1; $i >= 0; $i-- ) {
			$bits[] = ( $val >> $i ) & 1;
		}
	};
	$put( 4, 4 );
	$put( $n, $ver < 10 ? 8 : 16 );
	foreach ( $bytes as $b ) {
		$put( $b, 8 );
	}
	$put( 0, min( 4, $data_cap * 8 - count( $bits ) ) );
	$put( 0, ( 8 - count( $bits ) % 8 ) % 8 );
	$cw = array();
	foreach ( array_chunk( $bits, 8 ) as $chunk ) {
		$cw[] = bindec( implode( '', $chunk ) );
	}
	for ( $pad = 0xEC; count( $cw ) < $data_cap; $pad ^= 0xEC ^ 0x11 ) {
		$cw[] = $pad;
	}

	// Blocks, error correction, interleaving.
	$ecn   = $def[0];
	$dblk  = array();
	$eblk  = array();
	$pos   = 0;
	for ( $g = 1; $g < count( $def ); $g++ ) {
		for ( $k = 0; $k < $def[ $g ][0]; $k++ ) {
			$d       = array_slice( $cw, $pos, $def[ $g ][1] );
			$pos    += $def[ $g ][1];
			$dblk[]  = $d;
			$eblk[]  = yf_app_qr_ec( $d, $ecn );
		}
	}
	$final = array();
	$maxd  = max( array_map( 'count', $dblk ) );
	for ( $i = 0; $i < $maxd; $i++ ) {
		foreach ( $dblk as $d ) {
			if ( $i < count( $d ) ) {
				$final[] = $d[ $i ];
			}
		}
	}
	for ( $i = 0; $i < $ecn; $i++ ) {
		foreach ( $eblk as $e ) {
			$final[] = $e[ $i ];
		}
	}

	// Function patterns.
	$size = 17 + 4 * $ver;
	$m    = array_fill( 0, $size, array_fill( 0, $size, false ) );
	$fn   = $m;
	$set  = static function ( $x, $y, $dark ) use ( &$m, &$fn ) {
		$m[ $y ][ $x ]  = (bool) $dark;
		$fn[ $y ][ $x ] = true;
	};
	for ( $i = 0; $i < $size; $i++ ) {
		$set( 6, $i, 0 === $i % 2 );
		$set( $i, 6, 0 === $i % 2 );
	}
	foreach ( array( array( 3, 3 ), array( $size - 4, 3 ), array( 3, $size - 4 ) ) as $c ) {
		for ( $dy = -4; $dy <= 4; $dy++ ) {
			for ( $dx = -4; $dx <= 4; $dx++ ) {
				$xx = $c[0] + $dx;
				$yy = $c[1] + $dy;
				if ( $xx >= 0 && $xx < $size && $yy >= 0 && $yy < $size ) {
					$dist = max( abs( $dx ), abs( $dy ) );
					$set( $xx, $yy, 2 !== $dist && 4 !== $dist );
				}
			}
		}
	}
	$al = yf_app_qr_align( $ver );
	$na = count( $al );
	for ( $i = 0; $i < $na; $i++ ) {
		for ( $j = 0; $j < $na; $j++ ) {
			if ( ( 0 === $i && 0 === $j ) || ( 0 === $i && $na - 1 === $j ) || ( $na - 1 === $i && 0 === $j ) ) {
				continue;
			}
			for ( $dy = -2; $dy <= 2; $dy++ ) {
				for ( $dx = -2; $dx <= 2; $dx++ ) {
					$set( $al[ $i ] + $dx, $al[ $j ] + $dy, 1 !== max( abs( $dx ), abs( $dy ) ) );
				}
			}
		}
	}
	$format = static function ( $mask ) use ( &$set, $size ) {
		$data = ( 0 << 3 ) | $mask; // Level M = 00.
		$rem  = $data;
		for ( $i = 0; $i < 10; $i++ ) {
			$rem = ( $rem << 1 ) ^ ( ( $rem >> 9 ) * 0x537 );
		}
		$b   = ( ( $data << 10 ) | ( $rem & 0x3FF ) ) ^ 0x5412;
		$bit = static function ( $i ) use ( $b ) {
			return ( ( $b >> $i ) & 1 ) === 1;
		};
		for ( $i = 0; $i <= 5; $i++ ) {
			$set( 8, $i, $bit( $i ) );
		}
		$set( 8, 7, $bit( 6 ) );
		$set( 8, 8, $bit( 7 ) );
		$set( 7, 8, $bit( 8 ) );
		for ( $i = 9; $i < 15; $i++ ) {
			$set( 14 - $i, 8, $bit( $i ) );
		}
		for ( $i = 0; $i < 8; $i++ ) {
			$set( $size - 1 - $i, 8, $bit( $i ) );
		}
		for ( $i = 8; $i < 15; $i++ ) {
			$set( 8, $size - 15 + $i, $bit( $i ) );
		}
		$set( 8, $size - 8, true );
	};
	$format( 0 );
	if ( $ver >= 7 ) {
		$rem = $ver;
		for ( $i = 0; $i < 12; $i++ ) {
			$rem = ( $rem << 1 ) ^ ( ( $rem >> 11 ) * 0x1F25 );
		}
		$b = ( $ver << 12 ) | ( $rem & 0xFFF );
		for ( $i = 0; $i < 18; $i++ ) {
			$dark = ( ( $b >> $i ) & 1 ) === 1;
			$a    = $size - 11 + $i % 3;
			$c    = intdiv( $i, 3 );
			$set( $a, $c, $dark );
			$set( $c, $a, $dark );
		}
	}

	// Codewords in the zigzag.
	$i     = 0;
	$total = count( $final ) * 8;
	for ( $right = $size - 1; $right >= 1; $right -= 2 ) {
		if ( 6 === $right ) {
			$right = 5;
		}
		for ( $vert = 0; $vert < $size; $vert++ ) {
			for ( $j = 0; $j < 2; $j++ ) {
				$x  = $right - $j;
				$up = 0 === ( ( $right + 1 ) & 2 );
				$y  = $up ? $size - 1 - $vert : $vert;
				if ( ! $fn[ $y ][ $x ] && $i < $total ) {
					$m[ $y ][ $x ] = ( ( $final[ $i >> 3 ] >> ( 7 - ( $i & 7 ) ) ) & 1 ) === 1;
					++$i;
				}
			}
		}
	}

	// The mask with the lowest penalty.
	$best  = null;
	$bestp = PHP_INT_MAX;
	$base  = $m;
	for ( $mask = 0; $mask < 8; $mask++ ) {
		$m = $base;
		for ( $y = 0; $y < $size; $y++ ) {
			for ( $x = 0; $x < $size; $x++ ) {
				if ( ! $fn[ $y ][ $x ] && yf_app_qr_mask_bit( $mask, $x, $y ) ) {
					$m[ $y ][ $x ] = ! $m[ $y ][ $x ];
				}
			}
		}
		$format( $mask );
		$p = yf_app_qr_penalty( $m );
		if ( $p < $bestp ) {
			$bestp = $p;
			$best  = $m;
		}
	}
	return $best;
}

/**
 * Is a module flipped by a mask?
 *
 * @param int $mask Mask 0–7.
 * @param int $x    Column.
 * @param int $y    Row.
 * @return bool
 */
function yf_app_qr_mask_bit( $mask, $x, $y ) {
	switch ( $mask ) {
		case 0:
			return 0 === ( $x + $y ) % 2;
		case 1:
			return 0 === $y % 2;
		case 2:
			return 0 === $x % 3;
		case 3:
			return 0 === ( $x + $y ) % 3;
		case 4:
			return 0 === ( intdiv( $x, 3 ) + intdiv( $y, 2 ) ) % 2;
		case 5:
			return 0 === ( $x * $y ) % 2 + ( $x * $y ) % 3;
		case 6:
			return 0 === ( ( $x * $y ) % 2 + ( $x * $y ) % 3 ) % 2;
		default:
			return 0 === ( ( $x + $y ) % 2 + ( $x * $y ) % 3 ) % 2;
	}
}

/**
 * The standard penalty of a masked matrix (lower reads better).
 *
 * @param array $m Matrix.
 * @return int
 */
function yf_app_qr_penalty( array $m ) {
	$size  = count( $m );
	$p     = 0;
	$dark  = 0;
	$lines = array();
	for ( $y = 0; $y < $size; $y++ ) {
		$row = '';
		$col = '';
		for ( $x = 0; $x < $size; $x++ ) {
			$row .= $m[ $y ][ $x ] ? '1' : '0';
			$col .= $m[ $x ][ $y ] ? '1' : '0';
			if ( $m[ $y ][ $x ] ) {
				++$dark;
			}
			if ( $x < $size - 1 && $y < $size - 1 ) {
				$c = $m[ $y ][ $x ];
				if ( $c === $m[ $y ][ $x + 1 ] && $c === $m[ $y + 1 ][ $x ] && $c === $m[ $y + 1 ][ $x + 1 ] ) {
					$p += 3;
				}
			}
		}
		$lines[] = $row;
		$lines[] = $col;
	}
	foreach ( $lines as $l ) {
		if ( preg_match_all( '/0{5,}|1{5,}/', $l, $runs ) ) {
			foreach ( $runs[0] as $r ) {
				$p += 3 + strlen( $r ) - 5;
			}
		}
		$p += 40 * ( substr_count( '0000' . $l . '0000', '10111010000' ) + substr_count( '0000' . $l . '0000', '00001011101' ) );
	}
	$total = $size * $size;
	$k     = (int) ceil( abs( $dark * 20 - $total * 10 ) / $total ) - 1;
	return $p + max( 0, $k ) * 10;
}

/**
 * A QR code as inline SVG (cached).
 *
 * @param string $url  Text to encode (the /app address).
 * @param array  $args label (accessible name), class, size (CSS pixels; 0 = none), fg, bg.
 * @return string Safe SVG, or '' when the text is too long.
 */
function yf_app_qr_svg( $url, array $args = array() ) {
	$args = wp_parse_args(
		$args,
		array(
			'label' => '',
			'class' => 'yf-qr',
			'size'  => 0,
			'fg'    => 'currentColor',
			'bg'    => '#fff',
		)
	);
	$key  = 'yf_qr_' . md5( (string) $url );
	$path = get_transient( $key );
	if ( ! is_array( $path ) ) {
		$mat = yf_app_qr_matrix( (string) $url );
		if ( null === $mat ) {
			return '';
		}
		$d    = '';
		$size = count( $mat );
		foreach ( $mat as $y => $row ) {
			$x = 0;
			while ( $x < $size ) {
				if ( ! $row[ $x ] ) {
					++$x;
					continue;
				}
				$start = $x;
				while ( $x < $size && $row[ $x ] ) {
					++$x;
				}
				$d .= 'M' . ( $start + 4 ) . ' ' . ( $y + 4 ) . 'h' . ( $x - $start ) . 'v1h-' . ( $x - $start ) . 'z';
			}
		}
		$path = array( $size + 8, $d );
		set_transient( $key, $path, WEEK_IN_SECONDS );
	}
	list( $box, $d ) = $path;
	$dim = $args['size'] ? ' width="' . (int) $args['size'] . '" height="' . (int) $args['size'] . '"' : '';
	$lab = '' !== $args['label'] ? ' role="img" aria-label="' . esc_attr( $args['label'] ) . '"' : ' aria-hidden="true"';
	return '<svg class="' . esc_attr( $args['class'] ) . '" viewBox="0 0 ' . (int) $box . ' ' . (int) $box . '"' . $dim . $lab . ' shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="' . esc_attr( $args['bg'] ) . '"/><path fill="' . esc_attr( $args['fg'] ) . '" d="' . esc_attr( $d ) . '"/></svg>';
}
