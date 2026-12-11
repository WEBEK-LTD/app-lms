<?php
/**
 * Herbier, Greenhouse: the facts the home sections draw from. Every number
 * on the home comes from here and is computed from the catalogue: counts,
 * prices, stems, colours, ranks, the same-day collection, and the sale from
 * Marketing. One table of products (cached per language, currency and live
 * sale) feeds the BLOOM hero, the Colour Bloom, the corridor and the Index;
 * the browser gets it once, as a JSON print on the page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The collection a slug list names (first match), or null.
 *
 * @param string[] $slugs Slugs, most likely first.
 * @return WP_Term|null
 */
function yf_hb_term_by_slugs( array $slugs ) {
	foreach ( $slugs as $slug ) {
		$t = get_term_by( 'slug', $slug, 'product_cat' );
		if ( $t instanceof WP_Term && $t->count > 0 ) {
			return $t;
		}
	}
	return null;
}

/**
 * The same-day collection (the corridor's lit door).
 *
 * @return WP_Term|null
 */
function yf_hb_sameday_term() {
	/**
	 * Slugs of the collection of products that leave today.
	 *
	 * @param string[] $slugs Slugs.
	 */
	return yf_hb_term_by_slugs( (array) apply_filters( 'yf_hb_sameday_slugs', array( 'same-day-delivery', 'same-day', 'livraison-jour-meme' ) ) );
}

/**
 * The best sellers collection.
 *
 * @return WP_Term|null
 */
function yf_hb_best_term() {
	/**
	 * Slugs of the best sellers collection.
	 *
	 * @param string[] $slugs Slugs.
	 */
	return yf_hb_term_by_slugs( (array) apply_filters( 'yf_hb_best_slugs', array( 'best-sellers', 'bestsellers', 'meilleures-ventes' ) ) );
}

/**
 * Bumps the version of the product table (a product, its terms or its
 * prices changed).
 */
function yf_hb_rows_bump() {
	update_option( 'yf_hb_rows_v', (int) get_option( 'yf_hb_rows_v', 0 ) + 1, false );
}
add_action( 'save_post_product', 'yf_hb_rows_bump', 99 );
add_action( 'deleted_post', 'yf_hb_rows_bump' );
add_action( 'edited_product_cat', 'yf_hb_rows_bump' );
add_action( 'woocommerce_product_set_stock_status', 'yf_hb_rows_bump' );
add_action( 'yf_marketing_saved', 'yf_hb_rows_bump' );
add_action( 'update_option_yf_marketing', 'yf_hb_rows_bump' );

/**
 * Every published product, with what the greenhouse shows of it.
 *
 * @return array[] Rows: id, no, n (name), u (url), p (price, base), pt (price text),
 *   rt (regular price text when on sale), pct (percent off), st (stems), f (family),
 *   hx (colour), h (hue, -1 neutral), c (cut-out, small), cl (cut-out, large), cw, ch,
 *   ph (photo when no cut-out), cats (term ids), b (best seller rank), sd (same-day),
 *   add (can be added from a list), sales.
 */
