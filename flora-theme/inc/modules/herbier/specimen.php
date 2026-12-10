<?php
/**
 * The specimen record of a product: catalogue number, stem count, the
 * botanical name of the flowers it is made of, price per stem.
 *
 * Nothing is invented: the stem count is read from the product's own name,
 * its variants or a "stems" attribute; the botanical name only from flower
 * words in its English name (Rosa for roses, Lilium for lilies…).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The catalogue number of a product (meta _yf_hb_no, given in order of
 * creation the first time it is needed).
 *
 * @param int $id Product id.
 * @return int
 */
function yf_hb_catalogue_no( $id ) {
	$id = (int) $id;
	$n  = (int) get_post_meta( $id, '_yf_hb_no', true );
	if ( $n ) {
		return $n;
	}
	return yf_hb_number_products()[ $id ] ?? 0;
}

/**
 * Gives a catalogue number to every product that has none, in the order
 * they were created (menu order first, as the demo imports in catalogue
 * order). Runs once, then only for new products.
 *
 * @param bool $force Number again from 1.
 * @return array<int,int> id => number for the products numbered now.
 */
function yf_hb_number_products( $force = false ) {
	static $done = null;
	if ( null !== $done && ! $force ) {
		return $done;
	}
	$done = array();
	if ( ! post_type_exists( 'product' ) ) {
		return $done;
	}
	global $wpdb;
	if ( $force ) {
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->postmeta} WHERE meta_key = %s", '_yf_hb_no' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$missing = $wpdb->get_col(
		$wpdb->prepare(
			"SELECT p.ID FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s WHERE p.post_type = 'product' AND p.post_status IN ('publish','private','draft','pending','future') AND m.meta_id IS NULL ORDER BY p.menu_order ASC, p.ID ASC",
			'_yf_hb_no'
		)
	);
	if ( ! $missing ) {
		return $done;
	}
	$max = (int) $wpdb->get_var( $wpdb->prepare( "SELECT MAX(CAST(meta_value AS UNSIGNED)) FROM {$wpdb->postmeta} WHERE meta_key = %s", '_yf_hb_no' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	foreach ( $missing as $pid ) {
		++$max;
		update_post_meta( (int) $pid, '_yf_hb_no', $max );
		$done[ (int) $pid ] = $max;
	}
	return $done;
}

/**
 * Words that name a flower, and the genus the plates print for them.
 *
 * @return array<string,string> regex fragment => botanical name.
 */
function yf_hb_botanical_words() {
	return array(
		'roses?'                   => 'Rosa',
		'lil(?:y|ies)'             => 'Lilium',
		'tulips?'                  => 'Tulipa',
		'orchids?'                 => 'Phalaenopsis',
		'sunflowers?'              => 'Helianthus annuus',
		'gerberas?'                => 'Gerbera',
		'hydrangeas?'              => 'Hydrangea',
		'carnations?'              => 'Dianthus caryophyllus',
		'gypsophila|baby.?s breath' => 'Gypsophila paniculata',
		'chrysanthemums?'          => 'Chrysanthemum',
		'lisianthus|eustoma'       => 'Eustoma',
		'peon(?:y|ies)'            => 'Paeonia',
		'calla'                    => 'Zantedeschia',
		'anthuriums?'              => 'Anthurium',
		'eucalyptus'               => 'Eucalyptus',
		'succulents?'              => 'Crassulaceae',
		'bonsai'                   => 'Ficus',
	);
}

/**
 * The botanical name(s) of a product, from its English name and short
 * description. Satin and artificial flowers have none (they are not
 * specimens of a plant).
 *
 * @param WC_Product $product Product.
 * @return string '' when the flowers are not known.
 */
function yf_hb_botanical( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return '';
	}
	$id    = $product->get_id();
	$cache = get_post_meta( $id, '_yf_hb_bot', true );
	if ( is_array( $cache ) && isset( $cache['v'], $cache['h'] ) && md5( (string) get_post_field( 'post_title', $id, 'raw' ) ) === $cache['h'] ) {
		return (string) $cache['v'];
	}
	$text = strtolower( (string) get_post_field( 'post_title', $id, 'raw' ) );
	$out  = array();
	if ( ! preg_match( '/satin|artificiel|artificial|paper flower|soap/', $text ) ) {
		foreach ( yf_hb_botanical_words() as $re => $name ) {
			if ( preg_match( '/\b(?:' . $re . ')\b/', $text ) ) {
				$out[] = $name;
			}
		}
	}
	$v = implode( ' · ', array_slice( array_unique( $out ), 0, 2 ) );
	update_post_meta(
		$id,
		'_yf_hb_bot',
		array(
			'v' => $v,
			'h' => md5( (string) get_post_field( 'post_title', $id, 'raw' ) ),
		)
	);
	return $v;
}

