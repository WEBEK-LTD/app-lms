<?php
/**
 * Spectrum: the colours of each product, taken from its own photograph.
 *
 * The main image is sampled with GD (no outside service): the studio
 * background (near white, near black, grey) is set aside, the remaining
 * pixels are grouped by hue and lightness, and the 3–5 strongest groups are
 * kept as the product's swatches. The main colour's hue is stored on its own
 * (meta _yf_hb_hue, 0–359, or -1 for a white/neutral bouquet) so the shop
 * can be filtered by colour and the "shop by colour" strip can be drawn.
 *
 * Runs when a product is saved, after the demo import, from Flora Admin ›
 * Design › Template (rebuild), and a few at a time for products still
 * without colours while the shop is browsed.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_HB_SPECTRUM_VERSION = 5;
const YF_HB_STRIP_VERSION    = 3;

/**
 * Stored swatches of a product.
 *
 * @param int  $id      Product id.
 * @param bool $compute Compute now when missing.
 * @return array[] [ [hex, w, h, s, l], … ] strongest first.
 */
function yf_hb_colours( $id, $compute = true ) {
	$m = get_post_meta( (int) $id, '_yf_hb_spectrum', true );
	if ( is_array( $m ) && isset( $m['v'], $m['c'] ) && YF_HB_SPECTRUM_VERSION === (int) $m['v'] && (int) get_post_thumbnail_id( $id ) === (int) ( $m['img'] ?? 0 ) ) {
		return (array) $m['c'];
	}
	if ( $compute && yf_hb_spectrum_budget() ) {
		return yf_hb_spectrum_build( (int) $id );
	}
	return is_array( $m ) && isset( $m['c'] ) ? (array) $m['c'] : array();
}

/**
 * How many products may still be sampled in this request (a page full of
 * plates never waits for more than a few photographs).
 *
 * @return bool
 */
function yf_hb_spectrum_budget() {
	static $left = null;
	if ( null === $left ) {
		$left = ( is_admin() || ( defined( 'WP_CLI' ) && WP_CLI ) ) ? 100000 : 8;
	}
	if ( $left <= 0 ) {
		return false;
	}
	--$left;
	return true;
}

/**
 * Kept for Herbier: see yf_img_hsl() in inc/core/image-tools.php.
 */
function yf_hb_hsl( $r, $g, $b ) {
	return yf_img_hsl( $r, $g, $b );
}

/**
 * Kept for Herbier: see yf_img_open() in inc/core/image-tools.php.
 */
function yf_hb_gd_open( $file ) {
	return yf_img_open( $file );
}

/**
 * Kept for Herbier: see yf_img_sample_file() in inc/core/image-tools.php.
 */
function yf_hb_spectrum_file( $att ) {
	return yf_img_sample_file( $att );
}

/**
 * Kept for Herbier: see yf_img_swatches() in inc/core/image-tools.php.
 */
function yf_hb_spectrum_sample( $file ) {
	return yf_img_swatches( $file );
}

/**
 * Samples a product's main photograph and stores the result.
 *
 * @param int $id Product id.
 * @return array[] Swatches.
 */
function yf_hb_spectrum_build( $id ) {
	$att = (int) get_post_thumbnail_id( $id );
	$sw  = array();
	if ( $att ) {
		$file = yf_hb_spectrum_file( $att );
		$sw   = '' !== $file ? yf_hb_spectrum_sample( $file ) : array();
	}
	update_post_meta(
		$id,
		'_yf_hb_spectrum',
		array(
			'v'   => YF_HB_SPECTRUM_VERSION,
			'img' => $att,
			'c'   => $sw,
		)
	);
	$hue = -1;
	foreach ( $sw as $c ) {
		if ( ! yf_hb_is_neutral( $c ) && (float) $c['w'] >= 0.12 ) {
			$hue = (int) $c['h'];
			break;
		}
	}
	$fam   = yf_hb_family( $sw );
	$named = yf_hb_named_family( $id );
	if ( '' !== $named && $named !== $fam ) {
		// The product's name states the colour: the photograph's matching swatch gives the hue.
		$fam = $named;
		$hue = -1;
		foreach ( $sw as $c ) {
			if ( ! yf_hb_is_neutral( $c ) && yf_hb_family_of( (int) $c['h'], (float) $c['s'], (float) $c['l'] ) === $named ) {
				$hue = (int) $c['h'];
				break;
			}
		}
		if ( $hue < 0 && ! in_array( $named, array( 'white', 'dark' ), true ) ) {
			$hue = array(
				'red'    => 352,
				'pink'   => 335,
				'orange' => 24,
				'yellow' => 50,
				'green'  => 110,
				'blue'   => 215,
				'purple' => 280,
			)[ $named ];
		}
	}
	update_post_meta( $id, '_yf_hb_hue', $hue );
	update_post_meta( $id, '_yf_hb_family', $fam );
	delete_transient( 'yf_hb_strip' );
	return $sw;
}

