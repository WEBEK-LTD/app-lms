<?php
/**
 * Majorelle, Light Stage data (docs/LIGHT-STAGE.md §5, §6, §12): everything
 * a stage section shows is read from the shop, never typed — catalogue
 * numbers, stems, prices per stem, counts, the lowest price of a category,
 * ranks from real orders, the flash sale and the offers of Marketing, the
 * colour read from each photograph.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Categories that are lists rather than kinds of gift.
 *
 * @return string[]
 */
function yf_mj_skip_cats() {
	return (array) apply_filters( 'yf_mj_skip_cats', array( 'uncategorized', 'best-sellers', 'same-day-delivery', 'all-products', 'marrakech' ) );
}

/**
 * Every published, visible product ID in catalogue order (menu order, then
 * oldest first). Cached until a product changes.
 *
 * @return int[]
 */
function yf_mj_all_ids() {
	static $ids = null;
	if ( null !== $ids ) {
		return $ids;
	}
	if ( ! yf_wc() ) {
		$ids = array();
		return $ids;
	}
	$ids = get_transient( 'yf_mj_all_ids' );
	if ( ! is_array( $ids ) ) {
		$ids = array_map(
			'intval',
			get_posts(
				array(
					'post_type'        => 'product',
					'post_status'      => 'publish',
					'posts_per_page'   => -1,
					'fields'           => 'ids',
					'orderby'          => array(
						'menu_order' => 'ASC',
						'ID'         => 'ASC',
					),
					'suppress_filters' => true,
					'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- cached.
						array(
							'taxonomy' => 'product_visibility',
							'field'    => 'name',
							'terms'    => array( 'exclude-from-catalog' ),
							'operator' => 'NOT IN',
						),
					),
				)
			)
		);
		// An empty catalogue is not kept: it is usually a moment during an import.
		if ( $ids ) {
			set_transient( 'yf_mj_all_ids', $ids, DAY_IN_SECONDS );
		}
	}
	return $ids;
}

/**
 * Forgets the cached lists when the catalogue changes.
 */
function yf_mj_stage_flush() {
	foreach ( array( 'yf_mj_all_ids', 'yf_mj_cats', 'yf_mj_ranks_week', 'yf_mj_ranks_month', 'yf_mj_ranks_all', 'yf_mj_occasions' ) as $k ) {
		delete_transient( $k );
	}
}
add_action( 'save_post_product', 'yf_mj_stage_flush' );
add_action( 'deleted_post', 'yf_mj_stage_flush' );
add_action( 'edited_product_cat', 'yf_mj_stage_flush' );
add_action( 'woocommerce_order_status_completed', 'yf_mj_stage_flush' );
add_action( 'yf_demo_caches_flush', 'yf_mj_stage_flush' );
add_action( 'yf_demo_removed', 'yf_mj_stage_flush' );
add_action( 'yf_demo_finished', 'yf_mj_stage_flush' );

/**
 * A product's catalogue number ("No. 017"): its place in the catalogue.
 *
 * @param int $id Product.
 * @return string Three digits, or ''.
 */
function yf_mj_no( $id ) {
	static $map = null;
	if ( null === $map ) {
		$map = array_flip( yf_mj_all_ids() );
	}
	return isset( $map[ (int) $id ] ) ? sprintf( '%03d', $map[ (int) $id ] + 1 ) : '';
}

/**
 * How many stems a product has, read from its name ("25 red roses").
 *
 * @param WC_Product $p Product.
 * @return int 0 when the name does not say.
 */
function yf_mj_stems( $p ) {
	// The stored (original) name: translations are free text, the count is read the same in every language.
	$name = $p instanceof WC_Product ? (string) get_post_field( 'post_title', $p->get_parent_id() ? $p->get_parent_id() : $p->get_id(), 'raw' ) : (string) $p;
	if ( preg_match( '/\b(\d{1,3})\s+(?:[\p{L}\-]+\s+){0,2}(roses?|stems?|tulips?|lil(?:y|ies)|peonies|carnations?|orchids?|sunflowers?|flowers?)\b/iu', $name, $m ) ) {
		$n = (int) $m[1];
		return $n > 0 && $n <= 999 ? $n : 0;
	}
	return 0;
}

/**
 * A price as plain text in the shop's currency ("1 799 MAD"), Western
 * digits (§10).
 *
 * @param float $amount Amount.
 * @return string
 */
