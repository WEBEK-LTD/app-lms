<?php
/**
 * Herbier: cut-outs. Product photographs shot on a plain white or black
 * ground get a second, transparent version (an extra attachment), so a
 * bouquet can stand on its own on any surface. The original is never
 * touched.
 *
 * How it works, in PHP GD only:
 * 1. The photograph is scaled to 1000 px on its long side and its border is
 *    read. A ground is recognised only when most of the border is one plain,
 *    near-white or near-black colour; any other photograph is left alone.
 * 2. A strict flood fill starts from the border and takes only pixels very
 *    close to the ground colour, and never crosses an edge (a jump in
 *    brightness). White petals have shading and outlines, so a strict fill
 *    stops at them instead of eating them.
 * 3. A second, gentler fill grows from that ground into soft shadows (grey,
 *    smooth, a little darker than the ground) and the anti-aliased rim, still
 *    stopped by edges.
 * 4. Pixels next to the ground get a partial alpha from their distance to
 *    the ground colour, and the ground's tint is taken out of them, so no
 *    white or black halo is left.
 * 5. The result is cropped to the flowers and saved as a WebP with alpha
 *    (PNG when WebP cannot be written).
 *
 * Holes enclosed by the bouquet are kept on purpose: a closed white area
 * inside a bouquet is more often a white flower than the ground.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_HB_CUTOUT_VERSION = 5;

if ( ! defined( 'YF_HB_CUTOUT_DARK_MAX' ) ) {
	define( 'YF_HB_CUTOUT_DARK_MAX', 0.1 );
}

/**
 * The cut-out of an attachment (0 when there is none).
 *
 * @param int $att Attachment id.
 * @return int
 */
function yf_hb_cutout_id( $att ) {
	$id = (int) get_post_meta( (int) $att, '_yf_hb_cutout', true );
	return ( $id && get_post( $id ) ) ? $id : 0;
}

/**
 * The cut-out of a product's main photograph (0 when there is none).
 *
 * @param int $product_id Product id.
 * @return int
 */
function yf_hb_product_cutout( $product_id ) {
	$thumb = (int) get_post_thumbnail_id( (int) $product_id );
	return $thumb ? yf_hb_cutout_id( $thumb ) : 0;
}

/**
 * Kind of ground along the border of an image.
 *
 * @param resource|\GdImage $im Image.
 * @param int               $w  Width.
 * @param int               $h  Height.
 * @return array{kind:string,r:int,g:int,b:int,share:float}|null kind white|black, or null.
 */
function yf_hb_cutout_ground( $im, $w, $h ) {
	$px = array();
	$step = max( 1, (int) floor( min( $w, $h ) / 200 ) );
	for ( $band = 0; $band < 3; $band++ ) {
		for ( $x = 0; $x < $w; $x += $step ) {
			$px[] = imagecolorat( $im, $x, $band );
			$px[] = imagecolorat( $im, $x, $h - 1 - $band );
		}
		for ( $y = 0; $y < $h; $y += $step ) {
			$px[] = imagecolorat( $im, $band, $y );
			$px[] = imagecolorat( $im, $w - 1 - $band, $y );
		}
	}
	$rs = array();
	$gs = array();
	$bs = array();
	foreach ( $px as $c ) {
		$rs[] = ( $c >> 16 ) & 255;
		$gs[] = ( $c >> 8 ) & 255;
		$bs[] = $c & 255;
	}
	sort( $rs );
	sort( $gs );
	sort( $bs );
	$m = (int) floor( count( $rs ) / 2 );
	$r = $rs[ $m ];
	$g = $gs[ $m ];
	$b = $bs[ $m ];
	$lum    = 0.299 * $r + 0.587 * $g + 0.114 * $b;
	$chroma = max( $r, $g, $b ) - min( $r, $g, $b );
	if ( $chroma > 24 ) {
		return null;
	}
	if ( $lum >= 215 ) {
		$kind = 'white';
	} elseif ( $lum <= 40 ) {
		$kind = 'black';
	} else {
		return null;
	}
	// Most of the border must be that ground (a photograph cropped tight on the flowers is left alone).
	$near = 0;
	foreach ( $px as $c ) {
		$d = abs( ( ( $c >> 16 ) & 255 ) - $r ) + abs( ( ( $c >> 8 ) & 255 ) - $g ) + abs( ( $c & 255 ) - $b );
		if ( $d <= 36 ) {
			$near++;
		}
	}
	$share = $near / max( 1, count( $px ) );
	if ( $share < 0.6 ) {
		return null;
	}
	return array(
		'kind'  => $kind,
		'r'     => $r,
		'g'     => $g,
		'b'     => $b,
		'share' => $share,
	);
}

