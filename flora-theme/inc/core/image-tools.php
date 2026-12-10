<?php
/**
 * Image tools shared by the templates (Majorelle, Herbier):
 *
 *   yf_img_open( $file )            GD image of a file (webp, png, jpeg, gif).
 *   yf_img_hsl( $r, $g, $b )        RGB → HSL.
 *   yf_img_sample_file( $att )      the smallest stored size worth sampling.
 *   yf_img_swatches( $file )        the 3–5 colours of a photograph (studio ground set aside).
 *   yf_img_rgb( $product_id )       the product's dominant colour (#rrggbb), meta _yf_rgb.
 *   yf_img_cutout( $att )           the transparent cut-out of a photograph (attachment meta _yf_cutout).
 *
 * Cut-outs (docs/LIGHT-STAGE.md §4) are made with GD at import, on upload,
 * from the Products list (column, bulk action) and can be replaced by the
 * shop's own file.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * RGB → HSL.
 *
 * @param int $r Red 0–255.
 * @param int $g Green.
 * @param int $b Blue.
 * @return float[] h 0–360, s 0–1, l 0–1.
 */
function yf_img_hsl( $r, $g, $b ) {
	$r  /= 255;
	$g  /= 255;
	$b  /= 255;
	$max = max( $r, $g, $b );
	$min = min( $r, $g, $b );
	$l   = ( $max + $min ) / 2;
	$d   = $max - $min;
	if ( $d < 0.00001 ) {
		return array( 0.0, 0.0, $l );
	}
	$s = $l > 0.5 ? $d / ( 2 - $max - $min ) : $d / ( $max + $min );
	if ( $max === $r ) {
		$h = ( $g - $b ) / $d + ( $g < $b ? 6 : 0 );
	} elseif ( $max === $g ) {
		$h = ( $b - $r ) / $d + 2;
	} else {
		$h = ( $r - $g ) / $d + 4;
	}
	return array( $h * 60, $s, $l );
}


/**
 * Opens an image file with GD.
 *
 * @param string $file Path.
 * @return resource|GdImage|false
 */
function yf_img_open( $file ) {
	if ( ! function_exists( 'imagecreatetruecolor' ) || ! is_readable( $file ) ) {
		return false;
	}
	$type = function_exists( 'wp_check_filetype' ) ? wp_check_filetype( $file ) : array( 'type' => '' );
	$mime = (string) $type['type'];
	// phpcs:disable WordPress.PHP.NoSilencedErrors.Discouraged -- a broken photo must not break the page.
	if ( 'image/webp' === $mime && function_exists( 'imagecreatefromwebp' ) ) {
		return @imagecreatefromwebp( $file );
	}
	if ( 'image/png' === $mime ) {
		return @imagecreatefrompng( $file );
	}
	if ( 'image/jpeg' === $mime ) {
		return @imagecreatefromjpeg( $file );
	}
	if ( 'image/gif' === $mime ) {
		return @imagecreatefromgif( $file );
	}
	$data = file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local upload.
	return $data ? @imagecreatefromstring( $data ) : false;
	// phpcs:enable
}


/**
 * The smallest stored size of an attachment that is still big enough to
 * sample (faster than the full photograph).
 *
 * @param int $att Attachment id.
 * @return string Path ('' when none).
 */
function yf_img_sample_file( $att ) {
	$file = (string) get_attached_file( $att );
	if ( '' === $file ) {
		return '';
	}
	$meta = wp_get_attachment_metadata( $att );
	if ( is_array( $meta ) && ! empty( $meta['sizes'] ) ) {
		$best = '';
		$bw   = PHP_INT_MAX;
		foreach ( $meta['sizes'] as $s ) {
			$w = isset( $s['width'] ) ? (int) $s['width'] : 0;
			if ( $w >= 140 && $w < $bw && ! empty( $s['file'] ) ) {
				$bw   = $w;
				$best = $s['file'];
			}
		}
		if ( $best ) {
			$p = trailingslashit( dirname( $file ) ) . $best;
			if ( is_readable( $p ) ) {
				return $p;
			}
		}
	}
	return $file;
}


/**
 * Samples an image file into swatches.
 *
 * @param string $file Path.
 * @return array[] Swatches.
 */