function yf_mj_money( $amount ) {
	if ( ! function_exists( 'wc_price' ) ) {
		return (string) $amount;
	}
	$txt = html_entity_decode( wp_strip_all_tags( wc_price( (float) $amount ) ), ENT_QUOTES, 'UTF-8' );
	return trim( strtr( $txt, array( '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', '٫' => '.', '٬' => ' ' ) ) );
}

/**
 * The two tint stops of a card from a colour (§5).
 *
 * @param string $hex Colour.
 * @return string CSS custom properties.
 */
function yf_mj_tint( $hex ) {
	$t = yf_mj_tints( $hex );
	return $t ? '--mj-tint-1:' . $t[0] . ';--mj-tint-2:' . $t[1] . ';--mj-tint:' . $hex . ';' : '';
}

/**
 * The two tint stops: the colour mixed with white (72% and 90%, §5). A
 * pale or grey colour would vanish on the pearl page, so it takes a pastel
 * of its own hue instead.
 *
 * @param string $hex Colour.
 * @return string[]|null
 */
function yf_mj_tints( $hex ) {
	$h = ltrim( (string) $hex, '#' );
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $h ) ) {
		return null;
	}
	list( $hu, $sa, $li ) = yf_img_hsl( hexdec( substr( $h, 0, 2 ) ), hexdec( substr( $h, 2, 2 ) ), hexdec( substr( $h, 4, 2 ) ) );
	if ( $li > 0.72 || $sa < 0.2 ) {
		$hu = $sa < 0.12 ? 350.0 : $hu; // Greys and whites: the stage's own blush.
		return array( yf_mj_hsl_hex( $hu, max( 0.55, $sa ), 0.88 ), yf_mj_hsl_hex( $hu, max( 0.45, $sa ), 0.94 ) );
	}
	return array( yf_img_tint( $hex, 0.72 ), yf_img_tint( $hex, 0.9 ) );
}

/**
 * HSL to #rrggbb.
 *
 * @param float $h Hue 0–360.
 * @param float $s Saturation 0–1.
 * @param float $l Lightness 0–1.
 * @return string
 */
function yf_mj_hsl_hex( $h, $s, $l ) {
	$c = ( 1 - abs( 2 * $l - 1 ) ) * $s;
	$x = $c * ( 1 - abs( fmod( $h / 60, 2 ) - 1 ) );
	$m = $l - $c / 2;
	$seg = (int) floor( fmod( $h, 360 ) / 60 );
	$rgb = array( array( $c, $x, 0 ), array( $x, $c, 0 ), array( 0, $c, $x ), array( 0, $x, $c ), array( $x, 0, $c ), array( $c, 0, $x ) );
	$v   = $rgb[ max( 0, min( 5, $seg ) ) ];
	return sprintf( '#%02x%02x%02x', (int) round( ( $v[0] + $m ) * 255 ), (int) round( ( $v[1] + $m ) * 255 ), (int) round( ( $v[2] + $m ) * 255 ) );
}

/**
 * Everything a stage shows about one product.
 *
 * @param WC_Product|int $p Product.
 * @return array|null
 */
function yf_mj_pdata( $p ) {
	$p = $p instanceof WC_Product ? $p : ( function_exists( 'wc_get_product' ) ? wc_get_product( (int) $p ) : null );
	if ( ! $p ) {
		return null;
	}
	$id      = $p->get_id();
	$att     = (int) $p->get_image_id();
	$cut     = $att ? yf_mj_cut( $att ) : null;
	$reg     = (float) $p->get_regular_price();
	$now     = (float) $p->get_price();
	if ( $p->is_type( 'variable' ) ) {
		$reg = (float) $p->get_variation_regular_price( 'min' );
		$now = (float) $p->get_variation_price( 'min' );
	}
	$stems = yf_mj_stems( $p );
	$rgb   = yf_img_rgb( $id, false );
	$cats  = array();
	foreach ( wc_get_product_terms( $id, 'product_cat', array( 'orderby' => 'parent' ) ) as $t ) {
		if ( ! in_array( $t->slug, yf_mj_skip_cats(), true ) ) {
			$cats[] = html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' );
		}
	}
	return array(
		'id'       => $id,
		'no'       => yf_mj_no( $id ),
		'name'     => html_entity_decode( $p->get_name(), ENT_QUOTES, 'UTF-8' ),
		'link'     => $p->get_permalink(),
		'att'      => $att,
		'cut'      => $cut,
		'rgb'      => $rgb,
		'group'    => yf_img_hue_group( $rgb ),
		'reg'      => $reg,
		'now'      => $now,
		'sale'     => $now > 0 && $reg > $now,
		'price'    => yf_mj_money( $now ),
		'was'      => $reg > $now ? yf_mj_money( $reg ) : '',
		'stems'    => $stems,
		'stem'     => $stems ? yf_mj_money( round( $now / $stems, 1 ) ) : '',
		'cats'     => $cats,
		'simple'   => $p->is_type( 'simple' ) && $p->is_purchasable() && $p->is_in_stock(),
		'variable' => $p->is_type( 'variable' ),
		'today'    => function_exists( 'yf_shop_same_day' ) && yf_shop_same_day( $p ),
	);
}

