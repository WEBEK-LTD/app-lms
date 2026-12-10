<?php
/**
 * Shop helpers used by the templates.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is the catalogue mode on (no prices, no basket)?
 *
 * @return bool
 */
function yf_shop_catalog_mode() {
	return (bool) yf_opt( 'shop.catalog_mode', false );
}

/**
 * Columns of the shop grid on large screens.
 *
 * @return int
 */
function yf_shop_columns() {
	return max( 2, min( 5, (int) yf_opt( 'shop.columns', 4 ) ) );
}

/**
 * The card photo ratio as a CSS aspect-ratio value.
 *
 * @return string
 */
function yf_shop_ratio() {
	$map = array(
		'4-5' => '4 / 5',
		'3-4' => '3 / 4',
		'1-1' => '1 / 1',
	);
	$r   = (string) yf_opt( 'shop.ratio', '4-5' );
	return isset( $map[ $r ] ) ? $map[ $r ] : '4 / 5';
}

/**
 * A product text field in the visitor's language: `_yf_tr_<lang>_<field>`
 * for the other languages, `_yf_<field>` for the main one.
 *
 * @param int    $product_id Product.
 * @param string $field      Field (care, inside, stems).
 * @return string
 */
function yf_shop_meta_t( $product_id, $field ) {
	$lang = yf_lang();
	if ( yf_default_lang() !== $lang ) {
		$tr = (string) get_post_meta( $product_id, '_yf_tr_' . $lang . '_' . $field, true );
		if ( '' !== trim( $tr ) ) {
			return $tr;
		}
	}
	return (string) get_post_meta( $product_id, '_yf_' . $field, true );
}

/**
 * Turns admin text (one paragraph per line) into paragraphs.
 *
 * @param string $text Plain text.
 * @return string Safe HTML.
 */
function yf_shop_paragraphs( $text ) {
	$out = '';
	foreach ( preg_split( '/\R+/u', trim( (string) $text ) ) as $line ) {
		$line = trim( $line );
		if ( '' !== $line ) {
			$out .= '<p>' . esc_html( $line ) . '</p>';
		}
	}
	return $out;
}

/**
 * The short "stems" line of a product: the Stems field, a "Stems" (or
 * "Composition") attribute, or the first line of the short description.
 *
 * @param WC_Product $product Product.
 * @return string Plain text.
 */
function yf_shop_stems( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return '';
	}
	$id   = $product->get_parent_id() ? $product->get_parent_id() : $product->get_id();
	$line = yf_shop_meta_t( $id, 'stems' );
	if ( '' === $line ) {
		foreach ( array( 'pa_stems', 'stems', 'pa_composition', 'composition' ) as $att ) {
			$v = $product->get_attribute( $att );
			if ( '' !== $v ) {
				$line = $v;
				break;
			}
		}
	}
	if ( '' === $line ) {
		$short = wp_strip_all_tags( str_replace( array( '<br>', '<br/>', '<br />', '</p>' ), "\n", (string) $product->get_short_description() ) );
		$parts = preg_split( '/\R/u', trim( html_entity_decode( $short, ENT_QUOTES, 'UTF-8' ) ) );
		$line  = isset( $parts[0] ) ? trim( $parts[0] ) : '';
	}
	$line = wp_html_excerpt( $line, 90, '…' );
	/**
	 * Filters the stems line under a product's name.
	 *
	 * @param string     $line    Plain text.
	 * @param WC_Product $product Product.
	 */
	return (string) apply_filters( 'yf_product_stems', $line, $product );
}

/**
 * Largest discount of a product, in percent.
 *
 * @param WC_Product $product Product.
 * @return int 0 when not on sale.
 */