function yf_img_swatches( $file ) {
	$src = yf_img_open( $file );
	if ( ! $src ) {
		return array();
	}
	$w  = imagesx( $src );
	$h  = imagesy( $src );
	$n  = 56;
	$im = imagecreatetruecolor( $n, $n );
	imagecopyresampled( $im, $src, 0, 0, 0, 0, $n, $n, $w, $h );
	imagedestroy( $src );

	// The colour of the four corners is taken as the studio background.
	$bg = array();
	foreach ( array( array( 1, 1 ), array( $n - 2, 1 ), array( 1, $n - 2 ), array( $n - 2, $n - 2 ) ) as $c ) {
		$rgb  = imagecolorat( $im, $c[0], $c[1] );
		$bg[] = array( ( $rgb >> 16 ) & 255, ( $rgb >> 8 ) & 255, $rgb & 255 );
	}

	$bins   = array();
	$total  = 0;
	$greys  = array();
	$gcount = 0;
	for ( $y = 0; $y < $n; $y++ ) {
		for ( $x = 0; $x < $n; $x++ ) {
			$rgb = imagecolorat( $im, $x, $y );
			$r   = ( $rgb >> 16 ) & 255;
			$g   = ( $rgb >> 8 ) & 255;
			$b   = $rgb & 255;
			$far = true;
			foreach ( $bg as $c ) {
				if ( abs( $c[0] - $r ) + abs( $c[1] - $g ) + abs( $c[2] - $b ) < 36 ) {
					$far = false;
					break;
				}
			}
			if ( ! $far ) {
				continue;
			}
			list( $hh, $ss, $ll ) = yf_img_hsl( $r, $g, $b );
			// Centre pixels weigh more: the bouquet is in the middle of the photograph.
			$dx = ( $x - $n / 2 ) / ( $n / 2 );
			$dy = ( $y - $n / 2 ) / ( $n / 2 );
			$cw = 1.4 - min( 1, sqrt( $dx * $dx + $dy * $dy ) ) * 0.8;
			$chroma = max( $r, $g, $b ) - min( $r, $g, $b );
			if ( $chroma < 26 || $ss < 0.12 || $ll > 0.94 || $ll < 0.07 ) {
				$k = (int) floor( $ll * 5 );
				if ( ! isset( $greys[ $k ] ) ) {
					$greys[ $k ] = array( 0, 0, 0, 0 );
				}
				$greys[ $k ][0] += $r * $cw;
				$greys[ $k ][1] += $g * $cw;
				$greys[ $k ][2] += $b * $cw;
				$greys[ $k ][3] += $cw;
				$gcount         += $cw;
				continue;
			}
			$key = (int) floor( $hh / 15 ) . ':' . (int) floor( $ll * 4 );
			if ( ! isset( $bins[ $key ] ) ) {
				$bins[ $key ] = array( 0, 0, 0, 0, 0 );
			}
			$wgt              = $cw * ( 0.6 + $ss );
			$bins[ $key ][0] += $r * $wgt;
			$bins[ $key ][1] += $g * $wgt;
			$bins[ $key ][2] += $b * $wgt;
			$bins[ $key ][3] += $wgt;
			$bins[ $key ][4] += $cw;
			$total           += $wgt;
		}
	}
	imagedestroy( $im );

	$cands = array();
	foreach ( $bins as $bin ) {
		if ( $bin[3] <= 0 ) {
			continue;
		}
		$r       = (int) round( $bin[0] / $bin[3] );
		$g       = (int) round( $bin[1] / $bin[3] );
		$b       = (int) round( $bin[2] / $bin[3] );
		$cands[] = array( $r, $g, $b, $bin[3] );
	}
	usort(
		$cands,
		function ( $a, $b ) {
			return $b[3] <=> $a[3];
		}
	);
	// Merge groups that look the same to the eye.
	$kept = array();
	foreach ( $cands as $c ) {
		$merged = false;
		foreach ( $kept as &$k ) {
			if ( abs( $k[0] - $c[0] ) + abs( $k[1] - $c[1] ) + abs( $k[2] - $c[2] ) < 70 ) {
				$k[3]  += $c[3];
				$merged = true;
				break;
			}
		}
		unset( $k );
		if ( ! $merged ) {
			$kept[] = $c;
		}
	}
	$all = $total + $gcount * 0.6;
	$out = array();
	foreach ( $kept as $c ) {
		if ( $all > 0 && $c[3] / $all < 0.03 ) {
			continue;
		}
		$out[] = array( $c[0], $c[1], $c[2], $all > 0 ? $c[3] / $all : 0, false );
	}
	// A white or neutral bouquet: its greys count as colours too.
	krsort( $greys );
	foreach ( $greys as $gr ) {
		if ( $gr[3] <= 0 || ( $all > 0 && ( $gr[3] * 0.6 ) / $all < 0.12 ) ) {
			continue;
		}
		$out[] = array( (int) round( $gr[0] / $gr[3] ), (int) round( $gr[1] / $gr[3] ), (int) round( $gr[2] / $gr[3] ), $all > 0 ? ( $gr[3] * 0.6 ) / $all : 0, true );
	}
	usort(
		$out,
		function ( $a, $b ) {
			return $b[3] <=> $a[3];
		}
	);
	$out = array_slice( $out, 0, 5 );
	$sum = array_sum( array_column( $out, 3 ) );
	$res = array();
	foreach ( $out as $c ) {
		list( $hh, $ss, $ll ) = yf_img_hsl( $c[0], $c[1], $c[2] );
		$res[]                = array(
			'hex' => sprintf( '#%02x%02x%02x', $c[0], $c[1], $c[2] ),
			'w'   => $sum > 0 ? round( $c[3] / $sum, 3 ) : 0,
			'h'   => (int) round( $hh ) % 360,
			's'   => round( $ss, 3 ),
			'l'   => round( $ll, 3 ),
			'n'   => $c[4] ? 1 : 0,
		);
	}
	return $res;
}