/**
 * The product standing on the stage: its cut-out, or the photograph in a
 * rounded window when it has none (§4).
 *
 * @param array  $d     yf_mj_pdata().
 * @param string $class Extra class.
 * @param array  $o     eager (bool), sizes, alt, size (window image size).
 * @return string
 */
function yf_mj_obj( array $d, $class = '', array $o = array() ) {
	$o     = wp_parse_args(
		$o,
		array(
			'eager' => false,
			'sizes' => '(min-width: 900px) 30vw, 70vw',
			'alt'   => $d['name'],
			'size'  => 'yf-card',
			'small' => false,
		)
	);
	$load  = $o['eager'] ? 'eager" fetchpriority="high' : 'lazy';
	if ( $d['cut'] ) {
		$c = $d['cut'];
		$w = (int) $c['w'];
		$h = (int) $c['h'];
		if ( $o['small'] ) {
			$k = min( 1, 360 / max( 1, $w, $h ) );
			return '<img class="mj-cut ' . esc_attr( $class ) . '" src="' . esc_url( $c['url_sm'] ) . '" width="' . (int) round( $w * $k ) . '" height="' . (int) round( $h * $k ) . '" alt="' . esc_attr( $o['alt'] ) . '" loading="' . $load . '" decoding="async">';
		}
		$k = min( 1, 360 / max( 1, $w, $h ) );
		return '<img class="mj-cut ' . esc_attr( $class ) . '" src="' . esc_url( $c['url'] ) . '" srcset="' . esc_url( $c['url_sm'] ) . ' ' . (int) round( $w * $k ) . 'w, ' . esc_url( $c['url'] ) . ' ' . $w . 'w" sizes="' . esc_attr( $o['sizes'] ) . '" width="' . $w . '" height="' . $h . '" alt="' . esc_attr( $o['alt'] ) . '" loading="' . $load . '" decoding="async">';
	}
	if ( ! $d['att'] ) {
		return '';
	}
	return '<span class="mj-window ' . esc_attr( $class ) . '">' . wp_get_attachment_image(
		$d['att'],
		$o['small'] ? 'woocommerce_thumbnail' : $o['size'],
		false,
		array(
			'alt'      => $o['alt'],
			'loading'  => $o['eager'] ? 'eager' : 'lazy',
			'decoding' => 'async',
			'sizes'    => $o['sizes'],
		)
	) . '</span>';
}

/**
 * The add button of a stage product: straight into the basket for a simple
 * product (the shop module's quick add), the size chooser otherwise.
 *
 * @param array  $d     yf_mj_pdata().
 * @param string $class Class.
 * @param string $label Visible label ('' = a round "+" button).
 * @return string
 */
function yf_mj_add( array $d, $class = 'mj-round mj-round--rose', $label = '' ) {
	if ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) {
		return '';
	}
	$plus = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M7 0v14M0 7h14" stroke="currentColor" stroke-width="1.6"/></svg>';
	$in   = '' !== $label ? '<span>' . esc_html( $label ) . '</span>' . ( false !== strpos( $class, 'mj-btn' ) ? '' : $plus ) : $plus;
	if ( $d['simple'] ) {
		/* translators: %s: product name */
		return '<a class="' . esc_attr( $class ) . '" href="' . esc_url( add_query_arg( 'add-to-cart', $d['id'], $d['link'] ) ) . '" rel="nofollow" data-yf-add="' . (int) $d['id'] . '" data-mj-cursor="add"' . ( '' === $label ? ' aria-label="' . esc_attr( sprintf( __( 'Add %s to your basket', 'yalla-flora' ), $d['name'] ) ) . '"' : '' ) . '>' . $in . '</a>';
	}
	if ( $d['variable'] ) {
		/* translators: %s: product name */
		return '<a class="' . esc_attr( $class ) . '" href="' . esc_url( $d['link'] ) . '" data-yf-quick="' . (int) $d['id'] . '" aria-haspopup="dialog" data-mj-cursor="add"' . ( '' === $label ? ' aria-label="' . esc_attr( sprintf( __( 'Choose a size of %s', 'yalla-flora' ), $d['name'] ) ) . '"' : '' ) . '>' . $in . '</a>';
	}
	return '';
}

