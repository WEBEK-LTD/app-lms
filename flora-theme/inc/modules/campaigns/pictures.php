<?php
/**
 * The pictures inside the emails, drawn from the shop's own flowers: a stage
 * with its light, its shadow and its petals, product tiles, cropped photos,
 * the logo and the coloured marks. Mailboxes show neither WebP nor SVG nor
 * CSS scenes, so each one is a plain JPEG or PNG at twice its size, drawn
 * once and kept in uploads/yf-mail.
 *
 * A picture is asked for by a key that says everything about it, for example
 * "scene|402|halo|640x480|100|center|#fffdfc|#fffdfc|#e3245c|…". The email
 * renderers (PHP and the editor's) build the same keys.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_CMP_PICS = 1; // Goes up when the drawings change.

/**
 * Where the pictures are kept.
 *
 * @return string[] Path and address, with a slash at the end.
 */
function yf_cmp_pic_dir() {
	$up = wp_get_upload_dir();
	return array( trailingslashit( $up['basedir'] ) . 'yf-mail/', trailingslashit( set_url_scheme( $up['baseurl'] ) ) . 'yf-mail/' );
}

/**
 * A picture by its key; drawn the first time it is asked for.
 *
 * @param string $key Key.
 * @return array|null url, width, height (as shown); url is '' when it cannot be made. Null: not drawn yet, see yf_cmp_pics_later().
 */
function yf_cmp_pic( $key ) {
	$a    = explode( '|', (string) $key );
	$make = array(
		'scene'  => 'yf_cmp_pic_scene',
		'stage'  => 'yf_cmp_pic_stage',
		'photo'  => 'yf_cmp_pic_photo',
		'logo'   => 'yf_cmp_pic_logo',
		'icon'   => 'yf_cmp_pic_icon',
		'qr'     => 'yf_cmp_pic_qr',
		'leaf'   => 'yf_cmp_pic_leaf',
		'petals' => 'yf_cmp_pic_petals',
		'clock'  => 'yf_cmp_pic_clock',
	);
	$none = array( '', 0, 0 );
	if ( ! isset( $make[ $a[0] ] ) ) {
		return $none;
	}
	try {
		$p = $make[ $a[0] ]( $a, $key );
	} catch ( RuntimeException $e ) {
		return null; // Not drawn yet.
	} catch ( Throwable $e ) {
		$p = $none; // One picture that cannot be drawn must not stop the email.
	}
	return $p ? $p : $none;
}

/**
 * Leaves the pictures that are not drawn yet for later: a screen opens at
 * once and asks for them one by one.
 *
 * @param bool|null $set Turn it on or off.
 * @return bool
 */
function yf_cmp_pics_later( $set = null ) {
	static $later = false;
	if ( null !== $set ) {
		$later = (bool) $set;
	}
	return $later;
}

/**
 * Draws a picture once and gives its address.
 *
 * @param string   $key  Key (with whatever else decides how it looks).
 * @param string   $ext  jpg | png | gif.
 * @param callable $draw ( string $file ): bool.
 * @return string Address, '' on failure.
 */