/* ── Dominant colour ─────────────────────────────────────────────── */

/**
 * A product's dominant colour, read from its main photograph and stored as
 * _yf_rgb (#rrggbb). The first strong, non-neutral swatch wins; a white
 * bouquet keeps its light neutral.
 *
 * @param int  $product_id Product.
 * @param bool $compute    Read the photograph when nothing is stored.
 * @return string '' when unknown.
 */
function yf_img_rgb( $product_id, $compute = true ) {
	$product_id = (int) $product_id;
	$att        = (int) get_post_thumbnail_id( $product_id );
	$stored     = get_post_meta( $product_id, '_yf_rgb', true );
	$for        = (int) get_post_meta( $product_id, '_yf_rgb_img', true );
	if ( is_string( $stored ) && '' !== $stored && $for === $att ) {
		return $stored;
	}
	if ( ! $compute || ! $att ) {
		return is_string( $stored ) ? $stored : '';
	}
	$file = yf_img_sample_file( $att );
	$sw   = '' !== $file ? yf_img_swatches( $file ) : array();
	$hex  = '';
	foreach ( $sw as $c ) {
		if ( empty( $c['n'] ) && (float) $c['w'] >= 0.1 ) {
			$hex = (string) $c['hex'];
			break;
		}
	}
	if ( '' === $hex && $sw ) {
		$hex = (string) $sw[0]['hex'];
	}
	update_post_meta( $product_id, '_yf_rgb', $hex );
	update_post_meta( $product_id, '_yf_rgb_img', $att );
	update_post_meta( $product_id, '_yf_swatches', array_slice( wp_list_pluck( $sw, 'hex' ), 0, 4 ) );
	return $hex;
}

/**
 * The colour family of a #rrggbb colour, for "shop by colour".
 *
 * @param string $hex Colour.
 * @return string reds | pinks | oranges | yellows | greens | blues | purples | whites | neutrals, or ''.
 */
function yf_img_hue_group( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
		return '';
	}
	list( $h, $sat, $l ) = yf_img_hsl( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
	if ( $l > 0.86 || ( $sat < 0.14 && $l > 0.62 ) ) {
		return 'whites';
	}
	if ( $sat < 0.16 ) {
		return 'neutrals';
	}
	if ( $h >= 345 || $h < 12 ) {
		return $l > 0.62 ? 'pinks' : 'reds';
	}
	if ( $h >= 290 ) {
		return 'pinks';
	}
	if ( $h < 42 ) {
		return $l > 0.7 && $h < 25 ? 'pinks' : 'oranges';
	}
	if ( $h < 70 ) {
		return 'yellows';
	}
	if ( $h < 170 ) {
		return 'greens';
	}
	if ( $h < 255 ) {
		return 'blues';
	}
	return 'purples';
}

/**
 * The colour families with their names.
 *
 * @return array<string,string>
 */
function yf_img_hue_groups() {
	return array(
		'reds'     => __( 'Reds', 'yalla-flora' ),
		'pinks'    => __( 'Pinks', 'yalla-flora' ),
		'oranges'  => __( 'Oranges', 'yalla-flora' ),
		'yellows'  => __( 'Yellows', 'yalla-flora' ),
		'greens'   => __( 'Greens', 'yalla-flora' ),
		'blues'    => __( 'Blues', 'yalla-flora' ),
		'purples'  => __( 'Purples', 'yalla-flora' ),
		'whites'   => __( 'Whites', 'yalla-flora' ),
		'neutrals' => __( 'Neutrals', 'yalla-flora' ),
	);
}

/**
 * Mixes a #rrggbb colour with white.
 *
 * @param string $hex Colour.
 * @param float  $w   Share of white, 0–1.
 * @return string #rrggbb.
 */
function yf_img_tint( $hex, $w ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
		return '#ffffff';
	}
	$out = '#';
	for ( $i = 0; $i < 3; $i++ ) {
		$c    = hexdec( substr( $hex, $i * 2, 2 ) );
		$out .= sprintf( '%02x', (int) round( $c + ( 255 - $c ) * max( 0, min( 1, $w ) ) ) );
	}
	return $out;
}

/* ── Cut-outs ────────────────────────────────────────────────────── */

const YF_IMG_CUTOUT_VERSION = 3;

/**
 * The cut-out of an attachment, if one is usable.
 *
 * @param int  $att     Attachment.
 * @param bool $compute Make it now when missing.
 * @return array{url:string,url_sm:string,w:int,h:int,own:bool}|null
 */