/**
 * Product IDs of a category, best first (menu order, then sales).
 *
 * @param int $term_id Category.
 * @param int $limit   How many.
 * @return int[]
 */
function yf_mj_cat_ids( $term_id, $limit = 3 ) {
	return array_map(
		'intval',
		get_posts(
			array(
				'post_type'        => 'product',
				'post_status'      => 'publish',
				'posts_per_page'   => $limit,
				'fields'           => 'ids',
				'meta_key'         => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'orderby'          => array(
					'menu_order'     => 'ASC',
					'meta_value_num' => 'DESC',
				),
				'suppress_filters' => true,
				'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
					array(
						'taxonomy' => 'product_cat',
						'terms'    => array( (int) $term_id ),
					),
				),
			)
		)
	);
}

/**
 * The lowest price in a category, from WooCommerce's lookup table.
 *
 * @param int $term_id Category.
 * @return float
 */
function yf_mj_cat_from( $term_id ) {
	global $wpdb;
	if ( ! yf_wc() ) {
		return 0.0; // The lookup table is WooCommerce's.
	}
	$v = $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- cached by yf_mj_cats().
		$wpdb->prepare(
			"SELECT MIN(l.min_price) FROM {$wpdb->prefix}wc_product_meta_lookup l
			INNER JOIN {$wpdb->term_relationships} r ON r.object_id = l.product_id
			INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id = r.term_taxonomy_id
			INNER JOIN {$wpdb->posts} p ON p.ID = l.product_id
			WHERE tt.term_id = %d AND p.post_status = 'publish' AND l.min_price > 0",
			(int) $term_id
		)
	);
	return (float) $v;
}

/**
 * The kinds of gift: every category with products, biggest first, with
 * its count, its lowest price and its three best products.
 *
 * @return array[] term_id, name, slug, link, count, from, ids[].
 */
function yf_mj_cats() {
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : 'en';
	$all  = get_transient( 'yf_mj_cats' );
	if ( is_array( $all ) && isset( $all[ $lang ] ) ) {
		return $all[ $lang ];
	}
	$all  = is_array( $all ) ? $all : array();
	$out  = array();
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
		)
	);
	foreach ( is_wp_error( $terms ) ? array() : $terms as $t ) {
		if ( in_array( $t->slug, yf_mj_skip_cats(), true ) || $t->count < 1 ) {
			continue;
		}
		$out[] = array(
			'term_id' => (int) $t->term_id,
			'name'    => html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ),
			'slug'    => $t->slug,
			'link'    => get_term_link( $t ),
			'count'   => (int) $t->count,
			'from'    => yf_mj_cat_from( $t->term_id ),
			'ids'     => yf_mj_cat_ids( $t->term_id, 4 ),
		);
	}
	if ( $out ) {
		$all[ $lang ] = $out;
		set_transient( 'yf_mj_cats', $all, DAY_IN_SECONDS );
	}
	return $out;
}

/**
 * Units sold per product between two times, from paid orders.
 *
 * @param int $from Unix time (0 = since the start).
 * @param int $to   Unix time.
 * @return array<int,int> product ID => units, most first.
 */
function yf_mj_units( $from, $to ) {
	if ( ! function_exists( 'wc_get_orders' ) ) {
		return array();
	}
	$args = array(
		'status' => array( 'wc-completed', 'wc-processing' ),
		'limit'  => 2000,
		'return' => 'objects',
	);
	if ( $from ) {
		$args['date_created'] = $from . '...' . $to;
	}
	$units = array();
	foreach ( wc_get_orders( $args ) as $o ) {
		foreach ( $o->get_items() as $it ) {
			$pid = (int) $it->get_product_id();
			if ( $pid ) {
				$units[ $pid ] = ( $units[ $pid ] ?? 0 ) + (int) $it->get_quantity();
			}
		}
	}
	arsort( $units );
	return $units;
}

/**
 * The ten most sent: ranked from real orders over the period, with each
 * one's move against the period before. With no orders yet, the shop's
 * Best sellers category in its own order, with no moves shown.
 *
 * @param string $period week | month | all.
 * @return array{source:string,rows:array[]} rows: id, rank, move (int|null).
 */
