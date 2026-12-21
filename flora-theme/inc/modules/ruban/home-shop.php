<?php
/**
 * Ruban: "All N gifts" (docs/RUBAN.md §6.14) and "Pull for more" (§6.15).
 *
 * The whole catalogue as leaf cards, with filter chips that carry real
 * counts (All, today in the visitor's area, on offer, best sellers, the
 * largest categories, a price band, colour families) and a sort whose
 * default is "Arrives soonest": by each product's earliest delivery slot
 * for the visitor's area, then by the best-seller ranking (sales, the
 * "best sellers" category, menu order); price orders only the price sorts.
 * The first page is drawn by the
 * server; the script filters, sorts and pulls more over
 * yalla-flora/v1/rb/products. yf_rb_shop_block() draws the block for any
 * page (the shop page uses it in stage 4).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Colour families of the leaf cards: key => { name, swatch }.
 *
 * @return array<string,array{name:string,swatch:string}>
 */
function yf_rb_colour_families() {
	return array(
		'red'    => array( 'name' => __( 'Red', 'yalla-flora' ), 'swatch' => '#C8283A' ),
		'pink'   => array( 'name' => __( 'Pink', 'yalla-flora' ), 'swatch' => '#EE8FB4' ),
		'orange' => array( 'name' => __( 'Orange', 'yalla-flora' ), 'swatch' => '#F28A3A' ),
		'yellow' => array( 'name' => __( 'Yellow', 'yalla-flora' ), 'swatch' => '#F2CB45' ),
		'green'  => array( 'name' => __( 'Green', 'yalla-flora' ), 'swatch' => '#5E9B5A' ),
		'blue'   => array( 'name' => __( 'Blue', 'yalla-flora' ), 'swatch' => '#5A86C8' ),
		'purple' => array( 'name' => __( 'Purple', 'yalla-flora' ), 'swatch' => '#8E5BB8' ),
		'white'  => array( 'name' => __( 'White and cream', 'yalla-flora' ), 'swatch' => '#F4EFE6' ),
		'brown'  => array( 'name' => __( 'Brown and gold', 'yalla-flora' ), 'swatch' => '#9A6B3C' ),
	);
}

/**
 * The colour family of a product, from its own colour (_yf_rgb).
 *
 * @param int $id Product id.
 * @return string Family key or ''.
 */