function yf_img_cutout( $att, $compute = false ) {
	$att  = (int) $att;
	$meta = $att ? get_post_meta( $att, '_yf_cutout', true ) : '';
	if ( ! is_array( $meta ) || ( empty( $meta['own'] ) && (int) ( $meta['v'] ?? 0 ) !== YF_IMG_CUTOUT_VERSION ) ) {
		if ( ! $compute || ! $att ) {
			return null;
		}
		$meta = yf_img_cutout_make( $att );
	}
	if ( empty( $meta['ok'] ) ) {
		return null;
	}
	$up = wp_get_upload_dir();
	return array(
		'url'    => trailingslashit( $up['baseurl'] ) . $meta['file'],
		'url_sm' => trailingslashit( $up['baseurl'] ) . ( $meta['file_sm'] ?? $meta['file'] ),
		'w'      => (int) $meta['w'],
		'h'      => (int) $meta['h'],
		'own'    => ! empty( $meta['own'] ),
	);
}

/**
 * Makes the cut-out of an attachment with GD: the ground is filled from
 * the edges over pixels close to the edge colour, the mask is opened by one
 * pixel, eroded by one and feathered, then cropped to what is left. Only a
 * near-white, even ground is accepted, and only when 15–92% of the picture
 * remains; anything else keeps no cut-out (it is shown as a framed photo).
 *
 * @param int $att Attachment.
 * @return array Stored meta: ok, reason, file, file_sm, w, h, v.
 */