function yf_mj_ranks( $period = 'week' ) {
	$period = in_array( $period, array( 'week', 'month', 'all' ), true ) ? $period : 'week';
	$key    = 'yf_mj_ranks_' . $period;
	$cached = get_transient( $key );
	if ( is_array( $cached ) ) {
		return $cached;
	}
	$now   = time();
	$len   = 'week' === $period ? WEEK_IN_SECONDS : ( 'month' === $period ? 30 * DAY_IN_SECONDS : 0 );
	$units = yf_mj_units( $len ? $now - $len : 0, $now );
	$valid = array_flip( yf_mj_all_ids() );
	$units = array_intersect_key( $units, $valid );
	$rows  = array();
	if ( count( $units ) >= 3 ) {
		$prev = $len ? array_keys( array_intersect_key( yf_mj_units( $now - 2 * $len, $now - $len ), $valid ) ) : array();
		$prev = array_flip( $prev );
		$r    = 0;
		foreach ( array_slice( array_keys( $units ), 0, 10 ) as $pid ) {
			++$r;
			$rows[] = array(
				'id'   => (int) $pid,
				'rank' => $r,
				'move' => $len ? ( isset( $prev[ $pid ] ) ? ( $prev[ $pid ] + 1 ) - $r : null ) : null,
				'new'  => $len && ! isset( $prev[ $pid ] ),
			);
		}
		$out = array(
			'source' => 'orders',
			'rows'   => $rows,
		);
	} else {
		$r = 0;
		foreach ( yf_mj_product_ids( 'best', 10 ) as $pid ) {
			$rows[] = array(
				'id'   => (int) $pid,
				'rank' => ++$r,
				'move' => null,
				'new'  => false,
			);
		}
		$out = array(
			'source' => 'category',
			'rows'   => $rows,
		);
	}
	set_transient( $key, $out, HOUR_IN_SECONDS );
	return $out;
}

/**
 * The flash sale running now (Marketing › Flash sales), or null.
 *
 * @return array|null id, name, heading, text, pct (number|''), off (text), end (unix), ids[].
 */
function yf_mj_flash() {
	if ( ! function_exists( 'yf_flash_state' ) ) {
		return null;
	}
	$state = yf_flash_state();
	if ( empty( $state['active'] ) ) {
		return null;
	}
	$c   = reset( $state['active'] );
	$id  = (string) key( $state['active'] );
	$ids = function_exists( 'yf_flash_sale_products' ) ? array_map( 'intval', (array) yf_flash_sale_products( $id ) ) : array();
	if ( ! $ids && ! empty( $c['products'] ) ) {
		$ids = array_map( 'intval', $c['products'] );
	}
	$ids = array_values( array_intersect( $ids, yf_mj_all_ids() ) );
	if ( ! $ids ) {
		return null;
	}
	$pct = 'percent' === $c['discount'] ? (float) $c['amount'] : '';
	return array(
		'id'      => $id,
		'name'    => yf_pick( (array) $c['name'] ),
		'heading' => yf_pick( (array) $c['band_heading'] ),
		'text'    => yf_pick( (array) $c['band_text'] ),
		'pct'     => $pct,
		'off'     => function_exists( 'yf_marketing_discount_text' ) ? yf_marketing_unsign( yf_marketing_discount_text( $c['discount'], $c['amount'] ) ) : '',
		'end'     => function_exists( 'yf_marketing_ts' ) ? (int) yf_marketing_ts( $c['end'] ) : 0,
		'ids'     => array_slice( $ids, 0, 8 ),
	);
}

/**
 * The offers shown beside the flash sale: the free gift over an amount, a
 * set, then any other running offer (Marketing › Gifts and Offers).
 *
 * @return array[] kind, label, title, text, image (product ID), link.
 */
