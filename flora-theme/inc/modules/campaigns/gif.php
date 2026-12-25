<?php
/**
 * Pictures that move in every mailbox: petals that fall for ever, and a
 * countdown that is drawn again each time someone opens the email. GD draws
 * the frames; this file puts them together into one GIF.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The data of one GD picture inside a GIF.
 *
 * @param GdImage|resource $im Palette picture.
 * @return array w, h, colours (packed), size (of the colour table), data.
 */
function yf_cmp_gif_frame( $im ) {
	ob_start();
	imagegif( $im );
	$g    = (string) ob_get_clean();
	$flag = ord( $g[10] );
	$size = $flag & 7;
	$at   = 13;
	$tab  = '';
	if ( $flag & 0x80 ) {
		$tab = substr( $g, 13, 3 * ( 2 << $size ) );
		$at += strlen( $tab );
	}
	while ( "\x21" === $g[ $at ] ) { // Skip what GD may write before the picture.
		$at += 2;
		while ( ord( $g[ $at ] ) ) {
			$at += ord( $g[ $at ] ) + 1;
		}
		++$at;
	}
	return array(
		'w'    => imagesx( $im ),
		'h'    => imagesy( $im ),
		'tab'  => $tab,
		'size' => $size,
		'data' => substr( $g, $at + 10, -1 ),
	);
}

/**
 * Puts frames together.
 *
 * @param int   $w      Width.
 * @param int   $h      Height.
 * @param array $frames Each: frame (yf_cmp_gif_frame()), x, y, wait (hundredths of a second).
 * @param bool  $loop   For ever, or once.
 * @return string GIF.
 */
function yf_cmp_gif( $w, $h, array $frames, $loop = true ) {
	$out = 'GIF89a' . pack( 'vv', $w, $h ) . "\x70\x00\x00";
	if ( $loop ) {
		$out .= "\x21\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00";
	}
	foreach ( $frames as $f ) {
		$out .= "\x21\xf9\x04\x04" . pack( 'v', $f['wait'] ) . "\x00\x00";
		$out .= "\x2c" . pack( 'vvvv', $f['x'], $f['y'], $f['frame']['w'], $f['frame']['h'] ) . chr( 0x80 | $f['frame']['size'] ) . $f['frame']['tab'] . $f['frame']['data'];
	}
	return $out . "\x3b";
}

/* ------------------------------------------------------------------ petals */

/**
 * "petals|WxH|n|ground|petal,petal,petal": a strip where petals fall.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_petals( array $a, $key ) {
	list( $w, $h ) = yf_cmp_pic_size( $a[1] ?? '' );
	$h             = max( 40, min( 200, $h ) );
	$n             = array(
		's' => 7,
		'm' => 12,
		'l' => 20,
	)[ $a[2] ?? 'm' ] ?? 12;
	$bg            = yf_cmp_pic_hex( $a[3] ?? '' );
	$petals        = array_map( 'yf_cmp_pic_hex', array_pad( explode( ',', (string) ( $a[4] ?? '' ) ), 3, '#ffb3c6' ) );
	$url           = yf_cmp_pic_file(
		$key,
		'gif',
		function ( $file ) use ( $w, $h, $n, $bg, $petals, $key ) {
			return (bool) file_put_contents( $file, yf_cmp_draw_petals( (int) round( $w * 1.5 ), (int) round( $h * 1.5 ), $n, $bg, $petals, $key ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- generated picture in uploads.
		}
	);
	return array( $url, $w, $h );
}

/**
 * Draws the falling petals: every one comes back to where it began when the
 * film ends, so the loop has no seam.
 *
 * @param int      $w      Width.
 * @param int      $h      Height.
 * @param int      $n      Petals.
 * @param string   $bg     Ground.
 * @param string[] $colors Petal colours.
 * @param string   $seed   Seed.
 * @return string GIF.
 */