function yf_img_cutout_make( $att ) {
	$att  = (int) $att;
	$fail = function ( $why ) use ( $att ) {
		$m = array(
			'ok'     => false,
			'reason' => $why,
			'v'      => YF_IMG_CUTOUT_VERSION,
		);
		update_post_meta( $att, '_yf_cutout', $m );
		return $m;
	};
	$own = get_post_meta( $att, '_yf_cutout', true );
	if ( is_array( $own ) && ! empty( $own['own'] ) ) {
		return $own; // The shop's own cut-out is never replaced by a computed one.
	}
	$file = (string) get_attached_file( $att );
	if ( '' === $file || ! function_exists( 'imagecreatetruecolor' ) || ! function_exists( 'imagewebp' ) ) {
		return $fail( 'gd' );
	}
	$src = yf_img_open( $file );
	if ( ! $src ) {
		return $fail( 'open' );
	}
	if ( function_exists( 'wc_set_time_limit' ) ) {
		wc_set_time_limit( 60 );
	}
	$sw  = imagesx( $src );
	$sh  = imagesy( $src );
	$max = 760;
	$k   = min( 1, $max / max( $sw, $sh ) );
	$w   = max( 1, (int) round( $sw * $k ) );
	$h   = max( 1, (int) round( $sh * $k ) );
	$im  = imagecreatetruecolor( $w, $h );
	imagealphablending( $im, false );
	imagesavealpha( $im, true );
	imagefill( $im, 0, 0, imagecolorallocatealpha( $im, 255, 255, 255, 127 ) );
	imagecopyresampled( $im, $src, 0, 0, 0, 0, $w, $h, $sw, $sh );
	imagedestroy( $src );

	// Read every pixel once; alpha is kept apart (GD: 0 opaque … 127 clear).
	$px    = array();
	$alpha = array();
	for ( $y = 0; $y < $h; $y++ ) {
		for ( $x = 0; $x < $w; $x++ ) {
			$c       = imagecolorat( $im, $x, $y );
			$px[]    = $c & 0xFFFFFF;
			$alpha[] = ( $c >> 24 ) & 127;
		}
	}
	// A picture already cut out (transparent edges) keeps its own mask.
	$clear = 0;
	$ring  = 0;
	for ( $x = 0; $x < $w; $x += 2 ) {
		$clear += ( $alpha[ $x ] > 100 ) + ( $alpha[ ( $h - 1 ) * $w + $x ] > 100 );
		$ring  += 2;
	}
	for ( $y = 0; $y < $h; $y += 2 ) {
		$clear += ( $alpha[ $y * $w ] > 100 ) + ( $alpha[ $y * $w + $w - 1 ] > 100 );
		$ring  += 2;
	}
	$own_alpha = $clear / $ring >= 0.6;
	// The ground: the edge pixels' colour, and how even it is.
	$edge = array();
	for ( $x = 0; $x < $w; $x += 2 ) {
		$edge[] = $px[ $x ];
		$edge[] = $px[ ( $h - 1 ) * $w + $x ];
	}
	for ( $y = 0; $y < $h; $y += 2 ) {
		$edge[] = $px[ $y * $w ];
		$edge[] = $px[ $y * $w + $w - 1 ];
	}
	$sum = array( 0, 0, 0 );
	foreach ( $edge as $c ) {
		$sum[0] += ( $c >> 16 ) & 255;
		$sum[1] += ( $c >> 8 ) & 255;
		$sum[2] += $c & 255;
	}
	$n    = count( $edge );
	$mean = array( $sum[0] / $n, $sum[1] / $n, $sum[2] / $n );
	$var  = 0;
	foreach ( $edge as $c ) {
		$d    = ( ( ( $c >> 16 ) & 255 ) - $mean[0] ) ** 2 + ( ( ( $c >> 8 ) & 255 ) - $mean[1] ) ** 2 + ( ( $c & 255 ) - $mean[2] ) ** 2;
		$var += $d / 3;
	}
	$sd     = sqrt( $var / $n );
	$bright = ( $mean[0] + $mean[1] + $mean[2] ) / 3;
	$chroma = max( $mean ) - min( $mean );
	if ( ! $own_alpha && ( $bright < 228 || $chroma > 18 || $sd > 12 ) ) {
		imagedestroy( $im );
		return $fail( 'ground' );
	}
	// Flood the ground from the edges.
	$tol  = (int) apply_filters( 'yf_img_cutout_tolerance', 16 );
	$bg   = str_repeat( "\0", $w * $h );
	if ( $own_alpha ) {
		$mean = array( -999, -999, -999 ); // Nothing is "near" the ground: alpha alone decides.
		for ( $i = 0, $len = $w * $h; $i < $len; $i++ ) {
			if ( $alpha[ $i ] > 96 ) {
				$bg[ $i ] = "\1";
			}
		}
	}
	$near = function ( $c ) use ( $mean, $tol ) {
		return abs( ( ( $c >> 16 ) & 255 ) - $mean[0] ) < $tol && abs( ( ( $c >> 8 ) & 255 ) - $mean[1] ) < $tol && abs( ( $c & 255 ) - $mean[2] ) < $tol;
	};
	$stack = array();
	for ( $x = 0; $x < $w; $x++ ) {
		$stack[] = $x;
		$stack[] = ( $h - 1 ) * $w + $x;
	}
	for ( $y = 0; $y < $h; $y++ ) {
		$stack[] = $y * $w;
		$stack[] = $y * $w + $w - 1;
	}
	while ( $stack ) {
		$i = array_pop( $stack );
		if ( "\0" !== $bg[ $i ] || ! $near( $px[ $i ] ) ) {
			continue;
		}
		$bg[ $i ] = "\1";
		$x        = $i % $w;
		if ( $x > 0 ) {
			$stack[] = $i - 1;
		}
		if ( $x < $w - 1 ) {
			$stack[] = $i + 1;
		}
		if ( $i >= $w ) {
			$stack[] = $i - $w;
		}
		if ( $i < ( $h - 1 ) * $w ) {
			$stack[] = $i + $w;
		}
	}
	// Foreground mask, then open (erode + dilate), then erode once more.
	$fg = strtr( $bg, "\0\1", "\1\0" );
	$morph = function ( $m, $grow ) use ( $w, $h ) {
		$out = $m;
		$on  = $grow ? "\1" : "\0";
		for ( $i = 0, $len = $w * $h; $i < $len; $i++ ) {
			if ( ( $grow ? "\0" : "\1" ) !== $m[ $i ] ) {
				continue;
			}
			$x = $i % $w;
			if ( ( $x > 0 && $on === $m[ $i - 1 ] ) || ( $x < $w - 1 && $on === $m[ $i + 1 ] ) || ( $i >= $w && $on === $m[ $i - $w ] ) || ( $i < $len - $w && $on === $m[ $i + $w ] ) ) {
				$out[ $i ] = $on;
			}
		}
		return $out;
	};
	$fg   = $morph( $morph( $fg, false ), true );
	$fg   = $morph( $fg, false );
	$keep = substr_count( $fg, "\1" ) / ( $w * $h );
	if ( $keep < 0.15 || $keep > 0.92 ) {
		imagedestroy( $im );
		return $fail( 'coverage' );
	}
	// Bounds.
	$x0 = $w;
	$y0 = $h;
	$x1 = 0;
	$y1 = 0;
	for ( $i = 0, $len = $w * $h; $i < $len; $i++ ) {
		if ( "\1" === $fg[ $i ] ) {
			$x  = $i % $w;
			$y  = intdiv( $i, $w );
			$x0 = min( $x0, $x );
			$x1 = max( $x1, $x );
			$y0 = min( $y0, $y );
			$y1 = max( $y1, $y );
		}
	}
	$x0 = max( 0, $x0 - 2 );
	$y0 = max( 0, $y0 - 2 );
	$x1 = min( $w - 1, $x1 + 2 );
	$y1 = min( $h - 1, $y1 + 2 );
	$cw = $x1 - $x0 + 1;
	$ch = $y1 - $y0 + 1;
	$out = imagecreatetruecolor( $cw, $ch );
	imagealphablending( $out, false );
	imagesavealpha( $out, true );
	imagefill( $out, 0, 0, imagecolorallocatealpha( $out, 255, 255, 255, 127 ) );
	for ( $y = $y0; $y <= $y1; $y++ ) {
		for ( $x = $x0; $x <= $x1; $x++ ) {
			$i = $y * $w + $x;
			if ( "\1" !== $fg[ $i ] ) {
				continue;
			}
			// Feather: a pixel touching the ground is half transparent.
			$edge_px = ( $x > 0 && "\0" === $fg[ $i - 1 ] ) || ( $x < $w - 1 && "\0" === $fg[ $i + 1 ] ) || ( $y > 0 && "\0" === $fg[ $i - $w ] ) || ( $y < $h - 1 && "\0" === $fg[ $i + $w ] );
			$c       = $px[ $i ];
			$a       = max( $alpha[ $i ], $edge_px ? 64 : 0 );
			imagesetpixel( $out, $x - $x0, $y - $y0, imagecolorallocatealpha( $out, ( $c >> 16 ) & 255, ( $c >> 8 ) & 255, $c & 255, $a ) );
		}
	}
	imagedestroy( $im );
	$base = preg_replace( '/\.[a-z0-9]+$/i', '', $file );
	$big  = $base . '-cut.webp';
	$sm   = $base . '-cut-360.webp';
	imagewebp( $out, $big, 86 );
	$sk = min( 1, 360 / max( $cw, $ch ) );
	$s2 = imagecreatetruecolor( max( 1, (int) round( $cw * $sk ) ), max( 1, (int) round( $ch * $sk ) ) );
	imagealphablending( $s2, false );
	imagesavealpha( $s2, true );
	imagecopyresampled( $s2, $out, 0, 0, 0, 0, imagesx( $s2 ), imagesy( $s2 ), $cw, $ch );
	imagewebp( $s2, $sm, 84 );
	imagedestroy( $s2 );
	imagedestroy( $out );
	$up   = wp_get_upload_dir();
	$rel  = function ( $p ) use ( $up ) {
		return ltrim( str_replace( wp_normalize_path( $up['basedir'] ), '', wp_normalize_path( $p ) ), '/' );
	};
	$meta = array(
		'ok'      => true,
		'file'    => $rel( $big ),
		'file_sm' => $rel( $sm ),
		'w'       => $cw,
		'h'       => $ch,
		'keep'    => round( $keep, 3 ),
		'v'       => YF_IMG_CUTOUT_VERSION,
	);
	update_post_meta( $att, '_yf_cutout', $meta );
	return $meta;
}