function yf_hb_rows() {
	static $mem = null;
	if ( null !== $mem ) {
		return $mem;
	}
	if ( ! yf_wc() ) {
		$mem = array();
		return $mem;
	}
	$flash = function_exists( 'yf_flash_state' ) ? (string) yf_flash_state()['key'] : '';
	$cur   = function_exists( 'yf_currency_current' ) ? (string) yf_currency_current() : get_woocommerce_currency();
	$key   = 'yf_hb_rows_' . md5( yf_lang() . '|' . $cur . '|' . $flash . '|' . (int) get_option( 'yf_hb_rows_v', 0 ) . '|5' );
	$hit   = get_transient( $key );
	if ( is_array( $hit ) ) {
		$mem = $hit;
		return $mem;
	}
	$ids  = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => -1,
			'orderby'        => 'menu_order ID',
			'order'          => 'ASC',
		)
	);
	$best = yf_hb_best_term();
	$sd   = yf_hb_sameday_term();
	$rows = array();
	foreach ( $ids as $id ) {
		$p = wc_get_product( $id );
		if ( ! $p || ! $p->is_visible() ) {
			continue;
		}
		$price = (float) $p->get_price();
		$reg   = (float) $p->get_regular_price();
		if ( $p->is_type( 'variable' ) ) {
			$price = (float) $p->get_variation_price( 'min' );
			$reg   = (float) $p->get_variation_regular_price( 'min' );
		}
		$sale = $p->is_on_sale() && $reg > $price && $price > 0;
		$cut  = yf_hb_product_cutout( $id );
		$sw   = function_exists( 'yf_hb_colours' ) ? yf_hb_colours( $id, false ) : array();
		$hex  = ! empty( $sw[0]['hex'] ) ? (string) $sw[0]['hex'] : (string) get_post_meta( $id, '_yf_rgb', true );
		$hue  = get_post_meta( $id, '_yf_hb_hue', true );
		$cats = wp_get_post_terms( $id, 'product_cat', array( 'fields' => 'ids' ) );
		$att  = (int) $p->get_image_id();
		$row  = array(
			'id'    => (int) $id,
			'no'    => (int) yf_hb_catalogue_no( $id ),
			'n'     => html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
			'u'     => (string) get_permalink( $id ),
			'p'     => $price,
			'pt'    => yf_hb_money_text( $price ),
			'rt'    => $sale ? yf_hb_money_text( $reg ) : '',
			'pct'   => $sale ? (int) round( ( 1 - $price / $reg ) * 100 ) : 0,
			'st'    => (int) yf_hb_stems( $p ),
			'f'     => (string) get_post_meta( $id, '_yf_hb_family', true ),
			'hx'    => '' !== $hex ? $hex : '#cccccc',
			'h'     => '' === $hue ? -1 : (int) $hue,
			'c'     => $cut ? (string) $cut['url_sm'] : '',
			'cl'    => $cut ? (string) $cut['url'] : '',
			'cw'    => $cut ? (int) $cut['w'] : 0,
			'rim'   => $cut ? (float) $cut['rim'] : 1.0,
			'ch'    => $cut ? (int) $cut['h'] : 0,
			'ph'    => ( ! $cut && $att ) ? (string) wp_get_attachment_image_url( $att, 'medium' ) : '',
			'cats'  => is_array( $cats ) ? array_map( 'intval', $cats ) : array(),
			'b'     => 0,
			'sd'    => $sd && is_array( $cats ) && in_array( (int) $sd->term_id, array_map( 'intval', $cats ), true ),
			'add'   => $p->is_type( 'simple' ) && $p->is_purchasable() && $p->is_in_stock(),
			'sales' => (int) $p->get_total_sales(),
			'feat'  => $p->is_featured(),
		);
		$rows[] = $row;
	}
	// Best sellers: the collection's products, by units sold, then the shop's own order.
	if ( $best ) {
		$in = array_values(
			array_filter(
				$rows,
				function ( $r ) use ( $best ) {
					return in_array( (int) $best->term_id, $r['cats'], true );
				}
			)
		);
		usort(
			$in,
			function ( $a, $b ) {
				return $b['sales'] <=> $a['sales'] ?: $a['no'] <=> $b['no'];
			}
		);
		$rank = array();
		foreach ( $in as $i => $r ) {
			$rank[ $r['id'] ] = $i + 1;
		}
		foreach ( $rows as &$r ) {
			$r['b'] = $rank[ $r['id'] ] ?? 0;
		}
		unset( $r );
	}
	set_transient( $key, $rows, 12 * HOUR_IN_SECONDS );
	$mem = $rows;
	return $mem;
}

/**
 * The rows in the Index's order (Design › Herbier › Order of the Index).
 *
 * @param string $sort best | no | name | price ('' = the setting).
 * @return array[]
 */
function yf_hb_rows_sorted( $sort = '' ) {
	$rows = yf_hb_rows();
	$sort = '' !== $sort ? $sort : (string) yf_opt( 'herbier.index_sort', 'best' );
	usort(
		$rows,
		function ( $a, $b ) use ( $sort ) {
			switch ( $sort ) {
				case 'name':
					return strnatcasecmp( $a['n'], $b['n'] );
				case 'price':
					return $a['p'] <=> $b['p'] ?: $a['no'] <=> $b['no'];
				case 'no':
					return $a['no'] <=> $b['no'];
			}
			$ab = $a['b'] ? $a['b'] : PHP_INT_MAX;
			$bb = $b['b'] ? $b['b'] : PHP_INT_MAX;
			return $ab <=> $bb ?: ( $b['sales'] <=> $a['sales'] ?: $a['no'] <=> $b['no'] );
		}
	);
	return $rows;
}