/**
 * Builds the transparent version of a photograph.
 *
 * @param string $file Image path.
 * @return array{im:resource|\GdImage|null,note:string,kind:string}
 */
function yf_hb_cutout_render( $file ) {
	$src = yf_hb_gd_open( $file );
	if ( ! $src ) {
		return array( 'im' => null, 'note' => 'unreadable', 'kind' => '' );
	}
	$sw = imagesx( $src );
	$sh = imagesy( $src );
	$k  = min( 1, 1000 / max( $sw, $sh ) );
	$w  = max( 1, (int) round( $sw * $k ) );
	$h  = max( 1, (int) round( $sh * $k ) );
	$im = imagecreatetruecolor( $w, $h );
	imagecopyresampled( $im, $src, 0, 0, 0, 0, $w, $h, $sw, $sh );
	imagedestroy( $src );

	$ground = yf_hb_cutout_ground( $im, $w, $h );
	if ( ! $ground ) {
		imagedestroy( $im );
		return array( 'im' => null, 'note' => 'no plain ground', 'kind' => '' );
	}
	$white = 'white' === $ground['kind'];
	$gr    = $ground['r'];
	$gg    = $ground['g'];
	$gb    = $ground['b'];
	$glum  = 0.299 * $gr + 0.587 * $gg + 0.114 * $gb;
	$n     = $w * $h;

	// Brightness map, one byte a pixel.
	$lum = str_repeat( "\0", $n );
	for ( $y = 0; $y < $h; $y++ ) {
		$row = $y * $w;
		for ( $x = 0; $x < $w; $x++ ) {
			$c = imagecolorat( $im, $x, $y );
			$lum[ $row + $x ] = chr( (int) ( ( ( ( $c >> 16 ) & 255 ) * 77 + ( ( $c >> 8 ) & 255 ) * 150 + ( $c & 255 ) * 29 ) >> 8 ) );
		}
	}

	// 0 = subject, 1 = ground (strict), 2 = ground (shadow or rim).
	$mask  = str_repeat( "\0", $n );
	$queue = array();
	$edge  = function ( $i ) use ( $lum, $w, $h ) {
		$x = $i % $w;
		$y = (int) ( $i / $w );
		$l = $x > 0 ? ord( $lum[ $i - 1 ] ) : ord( $lum[ $i ] );
		$r = $x < $w - 1 ? ord( $lum[ $i + 1 ] ) : ord( $lum[ $i ] );
		$u = $y > 0 ? ord( $lum[ $i - $w ] ) : ord( $lum[ $i ] );
		$d = $y < $h - 1 ? ord( $lum[ $i + $w ] ) : ord( $lum[ $i ] );
		return abs( $r - $l ) + abs( $d - $u );
	};
	$dist = function ( $c ) use ( $gr, $gg, $gb ) {
		return abs( ( ( $c >> 16 ) & 255 ) - $gr ) + abs( ( ( $c >> 8 ) & 255 ) - $gg ) + abs( ( $c & 255 ) - $gb );
	};
	$tight = $white ? 14 : 30; // Black grounds carry more JPEG noise.

	// Pass 1: strict ground from the border.
	for ( $x = 0; $x < $w; $x++ ) {
		$queue[] = $x;
		$queue[] = ( $h - 1 ) * $w + $x;
	}
	for ( $y = 1; $y < $h - 1; $y++ ) {
		$queue[] = $y * $w;
		$queue[] = $y * $w + $w - 1;
	}
	$seeds = $queue;
	// A thin frame (a 1–2 px line some photographs carry) is ground too: the fill starts inside it.
	for ( $f = 0; $f < 2; $f++ ) {
		for ( $x = 0; $x < $w; $x++ ) {
			$mask[ $f * $w + $x ]             = "\1";
			$mask[ ( $h - 1 - $f ) * $w + $x ] = "\1";
			$queue[] = ( 2 * $w ) + $x;
			$queue[] = ( $h - 3 ) * $w + $x;
		}
		for ( $y = 0; $y < $h; $y++ ) {
			$mask[ $y * $w + $f ]          = "\1";
			$mask[ $y * $w + $w - 1 - $f ] = "\1";
			$queue[] = $y * $w + 2;
			$queue[] = $y * $w + $w - 3;
		}
	}
	for ( $q = 0; $q < count( $queue ); $q++ ) { // phpcs:ignore Generic.CodeAnalysis.ForLoopWithTestFunctionCall.NotAllowed -- the queue grows.
		$i = $queue[ $q ];
		if ( "\0" !== $mask[ $i ] ) {
			continue;
		}
		$c = imagecolorat( $im, $i % $w, (int) ( $i / $w ) );
		if ( $dist( $c ) > $tight || $edge( $i ) > ( $white ? 24 : 30 ) ) {
			continue;
		}
		$mask[ $i ] = "\1";
		$x = $i % $w;
		if ( $x > 0 ) {
			$queue[] = $i - 1;
		}
		if ( $x < $w - 1 ) {
			$queue[] = $i + 1;
		}
		if ( $i >= $w ) {
			$queue[] = $i - $w;
		}
		if ( $i < $n - $w ) {
			$queue[] = $i + $w;
		}
	}
	unset( $queue );

	// Pass 2: soft shadows and the rim, grown from the strict ground only.
	$queue = array();
	for ( $i = 0; $i < $n; $i++ ) {
		if ( "\1" === $mask[ $i ] ) {
			$queue[] = $i;
		}
	}
	if ( count( $queue ) < $n * 0.08 ) {
		imagedestroy( $im );
		return array( 'im' => null, 'note' => 'ground too small', 'kind' => $ground['kind'] );
	}
	for ( $q = 0; $q < count( $queue ); $q++ ) { // phpcs:ignore Generic.CodeAnalysis.ForLoopWithTestFunctionCall.NotAllowed -- the queue grows.
		$i  = $queue[ $q ];
		$x  = $i % $w;
		$nb = array();
		if ( $x > 0 ) {
			$nb[] = $i - 1;
		}
		if ( $x < $w - 1 ) {
			$nb[] = $i + 1;
		}
		if ( $i >= $w ) {
			$nb[] = $i - $w;
		}
		if ( $i < $n - $w ) {
			$nb[] = $i + $w;
		}
		foreach ( $nb as $j ) {
			if ( "\0" !== $mask[ $j ] ) {
				continue;
			}
			$c  = imagecolorat( $im, $j % $w, (int) ( $j / $w ) );
			$r  = ( $c >> 16 ) & 255;
			$g  = ( $c >> 8 ) & 255;
			$b  = $c & 255;
			$ch = max( $r, $g, $b ) - min( $r, $g, $b );
			$l  = ord( $lum[ $j ] );
			$e  = $edge( $j );
			if ( $white ) {
				// A shadow: neutral, smooth, darker than the ground but not dark.
				$shadow = $ch <= 7 && $l >= 160 && $l <= $glum - 3 && $e <= 8;
			} else {
				// On black, a "shadow" is a lighter, neutral haze.
				$shadow = ( $l <= 45 && $ch <= 16 && $e <= 14 ) || ( $ch <= 7 && $l <= 60 && $e <= 8 );
			}
			if ( $shadow || ( $dist( $c ) <= $tight * 2 && $e <= 14 ) ) {
				$mask[ $j ] = "\2";
				$queue[]    = $j;
			}
		}
	}
	unset( $queue, $seeds );

	// Specks: small opaque islands cut off from everything else (dust, a fleck of shadow) become ground.
	$speck = max( 120, (int) ( $n * 0.0008 ) );
	$seen  = str_repeat( "\0", $n );
	for ( $s0 = 0; $s0 < $n; $s0++ ) {
		if ( "\0" !== $mask[ $s0 ] || "\0" !== $seen[ $s0 ] ) {
			continue;
		}
		$part         = array( $s0 );
		$seen[ $s0 ]  = "\1";
		for ( $q = 0; $q < count( $part ) && count( $part ) <= $speck; $q++ ) { // phpcs:ignore Generic.CodeAnalysis.ForLoopWithTestFunctionCall.NotAllowed -- the list grows.
			$i = $part[ $q ];
			$x = $i % $w;
			foreach ( array( $x > 0 ? $i - 1 : -1, $x < $w - 1 ? $i + 1 : -1, $i - $w, $i + $w ) as $j ) {
				if ( $j >= 0 && $j < $n && "\0" === $mask[ $j ] && "\0" === $seen[ $j ] ) {
					$seen[ $j ] = "\1";
					$part[]     = $j;
				}
			}
		}
		if ( count( $part ) <= $speck ) {
			foreach ( $part as $i ) {
				$mask[ $i ] = "\2";
			}
		} else {
			// A large part: mark the rest of it as seen without keeping the list.
			$stack = array_slice( $part, $q );
			while ( $stack ) {
				$i = array_pop( $stack );
				$x = $i % $w;
				foreach ( array( $x > 0 ? $i - 1 : -1, $x < $w - 1 ? $i + 1 : -1, $i - $w, $i + $w ) as $j ) {
					if ( $j >= 0 && $j < $n && "\0" === $mask[ $j ] && "\0" === $seen[ $j ] ) {
						$seen[ $j ] = "\1";
						$stack[]    = $j;
					}
				}
			}
		}
	}
	unset( $seen );

	// Alpha, de-haloed rim, and the crop box.
	$out = imagecreatetruecolor( $w, $h );
	imagealphablending( $out, false );
	imagesavealpha( $out, true );
	$clear = imagecolorallocatealpha( $out, 0, 0, 0, 127 );
	imagefill( $out, 0, 0, $clear );
	$minx = $w;
	$miny = $h;
	$maxx = -1;
	$maxy = -1;
	$soft = $white ? 90 : 110;
	for ( $y = 0; $y < $h; $y++ ) {
		for ( $x = 0; $x < $w; $x++ ) {
			$i = $y * $w + $x;
			if ( "\0" !== $mask[ $i ] ) {
				continue;
			}
			$c = imagecolorat( $im, $x, $y );
			$r = ( $c >> 16 ) & 255;
			$g = ( $c >> 8 ) & 255;
			$b = $c & 255;
			$a = 1.0;
			// Next to the ground: partial alpha from the distance to it, and its tint taken out.
			$touch = ( $x > 0 && "\0" !== $mask[ $i - 1 ] ) || ( $x < $w - 1 && "\0" !== $mask[ $i + 1 ] ) || ( $y > 0 && "\0" !== $mask[ $i - $w ] ) || ( $y < $h - 1 && "\0" !== $mask[ $i + $w ] );
			if ( $touch ) {
				$a = max( 0.25, min( 1, $dist( $c ) / $soft ) );
				if ( $a < 1 ) {
					$r = (int) max( 0, min( 255, ( $r - ( 1 - $a ) * $gr ) / $a ) );
					$g = (int) max( 0, min( 255, ( $g - ( 1 - $a ) * $gg ) / $a ) );
					$b = (int) max( 0, min( 255, ( $b - ( 1 - $a ) * $gb ) / $a ) );
				}
			}
			imagesetpixel( $out, $x, $y, imagecolorallocatealpha( $out, $r, $g, $b, (int) round( 127 * ( 1 - $a ) ) ) );
			$minx = min( $minx, $x );
			$maxx = max( $maxx, $x );
			$miny = min( $miny, $y );
			$maxy = max( $maxy, $y );
		}
	}
	// Quality gate, black grounds only: when much of what is left is itself near-black (a chocolate
	// cake, a black box), the fill cannot tell subject from ground. Keep the original then.
	if ( ! $white ) {
		$solid = 0;
		$dark  = 0;
		for ( $i = 0; $i < $n; $i += 3 ) {
			if ( "\0" !== $mask[ $i ] ) {
				continue;
			}
			$solid++;
			if ( $dist( imagecolorat( $im, $i % $w, (int) ( $i / $w ) ) ) <= $tight ) {
				$dark++;
			}
		}
		$GLOBALS['yf_hb_cutout_rim'] = $dark / max( 1, $solid ); // Read by the tuning tools.
		if ( $dark / max( 1, $solid ) > YF_HB_CUTOUT_DARK_MAX ) {
			imagedestroy( $out );
			imagedestroy( $im );
			return array( 'im' => null, 'note' => 'dark subject on dark ground', 'kind' => $ground['kind'] );
		}
	}
	imagedestroy( $im );
	if ( $maxx < 0 || ( $maxx - $minx ) * ( $maxy - $miny ) < $n * 0.04 ) {
		imagedestroy( $out );
		return array( 'im' => null, 'note' => 'nothing left', 'kind' => $ground['kind'] );
	}
	$pad  = (int) round( max( $w, $h ) * 0.02 );
	$minx = max( 0, $minx - $pad );
	$miny = max( 0, $miny - $pad );
	$cw   = min( $w, $maxx + $pad + 1 ) - $minx;
	$chh  = min( $h, $maxy + $pad + 1 ) - $miny;
	$crop = imagecreatetruecolor( $cw, $chh );
	imagealphablending( $crop, false );
	imagesavealpha( $crop, true );
	imagefill( $crop, 0, 0, imagecolorallocatealpha( $crop, 0, 0, 0, 127 ) );
	imagecopy( $crop, $out, 0, 0, $minx, $miny, $cw, $chh );
	imagedestroy( $out );
	return array( 'im' => $crop, 'note' => '', 'kind' => $ground['kind'] );
}