/**
 * The cut-out of a product's main photograph.
 *
 * @param int  $product_id Product.
 * @param bool $compute    Make it now when missing.
 * @return array|null See yf_img_cutout().
 */
function yf_img_product_cutout( $product_id, $compute = false ) {
	$att = (int) get_post_thumbnail_id( (int) $product_id );
	return $att ? yf_img_cutout( $att, $compute ) : null;
}

/**
 * Cut-out files go with their attachment.
 *
 * @param int $att Attachment being deleted.
 */
function yf_img_cutout_delete( $att ) {
	$meta = get_post_meta( (int) $att, '_yf_cutout', true );
	if ( is_array( $meta ) && ! empty( $meta['ok'] ) && empty( $meta['own'] ) ) {
		$up = wp_get_upload_dir();
		foreach ( array( 'file', 'file_sm' ) as $k ) {
			if ( ! empty( $meta[ $k ] ) ) {
				wp_delete_file( trailingslashit( $up['basedir'] ) . $meta[ $k ] );
			}
		}
	}
}
add_action( 'delete_attachment', 'yf_img_cutout_delete' );

/**
 * New product photographs get their cut-out and the product its colour,
 * once the upload is done (after the response when possible).
 *
 * @param array $meta Metadata.
 * @param int   $id   Attachment.
 * @return array
 */
function yf_img_on_upload( $meta, $id ) {
	if ( wp_attachment_is_image( $id ) ) {
		delete_post_meta( $id, '_yf_cutout' );
		add_action(
			'shutdown',
			function () use ( $id ) {
				yf_img_cutout( $id, true );
			}
		);
	}
	return $meta;
}
add_filter( 'wp_generate_attachment_metadata', 'yf_img_on_upload', 30, 2 );

/**
 * When a product's main photograph changes, its colour is read again.
 *
 * @param int $id Product.
 */
function yf_img_on_product_save( $id ) {
	if ( 'product' === get_post_type( $id ) && ! wp_is_post_revision( $id ) ) {
		$att = (int) get_post_thumbnail_id( $id );
		if ( $att && (int) get_post_meta( $id, '_yf_rgb_img', true ) !== $att ) {
			yf_img_rgb( $id );
			yf_img_cutout( $att, true );
		}
	}
}
add_action( 'save_post_product', 'yf_img_on_product_save', 30 );

/* ── Admin: column, regenerate, bulk action, the shop's own cut-out ─ */

/**
 * Products list: a "Cut-out" column.
 *
 * @param array $cols Columns.
 * @return array
 */