/**
 * Plural names of the colour families, and the swatch each is shown with.
 *
 * @return array<string,array{0:string,1:string}> key => [label, swatch].
 */
function yf_hb_family_labels() {
	return array(
		'red'    => array( __( 'Reds', 'yalla-flora' ), '#c8102e' ),
		'pink'   => array( __( 'Pinks', 'yalla-flora' ), '#f08ca8' ),
		'orange' => array( __( 'Corals & oranges', 'yalla-flora' ), '#f2762e' ),
		'yellow' => array( __( 'Yellows & creams', 'yalla-flora' ), '#e9c34a' ),
		'green'  => array( __( 'Greens', 'yalla-flora' ), '#5e8e4e' ),
		'blue'   => array( __( 'Blues', 'yalla-flora' ), '#5b7fc4' ),
		'purple' => array( __( 'Purples', 'yalla-flora' ), '#7a6bc4' ),
		'white'  => array( __( 'Whites & neutrals', 'yalla-flora' ), '#ede8df' ),
		'dark'   => array( __( 'Darks', 'yalla-flora' ), '#3a2a30' ),
	);
}

/**
 * The colour families with their real counts, largest first.
 *
 * @return array[] key, label, swatch, n.
 */
function yf_hb_family_counts() {
	$n = array();
	foreach ( yf_hb_rows() as $r ) {
		if ( '' !== $r['f'] ) {
			$n[ $r['f'] ] = ( $n[ $r['f'] ] ?? 0 ) + 1;
		}
	}
	$out = array();
	foreach ( yf_hb_family_labels() as $k => $l ) {
		if ( ! empty( $n[ $k ] ) ) {
			$out[] = array(
				'key'    => $k,
				'label'  => $l[0],
				'swatch' => $l[1],
				'n'      => (int) $n[ $k ],
			);
		}
	}
	usort(
		$out,
		function ( $a, $b ) {
			return $b['n'] <=> $a['n'];
		}
	);
	return $out;
}

/**
 * The hero's products: the admin's choice (Design › Herbier), else the best
 * sellers that have a cut-out. Up to five.
 *
 * @param int[] $ids Chosen ids (a section's own choice), or empty.
 * @return array[] Rows.
 */
function yf_hb_hero_rows( array $ids = array() ) {
	$rows = yf_hb_rows();
	$by   = array();
	foreach ( $rows as $r ) {
		$by[ $r['id'] ] = $r;
	}
	$ids = $ids ? $ids : array_filter( array_map( 'intval', (array) yf_opt( 'herbier.hero', array() ) ) );
	$out = array();
	foreach ( $ids as $id ) {
		if ( isset( $by[ $id ] ) ) {
			$out[] = $by[ $id ];
		}
	}
	if ( ! $out ) {
		// No choice in the admin: best sellers with a tall, clean cut-out (a low rim score:
		// little of the old ground left on the edge), then the cleanest cut-outs of the rest.
		$tall = array_values(
			array_filter(
				yf_hb_rows_sorted( 'best' ),
				function ( $r ) {
					return '' !== $r['c'] && $r['cw'] && $r['ch'] / max( 1, $r['cw'] ) > 0.9;
				}
			)
		);
		foreach ( $tall as $r ) {
			if ( $r['b'] && $r['rim'] < 0.06 ) {
				$out[ $r['id'] ] = $r;
			}
			if ( count( $out ) >= 5 ) {
				break;
			}
		}
		if ( count( $out ) < 5 ) {
			usort(
				$tall,
				function ( $a, $b ) {
					return $a['rim'] <=> $b['rim'];
				}
			);
			foreach ( $tall as $r ) {
				if ( count( $out ) >= 5 ) {
					break;
				}
				$out[ $r['id'] ] = $r;
			}
		}
		$out = array_values( $out );
	}
	return array_slice( $out, 0, 5 );
}

/**
 * The corridor's panes: the shop's collections with their real counts, each
 * shown by its best product that has a cut-out, and the same-day door.
 *
 * @param int $max Panes at most.
 * @return array{panes:array[],door:array|null,total:int}
 */