/**
 * The colour family of the main swatch (for the filter's label).
 *
 * @param array[] $sw Swatches.
 * @return string red | pink | orange | yellow | green | blue | purple | white | dark
 */
function yf_hb_family( array $sw ) {
	$neutral = 0.0;
	foreach ( $sw as $c ) {
		if ( yf_hb_is_neutral( $c ) && (float) $c['l'] > 0.55 ) {
			$neutral += (float) $c['w'];
		}
	}
	foreach ( $sw as $c ) {
		if ( yf_hb_is_neutral( $c ) || (float) $c['w'] < 0.12 ) {
			continue;
		}
		$fam = yf_hb_family_of( (int) $c['h'], (float) $c['s'], (float) $c['l'] );
		// Leaves are not the flower: white flowers with their foliage are white.
		if ( 'green' === $fam && (float) $c['w'] < 0.55 && $neutral >= 0.12 ) {
			return 'white';
		}
		return $fam;
	}
	if ( $sw && (float) $sw[0]['l'] < 0.3 ) {
		return 'dark';
	}
	return 'white';
}

/**
 * Is a swatch a neutral (white, cream, ivory, grey, black) rather than a
 * colour? Judged by chroma, not HSL saturation, which overstates pale tints.
 *
 * @param array $c Swatch.
 * @return bool
 */
function yf_hb_is_neutral( array $c ) {
	if ( ! empty( $c['n'] ) ) {
		return true;
	}
	$hex = ltrim( (string) $c['hex'], '#' );
	if ( 6 !== strlen( $hex ) ) {
		return true;
	}
	$r      = hexdec( substr( $hex, 0, 2 ) );
	$g      = hexdec( substr( $hex, 2, 2 ) );
	$b      = hexdec( substr( $hex, 4, 2 ) );
	$chroma = max( $r, $g, $b ) - min( $r, $g, $b );
	$l      = (float) $c['l'];
	$h      = (int) $c['h'];
	if ( $chroma < 40 ) {
		return true;
	}
	// Cream and ivory petals: pale, warm, little colour.
	if ( $h >= 28 && $h <= 75 && $l > 0.6 && $chroma < 90 ) {
		return true;
	}
	return false;
}

/**
 * The colour a product's English name states ("12 White Roses", "Orange
 * roses box"): the first colour word of the name, or the plants family.
 *
 * @param int $id Product.
 * @return string Family, '' when the name names none.
 */
function yf_hb_named_family( $id ) {
	$name  = strtolower( (string) get_post_field( 'post_title', (int) $id, 'raw' ) );
	$words = array(
		'red'      => 'red',
		'scarlet'  => 'red',
		'ruby'     => 'red',
		'rouge'    => 'red',
		'pink'     => 'pink',
		'blush'    => 'pink',
		'white'    => 'white',
		'ivory'    => 'white',
		'cream'    => 'white',
		'blanc'    => 'white',
		'blanche'  => 'white',
		'yellow'   => 'yellow',
		'sunflower' => 'yellow',
		'orange'   => 'orange',
		'peach'    => 'orange',
		'purple'   => 'purple',
		'lilac'    => 'purple',
		'lavender' => 'purple',
		'violet'   => 'purple',
		'blue'     => 'blue',
		'black'    => 'dark',
	);
	$best = '';
	$pos  = PHP_INT_MAX;
	foreach ( $words as $w => $f ) {
		if ( preg_match( '/\b' . $w . '\b/', $name, $m, PREG_OFFSET_CAPTURE ) && $m[0][1] < $pos ) {
			$pos  = $m[0][1];
			$best = $f;
		}
	}
	// "Black box" and "black wrapping" describe the packaging, not the flowers.
	if ( 'dark' === $best && preg_match( '/black\s+(box|wrap|paper|vase|hat)/', $name ) ) {
		$best = '';
		foreach ( $words as $w => $f ) {
			if ( 'dark' !== $f && preg_match( '/\b' . $w . '\b/', $name ) ) {
				$best = $f;
				break;
			}
		}
	}
	if ( '' === $best && has_term( 'plants-greenery', 'product_cat', (int) $id ) ) {
		$best = 'green';
	}
	return $best;
}