function yf_mj_offer_tiles() {
	$out = array();
	if ( function_exists( 'yf_gift_rules' ) ) {
		foreach ( yf_gift_rules( 'gift' ) as $r ) {
			$gifts = yf_gift_products( $r );
			if ( ! $gifts ) {
				continue;
			}
			$min   = function_exists( 'yf_marketing_from_base' ) ? yf_marketing_from_base( $r['min_subtotal'] ) : $r['min_subtotal'];
			$out[] = array(
				'kind'  => 'gift',
				'label' => __( 'Free gift', 'yalla-flora' ),
				'title' => $gifts[0]->get_name(),
				/* translators: %s: amount, e.g. 500 MAD */
				'text'  => $min > 0 ? sprintf( __( 'Added by itself to any order over %s.', 'yalla-flora' ), yf_mj_money( $min ) ) : __( 'Added by itself to your order.', 'yalla-flora' ),
				'image' => $gifts[0]->get_id(),
				'link'  => $gifts[0]->get_permalink(),
			);
			break;
		}
	}
	if ( function_exists( 'yf_offers_live' ) ) {
		$order = array( 'bundle', 'bxgy', 'freeship', 'tiers', 'spend', 'first' );
		$live  = yf_offers_live();
		uasort(
			$live,
			function ( $a, $b ) use ( $order ) {
				return array_search( $a['kind'], $order, true ) <=> array_search( $b['kind'], $order, true );
			}
		);
		foreach ( $live as $o ) {
			if ( count( $out ) >= 3 || 'coupons' === $o['kind'] ) {
				continue;
			}
			$img = 0;
			foreach ( array_merge( (array) $o['items'], (array) $o['get_products'], (array) $o['products'] ) as $pid ) {
				if ( $pid && get_post_status( $pid ) === 'publish' ) {
					$img = (int) $pid;
					break;
				}
			}
			$out[] = array(
				'kind'  => $o['kind'],
				'label' => yf_offer_kinds()[ $o['kind'] ][0] ?? __( 'Offer', 'yalla-flora' ),
				'title' => yf_offer_label( $o ),
				'text'  => yf_offer_summary( $o ),
				'image' => $img,
				'link'  => $img ? get_permalink( $img ) : '',
			);
		}
	}
	return array_slice( $out, 0, 3 );
}

/**
 * The free-gift threshold and what the basket holds now, for the meter.
 *
 * @return array|null min (number), total (number), gift (name), pct (0–1).
 */
function yf_mj_gift_meter() {
	if ( ! function_exists( 'yf_gift_rules' ) ) {
		return null;
	}
	foreach ( yf_gift_rules( 'gift' ) as $r ) {
		$gifts = yf_gift_products( $r );
		if ( ! $gifts || $r['min_subtotal'] <= 0 ) {
			continue;
		}
		$min   = function_exists( 'yf_marketing_from_base' ) ? (float) yf_marketing_from_base( $r['min_subtotal'] ) : (float) $r['min_subtotal'];
		$total = ( function_exists( 'WC' ) && WC()->cart ) ? (float) WC()->cart->get_subtotal() + (float) WC()->cart->get_subtotal_tax() : 0.0;
		return array(
			'min'   => $min,
			'total' => $total,
			'gift'  => $gifts[0]->get_name(),
			'pct'   => $min > 0 ? min( 1, $total / $min ) : 1,
		);
	}
	return null;
}

/**
 * Occasions: the product tags, each with its count and best product.
 *
 * @return array[] name, slug, link, count, id.
 */
function yf_mj_occasions() {
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : 'en';
	$all  = get_transient( 'yf_mj_occasions' );
	if ( is_array( $all ) && isset( $all[ $lang ] ) ) {
		return $all[ $lang ];
	}
	$all   = is_array( $all ) ? $all : array();
	$out   = array();
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_tag',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
		)
	);
	foreach ( is_wp_error( $terms ) ? array() : $terms as $t ) {
		$ids = get_posts(
			array(
				'post_type'        => 'product',
				'post_status'      => 'publish',
				'posts_per_page'   => 1,
				'fields'           => 'ids',
				'meta_key'         => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'orderby'          => array(
					'menu_order'     => 'ASC',
					'meta_value_num' => 'DESC',
				),
				'suppress_filters' => true,
				'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
					array(
						'taxonomy' => 'product_tag',
						'terms'    => array( (int) $t->term_id ),
					),
				),
			)
		);
		$out[] = array(
			'name'  => html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ),
			'slug'  => $t->slug,
			'link'  => get_term_link( $t ),
			'count' => (int) $t->count,
			'id'    => $ids ? (int) $ids[0] : 0,
		);
	}
	if ( $out ) {
		$all[ $lang ] = $out;
		set_transient( 'yf_mj_occasions', $all, DAY_IN_SECONDS );
	}
	return $out;
}

/**
 * Every product's colour, sorted along the spectrum.
 *
 * @return array[] id, rgb, group, h, l.
 */