function yf_hb_corridor_data( $max = 10 ) {
	$rows = yf_hb_rows_sorted( 'best' );
	$sd   = yf_hb_sameday_term();
	$best = yf_hb_best_term();
	$skip = array_filter( array( $sd ? (int) $sd->term_id : 0, $best ? (int) $best->term_id : 0, (int) get_option( 'default_product_cat', 0 ) ) );
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'parent'     => 0,
		)
	);
	$terms = is_array( $terms ) ? $terms : array();
	$total = count( $terms );
	$terms = array_values(
		array_filter(
			$terms,
			function ( $t ) use ( $skip ) {
				return ! in_array( (int) $t->term_id, $skip, true );
			}
		)
	);
	usort(
		$terms,
		function ( $a, $b ) {
			return $b->count <=> $a->count;
		}
	);
	$used  = array();
	$panes = array();
	foreach ( $terms as $t ) {
		$pick = null;
		foreach ( $rows as $r ) {
			if ( '' !== $r['c'] && in_array( (int) $t->term_id, $r['cats'], true ) && empty( $used[ $r['id'] ] ) ) {
				$pick = $r;
				break;
			}
		}
		if ( ! $pick ) {
			continue;
		}
		$used[ $pick['id'] ] = true;
		$panes[]             = array(
			'id'   => (int) $t->term_id,
			'name' => html_entity_decode( yf_hb_term_name( $t ), ENT_QUOTES, 'UTF-8' ),
			'n'    => (int) $t->count,
			'u'    => (string) get_term_link( $t ),
			'row'  => $pick,
			'tint' => function_exists( 'yf_img_tint' ) ? yf_img_tint( $pick['hx'], 0.82 ) : '#f3efe8',
		);
		if ( count( $panes ) >= $max ) {
			break;
		}
	}
	return array(
		'panes' => $panes,
		'door'  => $sd ? array(
			'name' => html_entity_decode( yf_hb_term_name( $sd ), ENT_QUOTES, 'UTF-8' ),
			'n'    => (int) $sd->count,
			'u'    => (string) get_term_link( $sd ),
		) : null,
		'total' => $total,
	);
}

/**
 * A collection's name in the visitor's language.
 *
 * @param WP_Term $t Term.
 * @return string
 */
function yf_hb_term_name( $t ) {
	if ( function_exists( 'yf_i18n_term_name' ) ) {
		return (string) yf_i18n_term_name( $t );
	}
	return (string) $t->name;
}

/**
 * The live sale from Marketing (the flash campaign), or null: never an
 * invented offer.
 *
 * @return array|null name, heading, text, off (e.g. −15%), pct, start, end (unix), rows[].
 */
function yf_hb_sale() {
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
	if ( ! $ids && ! empty( $c['_ids'] ) ) {
		$ids = array_map( 'intval', array_keys( $c['_ids'] ) );
	}
	$by = array();
	foreach ( yf_hb_rows() as $r ) {
		$by[ $r['id'] ] = $r;
	}
	$rows = array();
	foreach ( $ids as $pid ) {
		if ( isset( $by[ $pid ] ) ) {
			$rows[] = $by[ $pid ];
		}
	}
	if ( ! $rows ) {
		return null;
	}
	$off = function_exists( 'yf_marketing_discount_text' ) ? (string) yf_marketing_discount_text( $c['discount'], $c['amount'] ) : '';
	return array(
		'name'    => (string) yf_pick( (array) $c['name'] ),
		'heading' => (string) yf_pick( (array) $c['band_heading'] ),
		'text'    => (string) yf_pick( (array) $c['band_text'] ),
		'off'     => $off,
		'pct'     => 'percent' === $c['discount'] ? (float) $c['amount'] : 0,
		'start'   => function_exists( 'yf_marketing_ts' ) ? (int) yf_marketing_ts( $c['start'] ) : 0,
		'end'     => function_exists( 'yf_marketing_ts' ) ? (int) yf_marketing_ts( $c['end'] ) : 0,
		'rows'    => array_slice( $rows, 0, 6 ),
	);
}

/**
 * The Index's filter tabs, with real counts: All, Best sellers, On offer,
 * then the collections.
 *
 * @param int $max Collections at most.
 * @return array[] key (all|best|sale|<term id>), label, n.
 */