/**
 * Colour family of one hue.
 *
 * @param int   $h Hue.
 * @param float $s Saturation.
 * @param float $l Lightness.
 * @return string
 */
function yf_hb_family_of( $h, $s = 0.6, $l = 0.5 ) {
	if ( $h >= 345 || $h < 12 ) {
		return $l > 0.68 ? 'pink' : 'red';
	}
	if ( $h < 40 ) {
		return $l > 0.75 ? 'pink' : 'orange';
	}
	if ( $h < 68 ) {
		return 'yellow';
	}
	if ( $h < 170 ) {
		return 'green';
	}
	if ( $h < 255 ) {
		return 'blue';
	}
	if ( $h < 300 ) {
		return 'purple';
	}
	return 'pink';
}

/**
 * Names of the colour families, in the visitor's language.
 *
 * @return array<string,string>
 */
function yf_hb_families() {
	return array(
		'red'    => __( 'Red', 'yalla-flora' ),
		'pink'   => __( 'Pink', 'yalla-flora' ),
		'orange' => __( 'Orange & peach', 'yalla-flora' ),
		'yellow' => __( 'Yellow', 'yalla-flora' ),
		'green'  => __( 'Green', 'yalla-flora' ),
		'blue'   => __( 'Blue', 'yalla-flora' ),
		'purple' => __( 'Purple', 'yalla-flora' ),
		'white'  => __( 'White & neutral', 'yalla-flora' ),
		'dark'   => __( 'Dark', 'yalla-flora' ),
	);
}

/**
 * Re-samples a product when it is saved (its photograph may have changed).
 *
 * @param int $id Post id.
 */
function yf_hb_spectrum_on_save( $id ) {
	if ( wp_is_post_revision( $id ) || wp_is_post_autosave( $id ) || 'product' !== get_post_type( $id ) ) {
		return;
	}
	yf_hb_spectrum_build( (int) $id );
	yf_hb_number_products();
}
add_action( 'save_post_product', 'yf_hb_spectrum_on_save', 30 );

/**
 * Samples every product (or a batch of them).
 *
 * @param int $offset First product.
 * @param int $limit  How many (0 = all).
 * @return array{done:int,total:int}
 */