function yf_rb_colour_family( $id ) {
	$hex = ltrim( (string) get_post_meta( (int) $id, '_yf_rgb', true ), '#' );
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
		return '';
	}
	list( $r, $g, $b ) = array_map(
		static function ( $v ) {
			return hexdec( $v ) / 255;
		},
		str_split( $hex, 2 )
	);
	$max = max( $r, $g, $b );
	$min = min( $r, $g, $b );
	$l   = ( $max + $min ) / 2;
	$d   = $max - $min;
	$s   = $d ? $d / ( 1 - abs( 2 * $l - 1 ) ) : 0;
	if ( $s < .18 ) {
		return $l > .62 ? 'white' : ( $l < .3 ? '' : 'white' );
	}
	if ( $max === $r ) {
		$h = 60 * fmod( ( $g - $b ) / $d, 6 );
	} elseif ( $max === $g ) {
		$h = 60 * ( ( $b - $r ) / $d + 2 );
	} else {
		$h = 60 * ( ( $r - $g ) / $d + 4 );
	}
	$h = $h < 0 ? $h + 360 : $h;
	if ( $h >= 345 || $h < 15 ) {
		return $l > .68 ? 'pink' : 'red';
	}
	if ( $h < 42 ) {
		return $l < .42 || $s < .45 ? 'brown' : 'orange';
	}
	if ( $h < 70 ) {
		return $l < .45 ? 'brown' : 'yellow';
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
 * The categories worth a chip: the largest ones that say what is inside
 * (not occasions, cities, "best sellers" or "same day" lists). Filter
 * yf_rb_shop_cats.
 *
 * @param int[] $ids  Catalogue ids.
 * @param int   $max  How many.
 * @return array<int,array{slug:string,name:string,count:int}>
 */
function yf_rb_shop_cats( array $ids, $max = 3 ) {
	// Words of the occasions' slugs, matched against category slugs: names are
	// translated, slugs are the same in every language.
	$skip = array();
	if ( function_exists( 'yf_send_occasions' ) ) {
		foreach ( array_keys( yf_send_occasions() ) as $slug ) {
			foreach ( preg_split( '/[\s\-_]+/', strtolower( (string) $slug ) ) as $w ) {
				if ( strlen( $w ) > 3 ) {
					$skip[] = $w;
				}
			}
		}
	}
	$skip[] = 'romantic';
	$skip   = array_unique( $skip );
	$count = array();
	$terms = wp_get_object_terms( $ids, 'product_cat', array( 'fields' => 'all_with_object_id' ) );
	foreach ( (array) $terms as $t ) {
		$count[ $t->term_id ] = ( $count[ $t->term_id ] ?? 0 ) + 1;
	}
	arsort( $count );
	$out = array();
	foreach ( $count as $tid => $n ) {
		$t = get_term( (int) $tid, 'product_cat' );
		if ( ! $t instanceof WP_Term || 'uncategorized' === $t->slug ) {
			continue;
		}
		if ( preg_match( '/(best|same-day|add-to|gift-card|sale|offer|delivery|new-arrival|collection)/', $t->slug ) ) {
			continue;
		}
		// A delivery city or area, by its zone ids and names in every language.
		if ( function_exists( 'yf_rb_tags_is_place' ) && yf_rb_tags_is_place( $t ) ) {
			continue;
		}
		$hay = strtolower( (string) $t->slug );
		$bad = false;
		foreach ( $skip as $w ) {
			if ( '' !== $w && false !== strpos( $hay, $w ) ) {
				$bad = true;
				break;
			}
		}
		if ( $bad ) {
			continue;
		}
		$name  = function_exists( 'yf_tr_term' ) ? (string) yf_tr_term( $t->term_id, 'name' ) : '';
		$out[] = array(
			'slug'  => $t->slug,
			'name'  => html_entity_decode( '' !== $name ? $name : $t->name, ENT_QUOTES, 'UTF-8' ),
			'count' => (int) $n,
		);
		if ( count( $out ) >= $max ) {
			break;
		}
	}
	/**
	 * Filters the category chips of "All gifts".
	 *
	 * @param array $out  {slug, name, count}.
	 * @param int[] $ids  Catalogue ids.
	 */
	return (array) apply_filters( 'yf_rb_shop_cats', $out, $ids );
}

/**
 * A round price under which roughly the cheapest sixth of the catalogue
 * falls, in the visitor's currency: {max (visitor currency), base, label}.
 *
 * @param array<int,float> $prices id => price (base currency).
 * @return array|null
 */
function yf_rb_shop_band( array $prices ) {
	if ( count( $prices ) < 8 ) {
		return null;
	}
	$vals = array_values( $prices );
	sort( $vals );
	$p   = $vals[ (int) floor( count( $vals ) * .16 ) ];
	$cur = function_exists( 'yf_convert' ) ? (float) yf_convert( $p ) : (float) $p;
	$mag = $cur >= 1000 ? 100 : ( $cur >= 100 ? 50 : 10 );
	$top = max( $mag, ceil( $cur / $mag ) * $mag );
	return array(
		'max'   => (float) $top,
		'base'  => function_exists( 'yf_send_to_base' ) ? (float) yf_send_to_base( $top ) : (float) $top,
		/* translators: %s: amount with its currency ("300 MAD") */
		'label' => sprintf( __( 'Under %s', 'yalla-flora' ), trim( html_entity_decode( wp_strip_all_tags( wc_price( $top, array( 'decimals' => 0 ) ) ), ENT_QUOTES, 'UTF-8' ) ) ),
	);
}

/**
 * The whole catalogue with what the chips and sorts need, cached.
 *
 * @param string $zone Area path ('' for the shop's own city).
 * @return array{ids:int[],price:array,sales:array,menu:array,date:array,offer:int[],best:int[],cat:array,colour:array,earliest:array,soon:array,today:int[]}
 */
function yf_rb_shop_index( $zone ) {
	static $memo = array();
	$z   = function_exists( 'yf_rb_zone' ) ? yf_rb_zone( (string) $zone ) : null;
	$zp  = is_array( $z ) ? (string) ( $z['path'] ?? '' ) : '';
	$cur = function_exists( 'yf_currency' ) ? yf_currency() : '';
	$key = 'yf_rb_shop_' . md5( wp_json_encode( array( $zp, $cur, yf_lang(), function_exists( 'yf_send_version' ) ? yf_send_version() : 0, (int) floor( time() / 300 ) ) ) );
	if ( isset( $memo[ $key ] ) ) {
		return $memo[ $key ];
	}
	$hit = get_transient( $key );
	if ( is_array( $hit ) ) {
		$memo[ $key ] = $hit;
		return $hit;
	}
	$ids  = function_exists( 'yf_send_catalogue' ) ? yf_send_catalogue( null, null, 'popular' ) : array();
	$out  = array(
		'ids'      => $ids,
		'price'    => array(),
		'sales'    => array(),
		'menu'     => array(),
		'date'     => array(),
		'offer'    => array(),
		'best'     => array(),
		'cat'      => array(),
		'colour'   => array(),
		'earliest' => array(),
		'soon'     => array(),
		'today'    => array(),
	);
	if ( ! $ids ) {
		return $out;
	}
	$on_sale = array_map( 'intval', (array) wc_get_product_ids_on_sale() );
	if ( function_exists( 'yf_flash_sale_products' ) ) {
		$on_sale = array_merge( $on_sale, array_map( 'intval', (array) yf_flash_sale_products() ) );
	}
	$on_sale = array_flip( $on_sale );
	$best    = get_term_by( 'slug', 'best-sellers', 'product_cat' );
	$leads   = function_exists( 'yf_send_leads' ) ? yf_send_leads( $ids ) : array_fill_keys( $ids, 0 );
	$now     = yf_now();
	$today   = $now->format( 'Y-m-d' );
	$ear     = array();
	foreach ( $ids as $id ) {
		$p = wc_get_product( $id );
		if ( ! $p ) {
			continue;
		}
		$out['price'][ $id ] = (float) $p->get_price( 'edit' );
		$out['sales'][ $id ] = (int) get_post_meta( $id, 'total_sales', true );
		$out['menu'][ $id ]  = (int) get_post_field( 'menu_order', $id );
		$out['date'][ $id ]  = (string) get_post_field( 'post_date_gmt', $id );
		if ( isset( $on_sale[ $id ] ) || $p->is_on_sale() ) {
			$out['offer'][] = $id;
		}
		if ( $best && has_term( (int) $best->term_id, 'product_cat', $id ) ) {
			$out['best'][] = $id;
		}
		$fam = yf_rb_colour_family( $id );
		if ( '' !== $fam ) {
			$out['colour'][ $id ] = $fam;
		}
		$l = (int) ( $leads[ $id ] ?? 0 );
		if ( ! array_key_exists( $l, $ear ) ) {
			$ear[ $l ] = function_exists( 'yf_delivery_earliest' ) ? yf_delivery_earliest( $z, $now, $l ) : null;
		}
		$day = $ear[ $l ];
		if ( $day && ! empty( $day['first'] ) ) {
			$out['earliest'][ $id ] = array( $day['date'], (string) $day['first']['id'] );
			$start                  = strtotime( $day['date'] . ' ' . $day['first']['start'] );
			$out['soon'][ $id ]     = (int) $start;
			if ( $day['date'] === $today ) {
				$out['today'][] = $id;
			}
		} else {
			$out['soon'][ $id ] = PHP_INT_MAX;
		}
	}
	foreach ( (array) wp_get_object_terms( $ids, 'product_cat', array( 'fields' => 'all_with_object_id' ) ) as $t ) {
		$out['cat'][ $t->slug ][] = (int) $t->object_id;
	}
	set_transient( $key, $out, 5 * MINUTE_IN_SECONDS );
	$memo[ $key ] = $out;
	return $out;
}

/**
 * Normalises the shop's arguments.
 *
 * @param array $raw cat, offer, best, max (visitor currency), colour, today, sort, page, per_page, zone,
 *                   date and occasion (the send answers, which scope the "today" chip).
 * @return array
 */
function yf_rb_shop_args( array $raw ) {
	$sorts = array( 'soonest', 'best', 'price', 'price-desc', 'new' );
	$sort  = isset( $raw['sort'] ) ? sanitize_key( (string) $raw['sort'] ) : 'soonest';
	$max   = isset( $raw['max'] ) && is_numeric( $raw['max'] ) ? max( 0.0, (float) $raw['max'] ) : null;
	return array(
		'zone'     => isset( $raw['zone'] ) && function_exists( 'yf_delivery_clean_path' ) ? yf_delivery_clean_path( (string) $raw['zone'] ) : '',
		'cat'      => isset( $raw['cat'] ) ? sanitize_title( (string) $raw['cat'] ) : '',
		'offer'    => ! empty( $raw['offer'] ),
		'best'     => ! empty( $raw['best'] ),
		'today'    => ! empty( $raw['today'] ),
		'date'     => isset( $raw['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $raw['date'] ) ? (string) $raw['date'] : '',
		'occasion' => isset( $raw['occasion'] ) ? sanitize_title( (string) $raw['occasion'] ) : '',
		'max'      => $max,
		'colour'   => isset( $raw['colour'] ) && isset( yf_rb_colour_families()[ (string) $raw['colour'] ] ) ? (string) $raw['colour'] : '',
		'sort'     => in_array( $sort, $sorts, true ) ? $sort : 'soonest',
		'page'     => max( 1, (int) ( $raw['page'] ?? 1 ) ),
		'per_page' => max( 1, min( 48, (int) ( $raw['per_page'] ?? yf_rb_pull_size() ) ) ),
		'first'    => isset( $raw['first'] ) ? max( 1, min( 48, (int) $raw['first'] ) ) : 0,
	);
}

/**
 * Products per pull (Flora Admin › Design › Ruban).
 *
 * @return int
 */
function yf_rb_pull_size() {
	return max( 4, min( 48, (int) yf_opt( 'ruban.pull', 24 ) ) );
}

/**
 * The "today" chip's scope. With no answers, the gifts that can arrive
 * today. Once the visitor has chosen a day and an occasion, the same scope
 * as the send pill ("122 gifts can make it"): the gifts of that occasion
 * that can be delivered on that day, so the chip and the pill agree.
 *
 * @param array $a  Shop arguments (yf_rb_shop_args()).
 * @param array $ix Shop index.
 * @return array{ids:int[],day:string,occasion:string}
 */
function yf_rb_shop_when( array $a, array $ix ) {
	$out = array(
		'ids'      => $ix['today'],
		'day'      => '',
		'occasion' => '',
	);
	if ( '' === $a['date'] && '' === $a['occasion'] ) {
		return $out;
	}
	$z    = function_exists( 'yf_rb_zone' ) ? yf_rb_zone( (string) $a['zone'] ) : null;
	$date = '' !== $a['date'] && function_exists( 'yf_send_resolve_date' ) ? (string) yf_send_resolve_date( $a['date'], $z ) : '';
	$ids  = $ix['ids'];
	if ( '' !== $date && yf_now()->format( 'Y-m-d' ) !== $date && function_exists( 'yf_send_day' ) ) {
		$leads = function_exists( 'yf_send_leads' ) ? yf_send_leads( $ids ) : array();
		$days  = array();
		$ok    = array();
		foreach ( $ids as $id ) {
			$l = (int) ( $leads[ $id ] ?? 0 );
			if ( ! isset( $days[ $l ] ) ) {
				$days[ $l ] = yf_send_day( $date, $z, $l );
			}
			if ( ! empty( $days[ $l ]['open'] ) ) {
				$ok[] = $id;
			}
		}
		$ids        = $ok;
		$out['day'] = function_exists( 'yf_delivery_date_label' ) ? (string) yf_delivery_date_label( $date ) : $date;
	} else {
		$ids = $ix['today'];
	}
	$occs = function_exists( 'yf_send_occasions' ) ? yf_send_occasions() : array();
	if ( '' !== $a['occasion'] && isset( $occs[ $a['occasion'] ] ) && function_exists( 'yf_send_occasion_ids' ) ) {
		$ids             = array_values( array_intersect( $ids, array_map( 'intval', (array) yf_send_occasion_ids( $a['occasion'] ) ) ) );
		$out['occasion'] = html_entity_decode( (string) $occs[ $a['occasion'] ], ENT_QUOTES, 'UTF-8' );
	}
	$out['ids'] = array_values( $ids );
	return $out;
}

/**
 * The shop answer: products (send product shape with 'rb' extras), the
 * chips with their counts, totals.
 *
 * @param array $raw Arguments (yf_rb_shop_args()).
 * @return array
 */
function yf_rb_shop( array $raw ) {
	$a   = yf_rb_shop_args( $raw );
	$ix  = yf_rb_shop_index( $a['zone'] );
	$ids = $ix['ids'];
	$band = yf_rb_shop_band( $ix['price'] );
	// Filters.
	$sel = $ids;
	if ( '' !== $a['cat'] ) {
		$sel = array_values( array_intersect( $sel, $ix['cat'][ $a['cat'] ] ?? array() ) );
	}
	if ( $a['offer'] ) {
		$sel = array_values( array_intersect( $sel, $ix['offer'] ) );
	}
	if ( $a['best'] ) {
		$sel = array_values( array_intersect( $sel, $ix['best'] ) );
	}
	$when = yf_rb_shop_when( $a, $ix );
	if ( $a['today'] ) {
		$sel = array_values( array_intersect( $sel, $when['ids'] ) );
	}
	if ( null !== $a['max'] ) {
		$base = function_exists( 'yf_send_to_base' ) ? yf_send_to_base( $a['max'] ) : $a['max'];
		$sel  = array_values(
			array_filter(
				$sel,
				static function ( $id ) use ( $ix, $base ) {
					return isset( $ix['price'][ $id ] ) && $ix['price'][ $id ] <= $base + 0.001;
				}
			)
		);
	}
	if ( '' !== $a['colour'] ) {
		$sel = array_values(
			array_filter(
				$sel,
				static function ( $id ) use ( $ix, $a ) {
					return ( $ix['colour'][ $id ] ?? '' ) === $a['colour'];
				}
			)
		);
	}
	// Sorts. Ties follow the best-seller ranking, as yf_rb_best() does: sales,
	// then a place in the "best sellers" category, then menu order.
	$in_best = array_flip( $ix['best'] );
	$tie     = static function ( $x, $y ) use ( $ix, $in_best ) {
		$s = ( $ix['sales'][ $y ] ?? 0 ) <=> ( $ix['sales'][ $x ] ?? 0 );
		if ( $s ) {
			return $s;
		}
		$b = (int) isset( $in_best[ $y ] ) <=> (int) isset( $in_best[ $x ] );
		return $b ? $b : ( ( $ix['menu'][ $x ] ?? 0 ) <=> ( $ix['menu'][ $y ] ?? 0 ) );
	};
	usort(
		$sel,
		static function ( $x, $y ) use ( $a, $ix, $tie ) {
			switch ( $a['sort'] ) {
				case 'price':
				case 'price-desc':
					$c = ( $ix['price'][ $x ] ?? 0 ) <=> ( $ix['price'][ $y ] ?? 0 );
					$c = 'price' === $a['sort'] ? $c : -$c;
					return $c ? $c : $tie( $x, $y );
				case 'new':
					$c = strcmp( (string) ( $ix['date'][ $y ] ?? '' ), (string) ( $ix['date'][ $x ] ?? '' ) );
					return $c ? $c : $tie( $x, $y );
				case 'best':
					return $tie( $x, $y );
				default:
					$c = ( $ix['soon'][ $x ] ?? PHP_INT_MAX ) <=> ( $ix['soon'][ $y ] ?? PHP_INT_MAX );
					return $c ? $c : $tie( $x, $y );
			}
		}
	);
	$total = count( $sel );
	$first = $a['first'] ? $a['first'] : $a['per_page'];
	$off   = $a['page'] > 1 ? $first + ( $a['page'] - 2 ) * $a['per_page'] : 0;
	$len   = $a['page'] > 1 ? $a['per_page'] : $first;
	$page  = array_slice( $sel, $off, $len );
	$prods = array();
	foreach ( $page as $id ) {
		$e   = $ix['earliest'][ $id ] ?? null;
		$day = null;
		if ( $e && function_exists( 'yf_delivery_day' ) ) {
			$z   = '' !== $a['zone'] ? yf_delivery_zone( $a['zone'] ) : ( function_exists( 'yf_rb_zone' ) ? yf_rb_zone( '' ) : null );
			$l   = function_exists( 'yf_delivery_product_lead' ) ? yf_delivery_product_lead( wc_get_product( $id ) ) : 0;
			$day = yf_send_day( $e[0], $z, $l );
		}
		$j = $day && ! empty( $day['first'] ) && function_exists( 'yf_send_product_json' ) ? yf_send_product_json( $id, $day ) : yf_rb_shop_product_bare( $id );
		if ( $j ) {
			$j['rb'] = yf_rb_product_extra( $id );
			$prods[] = $j;
		}
	}
	// Chips with counts (each counted on the whole catalogue).
	$st     = function_exists( 'yf_rb_state' ) ? yf_rb_state() : array();
	$area   = '' !== $a['zone'] ? yf_rb_zone_name( yf_delivery_zone( $a['zone'] ) ) : ( $st['area'] ?? '' );
	$area   = '' !== $area ? $area : (string) ( $st['city'] ?? '' );
	$chips  = array(
		array(
			'k'     => 'all',
			'label' => __( 'All', 'yalla-flora' ),
			'count' => count( $ids ),
		),
	);
	if ( $when['ids'] ) {
		/* translators: %s: area or city ("Guéliz") */
		$label = sprintf( __( 'Today in %s', 'yalla-flora' ), $area );
		if ( '' !== $when['day'] ) {
			/* translators: 1: delivery day ("Tomorrow", "Thu 24 Dec"), 2: area or city ("Guéliz") */
			$label = sprintf( __( '%1$s in %2$s', 'yalla-flora' ), $when['day'], $area );
		}
		if ( '' !== $when['occasion'] ) {
			/* translators: 1: occasion ("Love"), 2: when and where ("Today in Guéliz") */
			$label = sprintf( __( '%1$s · %2$s', 'yalla-flora' ), $when['occasion'], $label );
		}
		$chips[] = array(
			'k'     => 'today',
			'label' => $label,
			'count' => count( $when['ids'] ),
		);
	}
	if ( $ix['offer'] ) {
		$chips[] = array(
			'k'     => 'offer',
			'label' => __( 'On offer', 'yalla-flora' ),
			'count' => count( $ix['offer'] ),
		);
	}
	if ( $ix['best'] ) {
		$chips[] = array(
			'k'     => 'best',
			'label' => __( 'Best sellers', 'yalla-flora' ),
			'count' => count( $ix['best'] ),
		);
	}
	foreach ( yf_rb_shop_cats( $ids ) as $c ) {
		$chips[] = array(
			'k'     => 'cat:' . $c['slug'],
			'label' => $c['name'],
			'count' => $c['count'],
		);
	}
	if ( $band ) {
		$n = count(
			array_filter(
				$ix['price'],
				static function ( $p ) use ( $band ) {
					return $p <= $band['base'] + 0.001;
				}
			)
		);
		if ( $n ) {
			$chips[] = array(
				'k'     => 'max:' . $band['max'],
				'label' => $band['label'],
				'count' => $n,
			);
		}
	}
	$fams = array();
	foreach ( $ix['colour'] as $fam ) {
		$fams[ $fam ] = ( $fams[ $fam ] ?? 0 ) + 1;
	}
	$colours = array();
	foreach ( yf_rb_colour_families() as $k => $f ) {
		if ( ! empty( $fams[ $k ] ) ) {
			$colours[] = array(
				'k'      => $k,
				'label'  => $f['name'],
				'swatch' => $f['swatch'],
				'count'  => (int) $fams[ $k ],
			);
		}
	}
	return array(
		'args'     => $a,
		'total'    => $total,
		'all'      => count( $ids ),
		'shown'    => min( $total, $off + count( $page ) ),
		'page'     => $a['page'],
		'more'     => $off + count( $page ) < $total,
		'chips'    => $chips,
		'colours'  => $colours,
		'products' => $prods,
	);
}

/**
 * A product the visitor's area cannot be delivered for now (no earliest
 * day): name, address, price and photo only.
 *
 * @param int $id Product id.
 * @return array|null
 */
function yf_rb_shop_product_bare( $id ) {
	$p = wc_get_product( (int) $id );
	if ( ! $p ) {
		return null;
	}
	$name = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $id, 'title' ) : '';
	$src  = $p->get_image_id() ? wp_get_attachment_image_src( (int) $p->get_image_id(), 'woocommerce_thumbnail' ) : null;
	return array(
		'id'         => (int) $id,
		'name'       => wp_strip_all_tags( html_entity_decode( '' !== $name ? $name : $p->get_name(), ENT_QUOTES, 'UTF-8' ) ),
		'url'        => (string) get_permalink( $id ),
		'price_html' => (string) $p->get_price_html(),
		'image'      => $src ? array(
			'url'    => $src[0],
			'alt'    => '',
			'width'  => (int) $src[1],
			'height' => (int) $src[2],
		) : null,
		'earliest'   => null,
	);
}

/**
 * GET yalla-flora/v1/rb/products.
 */
function yf_rb_shop_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/rb/products',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_rb_shop_rest',
			'permission_callback' => 'yf_rb_shop_rest_allowed',
			'args'                => array(
				'lang' => array(
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_key',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_rb_shop_routes' );

/**
 * Open to everyone, within a per-visitor rate limit.
 *
 * @return true|WP_Error
 */
function yf_rb_shop_rest_allowed() {
	if ( ! yf_wc() ) {
		return new WP_Error( 'yf_rb_off', __( 'The shop is not available.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	if ( ! yf_rate_ok( 'rbshop:' . yf_ip(), 240, 10 * MINUTE_IN_SECONDS ) ) {
		return new WP_Error( 'yf_rate_limited', __( 'Too many requests. Please wait a moment.', 'yalla-flora' ), array( 'status' => 429 ) );
	}
	return true;
}

/**
 * The shop answer for the script.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_rb_shop_rest( $req ) {
	if ( function_exists( 'yf_delivery_rest_lang' ) ) {
		yf_delivery_rest_lang( $req );
	}
	$raw = array();
	foreach ( array( 'zone', 'date', 'occasion', 'cat', 'offer', 'best', 'today', 'max', 'colour', 'sort', 'page', 'per_page', 'first' ) as $k ) {
		if ( null !== $req->get_param( $k ) ) {
			$raw[ $k ] = $req->get_param( $k );
		}
	}
	$out = yf_rb_shop( $raw );
	unset( $out['args']['zone'] );
	$res = rest_ensure_response( $out );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}

/**
 * Drawn on the home (and, in stage 4, the shop page): the title, chips,
 * sort, the first page of leaf cards and the pull tab.
 *
 * @param array $args { id, first (cards drawn by the server), anchors (ribbon anchors), title_tag, zone }.
 * @return string Safe HTML.
 */
function yf_rb_shop_block( array $args = array() ) {
	if ( ! yf_wc() ) {
		return '';
	}
	$args = wp_parse_args(
		$args,
		array(
			'id'        => 'shop',
			'first'     => 10,
			'anchors'   => true,
			'title_tag' => 'h2',
			'zone'      => function_exists( 'yf_rb_state' ) ? (string) yf_rb_state()['intent']['zone'] : '',
		)
	);
	$in  = function_exists( 'yf_rb_state' ) ? (array) yf_rb_state()['intent'] : array();
	$res = yf_rb_shop(
		array(
			'zone'     => $args['zone'],
			'date'     => (string) ( $in['date'] ?? '' ),
			'occasion' => (string) ( $in['occasion'] ?? '' ),
			'first'    => (int) $args['first'],
		)
	);
	if ( ! $res['all'] ) {
		return '';
	}
	ob_start();
	yf_part(
		'ruban/home/shop-block',
		array(
			'res'  => $res,
			'args' => $args,
		)
	);
	return (string) ob_get_clean();
}

/**
 * What the shop script needs: its REST address, the language and the
 * counted strings' plural forms.
 */
function yf_rb_shop_script_data() {
	if ( ! wp_script_is( 'yf-rb-shop', 'enqueued' ) ) {
		return;
	}
	wp_localize_script(
		'yf-rb-shop',
		'yfRbShop',
		array(
			'rest' => esc_url_raw( rest_url( 'yalla-flora/v1/rb/products' ) ),
			'lang' => yf_lang(),
			'pl'   => array(
				/* translators: 1: gifts shown, 2: all gifts */
				'shown' => yf_rb_plural_forms( 'Showing %1$s of %2$s', 'Showing %1$s of %2$s' ),
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yf_rb_shop_script_data', 40 );