function yf_hb_index_tabs( $max = 10 ) {
	$rows = yf_hb_rows();
	$tabs = array(
		array(
			'key'   => 'all',
			'label' => __( 'All', 'yalla-flora' ),
			'n'     => count( $rows ),
		),
	);
	$best = count(
		array_filter(
			$rows,
			function ( $r ) {
				return $r['b'] > 0;
			}
		)
	);
	if ( $best ) {
		$tabs[] = array(
			'key'   => 'best',
			'label' => __( 'Best sellers', 'yalla-flora' ),
			'n'     => $best,
		);
	}
	$sale = count(
		array_filter(
			$rows,
			function ( $r ) {
				return $r['pct'] > 0;
			}
		)
	);
	if ( $sale ) {
		$tabs[] = array(
			'key'   => 'sale',
			'label' => __( 'On offer', 'yalla-flora' ),
			'n'     => $sale,
		);
	}
	$bt    = yf_hb_best_term();
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'parent'     => 0,
			'exclude'    => array_filter( array( $bt ? (int) $bt->term_id : 0, (int) get_option( 'default_product_cat', 0 ) ) ),
		)
	);
	$terms = is_array( $terms ) ? $terms : array();
	usort(
		$terms,
		function ( $a, $b ) {
			return $b->count <=> $a->count;
		}
	);
	foreach ( array_slice( $terms, 0, $max ) as $t ) {
		$tabs[] = array(
			'key'   => (string) $t->term_id,
			'label' => html_entity_decode( yf_hb_term_name( $t ), ENT_QUOTES, 'UTF-8' ),
			'n'     => (int) $t->count,
		);
	}
	return $tabs;
}

/**
 * The product table for the browser (the Colour Bloom and the Index draw
 * from it): printed once per page, as JSON.
 *
 * @return string Safe HTML (a script tag of type application/json).
 */
function yf_hb_rows_print() {
	static $done = false;
	if ( $done ) {
		return '';
	}
	$done = true;
	$fam  = yf_hb_family_labels();
	$out  = array();
	foreach ( yf_hb_rows_sorted() as $r ) {
		$out[] = array(
			$r['id'],
			$r['no'],
			$r['n'],
			$r['u'],
			$r['p'],
			$r['pt'],
			$r['rt'],
			$r['pct'],
			$r['st'],
			$r['f'],
			$r['hx'],
			$r['h'],
			'' !== $r['c'] ? $r['c'] : $r['ph'],
			'' !== $r['c'] ? 1 : 0,
			$r['cats'],
			$r['b'],
			$r['sd'] ? 1 : 0,
			$r['add'] ? 1 : 0,
		);
	}
	$labels = array();
	foreach ( $fam as $k => $l ) {
		$labels[ $k ] = $l[0];
	}
	$data = array(
		'keys' => array( 'id', 'no', 'n', 'u', 'p', 'pt', 'rt', 'pct', 'st', 'f', 'hx', 'h', 'img', 'cut', 'cats', 'b', 'sd', 'add' ),
		'rows' => $out,
		'fam'  => $labels,
	);
	return '<script type="application/json" id="hb-rows">' . wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>';
}

/**
 * Where the Colour Bloom opens: the best-selling bouquet (a product with
 * stems and a cut-out) of the largest colour family.
 *
 * @return int Product id (0 when there is none).
 */
function yf_hb_bloom_start() {
	$fams = yf_hb_family_counts();
	$fam  = $fams ? $fams[0]['key'] : '';
	$best = null;
	foreach ( yf_hb_rows_sorted( 'best' ) as $r ) {
		if ( '' === $r['c'] || $r['f'] !== $fam ) {
			continue;
		}
		if ( $r['st'] > 0 ) {
			return (int) $r['id'];
		}
		if ( ! $best ) {
			$best = $r;
		}
	}
	return $best ? (int) $best['id'] : 0;
}


/* ── Shared drawing: Index rows, panes, the bloom ──────────────────── */

/**
 * Rows for a list of product ids, in that order.
 *
 * @param int[] $ids Ids.
 * @return array[]
 */
function yf_hb_rows_by_ids( array $ids ) {
	$by = array();
	foreach ( yf_hb_rows() as $r ) {
		$by[ $r['id'] ] = $r;
	}
	$out = array();
	foreach ( $ids as $id ) {
		if ( isset( $by[ (int) $id ] ) ) {
			$out[] = $by[ (int) $id ];
		}
	}
	return $out;
}

/**
 * One row of the Index (home and shop).
 *
 * @param array $r Row.
 * @return string Safe HTML.
 */