function yf_mj_spectrum() {
	$out = array();
	foreach ( yf_mj_all_ids() as $id ) {
		$hex = yf_img_rgb( $id, false );
		if ( '' === $hex ) {
			continue;
		}
		$h               = ltrim( $hex, '#' );
		list( $hu, $sa, $li ) = yf_img_hsl( hexdec( substr( $h, 0, 2 ) ), hexdec( substr( $h, 2, 2 ) ), hexdec( substr( $h, 4, 2 ) ) );
		$group           = yf_img_hue_group( $hex );
		$order           = array_search( $group, array_keys( yf_img_hue_groups() ), true );
		$out[]           = array(
			'id'    => $id,
			'rgb'   => $hex,
			'group' => $group,
			'k'     => $order * 1000 + ( in_array( $group, array( 'whites', 'neutrals' ), true ) ? ( 1 - $li ) * 100 : fmod( $hu + 30, 360 ) ),
			'l'     => $li,
			's'     => $sa,
		);
	}
	usort(
		$out,
		function ( $a, $b ) {
			return $a['k'] <=> $b['k'];
		}
	);
	return $out;
}

/**
 * The word set behind a product on the stage: its kind ("Roses",
 * "Lilies"), from its first category.
 *
 * @param array $d yf_mj_pdata().
 * @return string
 */
function yf_mj_giant_word( array $d ) {
	$name = strtolower( $d['name'] );
	$map  = array(
		'rose'      => __( 'Roses', 'yalla-flora' ),
		'lil'       => __( 'Lilies', 'yalla-flora' ),
		'tulip'     => __( 'Tulips', 'yalla-flora' ),
		'orchid'    => __( 'Orchids', 'yalla-flora' ),
		'peon'      => __( 'Peonies', 'yalla-flora' ),
		'teddy'     => __( 'Teddy', 'yalla-flora' ),
		'chocolat'  => __( 'Sweet', 'yalla-flora' ),
		'basket'    => __( 'Baskets', 'yalla-flora' ),
		'cake'      => __( 'Cake', 'yalla-flora' ),
		'plant'     => __( 'Plants', 'yalla-flora' ),
	);
	foreach ( $map as $k => $w ) {
		if ( false !== strpos( $name, $k ) ) {
			return $w;
		}
	}
	return $d['cats'] ? (string) strtok( $d['cats'][0], ' &' ) : __( 'Flowers', 'yalla-flora' );
}

/**
 * The one label of a card: the sale first (its real reduction), else
 * same-day, else the shop's own ribbon.
 *
 * @param array           $d yf_mj_pdata().
 * @param WC_Product|null $p Product.
 * @return array|null array( kind, text ).
 */
function yf_mj_card_badge( array $d, $p = null ) {
	if ( $d['sale'] && $d['reg'] > 0 ) {
		return array( 'sale', '−' . (int) round( ( 1 - $d['now'] / $d['reg'] ) * 100 ) . '%' );
	}
	if ( $d['today'] ) {
		return array( 'today', __( 'Same-day', 'yalla-flora' ) );
	}
	if ( $p instanceof WC_Product && function_exists( 'yf_shop_ribbons' ) ) {
		foreach ( yf_shop_ribbons( $p ) as $r ) {
			if ( in_array( $r[0], array( 'season', 'new', 'best' ), true ) ) {
				return array( $r[0], $r[1] );
			}
		}
	}
	return null;
}

/**
 * The mono line of a card: stems and price per stem, else its kinds.
 *
 * @param array $d yf_mj_pdata().
 * @return string
 */
function yf_mj_card_meta( array $d ) {
	if ( $d['stems'] ) {
		/* translators: 1: number of stems, 2: price of one stem */
		return sprintf( _n( '%1$d stem · %2$s / stem', '%1$d stems · %2$s / stem', $d['stems'], 'yalla-flora' ), $d['stems'], $d['stem'] );
	}
	return implode( ' · ', array_slice( $d['cats'], 0, 2 ) );
}

/**
 * The quick add's extras: the add-ons of Marketing › Gifts (add-on rules),
 * at most three simple products in stock.
 *
 * @return array[] id, short, price, now.
 */
function yf_mj_card_extras() {
	static $out = null;
	if ( null !== $out ) {
		return $out;
	}
	$out = array();
	if ( ! function_exists( 'yf_gift_rules' ) ) {
		return $out;
	}
	foreach ( yf_gift_rules( 'addon' ) as $r ) {
		foreach ( $r['addons'] as $id ) {
			$p = wc_get_product( $id );
			if ( ! $p || ! $p->is_type( 'simple' ) || ! $p->is_in_stock() || ! $p->is_purchasable() ) {
				continue;
			}
			$words = preg_split( '/\s+/u', $p->get_name() );
			$out[] = array(
				'id'    => $p->get_id(),
				'short' => implode( ' ', array_slice( $words, 0, 2 ) ),
				'price' => yf_mj_money( (float) $p->get_price() ),
				'now'   => (float) $p->get_price(),
			);
			if ( count( $out ) >= 3 ) {
				return $out;
			}
		}
	}
	return $out;
}