function yf_img_admin_column( $cols ) {
	$out = array();
	foreach ( $cols as $k => $v ) {
		$out[ $k ] = $v;
		if ( 'thumb' === $k ) {
			$out['yf_cutout'] = esc_html__( 'Cut-out', 'yalla-flora' );
		}
	}
	if ( ! isset( $out['yf_cutout'] ) ) {
		$out['yf_cutout'] = esc_html__( 'Cut-out', 'yalla-flora' );
	}
	return $out;
}
add_filter( 'manage_edit-product_columns', 'yf_img_admin_column', 30 );

/**
 * The column's cell: the cut-out on a checker, or why there is none.
 *
 * @param string $col Column.
 * @param int    $id  Product.
 */
function yf_img_admin_cell( $col, $id ) {
	if ( 'yf_cutout' !== $col ) {
		return;
	}
	$att  = (int) get_post_thumbnail_id( $id );
	$cut  = $att ? yf_img_cutout( $att ) : null;
	$meta = $att ? get_post_meta( $att, '_yf_cutout', true ) : '';
	$rgb  = yf_img_rgb( $id, false );
	if ( $cut ) {
		printf(
			'<img src="%s" alt="" width="40" height="40" style="object-fit:contain;background:repeating-conic-gradient(#eee 0 25%%,#fff 0 50%%) 0 0/10px 10px;border-radius:4px">',
			esc_url( $cut['url_sm'] )
		);
		echo $cut['own'] ? ' <small>' . esc_html__( 'Own', 'yalla-flora' ) . '</small>' : '';
	} elseif ( is_array( $meta ) ) {
		$why = array(
			'ground'   => __( 'Photo kept: the ground is not plain white', 'yalla-flora' ),
			'coverage' => __( 'Photo kept: the subject fills too much or too little', 'yalla-flora' ),
		);
		echo '<small>' . esc_html( $why[ $meta['reason'] ?? '' ] ?? __( 'Photo kept', 'yalla-flora' ) ) . '</small>';
	} else {
		echo '<small>—</small>';
	}
	if ( $rgb ) {
		printf( ' <span title="%1$s" style="display:inline-block;width:10px;height:10px;border-radius:50%%;background:%1$s;vertical-align:middle"></span>', esc_attr( $rgb ) );
	}
	if ( $att ) {
		$url = wp_nonce_url( admin_url( 'admin-post.php?action=yf_cutout&id=' . $id ), 'yf_cutout_' . $id );
		printf( '<br><a href="%s">%s</a>', esc_url( $url ), esc_html__( 'Regenerate', 'yalla-flora' ) );
	}
}
add_action( 'manage_product_posts_custom_column', 'yf_img_admin_cell', 10, 2 );

/**
 * Rebuilds the cut-out and colour of one or more products.
 *
 * @param int[] $ids Products.
 * @return int How many have a cut-out now.
 */
function yf_img_rebuild( $ids ) {
	$n = 0;
	foreach ( array_map( 'intval', (array) $ids ) as $id ) {
		$att = (int) get_post_thumbnail_id( $id );
		if ( ! $att ) {
			continue;
		}
		$m = get_post_meta( $att, '_yf_cutout', true );
		if ( ! is_array( $m ) || empty( $m['own'] ) ) {
			delete_post_meta( $att, '_yf_cutout' );
		}
		delete_post_meta( $id, '_yf_rgb' );
		yf_img_rgb( $id );
		$n += yf_img_cutout( $att, true ) ? 1 : 0;
	}
	return $n;
}

/**
 * Regenerate link.
 */
function yf_img_admin_regenerate() {
	$id = isset( $_GET['id'] ) ? absint( $_GET['id'] ) : 0;
	check_admin_referer( 'yf_cutout_' . $id );
	if ( ! current_user_can( 'edit_post', $id ) ) {
		wp_die( esc_html__( 'Sorry, you are not allowed to do that.', 'yalla-flora' ) );
	}
	yf_img_rebuild( array( $id ) );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=product' ) );
	exit;
}
add_action( 'admin_post_yf_cutout', 'yf_img_admin_regenerate' );

/**
 * Bulk action on the products list.
 *
 * @param array $actions Actions.
 * @return array
 */
function yf_img_bulk_action( $actions ) {
	$actions['yf_cutout'] = __( 'Rebuild cut-outs and colours', 'yalla-flora' );
	return $actions;
}
add_filter( 'bulk_actions-edit-product', 'yf_img_bulk_action' );

/**
 * Runs the bulk action.
 *
 * @param string $to     Redirect.
 * @param string $action Action.
 * @param int[]  $ids    Products.
 * @return string
 */