function yf_hb_index_row_html( array $r ) {
	$fam   = yf_hb_family_labels();
	$stems = $r['st'] ? sprintf( /* translators: %d: number of stems */ _n( '%d stem', '%d stems', $r['st'], 'yalla-flora' ), $r['st'] ) : ( isset( $fam[ $r['f'] ] ) ? $fam[ $r['f'] ][0] : '' );
	$html  = '<li class="hb-row" data-id="' . (int) $r['id'] . '">';
	$html .= '<span class="hb-row__no hb-m">' . esc_html__( 'No.', 'yalla-flora' ) . ' ' . esc_html( yf_hb_no( $r['no'] ) ) . '</span>';
	$html .= '<a class="hb-row__nm" href="' . esc_url( $r['u'] ) . '">';
	if ( $r['b'] ) {
		/* translators: %d: rank among best sellers */
		$html .= '<span class="hb-row__bdg hb-m">' . esc_html( sprintf( __( 'Best seller · %d', 'yalla-flora' ), $r['b'] ) ) . '</span>';
	}
	$html .= '<span class="hb-row__t">' . esc_html( $r['n'] ) . '</span></a>';
	$html .= '<span class="hb-row__st hb-m">' . esc_html( $stems ) . '</span>';
	$html .= '<i class="hb-row__dot" style="background:' . esc_attr( $r['hx'] ) . '" aria-hidden="true"></i>';
	$html .= '<span class="hb-row__pr">' . ( '' !== $r['rt'] ? '<s>' . esc_html( $r['rt'] ) . '</s> ' : '' ) . '<b>' . esc_html( $r['pt'] ) . '</b></span>';
	if ( $r['add'] ) {
		/* translators: %s: product name */
		$html .= '<a class="hb-row__ad" href="' . esc_url( $r['u'] ) . '" data-yf-add="' . (int) $r['id'] . '" rel="nofollow" aria-label="' . esc_attr( sprintf( __( 'Add %s to the basket', 'yalla-flora' ), $r['n'] ) ) . '">' . yf_hb_icon( 'add', 20 ) . '</a>';
	} else {
		/* translators: %s: product name */
		$html .= '<a class="hb-row__ad" href="' . esc_url( $r['u'] ) . '" aria-label="' . esc_attr( sprintf( __( 'Choose %s', 'yalla-flora' ), $r['n'] ) ) . '">' . yf_hb_icon( 'add', 20 ) . '</a>';
	}
	return $html . '</li>';
}

/**
 * One glass pane of the shop's Panes view: the cut-out (or the photo in
 * glass), the number, the name and the price.
 *
 * @param array $r Row.
 * @param int   $k Position (for the reveal's stagger).
 * @return string Safe HTML.
 */
function yf_hb_pane_html( array $r, $k = 0 ) {
	$tint  = function_exists( 'yf_img_tint' ) ? yf_img_tint( $r['hx'], 0.86 ) : '#f4f1ea';
	$html  = '<li class="hb-pcard" style="--tint:' . esc_attr( $tint ) . ';--d:' . (int) ( $k % 12 ) . '" data-id="' . (int) $r['id'] . '">';
	$html .= '<a class="hb-pcard__a" href="' . esc_url( $r['u'] ) . '" data-hb-morph>';
	$html .= '<span class="hb-pcard__gl" aria-hidden="true"></span>';
	$html .= '<span class="hb-pcard__top hb-m"><span>' . esc_html__( 'No.', 'yalla-flora' ) . ' ' . esc_html( yf_hb_no( $r['no'] ) ) . '</span>';
	if ( $r['pct'] ) {
		$html .= '<span class="hb-pcard__off">−' . (int) $r['pct'] . '%</span>';
	} elseif ( $r['sd'] ) {
		$html .= '<span class="hb-pcard__sd">' . esc_html__( 'Same-day', 'yalla-flora' ) . '</span>';
	}
	$html .= '</span>';
	$html .= '<span class="hb-pcard__img">' . yf_hb_cut_img( $r['id'], 'sm', array( 'alt' => '' ) ) . '</span>';
	$html .= '<span class="hb-pcard__n">' . esc_html( $r['n'] ) . '</span>';
	$html .= '<span class="hb-pcard__p">' . ( '' !== $r['rt'] ? '<s>' . esc_html( $r['rt'] ) . '</s> ' : '' ) . '<b>' . esc_html( $r['pt'] ) . '</b></span>';
	$html .= '</a>';
	if ( $r['add'] ) {
		/* translators: %s: product name */
		$html .= '<a class="hb-pcard__add" href="' . esc_url( $r['u'] ) . '" data-yf-add="' . (int) $r['id'] . '" rel="nofollow" aria-label="' . esc_attr( sprintf( __( 'Add %s to the basket', 'yalla-flora' ), $r['n'] ) ) . '">' . yf_hb_icon( 'add', 20 ) . '</a>';
	}
	return $html . '</li>';
}