/**
 * Reads a stem count from a text: "12 Red Roses", "101 roses", "24-stem",
 * "Stems: 50". Sizes (cm, g, kg, pieces) are ignored.
 *
 * @param string $text Text.
 * @return int 0 when none.
 */
function yf_hb_stems_in( $text ) {
	$text = strtolower( wp_strip_all_tags( (string) $text ) );
	if ( preg_match( '/stems?\s*[:=]\s*(\d{1,3})/', $text, $m ) ) {
		return (int) $m[1];
	}
	if ( preg_match( '/\b(\d{1,3})\s*-?\s*stems?\b/', $text, $m ) ) {
		return (int) $m[1];
	}
	// A number followed (within three words) by a flower word.
	if ( preg_match( '/\b(\d{1,3})\b(?!\s*(?:cm|g|kg|ml|pieces?|pcs|pi[eè]ces?|%))(?:\s+[a-z\'’-]+){0,3}?\s+(roses?|lil(?:y|ies)|tulips?|carnations?|sunflowers?|gerberas?|orchids?|flowers?|stems?)\b/', $text, $m ) ) {
		$n = (int) $m[1];
		return $n > 0 && $n <= 365 ? $n : 0;
	}
	return 0;
}

/**
 * Stem count of a product (or of a variation, through its attributes).
 *
 * @param WC_Product $product Product or variation.
 * @return int 0 when unknown.
 */
function yf_hb_stems( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return 0;
	}
	$own = function_exists( 'yf_shop_meta_t' ) ? (string) yf_shop_meta_t( $product->get_id(), 'stems' ) : '';
	if ( '' !== $own && (int) $own ) {
		return (int) $own;
	}
	foreach ( array( 'pa_stems', 'stems' ) as $a ) {
		$v = (string) $product->get_attribute( $a );
		if ( '' !== $v && (int) $v ) {
			return (int) $v;
		}
	}
	if ( $product->is_type( 'variation' ) ) {
		foreach ( (array) $product->get_attributes() as $k => $v ) {
			$n = yf_hb_stems_in( $v . ' ' . str_replace( array( 'attribute_', 'pa_' ), '', (string) $k ) . ' stems' );
			if ( $n && preg_match( '/stem|rose|tige/i', (string) $k . ' ' . (string) $v ) ) {
				return $n;
			}
		}
	}
	$id = $product->is_type( 'variation' ) ? $product->get_parent_id() : $product->get_id();
	return yf_hb_stems_in( (string) get_post_field( 'post_title', $id, 'raw' ) );
}

/**
 * Stem counts of the variations of a variable product (id => stems).
 *
 * @param WC_Product $product Product.
 * @return array<int,int>
 */
function yf_hb_variation_stems( $product ) {
	$out = array();
	if ( ! $product instanceof WC_Product_Variable ) {
		return $out;
	}
	foreach ( $product->get_children() as $vid ) {
		$v = wc_get_product( $vid );
		if ( $v ) {
			$n = yf_hb_stems( $v );
			if ( $n ) {
				$out[ (int) $vid ] = $n;
			}
		}
	}
	return $out;
}

/**
 * The record of one product for plates, index rows and the product page.
 *
 * @param WC_Product $product Product.
 * @return array{id:int,no:string,name:string,url:string,bot:string,stems:int,price:float,per_stem:string,colours:array,cat:string,img:int,sale:bool,stock:bool}
 */