function yf_cmp_pic_file( $key, $ext, callable $draw ) {
	list( $dir, $url ) = yf_cmp_pic_dir();
	$name = strtok( $key, '|' ) . '-' . substr( md5( $key . '|' . YF_CMP_PICS ), 0, 16 ) . '.' . $ext;
	if ( ! file_exists( $dir . $name ) ) {
		if ( yf_cmp_pics_later() ) {
			throw new RuntimeException( 'later' );
		}
		if ( ! function_exists( 'imagecreatetruecolor' ) || ! wp_mkdir_p( $dir ) ) {
			return '';
		}
		wp_raise_memory_limit( 'image' );
		$tmp = $dir . $name . '.' . wp_rand() . '.tmp';
		if ( ! $draw( $tmp ) || ! file_exists( $tmp ) ) {
			return '';
		}
		rename( $tmp, $dir . $name ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- complete or not there, never half a picture.
	}
	return $url . $name;
}

/**
 * Deletes pictures nothing uses any more: an email that has been sent keeps
 * its pictures for good, a draft draws its own again when it is opened.
 */
function yf_cmp_pics_clean() {
	global $wpdb;
	list( $dir ) = yf_cmp_pic_dir();
	$old = array();
	foreach ( is_dir( $dir ) ? (array) scandir( $dir ) : array() as $f ) {
		$f = $dir . $f;
		if ( preg_match( '/\.(jpg|png|gif|tmp)$/', $f ) && filemtime( $f ) < time() - 14 * DAY_IN_SECONDS ) {
			$old[ basename( $f ) ] = $f;
		}
	}
	if ( ! $old ) {
		return;
	}
	$last = 0;
	do {
		$r = $wpdb->get_row( $wpdb->prepare( 'SELECT id, mail FROM ' . yf_cmp_table( 'campaigns' ) . ' WHERE id > %d AND mail IS NOT NULL ORDER BY id LIMIT 1', $last ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		if ( $r ) {
			$last = (int) $r->id;
			if ( preg_match_all( '#yf-mail\\\\?/([a-z]+-[a-f0-9]{16}\.[a-z]{3})#', $r->mail, $m ) ) {
				$old = array_diff_key( $old, array_flip( $m[1] ) );
			}
		}
	} while ( $r && $old );
	array_map( 'wp_delete_file', $old );
}
add_action( 'wp_scheduled_delete', 'yf_cmp_pics_clean' );

/* ---------------------------------------------------------- reading a key */

/**
 * Width and height out of a key ("640x480").
 *
 * @param string $s Part of the key.
 * @return int[]
 */
function yf_cmp_pic_size( $s ) {
	$p = array_map( 'intval', explode( 'x', (string) $s ) );
	return array( max( 8, min( 640, $p[0] ) ), max( 0, min( 1200, $p[1] ?? 0 ) ) );
}

/**
 * A colour out of a key.
 *
 * @param string $s    Part of the key.
 * @param string $else Otherwise.
 * @return string
 */
function yf_cmp_pic_hex( $s, $else = '#ffffff' ) {
	return preg_match( '/^#[0-9a-f]{6}$/', (string) $s ) ? (string) $s : $else;
}

/**
 * A product's flowers, cut out of their photograph.
 *
 * @param int $product Product.
 * @return array|null im, x, y, w, h (the part that is not empty), stamp.
 */
function yf_cmp_pic_cut( $product ) {
	$att = (int) get_post_thumbnail_id( (int) $product );
	$cut = $att && function_exists( 'yf_popup_cut' ) ? yf_popup_cut( $att ) : null;
	if ( ! $cut ) {
		return null;
	}
	$up   = wp_get_upload_dir();
	$file = str_replace( trailingslashit( $up['baseurl'] ), trailingslashit( $up['basedir'] ), $cut['url'] );
	return array(
		'file'  => $file,
		'stamp' => basename( $file ) . '.' . (int) @filemtime( $file ), // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
	);
}

/**
 * Opens a cut-out and finds where its flowers are.
 *
 * @param array $cut See yf_cmp_pic_cut().
 * @return array|null im, x, y, w, h.
 */
function yf_cmp_pic_cut_open( array $cut ) {
	$im = yf_img_open( $cut['file'] );
	if ( ! $im ) {
		return null;
	}
	if ( ! imageistruecolor( $im ) ) {
		imagepalettetotruecolor( $im );
	}
	imagealphablending( $im, false );
	imagesavealpha( $im, true );
	yf_cmp_cut_holes( $im );
	yf_cmp_cut_edge( $im );
	yf_cmp_cut_crumbs( $im );
	$w  = imagesx( $im );
	$h  = imagesy( $im );
	$st = max( 1, (int) floor( min( $w, $h ) / 120 ) );
	$x0 = $w;
	$x1 = 0;
	$y0 = $h;
	$y1 = 0;
	for ( $y = 0; $y < $h; $y += $st ) {
		for ( $x = 0; $x < $w; $x += $st ) {
			if ( ( ( imagecolorat( $im, $x, $y ) >> 24 ) & 127 ) < 90 ) {
				$x0 = min( $x0, $x );
				$x1 = max( $x1, $x );
				$y0 = min( $y0, $y );
				$y1 = max( $y1, $y );
			}
		}
	}
	if ( $x1 <= $x0 || $y1 <= $y0 ) {
		return null;
	}
	$x0 = max( 0, $x0 - $st );
	$y0 = max( 0, $y0 - $st );
	return array(
		'im' => $im,
		'x'  => $x0,
		'y'  => $y0,
		'w'  => min( $w, $x1 + $st ) - $x0,
		'h'  => min( $h, $y1 + $st ) - $y0,
	);
}

/**
 * Finds the islands of a cut-out: patches of white paper, or whatever is left
 * standing on its own.
 *
 * @param GdImage|resource $im    Cut-out.
 * @param bool             $white White patches instead of everything visible.
 * @return array[] Islands: runs of pixels as array( y, from, to ).
 */
function yf_cmp_cut_isles( $im, $white ) {
	$w    = imagesx( $im );
	$h    = imagesy( $im );
	$up   = array(); // Run => a run of the same island seen earlier.
	$runs = array();
	$last = array();
	$find = function ( $i ) use ( &$up ) {
		while ( $up[ $i ] !== $i ) {
			$up[ $i ] = $up[ $up[ $i ] ];
			$i        = $up[ $i ];
		}
		return $i;
	};
	for ( $y = 0; $y < $h; $y++ ) {
		$now  = array();
		$from = -1;
		for ( $x = 0; $x <= $w; $x++ ) {
			$c = $x < $w ? imagecolorat( $im, $x, $y ) : 0x7F000000;
			if ( $c < 0x40000000 && ( ! $white || ( ( $c >> 16 & 255 ) > 232 && ( $c >> 8 & 255 ) > 238 && ( $c & 255 ) > 226 ) ) ) {
				$from = $from < 0 ? $x : $from;
			} elseif ( $from >= 0 ) {
				$id        = count( $runs );
				$up[ $id ] = $id;
				$runs[]    = array( $y, $from, $x - 1 );
				$now[]     = $id;
				foreach ( $last as $k ) {
					if ( $runs[ $k ][1] <= $x && $runs[ $k ][2] >= $from - 1 ) {
						$up[ $find( $k ) ] = $find( $id );
					}
				}
				$from = -1;
			}
		}
		$last = $now;
	}
	$out = array();
	foreach ( $runs as $id => $r ) {
		$out[ $find( $id ) ][] = $r;
	}
	return $out;
}

/**
 * Makes an island see-through.
 *
 * @param GdImage|resource $im   Cut-out.
 * @param array[]          $runs Its runs.
 */
function yf_cmp_cut_drop( $im, array $runs ) {
	foreach ( $runs as $r ) {
		imageline( $im, $r[1], $r[0], $r[2], $r[0], 0x7FFFFFFF );
	}
}

/**
 * Opens the gaps between stems and leaves: islands of the white paper the
 * flowers were photographed on. White petals and white paper wraps stay: their
 * light fades out slowly, a gap ends at a dark leaf.
 *
 * @param GdImage|resource $im Cut-out.
 */
function yf_cmp_cut_holes( $im ) {
	$w = imagesx( $im );
	foreach ( yf_cmp_cut_isles( $im, true ) as $runs ) {
		$size = 0;
		$seen = 0;
		$dark = 0;
		foreach ( $runs as $r ) {
			$size += $r[2] - $r[1] + 1;
			foreach ( array( $r[1] - 5, $r[2] + 5 ) as $x ) {
				$c = $x >= 0 && $x < $w ? imagecolorat( $im, $x, $r[0] ) : 0x7F000000;
				if ( $c < 0x40000000 ) {
					++$seen;
					$dark += ( $c >> 16 & 255 ) * 3 + ( $c >> 8 & 255 ) * 6 + ( $c & 255 ) < 1350 ? 1 : 0;
				}
			}
		}
		if ( $size >= 12 && $seen > 3 && $dark > $seen * 0.7 ) {
			yf_cmp_cut_drop( $im, $runs );
		}
	}
}

/**
 * Drops the crumbs that float beside the flowers.
 *
 * @param GdImage|resource $im Cut-out.
 */
function yf_cmp_cut_crumbs( $im ) {
	$isles = yf_cmp_cut_isles( $im, false );
	$size  = array();
	foreach ( $isles as $k => $runs ) {
		$size[ $k ] = 0;
		foreach ( $runs as $r ) {
			$size[ $k ] += $r[2] - $r[1] + 1;
		}
	}
	$least = $size ? max( $size ) * 0.012 : 0;
	foreach ( $isles as $k => $runs ) {
		if ( $size[ $k ] < $least ) {
			yf_cmp_cut_drop( $im, $runs );
		}
	}
}

/**
 * Takes the white rim off a cut-out. Its edge pixels still hold some of the
 * white paper behind them: they get the colour of the flower a little further
 * in and as much transparency as there was paper. Loose white threads go.
 *
 * @param GdImage|resource $im Cut-out.
 */
function yf_cmp_cut_edge( $im ) {
	$w    = imagesx( $im );
	$h    = imagesy( $im );
	$new  = array();
	$edge = function ( $x, $y, $dx, $dy, $len ) use ( $im, &$new, $w ) {
		$deep = min( 5, intdiv( $len, 2 ) );
		$f    = imagecolorat( $im, $x + $dx * $deep, $y + $dy * $deep );
		$fc   = array( $f >> 16 & 255, $f >> 8 & 255, $f & 255 );
		$low  = min( $fc );
		if ( $low > 205 ) {
			return; // A white flower has no rim.
		}
		$sh = array( 16, 8, 0 )[ array_search( $low, $fc, true ) ];
		for ( $i = 0; $i < min( 3, $deep ); $i++ ) {
			$px = $x + $dx * $i;
			$py = $y + $dy * $i;
			$c  = imagecolorat( $im, $px, $py );
			$v  = $c >> $sh & 255;
			if ( $v < $low + 10 ) {
				continue;
			}
			$a  = max( $c >> 24 & 127, (int) round( 127 * ( $v - $low ) / ( 255 - $low ) ) );
			$at = $py * $w + $px;
			if ( ! isset( $new[ $at ] ) || ( $new[ $at ] >> 24 ) < $a ) {
				$new[ $at ] = $a << 24 | ( $f & 0xFFFFFF );
			}
		}
	};
	$thin = function ( $x, $y, $dx, $dy, $len ) use ( $im, &$new, $w, $h ) {
		for ( $i = 0; $i < $len; $i++ ) {
			$c = imagecolorat( $im, $x + $dx * $i, $y + $dy * $i );
			if ( min( $c >> 16 & 255, $c >> 8 & 255, $c & 255 ) < 176 ) {
				return false;
			}
		}
		for ( $i = -2; $i < $len + 2; $i++ ) {
			$px = max( 0, min( $w - 1, $x + $dx * $i ) );
			$py = max( 0, min( $h - 1, $y + $dy * $i ) );
			if ( ( $i >= 0 && $i < $len ) || imagecolorat( $im, $px, $py ) >= 0x40000000 ) {
				$new[ $py * $w + $px ] = 0x7FFFFFFF;
			}
		}
		return true;
	};
	for ( $y = 0; $y < $h; $y++ ) {
		$from = -1;
		for ( $x = 0; $x <= $w; $x++ ) {
			if ( $x < $w && imagecolorat( $im, $x, $y ) < 0x40000000 ) {
				$from = $from < 0 ? $x : $from;
			} elseif ( $from >= 0 ) {
				if ( $x - $from > 1 && ( $x - $from > 5 || ! $thin( $from, $y, 1, 0, $x - $from ) ) ) {
					$edge( $from, $y, 1, 0, $x - $from );
					$edge( $x - 1, $y, -1, 0, $x - $from );
				}
				$from = -1;
			}
		}
	}
	for ( $x = 0; $x < $w; $x++ ) {
		$from = -1;
		for ( $y = 0; $y <= $h; $y++ ) {
			if ( $y < $h && imagecolorat( $im, $x, $y ) < 0x40000000 ) {
				$from = $from < 0 ? $y : $from;
			} elseif ( $from >= 0 ) {
				if ( $y - $from > 1 && ( $y - $from > 5 || ! $thin( $x, $from, 0, 1, $y - $from ) ) ) {
					$edge( $x, $from, 0, 1, $y - $from );
					$edge( $x, $y - 1, 0, -1, $y - $from );
				}
				$from = -1;
			}
		}
	}
	foreach ( $new as $at => $c ) {
		imagesetpixel( $im, $at % $w, intdiv( $at, $w ), $c );
	}
}

/* ------------------------------------------------------------- the brushes */

/**
 * An empty canvas (see-through unless a colour is given).
 *
 * @param int    $w   Width.
 * @param int    $h   Height.
 * @param string $hex Colour.
 * @return GdImage|resource
 */
function yf_cmp_canvas( $w, $h, $hex = '' ) {
	$im = imagecreatetruecolor( max( 1, (int) $w ), max( 1, (int) $h ) );
	imagealphablending( $im, false );
	imagesavealpha( $im, true );
	imagefilledrectangle( $im, 0, 0, (int) $w, (int) $h, '' === $hex ? imagecolorallocatealpha( $im, 255, 255, 255, 127 ) : yf_cmp_ink( $im, $hex ) );
	imagealphablending( $im, true );
	return $im;
}

/**
 * A colour to draw with.
 *
 * @param GdImage|resource $im    Canvas.
 * @param string           $hex   Colour.
 * @param float            $solid 0 (see-through) to 1.
 * @return int
 */
function yf_cmp_ink( $im, $hex, $solid = 1.0 ) {
	$c = yf_cmp_rgb( $hex );
	return imagecolorallocatealpha( $im, $c[0], $c[1], $c[2], (int) round( 127 * ( 1 - max( 0, min( 1, $solid ) ) ) ) );
}

/**
 * Pours colour from top to bottom.
 *
 * @param GdImage|resource $im    Canvas.
 * @param int              $y0    From.
 * @param int              $y1    To.
 * @param array            $stops Position (0–1), colour, how solid.
 */
function yf_cmp_pour( $im, $y0, $y1, array $stops ) {
	$w = imagesx( $im );
	$n = max( 1, $y1 - $y0 );
	$i = 0;
	for ( $y = (int) $y0; $y < $y1; $y++ ) {
		$t = ( $y - $y0 ) / $n;
		while ( $i < count( $stops ) - 2 && $t > $stops[ $i + 1 ][0] ) {
			++$i;
		}
		$a = $stops[ $i ];
		$b = $stops[ $i + 1 ];
		$k = $b[0] > $a[0] ? max( 0, min( 1, ( $t - $a[0] ) / ( $b[0] - $a[0] ) ) ) : 1;
		$k = $k * $k * ( 3 - 2 * $k );
		imageline( $im, 0, $y, $w, $y, yf_cmp_ink( $im, yf_cmp_mix( $b[1], $a[1], (int) round( 100 * $k ) ), ( $a[2] ?? 1 ) + ( ( $b[2] ?? 1 ) - ( $a[2] ?? 1 ) ) * $k ) );
	}
}

/**
 * Light (or a soft shadow): an ellipse that fades to nothing.
 *
 * @param GdImage|resource $im    Canvas.
 * @param float            $cx    Centre.
 * @param float            $cy    Centre.
 * @param float            $rx    Radius across.
 * @param float            $ry    Radius down.
 * @param string           $hex   Colour.
 * @param float            $force 0–1.
 * @param float            $fall  How quickly it fades.
 */
function yf_cmp_glow( $im, $cx, $cy, $rx, $ry, $hex, $force = 1.0, $fall = 1.8 ) {
	$n = 80;
	$g = yf_cmp_canvas( $n, $n );
	imagealphablending( $g, false );
	for ( $y = 0; $y < $n; $y++ ) {
		for ( $x = 0; $x < $n; $x++ ) {
			$dx = ( $x - $n / 2 + 0.5 ) / ( $n / 2 - 1 );
			$dy = ( $y - $n / 2 + 0.5 ) / ( $n / 2 - 1 );
			$d  = sqrt( $dx * $dx + $dy * $dy );
			imagesetpixel( $g, $x, $y, yf_cmp_ink( $g, $hex, $d >= 1 ? 0 : $force * pow( 1 - $d * $d, $fall ) ) );
		}
	}
	$big = imagescale( $g, max( 2, (int) round( $rx * 2 ) ), max( 2, (int) round( $ry * 2 ) ), IMG_BILINEAR_FIXED );
	imagecopy( $im, $big, (int) round( $cx - $rx ), (int) round( $cy - $ry ), 0, 0, imagesx( $big ), imagesy( $big ) );
	imagedestroy( $g );
	imagedestroy( $big );
}

/**
 * A disc with a clean edge, one colour above and another below.
 *
 * @param GdImage|resource $im    Canvas.
 * @param float            $cx    Centre.
 * @param float            $cy    Centre.
 * @param float            $r     Radius.
 * @param string           $top   Colour above.
 * @param string           $end   Colour below.
 * @param float            $solid 0–1.
 */
function yf_cmp_disc( $im, $cx, $cy, $r, $top, $end, $solid = 1.0 ) {
	$s = (int) ceil( $r * 2 ) + 4;
	$g = yf_cmp_canvas( $s * 2, $s * 2 );
	imagealphablending( $g, false );
	for ( $y = 0; $y < $s * 2; $y++ ) {
		$dy = $y - $s + 0.5;
		$q  = 4 * $r * $r - $dy * $dy;
		if ( $q > 0 ) {
			$half = sqrt( $q );
			$k    = max( 0, min( 1, ( $dy / ( 2 * $r ) + 1 ) / 2 ) );
			imageline( $g, (int) round( $s - $half ), $y, (int) round( $s + $half ) - 1, $y, yf_cmp_ink( $g, yf_cmp_mix( $end, $top, (int) round( 100 * $k ) ), $solid ) );
		}
	}
	imagecopyresampled( $im, $g, (int) round( $cx - $s / 2 ), (int) round( $cy - $s / 2 ), 0, 0, $s, $s, $s * 2, $s * 2 );
	imagedestroy( $g );
}

/**
 * A thin circle.
 *
 * @param GdImage|resource $im    Canvas.
 * @param float            $cx    Centre.
 * @param float            $cy    Centre.
 * @param float            $rx    Radius across.
 * @param float            $ry    Radius down.
 * @param float            $line  Thickness.
 * @param string           $hex   Colour.
 * @param float            $solid 0–1.
 */
function yf_cmp_ring( $im, $cx, $cy, $rx, $ry, $line, $hex, $solid = 1.0 ) {
	$w = (int) ceil( $rx * 2 ) + 6;
	$h = (int) ceil( $ry * 2 ) + 6;
	$g = yf_cmp_canvas( $w * 2, $h * 2 );
	imagealphablending( $g, false );
	imagefilledellipse( $g, $w, $h, (int) round( $rx * 4 ), (int) round( $ry * 4 ), yf_cmp_ink( $g, $hex, $solid ) );
	imagefilledellipse( $g, $w, $h, (int) round( ( $rx - $line ) * 4 ), (int) round( ( $ry - $line ) * 4 ), yf_cmp_ink( $g, $hex, 0 ) );
	imagecopyresampled( $im, $g, (int) round( $cx - $w / 2 ), (int) round( $cy - $h / 2 ), 0, 0, $w, $h, $w * 2, $h * 2 );
	imagedestroy( $g );
}

/**
 * The colours of a petal from its shadow to its brightest fold.
 *
 * @param string $hex Colour.
 * @return int[] 256 colours, by how much light falls on it.
 */
function yf_cmp_petal_ramp( $hex ) {
	static $made = array();
	if ( ! isset( $made[ $hex ] ) ) {
		$c = yf_cmp_rgb( $hex );
		if ( min( $c ) > 236 ) {
			$c = array( 253, 244, 242 ); // White petals are never flat white.
		}
		$low = array( $c[0] * 0.6 + 34, $c[1] * 0.52 + 12, $c[2] * 0.55 + 22 );
		for ( $l = 0; $l < 256; $l++ ) {
			$t   = $l / 255;
			$rgb = 0;
			for ( $i = 0; $i < 3; $i++ ) {
				if ( $t < 0.64 ) {
					$v = $low[ $i ] + ( $c[ $i ] - $low[ $i ] ) * pow( $t / 0.64, 0.95 );
				} else {
					$v = $c[ $i ] + ( 255 - $c[ $i ] ) * ( $t - 0.64 ) / 0.36 * 0.85;
				}
				$rgb = ( $rgb << 8 ) | max( 0, min( 255, (int) round( $v ) ) );
			}
			$made[ $hex ][ $l ] = $rgb;
		}
	}
	return $made[ $hex ];
}

/**
 * One of twelve petals in a colour, on its own small canvas.
 *
 * @param int    $pose  0–11.
 * @param int    $n     Size of the canvas.
 * @param string $hex   Colour.
 * @param float  $solid 0–1.
 * @return GdImage|resource
 */
function yf_cmp_petal_cut( $pose, $n, $hex, $solid = 1.0 ) {
	static $sheet = null;
	if ( null === $sheet ) {
		$sheet = imagecreatefrompng( YF_DIR . 'assets/mail/petals.png' );
	}
	$cell = 288;
	$g    = yf_cmp_canvas( $n, $n );
	$ramp = yf_cmp_petal_ramp( $hex );
	imagealphablending( $g, false );
	imagecopyresampled( $g, $sheet, 0, 0, ( $pose % 4 ) * $cell, (int) ( $pose / 4 ) * $cell, $n, $n, $cell, $cell );
	for ( $y = 0; $y < $n; $y++ ) {
		for ( $x = 0; $x < $n; $x++ ) {
			$c = imagecolorat( $g, $x, $y );
			$a = ( $c >> 24 ) & 127;
			imagesetpixel( $g, $x, $y, 127 === $a ? ( 127 << 24 ) | $ramp[165] : ( ( 127 - (int) round( ( 127 - $a ) * $solid ) ) << 24 ) | $ramp[ $c & 255 ] );
		}
	}
	return $g;
}

/**
 * A petal in the air; far or near ones are out of focus.
 *
 * @param GdImage|resource $im    Canvas.
 * @param float            $cx    Centre.
 * @param float            $cy    Centre.
 * @param float            $size  Height.
 * @param float            $turn  Angle (radians).
 * @param int              $pose  Which of the twelve.
 * @param string           $hex   Colour.
 * @param float            $blur  0 = sharp.
 * @param float            $solid 0–1.
 */
function yf_cmp_petal( $im, $cx, $cy, $size, $turn, $pose, $hex, $blur = 0.0, $solid = 1.0 ) {
	$box  = max( 8, (int) round( $size * 1.28 ) );
	$n    = min( 288, max( 8, (int) round( $box / ( 1 + $blur ) * ( $blur > 0 ? 1 : 1.4 ) ) ) );
	$g    = yf_cmp_petal_cut( $pose, $n, $hex, $solid );
	$none = ( 127 << 24 ) | yf_cmp_petal_ramp( $hex )[165];
	$r    = imagerotate( $g, rad2deg( -$turn ), $none );
	$to   = max( 4, (int) round( imagesx( $r ) / $n * $box ) );
	if ( $to > imagesx( $r ) ) {
		$big = imagescale( $r, $to, $to, IMG_BILINEAR_FIXED );
		imagecopy( $im, $big, (int) round( $cx - $to / 2 ), (int) round( $cy - $to / 2 ), 0, 0, $to, $to );
		imagedestroy( $big );
	} else {
		imagecopyresampled( $im, $r, (int) round( $cx - $to / 2 ), (int) round( $cy - $to / 2 ), 0, 0, $to, $to, imagesx( $r ), imagesy( $r ) );
	}
	imagedestroy( $g );
	imagedestroy( $r );
}

/**
 * Broad soft beams of light from above.
 *
 * @param GdImage|resource $im    Canvas.
 * @param float            $x     Where they come from (0–1 across).
 * @param float            $force 0–1.
 */
function yf_cmp_beams( $im, $x, $force ) {
	$w = imagesx( $im );
	$h = imagesy( $im );
	$k = 20;
	$g = yf_cmp_canvas( (int) ceil( $w / $k ), (int) ceil( $h / $k ) );
	$n = imagesx( $g );
	$m = imagesy( $g );
	imagealphablending( $g, false );
	for ( $yy = 0; $yy < $m; $yy++ ) {
		for ( $xx = 0; $xx < $n; $xx++ ) {
			$a = atan2( $xx / $n - $x, $yy / $m * $h / $w + 0.42 );
			$v = 0.0;
			foreach ( array( array( -0.34, 0.075, 0.8 ), array( -0.08, 0.1, 1 ), array( 0.2, 0.06, 0.7 ), array( 0.42, 0.09, 0.5 ) ) as $b ) {
				$v += $b[2] * exp( -pow( ( $a - $b[0] ) / $b[1], 2 ) );
			}
			imagesetpixel( $g, $xx, $yy, yf_cmp_ink( $g, '#ffffff', min( 1, $v ) * $force * pow( 1 - $yy / $m, 0.8 ) ) );
		}
	}
	$big = imagescale( $g, $w, $h, IMG_BILINEAR_FIXED );
	imagecopy( $im, $big, 0, 0, 0, 0, $w, $h );
	imagedestroy( $g );
	imagedestroy( $big );
}

/**
 * The same chances every time for the same picture.
 *
 * @param string $seed Seed.
 * @return callable( float $min, float $max ): float
 */
function yf_cmp_dice( $seed ) {
	$n = crc32( $seed ) % 2147483647;
	$n = $n > 0 ? $n : 7;
	return function ( $min = 0.0, $max = 1.0 ) use ( &$n ) {
		$n = ( $n * 48271 ) % 2147483647;
		return $min + ( $max - $min ) * ( $n / 2147483647 );
	};
}

/**
 * A fine grain over everything, so long fades of colour show no steps.
 *
 * @param GdImage|resource $im Canvas.
 */
function yf_cmp_grain( $im ) {
	$n    = 128;
	$t    = yf_cmp_canvas( $n, $n );
	$dice = yf_cmp_dice( 'grain' );
	imagealphablending( $t, false );
	$ink = array( imagecolorallocatealpha( $t, 255, 255, 255, 124 ), imagecolorallocatealpha( $t, 255, 255, 255, 125 ), imagecolorallocatealpha( $t, 0, 0, 0, 126 ), imagecolorallocatealpha( $t, 0, 0, 0, 125 ), imagecolorallocatealpha( $t, 0, 0, 0, 127 ) );
	for ( $y = 0; $y < $n; $y++ ) {
		for ( $x = 0; $x < $n; $x++ ) {
			imagesetpixel( $t, $x, $y, $ink[ (int) $dice( 0, 4.999 ) ] );
		}
	}
	imagesettile( $im, $t );
	imagefilledrectangle( $im, 0, 0, imagesx( $im ), imagesy( $im ), IMG_COLOR_TILED );
	imagedestroy( $t );
}

/**
 * The shadow of the flowers' own outline.
 *
 * @param GdImage|resource $im    Canvas.
 * @param array            $cut   Opened cut-out.
 * @param int[]            $box   x, y, w, h the flowers stand in.
 * @param int[]            $move  How far it falls: x, y.
 * @param string           $hex   Colour.
 * @param float            $force 0–1.
 * @param int              $soft  Softness, in pixels.
 */
function yf_cmp_shadow( $im, array $cut, array $box, array $move, $hex, $force, $soft ) {
	$k   = 8;
	$pad = (int) ceil( $soft / $k ) + 2;
	$gw  = (int) ceil( $box[2] / $k );
	$gh  = (int) ceil( $box[3] / $k );
	$s   = yf_cmp_canvas( $gw, $gh );
	imagealphablending( $s, false );
	imagecopyresampled( $s, $cut['im'], 0, 0, $cut['x'], $cut['y'], $gw, $gh, $cut['w'], $cut['h'] );
	$w = $gw + 2 * $pad;
	$h = $gh + 2 * $pad;
	$g = array_fill( 0, $w * $h, 0.0 );
	for ( $y = 0; $y < $gh; $y++ ) {
		for ( $x = 0; $x < $gw; $x++ ) {
			$g[ ( $y + $pad ) * $w + $x + $pad ] = 1 - ( ( imagecolorat( $s, $x, $y ) >> 24 ) & 127 ) / 127;
		}
	}
	imagedestroy( $s );
	$r = max( 1, (int) round( $soft / $k / 2 ) );
	for ( $pass = 0; $pass < 3; $pass++ ) {
		foreach ( array( array( $h, $w, $w, 1 ), array( $w, $h, 1, $w ) ) as $d ) { // Rows, then columns.
			for ( $i = 0; $i < $d[0]; $i++ ) {
				$at  = $i * $d[2];
				$sum = 0.0;
				$old = array();
				for ( $j = 0; $j < $d[1]; $j++ ) {
					$old[ $j ] = $g[ $at + $j * $d[3] ];
				}
				for ( $j = -$r; $j <= $r; $j++ ) {
					$sum += $old[ $j ] ?? 0;
				}
				for ( $j = 0; $j < $d[1]; $j++ ) {
					$g[ $at + $j * $d[3] ] = $sum / ( 2 * $r + 1 );
					$sum                  += ( $old[ $j + $r + 1 ] ?? 0 ) - ( $old[ $j - $r ] ?? 0 );
				}
			}
		}
	}
	$s = yf_cmp_canvas( $w, $h );
	imagealphablending( $s, false );
	foreach ( $g as $i => $v ) {
		imagesetpixel( $s, $i % $w, intdiv( $i, $w ), yf_cmp_ink( $s, $hex, $v * $force ) );
	}
	$big = imagescale( $s, $w * $k, $h * $k, IMG_BILINEAR_FIXED );
	imagecopy( $im, $big, $box[0] + $move[0] - $pad * $k, $box[1] + $move[1] - $pad * $k, 0, 0, $w * $k, $h * $k );
	imagedestroy( $s );
	imagedestroy( $big );
}

/**
 * Stands the flowers in their place.
 *
 * @param GdImage|resource $im  Canvas.
 * @param array            $cut Opened cut-out.
 * @param int[]            $box x, y, w, h.
 */
function yf_cmp_stand( $im, array $cut, array $box ) {
	imagecopyresampled( $im, $cut['im'], $box[0], $box[1], $cut['x'], $cut['y'], $box[2], $box[3], $cut['w'], $cut['h'] );
}

/**
 * Saves as JPEG.
 *
 * @param GdImage|resource $im   Canvas.
 * @param string           $file File.
 * @param int              $q    Quality.
 * @return bool
 */
function yf_cmp_save_jpg( $im, $file, $q = 84 ) {
	imageinterlace( $im, true );
	$ok = imagejpeg( $im, $file, $q );
	imagedestroy( $im );
	return $ok;
}

/* -------------------------------------------------------------- the scenes */

/**
 * "scene|product|shape|WxH|zoom|side|top|end|light|petal,petal,petal|rtl|open".
 * open = 1: the ground goes on at both sides, so the scene fades into it.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_scene( array $a, $key ) {
	list( $w, $h ) = yf_cmp_pic_size( $a[3] ?? '' );
	$product = absint( $a[1] ?? 0 );
	$cut     = yf_cmp_pic_cut( $product );
	if ( ! $h ) {
		return null;
	}
	if ( ! $cut ) {
		// No cut-out yet: the photo itself, filling the same place.
		$att = (int) get_post_thumbnail_id( $product );
		return $att ? yf_cmp_pic_photo( array( 'photo', $att, "{$w}x{$h}" ), "photo|{$att}|{$w}x{$h}" ) : null;
	}
	$o   = array(
		'shape' => (string) ( $a[2] ?? 'halo' ),
		'w'     => $w * 2,
		'h'     => $h * 2,
		'zoom'  => max( 60, min( 150, (int) ( $a[4] ?? 100 ) ) ) / 100,
		'side'  => (string) ( $a[5] ?? 'center' ),
		'top'   => yf_cmp_pic_hex( $a[6] ?? '' ),
		'end'   => yf_cmp_pic_hex( $a[7] ?? '' ),
		'light' => yf_cmp_pic_hex( $a[8] ?? '', '#ffd6e0' ),
		'petal' => array_map( 'yf_cmp_pic_hex', array_pad( explode( ',', (string) ( $a[9] ?? '' ) ), 3, '#ffffff' ) ),
		'rtl'   => '1' === ( $a[10] ?? '' ),
		'open'  => '1' === ( $a[11] ?? '' ),
		'seed'  => (string) ( $a[2] ?? '' ) . $product,
	);
	$url = yf_cmp_pic_file(
		$key . '|' . $cut['stamp'],
		'jpg',
		function ( $file ) use ( $o, $cut ) {
			$open = yf_cmp_pic_cut_open( $cut );
			return $open && yf_cmp_save_jpg( yf_cmp_draw_scene( $o, $open ), $file );
		}
	);
	return array( $url, $w, $h );
}

/**
 * Draws a scene.
 *
 * @param array $o   shape, w, h, zoom, side, top, end, light, petal[3], rtl, open, seed.
 * @param array $cut Opened cut-out.
 * @return GdImage|resource
 */
function yf_cmp_draw_scene( array $o, array $cut ) {
	$w    = $o['w'];
	$h    = $o['h'];
	$dice = yf_cmp_dice( $o['seed'] );
	$im   = yf_cmp_canvas( $w, $h, $o['top'] );
	$cx   = $w * ( 'center' === $o['side'] ? 0.5 : ( ( 'start' === $o['side'] ) === ! $o['rtl'] ? 0.33 : 0.67 ) );
	$lift = 'steps' === $o['shape'] ? 0.13 : 0;
	$foot = (int) round( $h * ( 0.925 - $lift ) );
	// The flowers as large as the scene allows, never blown up until they blur.
	$k    = min( $h * ( 0.82 - $lift * 0.7 ) * $o['zoom'] / $cut['h'], $w * 0.74 * $o['zoom'] / $cut['w'], 2.1 );
	$bw   = (int) round( $cut['w'] * $k );
	$bh   = (int) round( $cut['h'] * $k );
	$box  = array( (int) round( $cx - $bw / 2 ), $foot - $bh, $bw, $bh );
	$mid  = $foot - $bh * 0.56;
	$lum  = $o['light'];
	$warm = yf_cmp_mix( $lum, $o['top'], 38 );
	$dusk = yf_cmp_mix( $lum, '#3a1626', 34 );
	$min  = min( $w, $h );
	$back = array(); // Petals behind the flowers, then in front.
	$near = array();

	switch ( $o['shape'] ) {
		case 'sun':
			$r = min( $h * 0.41, $w * 0.4 );
			yf_cmp_pour( $im, 0, $h, array( array( 0, $o['top'] ), array( 0.5, yf_cmp_mix( $lum, $o['top'], 14 ) ), array( 1, $o['end'] ) ) );
			yf_cmp_glow( $im, $cx, $h * 0.46, $r * 1.7, $r * 1.7, $lum, 0.42, 1.4 );
			yf_cmp_disc( $im, $cx, $h * 0.46, $r, yf_cmp_mix( $lum, '#ffffff', 96 ), yf_cmp_mix( $lum, '#ffffff', 58 ) );
			break;

		case 'bloom': // One enormous flower opens behind them.
			yf_cmp_pour( $im, 0, $h, array( array( 0, $o['top'] ), array( 0.5, yf_cmp_mix( $lum, $o['top'], 60 ) ), array( 1, $o['end'] ) ) );
			$size = max( $w, $h ) * 0.62;
			$deep = yf_cmp_dark( $o['petal'][2] ) || max( yf_cmp_rgb( $o['petal'][2] ) ) - min( yf_cmp_rgb( $o['petal'][2] ) ) > 120 ? yf_cmp_mix( $o['petal'][2], '#ffffff', 62 ) : $o['petal'][2];
			foreach ( array( array( 9, 1.0, 0.5, $deep, 0 ), array( 8, 0.76, 0.5, $o['petal'][1], 0.35 ), array( 7, 0.52, 0.48, yf_cmp_mix( $o['petal'][1], '#ffffff', 55 ), 0.15 ) ) as $ring ) {
				$n    = 288;
				$leaf = yf_cmp_petal_cut( 0, $n, $ring[3], 0.96 );
				$none = ( 127 << 24 ) | yf_cmp_petal_ramp( $ring[3] )[165];
				for ( $i = 0; $i < $ring[0]; $i++ ) {
					$t   = 2 * M_PI * $i / $ring[0] + $ring[4];
					$rot = imagerotate( $leaf, rad2deg( -$t ), $none );
					$to  = (int) round( imagesx( $rot ) / $n * $size * $ring[1] * 1.28 );
					$big = imagescale( $rot, $to, $to, IMG_BILINEAR_FIXED );
					$far = $size * $ring[1] * $ring[2];
					imagecopy( $im, $big, (int) round( $cx + sin( $t ) * $far - $to / 2 ), (int) round( $mid - cos( $t ) * $far - $to / 2 ), 0, 0, $to, $to );
					imagedestroy( $rot );
					imagedestroy( $big );
				}
				imagedestroy( $leaf );
				yf_cmp_glow( $im, $cx, $mid, $size * $ring[1] * 0.8, $size * $ring[1] * 0.8, '#ffffff', 0.3, 1.5 );
			}
			yf_cmp_glow( $im, $cx, $mid, $bw * 0.75, $bh * 0.72, '#ffffff', 0.9, 1.1 );
			break;

		case 'ribbon':
			yf_cmp_pour( $im, 0, $h, array( array( 0, $o['top'] ), array( 0.6, yf_cmp_mix( $lum, $o['top'], 58 ) ), array( 1, $o['end'] ) ) );
			yf_cmp_beams( $im, 0.7, 0.55 );
			yf_cmp_glow( $im, $cx, $mid, $w * 0.5, $h * 0.58, '#ffffff', 0.8, 1.2 );
			yf_cmp_satin( $im, $lum, $h * 0.4, $h * 0.2, $h * 0.21, 0.35, 0.95 );
			yf_cmp_satin( $im, yf_cmp_mix( $o['petal'][1], '#ffffff', 90 ), $h * 0.62, $h * 0.13, $h * 0.12, 2.6, 1.2 );
			break;

		case 'steps':
			yf_cmp_pour( $im, 0, $h, array( array( 0, $o['top'] ), array( 0.55, yf_cmp_mix( $lum, $o['top'], 78 ) ), array( 0.83, yf_cmp_mix( $lum, '#ffffff', 60 ) ), array( 1, $o['end'] ) ) );
			yf_cmp_beams( $im, 0.18, 0.7 );
			yf_cmp_glow( $im, $cx, $mid, $w * 0.42, $h * 0.56, '#ffffff', 0.85, 1.2 );
			$unit = min( $w * 0.5, $h * 0.62 );
			yf_cmp_plinth( $im, $cx - $unit * 0.98, $h * 0.985, $unit * 0.44, $h * 0.115, yf_cmp_mix( $o['petal'][2], '#ffffff', 74 ) );
			yf_cmp_plinth( $im, $cx + $unit * 1.0, $h * 0.965, $unit * 0.37, $h * 0.2, yf_cmp_mix( $o['petal'][1], '#ffffff', 80 ) );
			yf_cmp_plinth( $im, $cx, $h * 0.99, max( $unit * 0.7, $bw * 0.52 ), $h * 0.99 - $foot, yf_cmp_mix( $lum, '#ffffff', 72 ) );
			break;

		case 'orbit': // A whirl of petals that climbs around them.
			yf_cmp_pour( $im, 0, $h, array( array( 0, $o['top'] ), array( 0.55, yf_cmp_mix( $lum, $o['top'], 72 ) ), array( 1, $o['end'] ) ) );
			yf_cmp_beams( $im, 0.2, 0.5 );
			yf_cmp_glow( $im, $cx, $mid, $min * 0.66, $min * 0.62, '#ffffff', 0.95, 1.1 );
			$n = 96;
			for ( $i = 0; $i < $n; $i++ ) {
				$u  = $i / ( $n - 1 );
				$t  = -0.7 + $u * 2 * M_PI * 2.15;
				$rx = min( $w * 0.47, $bw * 0.62 + $h * 0.13 ) * ( 0.74 + 0.3 * $u ) * $dice( 0.9, 1.1 );
				$z  = sin( $t );
				$x  = $cx + cos( $t ) * $rx;
				$y  = $foot - $h * 0.035 - $u * $h * 0.76 + $z * $rx * 0.2 + $dice( -0.03, 0.03 ) * $h;
				$s  = $min * ( 0.034 + 0.03 * ( $z + 1 ) / 2 ) * $dice( 0.7, 1.45 );
				$p  = array( $x, $y, $s, $dice( 0, 6.28 ), (int) $dice( 0, 11.99 ), $o['petal'][ $i % 3 ], $z < -0.55 ? 2.2 : ( $z > 0.86 && $i % 3 ? 1.2 : 0 ), 1 );
				if ( $z > 0 ) {
					$near[] = $p;
				} else {
					$back[] = $p;
				}
			}
			break;

		default: // halo.
			$line = $h * 0.79;
			$rim  = yf_cmp_mix( $lum, '#ffffff', 86 );
			yf_cmp_pour( $im, 0, (int) $line, array( array( 0, $o['top'] ), array( 0.5, yf_cmp_mix( $lum, $o['top'], 62 ) ), array( 1, $rim ) ) );
			yf_cmp_pour( $im, (int) $line, $h, array( array( 0, yf_cmp_mix( $lum, '#ffffff', 48 ) ), array( 0.4, yf_cmp_mix( $lum, '#ffffff', 34 ) ), array( 1, $o['end'] ) ) );
			yf_cmp_glow( $im, $cx, $line, $w * 0.8, $h * 0.09, '#ffffff', 0.62, 1.4 );
			yf_cmp_beams( $im, 0.24, 0.62 );
			yf_cmp_glow( $im, $cx, $mid, $min * 0.66, $min * 0.66, '#ffffff', 0.92, 1.35 );
			foreach ( array( array( 0.37, 0.9 ), array( 0.49, 0.72 ), array( 0.63, 0.5 ), array( 0.79, 0.32 ) ) as $r ) {
				yf_cmp_ring( $im, $cx, $mid, $min * $r[0], $min * $r[0], 2.2, '#ffffff', $r[1] );
			}
			break;
	}

	// The scene begins in the colour of the row above.
	yf_cmp_pour( $im, 0, (int) ( $h * 0.13 ), array( array( 0, $o['top'], 1 ), array( 1, $o['top'], 0 ) ) );

	// Loose petals in the air.
	if ( in_array( $o['shape'], array( 'halo', 'sun', 'ribbon', 'steps', 'bloom' ), true ) ) {
		$n = array( 'halo' => 15, 'sun' => 9, 'ribbon' => 10, 'steps' => 10, 'bloom' => 8 )[ $o['shape'] ];
		for ( $i = 0; $i < $n; $i++ ) {
			$t = $i / $n * 2 * M_PI + $dice( -0.3, 0.3 );
			$r = $dice( 0.58, 1.02 );
			$x = $cx + cos( $t ) * $r * $w * 0.52;
			$y = $h * 0.44 + sin( $t ) * $r * $h * 0.46;
			if ( $y > $h * 0.86 || $y < $h * 0.05 || $x < $w * 0.02 || $x > $w * 0.98 ) {
				continue;
			}
			$far = $i % 3;
			$p   = array( $x, $y, $min * ( 1 === $far ? $dice( 0.1, 0.14 ) : $dice( 0.05, 0.085 ) ), $dice( 0, 6.28 ), (int) $dice( 0, 11.99 ), $o['petal'][ $i % 3 ], 1 === $far ? 4.2 : ( 2 === $far ? 1.4 : 0 ), 1 === $far ? 0.8 : 1 );
			if ( $i % 2 ) {
				$near[] = $p;
			} else {
				$back[] = $p;
			}
		}
	}
	foreach ( $back as $p ) {
		yf_cmp_petal( $im, $p[0], $p[1], $p[2], $p[3], $p[4], $p[5], $p[6], $p[7] );
	}

	// What the flowers leave on the floor, and on the air behind them.
	if ( 'halo' === $o['shape'] ) {
		$m  = yf_cmp_canvas( $bw, (int) ( $h - $foot ) + 2 );
		$mh = imagesy( $m );
		$fl = yf_cmp_canvas( $bw, $bh );
		imagealphablending( $fl, false );
		imagecopyresampled( $fl, $cut['im'], 0, 0, $cut['x'], $cut['y'], $bw, $bh, $cut['w'], $cut['h'] );
		imageflip( $fl, IMG_FLIP_VERTICAL );
		imagealphablending( $m, false );
		for ( $y = 0; $y < $mh; $y++ ) {
			for ( $x = 0; $x < $bw; $x++ ) {
				$c = imagecolorat( $fl, $x, min( $bh - 1, $y + 4 ) );
				$s = ( 127 - ( ( $c >> 24 ) & 127 ) ) * 0.34 * max( 0, 1 - $y / $mh );
				imagesetpixel( $m, $x, $y, ( ( 127 - (int) $s ) << 24 ) | ( $c & 0xffffff ) );
			}
		}
		imagecopy( $im, $m, $box[0], $foot - 2, 0, 0, $bw, $mh );
		imagedestroy( $fl );
		imagedestroy( $m );
	}
	yf_cmp_shadow( $im, $cut, $box, array( (int) ( $w * 0.012 ), (int) ( $h * 0.022 ) ), $dusk, 'sun' === $o['shape'] ? 0.4 : 0.26, (int) ( $min * 0.055 ) );
	yf_cmp_glow( $im, $cx, $foot - $h * 0.006, $bw * 0.5, $h * 0.045, $dusk, 0.42, 1.5 );
	yf_cmp_glow( $im, $cx, $foot - $h * 0.004, $bw * 0.26, $h * 0.02, $dusk, 0.6, 1.2 );
	yf_cmp_stand( $im, $cut, $box );
	if ( 'ribbon' === $o['shape'] ) {
		yf_cmp_satin( $im, $lum, $h * 0.93, $h * 0.045, $h * 0.1, 1.35, 1.0 );
	}
	foreach ( $near as $p ) {
		yf_cmp_petal( $im, $p[0], $p[1], $p[2], $p[3], $p[4], $p[5], $p[6], $p[7] );
	}

	// Into the row below without a seam.
	$fade = 'steps' === $o['shape'] || 'ribbon' === $o['shape'] ? 0.965 : 0.9;
	yf_cmp_grain( $im );
	yf_cmp_pour( $im, (int) ( $h * $fade ), $h, array( array( 0, $o['end'], 0 ), array( 1, $o['end'], 1 ) ) );
	imagefilledrectangle( $im, 0, $h - 2, $w, $h, yf_cmp_ink( $im, $o['end'] ) );
	if ( ! empty( $o['open'] ) ) {
		$n = 24;
		$m = 101;
		$g = yf_cmp_canvas( $n, $m );
		imagealphablending( $g, false );
		for ( $y = 0; $y < $m; $y++ ) {
			for ( $x = 0; $x < $n; $x++ ) {
				$k = $x / ( $n - 1 );
				imagesetpixel( $g, $x, $y, yf_cmp_ink( $g, yf_cmp_mix( $o['end'], $o['top'], $y ), 1 - $k * $k * ( 3 - 2 * $k ) ) );
			}
		}
		$fw  = (int) ( $w * 0.17 );
		$big = imagescale( $g, $fw, $h, IMG_BILINEAR_FIXED );
		imagecopy( $im, $big, 0, 0, 0, 0, $fw, $h );
		imageflip( $big, IMG_FLIP_HORIZONTAL );
		imagecopy( $im, $big, $w - $fw, 0, 0, 0, $fw, $h );
		imagedestroy( $g );
		imagedestroy( $big );
	}
	imagefilter( $im, IMG_FILTER_BRIGHTNESS, 1 ); // Every blend rounds down: the ground would end a step darker than the email's.
	return $im;
}

/**
 * A satin ribbon that crosses the scene in a wave, with its folds of light.
 *
 * @param GdImage|resource $im    Canvas.
 * @param string           $hex   Colour.
 * @param float            $y     Middle of the wave.
 * @param float            $amp   How far it swings.
 * @param float            $thick Width of the ribbon.
 * @param float            $phase Where the wave starts.
 * @param float            $turns Waves across the scene.
 */
function yf_cmp_satin( $im, $hex, $y, $amp, $thick, $phase, $turns ) {
	$w  = imagesx( $im );
	$h  = imagesy( $im );
	$n  = 96;
	$t  = 64;
	$st = yf_cmp_canvas( $n, $t, $hex ); // Light across the ribbon (down) for each way it can turn (across).
	for ( $i = 0; $i < $n; $i++ ) {
		$tilt = $i / ( $n - 1 ) * 2 - 1;
		for ( $j = 0; $j < $t; $j++ ) {
			$v    = $j / ( $t - 1 );
			$wave = sin( M_PI * ( $v * 1.25 + 0.12 ) + $tilt * 1.5 );
			$lit  = 0.5 + 0.5 * $wave;
			$c    = yf_cmp_mix( yf_cmp_mix( '#ffffff', $hex, 40 ), yf_cmp_mix( $hex, '#6b1f35', 84 ), (int) round( 100 * $lit ) );
			$edge = min( $v, 1 - $v );
			if ( $edge < 0.035 ) {
				$c = yf_cmp_mix( '#ffffff', $c, 34 );
			}
			imagesetpixel( $st, $i, $j, yf_cmp_ink( $st, $c ) );
		}
	}
	$top = max( 0, (int) ( $y - $amp - $thick ) );
	$end = min( $h, (int) ( $y + $amp + $thick * 1.2 ) );
	$g   = yf_cmp_canvas( $w * 2, ( $end - $top ) * 2 );
	imagealphablending( $g, false );
	for ( $x = 0; $x < $w * 2; $x++ ) {
		$u    = $x / ( $w * 2 );
		$a    = 2 * M_PI * $turns * $u + $phase;
		$mid  = $y + $amp * sin( $a ) * ( 0.82 + 0.18 * sin( 2.3 * $a ) );
		$lean = cos( $a );
		$th   = $thick * ( 0.62 + 0.38 * abs( sin( $a * 0.5 + 0.8 ) ) );
		imagecopyresampled( $g, $st, $x, (int) round( ( $mid - $th / 2 - $top ) * 2 ), (int) round( ( $lean + 1 ) / 2 * ( $n - 1 ) ), 0, 1, (int) round( $th * 2 ), 1, $t );
	}
	yf_cmp_drop( $im, $g, $top, $w, $end - $top );
	imagecopyresampled( $im, $g, 0, $top, 0, 0, $w, $end - $top, $w * 2, ( $end - $top ) * 2 );
	imagedestroy( $g );
	imagedestroy( $st );
}

/**
 * A soft shadow under a layer that spans the scene.
 *
 * @param GdImage|resource $im  Canvas.
 * @param GdImage|resource $g   Layer at twice the size.
 * @param int              $top Where it starts.
 * @param int              $w   Its width.
 * @param int              $h   Its height.
 */
function yf_cmp_drop( $im, $g, $top, $w, $h ) {
	$sw = (int) ceil( $w / 16 );
	$sh = (int) ceil( $h / 16 );
	$s  = yf_cmp_canvas( $sw, $sh );
	imagealphablending( $s, false );
	imagecopyresampled( $s, $g, 0, 0, 0, 0, $sw, $sh, imagesx( $g ), imagesy( $g ) );
	for ( $y = 0; $y < $sh; $y++ ) {
		for ( $x = 0; $x < $sw; $x++ ) {
			$a = 1 - ( ( imagecolorat( $s, $x, $y ) >> 24 ) & 127 ) / 127;
			imagesetpixel( $s, $x, $y, yf_cmp_ink( $s, '#5a2434', $a * 0.16 ) );
		}
	}
	$big = imagescale( $s, $w, $h, IMG_BILINEAR_FIXED );
	imagecopy( $im, $big, 0, $top + (int) ( $h * 0.05 ) + 6, 0, 0, $w, $h );
	imagedestroy( $s );
	imagedestroy( $big );
}

/**
 * A round plinth, lit from the left.
 *
 * @param GdImage|resource $im  Canvas.
 * @param float            $cx  Middle.
 * @param float            $end Its base.
 * @param float            $r   Radius.
 * @param float            $ht  Height.
 * @param string           $hex Colour.
 */
function yf_cmp_plinth( $im, $cx, $end, $r, $ht, $hex ) {
	$ry  = $r * 0.17;
	$w   = (int) ceil( $r * 2 ) + 4;
	$h   = (int) ceil( $ht + $ry * 2 ) + 4;
	$g   = yf_cmp_canvas( $w * 2, $h * 2 );
	$top = $ry + 2;
	imagealphablending( $g, false );
	for ( $x = 0; $x < $w * 2; $x++ ) {
		$u = ( $x / 2 - $w / 2 ) / $r;
		if ( abs( $u ) >= 1 ) {
			continue;
		}
		$b   = sqrt( 1 - $u * $u ) * $ry;
		$lit = max( 0, min( 1, 0.62 - 0.55 * $u - 0.35 * $u * $u ) );
		imageline( $g, $x, (int) round( $top * 2 ), $x, (int) round( ( $top + $ht + $b ) * 2 ), yf_cmp_ink( $g, yf_cmp_mix( yf_cmp_mix( '#ffffff', $hex, 46 ), yf_cmp_mix( $hex, '#6b2a3a', 80 ), (int) round( 100 * $lit ) ) ) );
	}
	imagefilledellipse( $g, $w, (int) round( $top * 2 ), (int) round( $r * 4 ), (int) round( $ry * 4 ), yf_cmp_ink( $g, yf_cmp_mix( '#ffffff', $hex, 62 ) ) );
	imagefilledellipse( $g, $w, (int) round( $top * 2 ), (int) round( $r * 4 - 8 ), (int) round( $ry * 4 - 5 ), yf_cmp_ink( $g, yf_cmp_mix( '#ffffff', $hex, 42 ) ) );
	yf_cmp_glow( $im, $cx, $end + $ry * 0.3, $r * 1.3, $ry * 1.5, yf_cmp_mix( $hex, '#3a1626', 40 ), 0.4, 1.3 );
	imagecopyresampled( $im, $g, (int) round( $cx - $w / 2 ), (int) round( $end - $ht - $top ), 0, 0, $w, $h, $w * 2, $h * 2 );
	imagedestroy( $g );
}

/* --------------------------------------------------------- tiles and photos */

/**
 * "stage|product|WxH|top|end": one product on its own small stage.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_stage( array $a, $key ) {
	list( $w, $h ) = yf_cmp_pic_size( $a[2] ?? '' );
	$product = absint( $a[1] ?? 0 );
	$cut     = yf_cmp_pic_cut( $product );
	if ( ! $h ) {
		return null;
	}
	if ( ! $cut ) {
		$att = (int) get_post_thumbnail_id( $product );
		return $att ? yf_cmp_pic_photo( array( 'photo', $att, "{$w}x{$h}" ), "photo|{$att}|{$w}x{$h}" ) : null;
	}
	$top = yf_cmp_pic_hex( $a[3] ?? '' );
	$end = yf_cmp_pic_hex( $a[4] ?? '' );
	$url = yf_cmp_pic_file(
		$key . '|' . $cut['stamp'],
		'jpg',
		function ( $file ) use ( $w, $h, $top, $end, $cut ) {
			$open = yf_cmp_pic_cut_open( $cut );
			if ( ! $open ) {
				return false;
			}
			$w   *= 2;
			$h   *= 2;
			$im   = yf_cmp_canvas( $w, $h, $top );
			$k    = min( $h * 0.82 / $open['h'], $w * 0.84 / $open['w'], 2.1 );
			$bw   = (int) round( $open['w'] * $k );
			$bh   = (int) round( $open['h'] * $k );
			$foot = (int) round( $h * 0.5 + $bh * 0.5 + $h * 0.012 );
			$box  = array( (int) round( ( $w - $bw ) / 2 ), $foot - $bh, $bw, $bh );
			$dusk = yf_cmp_mix( $end, '#3a1626', 34 );
			yf_cmp_pour( $im, 0, $h, array( array( 0, $top ), array( 1, $end ) ) );
			yf_cmp_glow( $im, $w / 2, $h * 0.46, $w * 0.62, $h * 0.6, '#ffffff', 0.92, 1.2 );
			yf_cmp_shadow( $im, $open, $box, array( (int) ( $w * 0.012 ), (int) ( $h * 0.02 ) ), $dusk, 0.24, (int) ( min( $w, $h ) * 0.06 ) );
			yf_cmp_glow( $im, $w / 2, $foot - $h * 0.004, $bw * 0.46, $h * 0.035, $dusk, 0.45, 1.4 );
			yf_cmp_stand( $im, $open, $box );
			yf_cmp_grain( $im );
			return yf_cmp_save_jpg( $im, $file );
		}
	);
	return array( $url, $w, $h );
}

/**
 * "photo|attachment|WxH": a photo cut to a shape (H = 0: its own shape).
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_photo( array $a, $key ) {
	$att = absint( $a[1] ?? 0 );
	list( $w, $h ) = yf_cmp_pic_size( $a[2] ?? '' );
	$file = $att ? (string) get_attached_file( $att ) : '';
	if ( '' === $file || ! is_readable( $file ) ) {
		return null;
	}
	$size = wp_getimagesize( $file );
	if ( ! $size || ! $size[0] || ! $size[1] ) {
		return null;
	}
	if ( ! $h ) {
		$h = max( 1, (int) round( $w * $size[1] / $size[0] ) );
	}
	if ( 'image/gif' === $size['mime'] ) {
		return array( set_url_scheme( wp_get_attachment_url( $att ) ), $w, max( 1, (int) round( $w * $size[1] / $size[0] ) ) ); // It may move: as it is.
	}
	$alpha = 'image/jpeg' !== $size['mime'] && yf_cmp_see_through( $file );
	$url   = yf_cmp_pic_file(
		$key . '|' . basename( $file ) . '.' . filemtime( $file ),
		$alpha ? 'png' : 'jpg',
		function ( $to ) use ( $file, $w, $h, $alpha ) {
			$src = yf_img_open( $file );
			if ( ! $src ) {
				return false;
			}
			$sw = imagesx( $src );
			$sh = imagesy( $src );
			$k  = min( 2, max( 1, min( $sw / $w, $sh / $h ) ) ); // Twice the size when the photo has it.
			$dw = (int) round( $w * $k );
			$dh = (int) round( $h * $k );
			$z  = min( $sw / $dw, $sh / $dh );
			$cw = (int) round( $dw * $z );
			$ch = (int) round( $dh * $z );
			$im = yf_cmp_canvas( $dw, $dh, $alpha ? '' : '#ffffff' );
			imagealphablending( $im, ! $alpha );
			imagecopyresampled( $im, $src, 0, 0, (int) ( ( $sw - $cw ) / 2 ), (int) ( ( $sh - $ch ) * 0.42 ), $dw, $dh, $cw, $ch );
			imagedestroy( $src );
			return $alpha ? imagepng( $im, $to, 9 ) : yf_cmp_save_jpg( $im, $to, 82 );
		}
	);
	return array( $url, $w, $h );
}

/**
 * Does a picture have see-through parts?
 *
 * @param string $file File.
 * @return bool
 */
function yf_cmp_see_through( $file ) {
	$im = yf_img_open( $file );
	if ( ! $im ) {
		return false;
	}
	if ( ! imageistruecolor( $im ) ) {
		imagepalettetotruecolor( $im );
	}
	$w = imagesx( $im ) - 1;
	$h = imagesy( $im ) - 1;
	$n = false;
	for ( $i = 0; $i <= 24 && ! $n; $i++ ) {
		$x = (int) ( $w * $i / 24 );
		$y = (int) ( $h * $i / 24 );
		foreach ( array( array( $x, 0 ), array( $x, $h ), array( 0, $y ), array( $w, $y ), array( $x, $y ) ) as $p ) {
			$n = $n || ( ( imagecolorat( $im, $p[0], $p[1] ) >> 24 ) & 127 ) > 20;
		}
	}
	imagedestroy( $im );
	return $n;
}

/**
 * "logo|attachment|W": the shop's logo as every mailbox can show it.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_logo( array $a, $key ) {
	return yf_cmp_pic_photo( array( 'photo', $a[1] ?? 0, (int) ( $a[2] ?? 120 ) . 'x0' ), $key );
}

/**
 * "icon|name|colour": a mark in one colour, or in its own ("own").
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_icon( array $a, $key ) {
	$mask = YF_DIR . 'assets/mail/icons/' . sanitize_key( $a[1] ?? '' ) . '.png';
	$hex  = yf_cmp_pic_hex( $a[2] ?? '', '#141414' );
	if ( ! is_readable( $mask ) ) {
		return null;
	}
	$own = 'own' === ( $a[2] ?? '' );
	$url = yf_cmp_pic_file(
		$key,
		'png',
		function ( $file ) use ( $mask, $hex, $own ) {
			if ( $own ) {
				return copy( $mask, $file );
			}
			$im = imagecreatefrompng( $mask );
			$c  = yf_cmp_rgb( $hex );
			imagealphablending( $im, false );
			imagesavealpha( $im, true );
			for ( $y = 0; $y < 96; $y++ ) {
				for ( $x = 0; $x < 96; $x++ ) {
					imagesetpixel( $im, $x, $y, ( imagecolorat( $im, $x, $y ) & 0x7f000000 ) | ( $c[0] << 16 ) | ( $c[1] << 8 ) | $c[2] );
				}
			}
			return imagepng( $im, $file, 9 );
		}
	);
	return array( $url, 48, 48 );
}

/**
 * "leaf|pose|colour": one petal, for the mailboxes that let it fall.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_leaf( array $a, $key ) {
	$pose = absint( $a[1] ?? 0 ) % 12;
	$hex  = yf_cmp_pic_hex( $a[2] ?? '', '#ffb3c6' );
	$url  = yf_cmp_pic_file(
		$key,
		'png',
		function ( $file ) use ( $pose, $hex ) {
			return imagepng( yf_cmp_petal_cut( $pose, 80, $hex ), $file, 9 );
		}
	);
	return array( $url, 40, 40 );
}

/**
 * "qr|size|ink|paper": a code that opens the shop's app page.
 *
 * @param string[] $a   Parts of the key.
 * @param string   $key Key.
 * @return array|null
 */
function yf_cmp_pic_qr( array $a, $key ) {
	$size = max( 60, min( 320, (int) ( $a[1] ?? 120 ) ) );
	$ink  = yf_cmp_pic_hex( $a[2] ?? '', '#141414' );
	$bg   = yf_cmp_pic_hex( $a[3] ?? '' );
	$to   = yf_app_url( yf_default_lang() );
	$url  = yf_cmp_pic_file(
		$key . '|' . $to,
		'png',
		function ( $file ) use ( $size, $ink, $bg, $to ) {
			$m = yf_app_qr_matrix( $to );
			if ( ! $m ) {
				return false;
			}
			$n    = count( $m );
			$cell = max( 2, (int) floor( $size * 2 / ( $n + 4 ) ) );
			$im   = imagecreate( $cell * ( $n + 4 ), $cell * ( $n + 4 ) );
			$b    = yf_cmp_rgb( $bg );
			$i    = yf_cmp_rgb( $ink );
			imagecolorallocate( $im, $b[0], $b[1], $b[2] );
			$i = imagecolorallocate( $im, $i[0], $i[1], $i[2] );
			foreach ( $m as $y => $row ) {
				foreach ( $row as $x => $on ) {
					if ( $on ) {
						imagefilledrectangle( $im, ( $x + 2 ) * $cell, ( $y + 2 ) * $cell, ( $x + 3 ) * $cell - 1, ( $y + 3 ) * $cell - 1, $i );
					}
				}
			}
			return imagepng( $im, $file, 9 );
		}
	);
	return array( $url, $size, $size );
}