function yf_img_bulk_handle( $to, $action, $ids ) {
	if ( 'yf_cutout' !== $action ) {
		return $to;
	}
	if ( function_exists( 'wc_set_time_limit' ) ) {
		wc_set_time_limit( 0 );
	}
	$ids = array_filter( (array) $ids, function ( $id ) {
		return current_user_can( 'edit_post', $id );
	} );
	return add_query_arg(
		array(
			'yf_cut'  => yf_img_rebuild( $ids ),
			'yf_cutn' => count( $ids ),
		),
		$to
	);
}
add_filter( 'handle_bulk_actions-edit-product', 'yf_img_bulk_handle', 10, 3 );

/**
 * Bulk action notice.
 */
function yf_img_bulk_notice() {
	if ( ! isset( $_GET['yf_cut'], $_GET['yf_cutn'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return;
	}
	printf(
		'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
		esc_html(
			sprintf(
				/* translators: 1: products with a cut-out, 2: products rebuilt. */
				__( 'Cut-outs rebuilt: %1$d of %2$d products have one; the others keep their framed photo.', 'yalla-flora' ),
				absint( $_GET['yf_cut'] ), // phpcs:ignore WordPress.Security.NonceVerification
				absint( $_GET['yf_cutn'] ) // phpcs:ignore WordPress.Security.NonceVerification
			)
		)
	);
}
add_action( 'admin_notices', 'yf_img_bulk_notice' );

/**
 * Product screen: a box to upload the shop's own cut-out (a PNG or WebP
 * with transparency), which then wins over the computed one.
 */
function yf_img_metabox() {
	add_meta_box( 'yf-cutout', __( 'Cut-out', 'yalla-flora' ), 'yf_img_metabox_html', 'product', 'side', 'low' );
}
add_action( 'add_meta_boxes', 'yf_img_metabox' );

/**
 * The product form must carry files.
 *
 * @param WP_Post $post Post.
 */
function yf_img_form_tag( $post ) {
	if ( 'product' === $post->post_type ) {
		echo ' enctype="multipart/form-data"';
	}
}
add_action( 'post_edit_form_tag', 'yf_img_form_tag' );

/**
 * Box contents.
 *
 * @param WP_Post $post Product.
 */
function yf_img_metabox_html( $post ) {
	$att = (int) get_post_thumbnail_id( $post->ID );
	$cut = $att ? yf_img_cutout( $att ) : null;
	wp_nonce_field( 'yf_cutout_own', 'yf_cutout_nonce' );
	if ( $cut ) {
		printf( '<p><img src="%s" alt="" style="max-width:100%%;height:auto;background:repeating-conic-gradient(#eee 0 25%%,#fff 0 50%%) 0 0/14px 14px"></p>', esc_url( $cut['url_sm'] ) );
	} else {
		echo '<p>' . esc_html__( 'No cut-out: this photograph is shown in a rounded frame.', 'yalla-flora' ) . '</p>';
	}
	echo '<p><label for="yf-cutout-file">' . esc_html__( 'Upload your own (PNG or WebP with a transparent ground)', 'yalla-flora' ) . '</label><br><input type="file" id="yf-cutout-file" name="yf_cutout_file" accept="image/png,image/webp"></p>';
	if ( $cut && $cut['own'] ) {
		echo '<p><label><input type="checkbox" name="yf_cutout_clear" value="1"> ' . esc_html__( 'Remove my own cut-out', 'yalla-flora' ) . '</label></p>';
	}
}

/**
 * Saves an uploaded cut-out on the product's main photograph.
 *
 * @param int $id Product.
 */
function yf_img_metabox_save( $id ) {
	if ( ! isset( $_POST['yf_cutout_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['yf_cutout_nonce'] ), 'yf_cutout_own' ) || ! current_user_can( 'edit_post', $id ) ) {
		return;
	}
	$att = (int) get_post_thumbnail_id( $id );
	if ( ! $att ) {
		return;
	}
	if ( ! empty( $_POST['yf_cutout_clear'] ) ) {
		delete_post_meta( $att, '_yf_cutout' );
		yf_img_cutout( $att, true );
	}
	if ( empty( $_FILES['yf_cutout_file']['tmp_name'] ) ) {
		return;
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	$up = wp_handle_upload(
		$_FILES['yf_cutout_file'], // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		array(
			'test_form' => false,
			'mimes'     => array(
				'png'  => 'image/png',
				'webp' => 'image/webp',
			),
		)
	);
	if ( empty( $up['file'] ) ) {
		return;
	}
	$size = wp_getimagesize( $up['file'] );
	$base = wp_normalize_path( wp_get_upload_dir()['basedir'] );
	$rel  = ltrim( str_replace( $base, '', wp_normalize_path( $up['file'] ) ), '/' );
	update_post_meta(
		$att,
		'_yf_cutout',
		array(
			'ok'      => true,
			'own'     => true,
			'file'    => $rel,
			'file_sm' => $rel,
			'w'       => $size ? (int) $size[0] : 800,
			'h'       => $size ? (int) $size[1] : 800,
			'v'       => YF_IMG_CUTOUT_VERSION,
		)
	);
}
add_action( 'save_post_product', 'yf_img_metabox_save', 20 );