function yf_hb_spectrum_rebuild( $offset = 0, $limit = 0 ) {
	$ids = get_posts(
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
	foreach ( $slice as $id ) {
		yf_hb_spectrum_build( (int) $id );
	}
	return array(
		'done'  => min( $total, $offset + count( $slice ) ),
		'total' => $total,
	);
}

/**
 * Every product's main colour, sorted by hue: the shop-by-colour strip.
 *
 * @return array[] [ [id, hex, h, l], … ]
 */
function yf_hb_strip() {
	$cached = get_transient( 'yf_hb_strip' );
	$lang   = yf_lang();
	if ( is_array( $cached ) && isset( $cached['v'] ) && YF_HB_STRIP_VERSION === $cached['v'] ) {
		return $cached['c'];
	}
	global $wpdb;
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$rows = $wpdb->get_results(
		$wpdb->prepare(
			"SELECT m.post_id, m.meta_value FROM {$wpdb->postmeta} m INNER JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = %s AND p.post_type = 'product' AND p.post_status = 'publish'",
			'_yf_hb_spectrum'
		)
	);
	$out = array();
	foreach ( (array) $rows as $r ) {
		$m = maybe_unserialize( $r->meta_value );
		if ( ! is_array( $m ) || empty( $m['c'] ) ) {
			continue;
		}
		$main = null;
		foreach ( $m['c'] as $c ) {
			if ( ! yf_hb_is_neutral( $c ) && (float) $c['w'] >= 0.12 ) {
				$main = $c;
				break;
			}
		}
		if ( ! $main ) {
			$main = $m['c'][0];
			$main['h'] = -1;
		}
		$out[] = array(
			'id'  => (int) $r->post_id,
			'hex' => (string) $main['hex'],
			'h'   => (int) $main['h'],
			'l'   => (float) $main['l'],
			'f'   => yf_hb_family( (array) $m['c'] ),
		);
	}
	usort(
		$out,
		function ( $a, $b ) {
			// Neutrals (white, cream, black) close the strip, light to dark.
			if ( ( $a['h'] < 0 ) !== ( $b['h'] < 0 ) ) {
				return $a['h'] < 0 ? 1 : -1;
			}
			if ( $a['h'] < 0 ) {
				return $b['l'] <=> $a['l'];
			}
			// Hue starts at deep red-pink (340°) so reds sit together.
			$ha = ( $a['h'] + 20 ) % 360;
			$hb = ( $b['h'] + 20 ) % 360;
			return $ha === $hb ? $b['l'] <=> $a['l'] : $ha <=> $hb;
		}
	);
	unset( $lang );
	set_transient(
		'yf_hb_strip',
		array(
			'v' => YF_HB_STRIP_VERSION,
			'c' => $out,
		),
		DAY_IN_SECONDS
	);
	return $out;
}

/**
 * The hue asked for in the shop's colour filter (?hue=210), or null.
 *
 * @return int|null -1 = neutral.
 */
function yf_hb_hue_param() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only filter.
	if ( ! isset( $_GET['hue'] ) || '' === $_GET['hue'] ) {
		return null;
	}
	$v = sanitize_text_field( wp_unslash( $_GET['hue'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( 'n' === $v ) {
		return -1;
	}
	return max( 0, min( 359, (int) $v ) );
}

/**
 * The colour family asked for (?colour=pink), or ''.
 *
 * @return string
 */
function yf_hb_family_param() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only filter.
	$v = isset( $_GET['colour'] ) ? sanitize_key( wp_unslash( $_GET['colour'] ) ) : '';
	return isset( yf_hb_families()[ $v ] ) ? $v : '';
}

/**
 * Applies the colour filter to the shop query: products whose main hue is
 * within 18° of the chosen one (or neutral ones).
 *
 * @param WP_Query $q Product query.
 */
function yf_hb_spectrum_query( $q ) {
	$fam = yf_hb_family_param();
	if ( '' !== $fam ) {
		$meta   = (array) $q->get( 'meta_query' );
		$meta[] = array(
			'key'   => '_yf_hb_family',
			'value' => $fam,
		);
		$q->set( 'meta_query', $meta );
	}
	$hue = yf_hb_hue_param();
	if ( null === $hue ) {
		return;
	}
	$meta = (array) $q->get( 'meta_query' );
	if ( $hue < 0 ) {
		$meta[] = array(
			'key'   => '_yf_hb_hue',
			'value' => -1,
			'type'  => 'NUMERIC',
		);
	} else {
		$lo = $hue - 18;
		$hi = $hue + 18;
		if ( $lo < 0 || $hi > 359 ) {
			$meta[] = array(
				'relation' => 'OR',
				array(
					'key'     => '_yf_hb_hue',
					'value'   => array( max( 0, $lo ), min( 359, $hi ) ),
					'compare' => 'BETWEEN',
					'type'    => 'NUMERIC',
				),
				array(
					'key'     => '_yf_hb_hue',
					'value'   => $lo < 0 ? array( 360 + $lo, 359 ) : array( 0, $hi - 360 ),
					'compare' => 'BETWEEN',
					'type'    => 'NUMERIC',
				),
			);
		} else {
			$meta[] = array(
				'key'     => '_yf_hb_hue',
				'value'   => array( $lo, $hi ),
				'compare' => 'BETWEEN',
				'type'    => 'NUMERIC',
			);
		}
	}
	$q->set( 'meta_query', $meta );
}
add_action( 'woocommerce_product_query', 'yf_hb_spectrum_query', 20 );