function yf_cmp_draw_petals( $w, $h, $n, $bg, array $colors, $seed ) {
	$dice  = yf_cmp_dice( $seed );
	$steps = 44;
	$turns = 16; // Each petal is cut once and turned to sixteen angles.
	$flock = array();
	$cuts  = array();
	for ( $i = 0; $i < $n; $i++ ) {
		$size    = (int) round( min( $h * 0.5, 74 ) * $dice( 0.45, 1 ) );
		$flock[] = array(
			'x'    => ( $i + $dice( 0.1, 0.9 ) ) / $n * $w,
			'y'    => $dice( 0, 1 ),
			'sway' => $dice( 0.02, 0.055 ) * $w * ( $dice( 0, 1 ) > 0.5 ? 1 : -1 ),
			'ph'   => $dice( 0, 2 * M_PI ),
			'turn' => $dice( 0, 1 ) > 0.5 ? 1 : -1,
			'size' => $size,
			'at'   => $dice( 0, 1 ),
		);
		$leaf    = yf_cmp_petal_cut( (int) $dice( 0, 11.99 ), max( 14, (int) round( $size * 1.5 ) ), $colors[ $i % 3 ] );
		$none    = ( 127 << 24 ) | yf_cmp_petal_ramp( $colors[ $i % 3 ] )[165];
		for ( $t = 0; $t < $turns; $t++ ) {
			$cuts[ $i ][ $t ] = imagerotate( $leaf, 360 * $t / $turns, $none );
		}
		imagedestroy( $leaf );
	}
	$frames = array();
	$ground = yf_cmp_rgb( $bg );
	for ( $f = 0; $f < $steps; $f++ ) {
		$t  = $f / $steps;
		$im = yf_cmp_canvas( $w, $h, $bg );
		foreach ( $flock as $i => $p ) {
			$room = $h + $p['size'] * 1.6;
			$y    = fmod( $p['y'] + $t, 1 ) * $room - $p['size'] * 0.8;
			$x    = $p['x'] + sin( 2 * M_PI * $t + $p['ph'] ) * $p['sway'];
			$k    = ( (int) round( ( $p['at'] + $p['turn'] * $t ) * $turns ) % $turns + $turns ) % $turns;
			$c    = $cuts[ $i ][ $k ];
			$to   = (int) round( $p['size'] * 1.28 * imagesx( $c ) / max( 14, round( $p['size'] * 1.5 ) ) );
			$flat = 0.72 + 0.28 * cos( 2 * M_PI * $t + $p['ph'] ); // It tips towards us and away.
			imagecopyresampled( $im, $c, (int) round( $x - $to / 2 ), (int) round( $y - $to * $flat / 2 ), 0, 0, $to, (int) round( $to * $flat ), imagesx( $c ), imagesy( $c ) );
		}
		imagetruecolortopalette( $im, false, 40 );
		$at = imagecolorclosest( $im, $ground[0], $ground[1], $ground[2] );
		imagecolorset( $im, $at, $ground[0], $ground[1], $ground[2] ); // The ground never flickers.
		$frames[] = array(
			'frame' => yf_cmp_gif_frame( $im ),
			'x'     => 0,
			'y'     => 0,
			'wait'  => 10,
		);
		imagedestroy( $im );
	}
	return yf_cmp_gif( $w, $h, $frames );
}

/* --------------------------------------------------------------- countdown */

/**
 * The faces a countdown can be drawn with (digits only, 2 KB each).
 *
 * @param string $face Font key of a look.
 * @return string File.
 */
function yf_cmp_digits( $face ) {
	$face = 'syne' === $face ? 'manrope' : sanitize_key( $face ); // Syne's own digits are too wide for a row of eight.
	$file = YF_DIR . 'assets/mail/digits/' . $face . '.ttf';
	return is_readable( $file ) ? $file : YF_DIR . 'assets/mail/digits/tight.ttf';
}

/**
 * A secret of our own for the addresses of the countdowns: they must keep
 * working in emails people already have, whatever happens to the site's keys.
 *
 * @return string
 */
function yf_cmp_secret() {
	$s = (string) yf_data( 'cmp_secret', '' );
	if ( '' === $s ) {
		$s = wp_generate_password( 40, false, false );
		yf_set_data( 'cmp_secret', $s );
	}
	return $s;
}

/**
 * "clock|2026-02-14T18:00|face|ink|accent|ground|rtl|W": the address of a
 * live countdown (nothing is drawn now).
 *
 * @param string[] $a Parts of the key.
 * @return array|null
 */