/**
 * Makes (or remakes) the cut-out of one attachment.
 *
 * @param int  $att   Attachment id.
 * @param bool $force Rebuild even when one exists.
 * @return string Note: made | kept | skipped: <reason>.
 */
function yf_hb_cutout_make( $att, $force = false ) {
	$att = (int) $att;
	if ( ! $att || ! function_exists( 'imagecreatetruecolor' ) ) {
		return 'skipped: no GD';
	}
	$have = (int) get_post_meta( $att, '_yf_hb_cutout_v', true );
	if ( ! $force && YF_HB_CUTOUT_VERSION === $have ) {
		return 'kept';
	}
	$file = get_attached_file( $att );
	if ( ! $file || ! is_readable( $file ) ) {
		return 'skipped: missing file';
	}
	if ( function_exists( 'wp_raise_memory_limit' ) ) {
		wp_raise_memory_limit( 'image' );
	}
	$old = yf_hb_cutout_id( $att );
	$res = yf_hb_cutout_render( $file );
	update_post_meta( $att, '_yf_hb_cutout_v', YF_HB_CUTOUT_VERSION );
	if ( ! $res['im'] ) {
		update_post_meta( $att, '_yf_hb_cutout_note', $res['note'] );
		if ( $old ) {
			wp_delete_attachment( $old, true );
		}
		delete_post_meta( $att, '_yf_hb_cutout' );
		return 'skipped: ' . $res['note'];
	}

	$dir  = trailingslashit( dirname( $file ) );
	$base = pathinfo( $file, PATHINFO_FILENAME ) . '-cutout';
	$webp = function_exists( 'imagewebp' );
	$path = $dir . wp_unique_filename( $dir, $base . ( $webp ? '.webp' : '.png' ) );
	$ok   = $webp ? imagewebp( $res['im'], $path, 86 ) : imagepng( $res['im'], $path, 6 );
	imagedestroy( $res['im'] );
	if ( ! $ok ) {
		return 'skipped: could not write';
	}
	if ( $old ) {
		wp_delete_attachment( $old, true );
	}
	$id = wp_insert_attachment(
		array(
			'post_mime_type' => $webp ? 'image/webp' : 'image/png',
			'post_title'     => get_the_title( $att ) . ' (cut-out)',
			'post_status'    => 'inherit',
		),
		$path,
		(int) wp_get_post_parent_id( $att )
	);
	if ( ! $id || is_wp_error( $id ) ) {
		return 'skipped: could not save';
	}
	if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
		require_once ABSPATH . 'wp-admin/includes/image.php';
	}
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $path ) );
	update_post_meta( $id, '_yf_hb_cutout_of', $att );
	update_post_meta( $id, '_wp_attachment_image_alt', (string) get_post_meta( $att, '_wp_attachment_image_alt', true ) );
	update_post_meta( $att, '_yf_hb_cutout', (int) $id );
	update_post_meta( $att, '_yf_hb_cutout_note', $res['kind'] );
	return 'made';
}