/**
 * The bud-heart of the wishlist: a closed bud that opens into a rose when
 * the product is saved (the opening is drawn by CSS).
 *
 * @return string
 */
function yf_mj_bud() {
	return '<svg class="mj-bud" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><g class="mj-bud__closed" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 20.5c-4.4-2.6-7.5-5.6-7.5-9.1A3.9 3.9 0 0 1 12 9.2a3.9 3.9 0 0 1 7.5 2.2c0 3.5-3.1 6.5-7.5 9.1Z"/><path d="M12 9.2c0-2 1-3.6 2.6-4.7M12 9.2C12 7.4 11 6 9.6 5"/></g><g class="mj-bud__open" fill="currentColor"><circle cx="12" cy="11.5" r="3"/><circle cx="8.4" cy="10" r="2.8"/><circle cx="15.6" cy="10" r="2.8"/><circle cx="9.6" cy="14.4" r="2.8"/><circle cx="14.4" cy="14.4" r="2.8"/><path d="M12 15.5v5.5" stroke="currentColor" stroke-width="1.4"/></g></svg>';
}

/**
 * A card as data, for the catalogue's REST answer (the script draws the
 * same markup as product/card.php with createElement, never innerHTML).
 *
 * @param int $id Product.
 * @return array|null
 */
function yf_mj_card_json( $id ) {
	$p = wc_get_product( $id );
	$d = $p ? yf_mj_pdata( $p ) : null;
	if ( ! $d ) {
		return null;
	}
	$badge = yf_mj_card_badge( $d, $p );
	return array(
		'id'    => $d['id'],
		'no'    => $d['no'],
		'name'  => $d['name'],
		'link'  => $d['link'],
		'img'   => $d['cut'] ? $d['cut']['url_sm'] : (string) wp_get_attachment_image_url( $d['att'], 'woocommerce_thumbnail' ),
		'cut'   => $d['cut'] ? 1 : 0,
		'w'     => $d['cut'] ? (int) $d['cut']['w'] : 0,
		'h'     => $d['cut'] ? (int) $d['cut']['h'] : 0,
		'tint'  => yf_mj_tints( $d['rgb'] ),
		'meta'  => yf_mj_card_meta( $d ),
		'price' => $d['price'],
		'was'   => $d['was'],
		'badge' => $badge,
		'add'   => $p->is_in_stock() ? ( $d['simple'] ? 'add' : ( $d['variable'] ? 'quick' : '' ) ) : '',
		'url'   => $d['simple'] ? add_query_arg( 'add-to-cart', $d['id'], $d['link'] ) : $d['link'],
		'wish'  => function_exists( 'yf_wishlist_has' ) && yf_wishlist_has( $d['id'] ),
		'group' => $d['group'],
		'now'   => $d['now'],
	);
}

/**
 * True when a colour is pale (a white or cream bouquet), so its reflection
 * on the stage floor is kept faint.
 *
 * @param string $hex Colour such as #f4efe8.
 * @return bool
 */
function yf_mj_is_pale( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( 6 !== strlen( $hex ) || ! ctype_xdigit( $hex ) ) {
		return false;
	}
	$r = hexdec( substr( $hex, 0, 2 ) );
	$g = hexdec( substr( $hex, 2, 2 ) );
	$b = hexdec( substr( $hex, 4, 2 ) );
	return ( 0.2126 * $r + 0.7152 * $g + 0.0722 * $b ) > 200;
}

/**
 * The cut-out Majorelle may stand on its light stage. A cut-out made from a
 * black ground is used only when its rim is clean; a fringed one would show
 * a dark edge on cream, so that product keeps its rounded photo window.
 *
 * @param int $att Attachment.
 * @return array|null See yf_img_cutout().
 */
function yf_mj_cut( $att ) {
	$cut = function_exists( 'yf_img_cutout' ) ? yf_img_cutout( (int) $att ) : null;
	if ( $cut && 'black' === $cut['kind'] && empty( $cut['own'] ) && $cut['rim'] > (float) apply_filters( 'yf_mj_black_rim_max', 0.12 ) ) {
		return null;
	}
	return $cut;
}