function yf_shop_discount( $product ) {
	if ( ! $product->is_on_sale() ) {
		return 0;
	}
	$best = 0;
	if ( $product->is_type( 'variable' ) ) {
		$prices = $product->get_variation_prices( true );
		foreach ( (array) $prices['regular_price'] as $vid => $reg ) {
			$sale = isset( $prices['sale_price'][ $vid ] ) ? (float) $prices['sale_price'][ $vid ] : 0;
			if ( (float) $reg > 0 && $sale > 0 && $sale < (float) $reg ) {
				$best = max( $best, (int) round( 100 - $sale * 100 / (float) $reg ) );
			}
		}
	} else {
		$reg  = (float) $product->get_regular_price();
		$sale = (float) $product->get_sale_price();
		if ( $reg > 0 && $sale > 0 && $sale < $reg ) {
			$best = (int) round( 100 - $sale * 100 / $reg );
		}
	}
	return $best;
}

/**
 * Ribbons of a product card: [ [type, label], … ], the most useful first.
 *
 * @param WC_Product $product Product.
 * @return array
 */
function yf_shop_ribbons( $product ) {
	$out = array();
	if ( ! $product->is_in_stock() ) {
		$out[] = array( 'oos', __( 'Sold out', 'yalla-flora' ) );
	}
	if ( $product->is_on_sale() && ! yf_shop_catalog_mode() ) {
		$pc = yf_shop_discount( $product );
		/* translators: %s: discount in percent, e.g. 20 */
		$out[] = array( 'sale', $pc ? sprintf( __( '−%s%%', 'yalla-flora' ), yf_num( $pc ) ) : __( 'Sale', 'yalla-flora' ) );
	}
	$own = (string) get_post_meta( $product->get_id(), '_yf_ribbon', true );
	if ( 'gift' === $own ) {
		$out[] = array( 'gift', __( 'Gift idea', 'yalla-flora' ) );
	} elseif ( 'best' === $own ) {
		$out[] = array( 'best', __( 'Bestseller', 'yalla-flora' ) );
	} elseif ( 'season' === $own ) {
		$out[] = array( 'season', __( 'In season', 'yalla-flora' ) );
	}
	$days = (int) yf_opt( 'shop.new_days', 21 );
	if ( 'none' !== $own && $days > 0 && $product->get_date_created() && $product->get_date_created()->getTimestamp() > time() - $days * DAY_IN_SECONDS ) {
		$out[] = array( 'new', __( 'New', 'yalla-flora' ) );
	}
	/**
	 * Filters the ribbons of a product card.
	 *
	 * @param array      $out     [ [type, label], … ]; type: oos, sale, gift, best, season, new.
	 * @param WC_Product $product Product.
	 */
	$out = (array) apply_filters( 'yf_product_ribbons', $out, $product );
	return array_slice( $out, 0, 2 );
}

/**
 * Can the product be delivered today (from the delivery module)?
 *
 * @param WC_Product $product Product.
 * @return bool
 */
function yf_shop_same_day( $product ) {
	static $cache = array();
	$id = $product->get_id();
	if ( isset( $cache[ $id ] ) ) {
		return $cache[ $id ];
	}
	$same = false;
	if ( $product->is_in_stock() ) {
		if ( function_exists( 'yf_delivery_same_day' ) ) {
			$same = (bool) yf_delivery_same_day( $product );
		} elseif ( function_exists( 'yf_delivery_promise_data' ) ) {
			$data = yf_delivery_promise_data( $product );
			$same = is_array( $data ) && isset( $data['when'] ) && 'today' === $data['when'];
		} elseif ( function_exists( 'yf_delivery_promise' ) ) {
			$promise = wp_strip_all_tags( (string) yf_delivery_promise( $product ) );
			$today   = __( 'today', 'yalla-flora' );
			$same    = '' !== $promise && false !== mb_stripos( $promise, $today );
		}
	}
	/**
	 * Filters whether a card shows the "Delivered today" chip.
	 *
	 * @param bool       $same    Same-day delivery possible.
	 * @param WC_Product $product Product.
	 */
	$cache[ $id ] = (bool) apply_filters( 'yf_product_same_day', $same, $product );
	return $cache[ $id ];
}