function yf_cmp_pic_clock( array $a ) {
	$at = preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d$/', $a[1] ?? '' ) ? date_create_immutable( $a[1], wp_timezone() ) : null;
	if ( ! $at ) {
		return null;
	}
	$w = max( 180, min( 640, (int) ( $a[7] ?? 552 ) ) );
	$p = implode( '.', array( $at->getTimestamp(), sanitize_key( $a[2] ?? 'tight' ), substr( yf_cmp_pic_hex( $a[3] ?? '', '#141414' ), 1 ), substr( yf_cmp_pic_hex( $a[4] ?? '', '#141414' ), 1 ), substr( yf_cmp_pic_hex( $a[5] ?? '' ), 1 ), '1' === ( $a[6] ?? '' ) ? 1 : 0, $w ) );
	$s = substr( hash_hmac( 'sha256', $p, yf_cmp_secret() ), 0, 16 );
	return array( add_query_arg( 'yf-clock', $p . '.' . $s, untrailingslashit( (string) get_option( 'home' ) ) . '/' ), $w, yf_cmp_clock_height( $w ) );
}

/**
 * How tall the countdown is for its width.
 *
 * @param int $w Width.
 * @return int
 */
function yf_cmp_clock_height( $w ) {
	return (int) round( $w * 0.2 );
}

/**
 * Answers the address of a countdown with a minute of film that starts now.
 *
 * @param string $ref Signed settings.
 */