/**
 * The petals of a Colour Bloom for a set of rows, sorted by hue, and where it
 * opens.
 *
 * @param array[] $rows     Rows.
 * @param int     $start_id Product under the notch at first ( 0: the first petal).
 * @return array{paths:string,theta:float,first:array|null,n:int}
 */
function yf_hb_bloom_svg( array $rows, $start_id = 0 ) {
	$n = count( $rows );
	if ( ! $n ) {
		return array(
			'paths' => '',
			'theta' => 0,
			'first' => null,
			'n'     => 0,
		);
	}
	usort(
		$rows,
		function ( $a, $b ) {
			$ha = $a['h'] < 0 ? 1000 : $a['h'];
			$hb = $b['h'] < 0 ? 1000 : $b['h'];
			return $ha <=> $hb ?: $a['no'] <=> $b['no'];
		}
	);
	$prices = array_filter( wp_list_pluck( yf_hb_rows(), 'p' ) );
	$lo     = $prices ? log( max( 1, min( $prices ) ) ) : 0;
	$hi     = $prices ? log( max( 2, max( $prices ) ) ) : 1;
	$span   = max( 0.0001, $hi - $lo );
	$r0     = 165;
	$wd     = ( 2 * M_PI / max( $n, 60 ) ) * 0.62;
	$paths  = '';
	$at     = 0;
	foreach ( $rows as $i => $r ) {
		if ( (int) $r['id'] === (int) $start_id ) {
			$at = $i;
		}
		$a      = ( $i / $n ) * 2 * M_PI - M_PI / 2;
		$len    = 120 + 250 * ( ( log( max( 1, $r['p'] ) ) - $lo ) / $span );
		$d      = sprintf(
			'M%.1f,%.1fQ%.1f,%.1f %.1f,%.1fQ%.1f,%.1f %.1f,%.1fZ',
			cos( $a ) * $r0,
			sin( $a ) * $r0,
			cos( $a - $wd * 3 ) * ( $r0 + $len * 0.6 ),
			sin( $a - $wd * 3 ) * ( $r0 + $len * 0.6 ),
			cos( $a ) * ( $r0 + $len ),
			sin( $a ) * ( $r0 + $len ),
			cos( $a + $wd * 3 ) * ( $r0 + $len * 0.6 ),
			sin( $a + $wd * 3 ) * ( $r0 + $len * 0.6 ),
			cos( $a ) * $r0,
			sin( $a ) * $r0
		);
		$paths .= '<path d="' . esc_attr( $d ) . '" fill="' . esc_attr( $r['hx'] ) . '" data-id="' . (int) $r['id'] . '" data-f="' . esc_attr( $r['f'] ) . '" style="--i:' . (int) $i . '"/>';
	}
	return array(
		'paths' => $paths,
		'theta' => -$at * 360 / $n,
		'first' => $rows[ $at ],
		'n'     => $n,
	);
}

/**
 * A two-tone title from plain words: the last word in poppy, with a full
 * stop when the words end without punctuation. Titles that already mark a
 * word with {braces} keep it.
 *
 * @param string $text Text.
 * @return string Text with {braces}.
 */
function yf_hb_two_tone( $text ) {
	$text = trim( (string) $text );
	if ( '' === $text || false !== strpos( $text, '{' ) ) {
		return $text;
	}
	if ( ! preg_match( '/[.!?…»”"]$/u', $text ) ) {
		$text .= '.';
	}
	$parts = preg_split( '/\s+/u', $text );
	if ( count( $parts ) < 2 ) {
		return '{' . $text . '}';
	}
	$last = array_pop( $parts );
	return implode( ' ', $parts ) . ' {' . $last . '}';
}

/**
 * The bloom itself: the turnable SVG of petals, the notch, the glass lens
 * with the product under the notch, and the phone's product bar.
 *
 * @param array[] $rows  Rows.
 * @param int     $start Product to open on.
 * @param string  $size  'full' (the home) or 'mini' (the shop's filter).
 * @return string Safe HTML.
 */