/**
 * The price block of a card or a summary ("From" for variable products).
 *
 * @param WC_Product $product Product.
 * @return string Safe HTML.
 */
function yf_shop_price_html( $product ) {
	if ( yf_shop_catalog_mode() ) {
		return '';
	}
	if ( $product->is_type( 'variable' ) ) {
		$min = (float) $product->get_variation_price( 'min', true );
		$max = (float) $product->get_variation_price( 'max', true );
		if ( $min !== $max ) {
			$reg_min = (float) $product->get_variation_regular_price( 'min', true );
			$html    = '<span class="yf-price__from">' . esc_html__( 'From', 'yalla-flora' ) . '</span> ';
			if ( $product->is_on_sale() && $reg_min > $min ) {
				$html .= '<del aria-hidden="true">' . wc_price( $reg_min ) . '</del> <ins>' . wc_price( $min ) . '</ins>';
			} else {
				$html .= wc_price( $min );
			}
			return $html;
		}
	}
	return (string) $product->get_price_html();
}

/**
 * Light botanical line drawings for corners and empty states.
 *
 * @param string $kind      rose | eucalyptus | peony.
 * @param string $css_class Class.
 * @return string SVG markup.
 */
function yf_shop_botanical( $kind = 'rose', $css_class = '' ) {
	$paths = array(
		'rose'       => '<path d="M100 236c-2-40 1-78 6-112"/><path d="M104 176c-18-6-34-20-40-40 20 2 36 14 40 40z"/><path d="M106 150c14-10 30-14 46-10-8 16-24 22-46 10z"/><path d="M106 124c-22 0-40-14-44-34-2-16 6-30 18-38 8 10 22 14 34 10 10-4 18-12 20-22 14 8 22 24 18 42-4 24-22 42-46 42z"/><path d="M80 52c2 16 14 28 30 30 18 2 30-10 34-22"/><path d="M92 92c8 8 22 10 32 2 8-6 10-18 4-26"/><path d="M104 72c-6 6-6 14 0 18"/>',
		'eucalyptus' => '<path d="M96 238c4-52 10-112 30-196"/><ellipse cx="88" cy="196" rx="18" ry="12" transform="rotate(-20 88 196)"/><ellipse cx="122" cy="170" rx="18" ry="12" transform="rotate(18 122 170)"/><ellipse cx="94" cy="140" rx="16" ry="11" transform="rotate(-24 94 140)"/><ellipse cx="128" cy="114" rx="15" ry="10" transform="rotate(20 128 114)"/><ellipse cx="104" cy="88" rx="13" ry="9" transform="rotate(-26 104 88)"/><ellipse cx="132" cy="62" rx="11" ry="8" transform="rotate(22 132 62)"/>',
		'peony'      => '<path d="M100 238c0-40-4-70-8-96"/><path d="M94 196c-22-2-38-14-44-32 22-2 38 10 44 32z"/><path d="M60 98c-8-26 8-50 30-54 6 12 18 18 30 14 6-14 22-22 38-16 6 26-8 52-34 62-20 10-50 12-64-6z"/><path d="M72 100c-2-18 10-30 24-30 4 10 14 14 24 10 10 6 14 18 8 30"/><path d="M86 106c4-10 14-14 22-8"/><path d="M58 96c-14 6-18 22-10 34 18 8 40 8 58 0 18 6 38 2 50-10 4-14-4-26-16-28"/>',
	);
	$inner = isset( $paths[ $kind ] ) ? $paths[ $kind ] : $paths['rose'];
	return '<svg class="yf-botanical' . ( $css_class ? ' ' . esc_attr( $css_class ) : '' ) . '" viewBox="0 0 200 240" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $inner . '</svg>';
}

/**
 * Allowed markup for botanical drawings, for wp_kses().
 *
 * @return array
 */