function yf_cmp_clock( $ref ) {
	$a = explode( '.', $ref );
	$s = array_pop( $a );
	$p = implode( '.', $a );
	if ( 7 !== count( $a ) || ! function_exists( 'imagettftext' ) || ! hash_equals( substr( hash_hmac( 'sha256', $p, yf_cmp_secret() ), 0, 16 ), (string) $s ) ) {
		status_header( 404 );
		exit;
	}
	$left = max( 0, (int) $a[0] - time() );
	$w    = max( 180, min( 640, (int) $a[6] ) );
	$gif  = false;
	list( $dir ) = yf_cmp_pic_dir();
	// Many people open the same email in the same few seconds: they share one drawing.
	$step = $left ? $left - $left % 4 : 0;
	$keep = $dir . 'clock/' . substr( md5( $p ), 0, 12 ) . '-' . ( $left ? $step % 3600 : 'end' ) . '.gif';
	if ( file_exists( $keep ) && ( ! $left || filemtime( $keep ) > time() - 5 ) ) {
		$gif = file_get_contents( $keep ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- generated picture in uploads.
	}
	if ( ! $gif ) {
		$gif = yf_cmp_draw_clock( $left, (int) round( $w * 1.6 ), (int) round( yf_cmp_clock_height( $w ) * 1.6 ), $a[1], '#' . $a[2], '#' . $a[3], '#' . $a[4], '1' === $a[5] );
		if ( wp_mkdir_p( $dir . 'clock' ) ) {
			foreach ( (array) glob( $dir . 'clock/*.gif' ) as $f ) {
				if ( filemtime( $f ) < time() - 60 ) {
					wp_delete_file( $f );
				}
			}
			file_put_contents( $keep, $gif, LOCK_EX ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- generated picture in uploads.
		}
	}
	nocache_headers();
	header( 'Content-Type: image/gif' );
	header( 'Content-Length: ' . strlen( $gif ) );
	header( 'X-Robots-Tag: noindex' );
	echo $gif; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a picture.
	exit;
}

/**
 * Draws a minute of countdown: days, hours, minutes, seconds, each digit
 * rolling up as it changes.
 *
 * @param int    $left Seconds left.
 * @param int    $w    Width.
 * @param int    $h    Height.
 * @param string $face Font key.
 * @param string $ink  Digits.
 * @param string $hot  Seconds.
 * @param string $bg   Ground.
 * @param bool   $rtl  Days on the right.
 * @return string GIF.
 */
function yf_cmp_draw_clock( $left, $w, $h, $face, $ink, $hot, $bg, $rtl ) {
	$font = yf_cmp_digits( $face );
	$cell = (int) floor( $w / 4 );
	$tall = (int) round( $h * 0.96 );
	// As large as fits: two of the widest digits in a quarter of the width.
	$size = $h * 0.7;
	$wide = 0;
	for ( $i = 0; $i < 10; $i++ ) {
		$b    = imagettfbbox( 100, 0, $font, (string) $i );
		$wide = max( $wide, abs( $b[2] - $b[0] ) );
	}
	$size  = min( $size, $cell * 0.74 / ( 2 * $wide / 100 ) );
	$slot  = (int) ceil( $wide * $size / 100 * 1.06 );
	$box   = imagettfbbox( $size, 0, $font, '0' );
	$base  = (int) round( ( $tall - ( $box[7] + $box[1] ) ) / 2 );
	$bgc   = yf_cmp_rgb( $bg );
	$line  = yf_cmp_mix( $ink, $bg, 18 );
	$left0 = function ( $n ) use ( $rtl, $cell, $slot ) { // Where digit n (0–7) begins.
		$u = intdiv( $n, 2 );
		return (int) round( ( $rtl ? 3 - $u : $u ) * $cell + $cell / 2 - $slot + $n % 2 * $slot );
	};
	// The part of the picture from one digit to another, some on their way to the next number.
	$cache = array();
	$paint = function ( $was, $now, $roll, $x0, $x1 ) use ( &$cache, $left0, $slot, $cell, $h, $tall, $font, $size, $base, $bg, $bgc, $ink, $hot, $line ) {
		$k = "$x0-$x1-$roll";
		for ( $n = 0; $n < 8; $n++ ) {
			$k .= $left0( $n ) >= $x0 && $left0( $n ) < $x1 ? '.' . $n . $was[ $n ] . $now[ $n ] : '';
		}
		if ( isset( $cache[ $k ] ) ) {
			return $cache[ $k ];
		}
		$im = yf_cmp_canvas( $x1 - $x0, $h, $bg );
		for ( $i = 1; $i < 4; $i++ ) {
			imagefilledrectangle( $im, $i * $cell - 1 - $x0, (int) ( $h * 0.22 ), $i * $cell - $x0, (int) ( $h * 0.78 ), yf_cmp_ink( $im, $line ) );
		}
		$up = ( $h - $tall ) / 2;
		for ( $n = 0; $n < 8; $n++ ) {
			$x = $left0( $n );
			if ( $x < $x0 || $x >= $x1 ) {
				continue;
			}
			foreach ( $roll > 0 && $was[ $n ] !== $now[ $n ] ? array( array( $was[ $n ], -$roll ), array( $now[ $n ], 1 - $roll ) ) : array( array( $now[ $n ], 0 ) ) as $d ) {
				$b = imagettfbbox( $size, 0, $font, $d[0] );
				imagettftext( $im, $size, 0, (int) round( $x - $x0 + ( $slot - $b[2] - $b[0] ) / 2 ), (int) round( $up + $base + $d[1] * $tall * 0.72 ), yf_cmp_ink( $im, $n > 5 ? $hot : $ink, 1 - abs( $d[1] ) * 0.75 ), $font, $d[0] );
			}
		}
		imagetruecolortopalette( $im, false, 24 );
		imagecolorset( $im, imagecolorclosest( $im, $bgc[0], $bgc[1], $bgc[2] ), $bgc[0], $bgc[1], $bgc[2] );
		$cache[ $k ] = array(
			'frame' => yf_cmp_gif_frame( $im ),
			'x'     => $x0,
			'y'     => 0,
		);
		imagedestroy( $im );
		return $cache[ $k ];
	};
	$text  = function ( $s ) {
		return str_split( sprintf( '%02d%02d%02d%02d', min( 99, intdiv( $s, 86400 ) ), intdiv( $s % 86400, 3600 ), intdiv( $s % 3600, 60 ), $s % 60 ) );
	};
	$now    = $text( $left );
	$frames = array( $paint( $now, $now, 0, 0, $w ) + array( 'wait' => 88 ) );
	for ( $s = $left - 1; $s >= max( 0, $left - 60 ); $s-- ) {
		$next = $text( $s );
		$xs   = array();
		foreach ( $next as $n => $d ) {
			if ( $d !== $now[ $n ] ) {
				$xs[] = $left0( $n );
			}
		}
		foreach ( array( 0.45, 0.8, 0 ) as $roll ) {
			$frames[] = $paint( $now, $next, $roll, min( $xs ), max( $xs ) + $slot ) + array( 'wait' => $roll > 0 ? 6 : 88 );
		}
		$now = $next;
	}
	return yf_cmp_gif( $w, $h, $frames, false );
}