function yf_hb_bloom_html( array $rows, $start = 0, $size = 'full' ) {
	$b = yf_hb_bloom_svg( $rows, $start );
	if ( ! $b['first'] ) {
		return '';
	}
	$f    = $b['first'];
	$lab  = yf_hb_family_labels();
	$meta = ( isset( $lab[ $f['f'] ] ) ? $lab[ $f['f'] ][0] . ' · ' : '' ) . $f['pt'];
	$html  = '<div class="hb-cb__wheel hb-cb__wheel--' . esc_attr( $size ) . '" data-hb-wheel tabindex="0" role="group" aria-roledescription="' . esc_attr__( 'colour bloom', 'yalla-flora' ) . '" aria-label="' . esc_attr__( 'Every product as a petal. Arrow keys turn the bloom; Enter opens the product under the lens.', 'yalla-flora' ) . '">';
	$html .= '<svg class="hb-cb__svg" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">';
	$html .= '<circle r="470" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="2 6"/>';
	$html .= '<g class="hb-cb__petals" data-hb-petals transform="rotate(' . esc_attr( round( $b['theta'], 3 ) ) . ')" data-theta="' . esc_attr( round( $b['theta'], 3 ) ) . '">' . $b['paths'] . '</g>';
	$html .= '<path class="hb-cb__notch" d="M-9,-492L9,-492L0,-474Z"/></svg>';
	$html .= '<a class="hb-cb__lens hb-glass" href="' . esc_url( $f['u'] ) . '" data-hb-lens aria-live="polite">';
	$html .= '<span class="hb-cb__lens-img" data-hb-lens-img>' . yf_hb_cut_img( $f['id'], 'mini' === $size ? 'sm' : 'lg', array( 'alt' => '' ) ) . '</span>';
	$html .= '<b class="hb-cb__lens-n" data-hb-lens-n>' . esc_html( $f['n'] ) . '</b>';
	$html .= '<span class="hb-m hb-cb__lens-m" data-hb-lens-m>' . esc_html( $meta ) . '</span></a>';
	$html .= '</div>';
	$html .= '<a class="hb-cb__bar hb-glass" href="' . esc_url( $f['u'] ) . '" data-hb-lens-bar><span><b class="hb-cb__bar-n" data-hb-lens-n>' . esc_html( $f['n'] ) . '</b><span class="hb-m" data-hb-lens-m>' . esc_html( $meta ) . '</span></span><span class="hb-cb__bar-go" aria-hidden="true">' . yf_hb_icon( 'arrow_forward', 18 ) . '</span></a>';
	return $html;
}

/**
 * The product to stand for a set of rows (a collection's head): its best
 * seller with a clean cut-out (rim below 0.06), else its best seller with a
 * cut-out, else its first product with one.
 *
 * @param array[] $set Rows, best first.
 * @return array|null
 */
function yf_hb_star( array $set ) {
	$fallback = null;
	$any      = null;
	foreach ( $set as $r ) {
		if ( '' === $r['c'] ) {
			continue;
		}
		if ( ! $any ) {
			$any = $r;
		}
		if ( $r['b'] && $r['rim'] < 0.06 && $r['ch'] >= $r['cw'] * 0.85 ) {
			return $r;
		}
		if ( $r['b'] && ! $fallback ) {
			$fallback = $r;
		}
	}
	return $fallback ? $fallback : $any;
}

/**
 * Greenhouse never opens a popup on the first screen of a visit
 * (GREENHOUSE.md §8, "Marketing pieces"): a timed or immediate popup waits
 * at least 25 seconds, a scroll popup at least half the page (the shop may
 * set longer in Marketing); exit intent and the basket reminder keep their
 * own moments. Previews are left alone.
 *
 * @param array $cfg     Browser-side settings.
 * @param array $p       Popup.
 * @param bool  $preview Preview.
 * @return array
 */
function yf_hb_popup_patience( $cfg, $p, $preview ) {
	if ( $preview || ! yf_hb_active() ) {
		return $cfg;
	}
	if ( 'now' === $cfg['trigger'] || 'delay' === $cfg['trigger'] ) {
		$cfg['trigger'] = 'delay';
		$cfg['delay']   = max( 25, (int) $cfg['delay'] );
	} elseif ( 'scroll' === $cfg['trigger'] ) {
		$cfg['scroll'] = max( 50, (int) $cfg['scroll'] );
	}
	return $cfg;
}
add_filter( 'yf_popup_config', 'yf_hb_popup_patience', 10, 3 );