function yf_shop_kses_svg() {
	$tags = function_exists( 'yf_kses_icons' ) ? yf_kses_icons() : wp_kses_allowed_html( 'post' );
	$g    = array(
		'class'           => true,
		'viewbox'         => true,
		'fill'            => true,
		'stroke'          => true,
		'stroke-width'    => true,
		'stroke-linecap'  => true,
		'stroke-linejoin' => true,
		'aria-hidden'     => true,
		'focusable'       => true,
		'width'           => true,
		'height'          => true,
	);
	$tags['svg']     = $g;
	$tags['path']    = array( 'd' => true );
	$tags['ellipse'] = array(
		'cx'        => true,
		'cy'        => true,
		'rx'        => true,
		'ry'        => true,
		'transform' => true,
	);
	return $tags;
}

/**
 * A stem divider (two leaves on a thin stem).
 *
 * @return string SVG markup.
 */
function yf_shop_stem() {
	return '<svg class="yf-stem" viewBox="0 0 120 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 12h112"/><path d="M52 12c4-7 11-9 17-8-3 6-9 9-17 8z"/><path d="M60 12c-4 7-11 9-17 8 3-6 9-9 17-8z"/></svg>';
}

/**
 * The empty state with a botanical drawing.
 *
 * @param array $args title, text, button [url, label], drawing.
 */
function yf_shop_empty( array $args ) {
	yf_part( 'product/empty', $args );
}

/**
 * Product ids that exist, are published and visible, in the given order.
 *
 * @param int[] $ids Ids.
 * @return int[]
 */
function yf_shop_visible_ids( array $ids ) {
	$out = array();
	foreach ( array_unique( array_filter( array_map( 'absint', $ids ) ) ) as $id ) {
		$p = wc_get_product( $id );
		if ( $p && 'publish' === $p->get_status() && $p->is_visible() ) {
			$out[] = $id;
		}
	}
	return $out;
}

/**
 * The WhatsApp link to ask about a product (catalogue mode).
 *
 * @param WC_Product $product Product.
 * @return string URL or ''.
 */
function yf_shop_whatsapp_url( $product ) {
	$num = preg_replace( '/\D+/', '', (string) yf_opt( 'store.whatsapp', '' ) );
	if ( '' === $num ) {
		return '';
	}
	/* translators: 1: product name, 2: product address */
	$text = sprintf( __( 'Hello, I would like to order “%1$s”: %2$s', 'yalla-flora' ), $product->get_name(), $product->get_permalink() );
	return 'https://wa.me/' . $num . '?text=' . rawurlencode( $text );
}

/**
 * An icon from the theme's set, with the shop's own few as a fallback.
 *
 * @param string $name      Icon key.
 * @param int    $size      Size.
 * @param string $css_class Class.
 * @return string SVG markup.
 */
function yf_shop_icon( $name, $size = 20, $css_class = '' ) {
	$own = array(
		'flower' => '<path d="M480-80q-17 0-28.5-11.5T440-120v-243q-76-10-128-67t-52-136q0-26 7-50.5t21-46.5q-23-17-36-42t-13-55q0-50 35-85t85-35q30 0 55 13t42 36q22-14 46.5-21t50.5-7q26 0 50.5 7t46.5 21q17-23 42-36t55-13q50 0 85 35t35 85q0 30-13 55t-36 42q14 22 21 46.5t7 50.5q0 79-52 136t-128 67v243q0 17-11.5 28.5T480-80Zm0-363q58 0 99-41t41-99q0-58-41-99t-99-41q-58 0-99 41t-41 99q0 58 41 99t99 41Z"/>',
	);
	$icons = yf_icons();
	if ( isset( $icons[ $name ] ) || ! isset( $own[ $name ] ) ) {
		return yf_icon( $name, $size, $css_class );
	}
	return '<svg class="yf-i' . ( $css_class ? ' ' . esc_attr( $css_class ) : '' ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false">' . $own[ $name ] . '</svg>';
}