function yf_hb_record( $product ) {
	$id    = $product->get_id();
	$price = (float) wc_get_price_to_display( $product );
	if ( $product->is_type( 'variable' ) ) {
		$price = (float) $product->get_variation_price( 'min', true );
	}
	$stems = yf_hb_stems( $product );
	$cat   = '';
	$terms = get_the_terms( $id, 'product_cat' );
	if ( is_array( $terms ) ) {
		$skip = array( 'all-products', 'best-sellers', 'same-day-delivery', 'uncategorized' );
		foreach ( $terms as $t ) {
			if ( ! in_array( $t->slug, $skip, true ) ) {
				$cat = $t->name;
				break;
			}
		}
	}
	return array(
		'id'       => $id,
		'no'       => yf_hb_no( yf_hb_catalogue_no( $id ) ),
		'name'     => $product->get_name(),
		'url'      => (string) $product->get_permalink(),
		'bot'      => yf_on( 'herbier.botanical' ) ? yf_hb_botanical( $product ) : '',
		'stems'    => $stems,
		'price'    => $price,
		'per_stem' => $stems > 1 && $price > 0 ? yf_hb_money_text( $price / $stems ) : '',
		'colours'  => yf_hb_colours( $id ),
		'cat'      => $cat,
		'img'      => (int) $product->get_image_id(),
		'sale'     => $product->is_on_sale(),
		'stock'    => $product->is_in_stock(),
	);
}

/**
 * Geometry of the stem field: N stems gathered at the foot of the figure
 * and opening into a dome of heads (a golden-angle spiral, so any count
 * from 1 to 365 reads as a bouquet). assets/js/herbier.js draws the same
 * geometry when a variation changes the count.
 *
 * @param int $n Stems.
 * @return array{r:float,heads:array[]} head radius and [x, y] of each head.
 */
function yf_hb_stem_geometry( $n ) {
	$n     = max( 1, min( 365, (int) $n ) );
	$r     = max( 3.2, min( 13.0, 46 / sqrt( $n ) ) );
	$heads = array();
	$golden = 2.399963229728653; // 137.5° in radians.
	for ( $i = 0; $i < $n; $i++ ) {
		$k       = 1 === $n ? 0 : sqrt( ( $i + 0.5 ) / $n );
		$t       = $i * $golden;
		$x       = 200 + $k * cos( $t ) * 150;
		$y       = 118 + $k * sin( $t ) * 88;
		$heads[] = array( round( $x, 1 ), round( $y, 1 ) );
	}
	// Back heads first, so the front ones overlap them.
	usort(
		$heads,
		function ( $a, $b ) {
			return $a[1] <=> $b[1];
		}
	);
	return array(
		'r'     => round( $r, 2 ),
		'heads' => $heads,
	);
}

/**
 * The stem field as an SVG.
 *
 * @param int    $n      Stems.
 * @param string $colour Head colour (hex).
 * @return string Safe SVG.
 */
function yf_hb_stem_svg( $n, $colour = '' ) {
	$g      = yf_hb_stem_geometry( $n );
	$colour = sanitize_hex_color( $colour ) ? $colour : '';
	$svg    = '<svg class="hb-stems__svg" viewBox="0 0 400 320" role="img" aria-hidden="true" focusable="false"' . ( '' !== $colour ? ' style="--hb-head:' . esc_attr( $colour ) . '"' : '' ) . ' data-hb-stems-svg>';
	$svg   .= '<g class="hb-stems__stems">';
	$i      = 0;
	foreach ( $g['heads'] as $h ) {
		$cx   = 200 + ( $h[0] - 200 ) * 0.12;
		$svg .= '<path d="M200 316 Q' . round( $cx, 1 ) . ' 230 ' . $h[0] . ' ' . $h[1] . '" style="--i:' . ( $i % 60 ) . '" pathLength="1"/>';
		++$i;
	}
	$svg .= '</g><g class="hb-stems__heads">';
	$i    = 0;
	foreach ( $g['heads'] as $h ) {
		$svg .= '<circle cx="' . $h[0] . '" cy="' . $h[1] . '" r="' . $g['r'] . '" style="--i:' . ( $i % 60 ) . '"/>';
		++$i;
	}
	$svg .= '</g><path class="hb-stems__tie" d="M190 284 H210"/></svg>';
	return $svg;
}