/**
 * Cut-outs for a batch of products (their main photograph).
 *
 * @param int  $offset Offset.
 * @param int  $limit  Batch size (0: all).
 * @param bool $force  Rebuild existing ones.
 * @return array{done:int,total:int,made:int}
 */
function yf_hb_cutout_rebuild( $offset = 0, $limit = 0, $force = false ) {
	$ids   = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => array( 'publish', 'private', 'draft' ),
			'fields'         => 'ids',
			'posts_per_page' => -1,
			'orderby'        => 'ID',
			'order'          => 'ASC',
		)
	);
	$total = count( $ids );
	$slice = $limit ? array_slice( $ids, $offset, $limit ) : $ids;
	$made  = 0;
	foreach ( $slice as $id ) {
		$thumb = (int) get_post_thumbnail_id( $id );
		if ( $thumb && 'made' === yf_hb_cutout_make( $thumb, $force ) ) {
			$made++;
		}
	}
	return array(
		'done'  => min( $total, $offset + count( $slice ) ),
		'total' => $total,
		'made'  => $made,
	);
}

/**
 * A product saved with a new main photograph gets its cut-out in the
 * background (never while the editor waits).
 *
 * @param int $post_id Product id.
 */
function yf_hb_cutout_on_save( $post_id ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	$thumb = (int) get_post_thumbnail_id( $post_id );
	if ( $thumb && YF_HB_CUTOUT_VERSION !== (int) get_post_meta( $thumb, '_yf_hb_cutout_v', true ) && ! wp_next_scheduled( 'yf_hb_cutout_event', array( $thumb ) ) ) {
		wp_schedule_single_event( time() + 10, 'yf_hb_cutout_event', array( $thumb ) );
	}
}
add_action( 'save_post_product', 'yf_hb_cutout_on_save', 30 );
add_action( 'yf_hb_cutout_event', 'yf_hb_cutout_make' );

/**
 * A deleted photograph takes its cut-out with it; a deleted cut-out is
 * forgotten by its photograph.
 *
 * @param int $att Attachment id.
 */
function yf_hb_cutout_on_delete( $att ) {
	$of = (int) get_post_meta( $att, '_yf_hb_cutout_of', true );
	if ( $of ) {
		delete_post_meta( $of, '_yf_hb_cutout' );
		return;
	}
	$cut = (int) get_post_meta( $att, '_yf_hb_cutout', true );
	if ( $cut ) {
		delete_post_meta( $att, '_yf_hb_cutout' );
		wp_delete_attachment( $cut, true );
	}
}
add_action( 'delete_attachment', 'yf_hb_cutout_on_delete' );

/**
 * Cut-outs stay out of the media grid's way: they are listed under their
 * photograph, not as products' photographs of their own.
 *
 * @param array $q Query args.
 * @return array
 */
function yf_hb_cutout_hide_in_media( $q ) {
	$mq   = isset( $q['meta_query'] ) && is_array( $q['meta_query'] ) ? $q['meta_query'] : array();
	$mq[] = array(
		'key'     => '_yf_hb_cutout_of',
		'compare' => 'NOT EXISTS',
	);
	$q['meta_query'] = $mq; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- media grid only.
	return $q;
}
add_filter( 'ajax_query_attachments_args', 'yf_hb_cutout_hide_in_media' );
