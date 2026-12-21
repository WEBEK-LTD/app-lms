<?php
/**
 * The send search: products that can be delivered to a zone on a day.
 *
 * GET yalla-flora/v1/send
 *   zone      Zone path ("ma/marrakech/gueliz"); empty = the shop's own rules.
 *   date      today | tomorrow | Y-m-d; empty = the first day the zone can be delivered.
 *   occasion  Slug of a product category (with its sub-categories) or tag.
 *   min, max  Price range in the visitor's currency (converted back to the base currency).
 *   sort      popular (default) | price | price-desc | new.
 *   page, per_page (12, at most 48), lang.
 *
 * Answer: see yf_send_search().
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_SEND_TTL = 5 * MINUTE_IN_SECONDS;

/**
 * The catalogue version: part of every cache key, bumped whenever an
 * answer could change (products, stock, settings, zones, orders taking a slot).
 *
 * @return int
 */
function yf_send_version() {
	return (int) get_option( 'yf_send_ver', 1 );
}

/**
 * Forgets every cached answer.
 */
function yf_send_bump() {
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	update_option( 'yf_send_ver', yf_send_version() + 1, true );
}

/**
 * Bumps the version when a product changes.
 *
 * @param int $post_id Post.
 */
function yf_send_bump_post( $post_id ) {
	if ( in_array( get_post_type( $post_id ), array( 'product', 'product_variation' ), true ) ) {
		yf_send_bump();
	}
}
add_action( 'save_post', 'yf_send_bump_post' );
add_action( 'deleted_post', 'yf_send_bump_post' );
add_action( 'trashed_post', 'yf_send_bump_post' );
foreach ( array( 'woocommerce_product_set_stock_status', 'woocommerce_variation_set_stock_status', 'woocommerce_product_set_visibility', 'woocommerce_checkout_order_created', 'woocommerce_order_status_changed', 'yf_settings_saved' ) as $yf_send_hook ) {
	add_action( $yf_send_hook, 'yf_send_bump' );
}
unset( $yf_send_hook );

/**
 * Bumps the version when the zones change.
 *
 * @param string $name Data name.
 */
function yf_send_bump_data( $name ) {
	if ( 'zones' === $name ) {
		yf_send_bump();
	}
}
add_action( 'yf_data_saved', 'yf_send_bump_data' );

/**
 * The occasions counted for the live control: slug => name (visitor's language).
 * By default the product tags that hold products.
 *
 * @return array<string,string>
 */
function yf_send_occasions() {
	$out   = array();
	$terms = get_terms(
		array(
			'taxonomy'   => 'product_tag',
			'hide_empty' => true,
		)
	);
	if ( is_array( $terms ) ) {
		foreach ( $terms as $t ) {
			$name              = function_exists( 'yf_tr_term' ) ? (string) yf_tr_term( $t->term_id, 'name' ) : $t->name;
			$out[ $t->slug ] = html_entity_decode( '' !== $name ? $name : $t->name, ENT_QUOTES, 'UTF-8' );
		}
	}
	/**
	 * Filters the occasions of the send search (slug of a product category or tag => name).
	 *
	 * @param array<string,string> $out Occasions.
	 */
	return (array) apply_filters( 'yf_send_occasions', $out );
}

/**
 * The product ids filed under an occasion: a category (with its
 * sub-categories) or a tag with that slug.
 *
 * @param string $slug Slug.
 * @return int[]|null Null when no such category or tag.
 */
function yf_send_occasion_ids( $slug ) {
	$slug = sanitize_title( (string) $slug );
	if ( '' === $slug ) {
		return null;
	}
	$found = false;
	$ids   = array();
	foreach ( array( 'product_cat', 'product_tag' ) as $tax ) {
		$t = get_term_by( 'slug', $slug, $tax );
		if ( ! $t ) {
			continue;
		}
		$found = true;
		$terms = array( (int) $t->term_id );
		if ( 'product_cat' === $tax ) {
			$kids  = get_term_children( (int) $t->term_id, $tax );
			$terms = array_merge( $terms, is_array( $kids ) ? array_map( 'intval', $kids ) : array() );
		}
		$objs = get_objects_in_term( $terms, $tax );
		if ( is_array( $objs ) ) {
			$ids = array_merge( $ids, array_map( 'intval', $objs ) );
		}
	}
	return $found ? array_values( array_unique( $ids ) ) : null;
}

/**
 * An amount in the visitor's currency, back in the base currency.
 *
 * @param float $amount Amount.
 * @return float
 */
function yf_send_to_base( $amount ) {
	if ( function_exists( 'yf_currency' ) && function_exists( 'yf_currencies' ) ) {
		$list = yf_currencies();
		$cur  = yf_currency();
		$rate = isset( $list[ $cur ]['rate'] ) ? (float) $list[ $cur ]['rate'] : 1.0;
		if ( $rate > 0 && abs( $rate - 1.0 ) > 0.0000001 ) {
			return (float) $amount / $rate;
		}
	}
	return (float) $amount;
}

/**
 * The products a customer can order (published, visible in the catalogue,
 * in stock or on backorder, with a price, not grouped or external), in order.
 *
 * @param float|null $min  Lowest price (base currency).
 * @param float|null $max  Highest price (base currency).
 * @param string     $sort popular | price | price-desc | new.
 * @return int[]
 */
function yf_send_catalogue( $min, $max, $sort ) {
	$args = array(
		'post_type'           => 'product',
		'post_status'         => 'publish',
		'has_password'        => false,
		'fields'              => 'ids',
		'posts_per_page'      => -1,
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
		'suppress_filters'    => true,
		'tax_query'           => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- the catalogue query.
			'relation' => 'AND',
			array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => array( 'exclude-from-catalog', 'outofstock' ),
				'operator' => 'NOT IN',
			),
			array(
				'taxonomy' => 'product_type',
				'field'    => 'slug',
				'terms'    => array( 'grouped', 'external' ),
				'operator' => 'NOT IN',
			),
		),
		'meta_query'          => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- price range.
			'price' => array(
				'key'     => '_price',
				'value'   => '',
				'compare' => '!=',
			),
		),
	);
	if ( null !== $min && null !== $max ) {
		// One row of _price (a variable product has one per variation) within the range.
		$args['meta_query'][] = array(
			'key'     => '_price',
			'value'   => array( min( $min, $max ), max( $min, $max ) ),
			'compare' => 'BETWEEN',
			'type'    => 'DECIMAL(14,4)',
		);
	} elseif ( null !== $min ) {
		$args['meta_query'][] = array(
			'key'     => '_price',
			'value'   => $min,
			'compare' => '>=',
			'type'    => 'DECIMAL(14,4)',
		);
	} elseif ( null !== $max ) {
		$args['meta_query'][] = array(
			'key'     => '_price',
			'value'   => $max,
			'compare' => '<=',
			'type'    => 'DECIMAL(14,4)',
		);
	}
	switch ( $sort ) {
		case 'price':
		case 'price-desc':
			$args['meta_key'] = '_price'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			$args['orderby']  = array(
				'meta_value_num' => 'price' === $sort ? 'ASC' : 'DESC',
				'ID'             => 'DESC',
			);
			break;
		case 'new':
			$args['orderby'] = array(
				'date' => 'DESC',
				'ID'   => 'DESC',
			);
			break;
		default:
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			$args['orderby']  = array(
				'meta_value_num' => 'DESC',
				'ID'             => 'DESC',
			);
	}
	$q = new WP_Query( $args );
	return array_values( array_unique( array_map( 'intval', (array) $q->posts ) ) );
}

/**
 * Extra lead minutes of each product (delivery module's product lead).
 *
 * @param int[] $ids Product ids.
 * @return array<int,int> id => minutes.
 */
function yf_send_leads( array $ids ) {
	$out = array_fill_keys( $ids, 0 );
	if ( ! $ids ) {
		return $out;
	}
	if ( has_filter( 'yf_delivery_product_lead' ) ) {
		foreach ( $ids as $id ) {
			$out[ $id ] = yf_delivery_product_lead( wc_get_product( $id ) );
		}
		return $out;
	}
	global $wpdb;
	foreach ( array_chunk( $ids, 500 ) as $chunk ) {
		$in   = implode( ',', array_map( 'intval', $chunk ) );
		$rows = $wpdb->get_results( "SELECT post_id, meta_value FROM {$wpdb->postmeta} WHERE meta_key = '_yf_lead_minutes' AND post_id IN ({$in})" ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared,WordPress.DB.DirectDatabaseQuery -- integers only.
		foreach ( (array) $rows as $r ) {
			$out[ (int) $r->post_id ] = max( 0, (int) $r->meta_value );
		}
	}
	return $out;
}

/**
 * A delivery day for a zone and an extra lead, computed once per request.
 *
 * @param string     $date Y-m-d.
 * @param array|null $zone Resolved zone or null.
 * @param int        $lead Extra minutes.
 * @return array yf_delivery_day().
 */
function yf_send_day( $date, $zone, $lead ) {
	static $days = array();
	$k = $date . '|' . ( $zone ? $zone['path'] : '' ) . '|' . (int) $lead;
	if ( ! isset( $days[ $k ] ) ) {
		$days[ $k ] = yf_delivery_day( $date, $zone, yf_now(), true, false, (int) $lead );
	}
	return $days[ $k ];
}

/**
 * Normalises the search arguments.
 *
 * @param array $args Raw: zone, date, occasion, min, max, sort, page, per_page.
 * @return array
 */
function yf_send_args( array $args ) {
	$num = static function ( $v ) {
		if ( null === $v || '' === trim( (string) $v ) || ! is_numeric( str_replace( ',', '.', (string) $v ) ) ) {
			return null;
		}
		return max( 0.0, (float) str_replace( ',', '.', (string) $v ) );
	};
	$date = strtolower( trim( (string) ( $args['date'] ?? '' ) ) );
	if ( ! in_array( $date, array( '', 'today', 'tomorrow' ), true ) && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		$date = '';
	}
	$sort = (string) ( $args['sort'] ?? 'popular' );
	return array(
		'zone'     => yf_delivery_clean_path( $args['zone'] ?? '' ),
		'date'     => $date,
		'occasion' => sanitize_title( (string) ( $args['occasion'] ?? '' ) ),
		'min'      => $num( $args['min'] ?? null ),
		'max'      => $num( $args['max'] ?? null ),
		'sort'     => in_array( $sort, array( 'popular', 'price', 'price-desc', 'new' ), true ) ? $sort : 'popular',
		'page'     => max( 1, (int) ( $args['page'] ?? 1 ) ),
		'per_page' => max( 1, min( 48, (int) ( $args['per_page'] ?? 12 ) ) ),
	);
}

/**
 * Resolves "today", "tomorrow", "" (first open day of the zone) into Y-m-d.
 *
 * @param string     $date Normalised date.
 * @param array|null $zone Zone.
 * @return string
 */
function yf_send_resolve_date( $date, $zone ) {
	$now = yf_now();
	if ( 'today' === $date ) {
		return $now->format( 'Y-m-d' );
	}
	if ( 'tomorrow' === $date ) {
		return $now->modify( '+1 day' )->format( 'Y-m-d' );
	}
	if ( '' === $date ) {
		$first = yf_delivery_earliest( $zone, $now );
		return $first ? $first['date'] : $now->format( 'Y-m-d' );
	}
	return $date;
}

/**
 * One product for the browser.
 *
 * @param int   $id  Product id.
 * @param array $day Its delivery day (open, with a first slot).
 * @return array|null
 */
function yf_send_product_json( $id, array $day ) {
	$p = wc_get_product( $id );
	if ( ! $p ) {
		return null;
	}
	$name = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $id, 'title' ) : '';
	$name = '' !== $name ? $name : $p->get_name();
	$img  = null;
	$tid  = (int) $p->get_image_id();
	if ( $tid ) {
		$src = wp_get_attachment_image_src( $tid, 'woocommerce_thumbnail' );
		if ( $src ) {
			$img = array(
				'url'    => $src[0],
				'alt'    => (string) get_post_meta( $tid, '_wp_attachment_image_alt', true ),
				'width'  => (int) $src[1],
				'height' => (int) $src[2],
			);
			if ( '' === $img['alt'] ) {
				$img['alt'] = wp_strip_all_tags( html_entity_decode( $name, ENT_QUOTES, 'UTF-8' ) );
			}
		}
	}
	$slot = $day['first'];
	return array(
		'id'         => (int) $id,
		'name'       => wp_strip_all_tags( html_entity_decode( $name, ENT_QUOTES, 'UTF-8' ) ),
		'url'        => (string) get_permalink( $id ),
		'price_html' => (string) $p->get_price_html(),
		'image'      => $img,
		'earliest'   => array(
			'date'  => $day['date'],
			'label' => yf_delivery_date_label( $day['date'] ),
			'slot'  => $slot ? array(
				'id'    => (string) $slot['id'],
				'label' => (string) $slot['label'],
				'start' => (string) $slot['start'],
				'end'   => (string) $slot['end'],
			) : null,
		),
	);
}

/**
 * The search itself (cached).
 *
 * @param array $raw zone, date, occasion, min, max (visitor's currency), sort, page, per_page.
 * @return array {
 *     zone:{path,label,ok}, date:{date,label,open,reason,reason_text}, page, pages, total,
 *     counts:{all,occasions{slug:n},unavailable}, products[], next_open:{date,label}|null
 * }
 */
function yf_send_search( array $raw ) {
	$a    = yf_send_args( $raw );
	$zone = null;
	$zok  = true;
	if ( '' !== $a['zone'] ) {
		$zone = yf_delivery_zone( $a['zone'] );
		$zok  = $zone && $zone['enabled'];
	}
	$date = yf_send_resolve_date( $a['date'], $zok ? $zone : null );
	$cur  = function_exists( 'yf_currency' ) ? yf_currency() : '';
	$key  = 'yf_send_' . md5( wp_json_encode( array( $a, $date, $cur, yf_lang(), yf_send_version(), yf_now()->format( 'Y-m-d' ) ) ) );
	$hit  = get_transient( $key );
	if ( is_array( $hit ) ) {
		$hit['cached'] = true;
		return $hit;
	}

	$out = array(
		'zone'      => array(
			'path'  => $zone ? $zone['path'] : $a['zone'],
			'label' => $zone ? $zone['label'] : '',
			'ok'    => (bool) $zok,
		),
		'date'      => array(
			'date'        => $date,
			'label'       => yf_delivery_date_label( $date ),
			'open'        => false,
			'reason'      => null,
			'reason_text' => '',
		),
		'page'      => $a['page'],
		'pages'     => 0,
		'total'     => 0,
		'counts'    => array(
			'all'         => 0,
			'occasions'   => array(),
			'unavailable' => 0,
		),
		'products'  => array(),
		'next_open' => null,
	);
	if ( ! $zok ) {
		$out['date']['reason']      = 'zone';
		$out['date']['reason_text'] = __( 'We don’t deliver to this area yet.', 'yalla-flora' );
		set_transient( $key, $out, YF_SEND_TTL );
		$out['cached'] = false;
		return $out;
	}

	$base_day                   = yf_send_day( $date, $zone, 0 );
	$out['date']['open']        = (bool) $base_day['open'];
	$out['date']['reason']      = $base_day['reason'];
	$out['date']['reason_text'] = $base_day['open'] ? '' : yf_delivery_reason_text( $base_day['reason'] );

	$min  = null !== $a['min'] ? yf_send_to_base( $a['min'] ) : null;
	$max  = null !== $a['max'] ? yf_send_to_base( $a['max'] ) : null;
	$all  = yf_send_catalogue( $min, $max, $a['sort'] );
	$lead = yf_send_leads( $all );

	// Deliverable on that day: one delivery day per distinct extra lead.
	$ok_ids = array();
	$days   = array();
	foreach ( $all as $id ) {
		$l = $lead[ $id ] ?? 0;
		if ( ! isset( $days[ $l ] ) ) {
			$days[ $l ] = yf_send_day( $date, $zone, $l );
		}
		if ( $days[ $l ]['open'] ) {
			$ok_ids[] = $id;
		}
	}

	// Occasion counts among the deliverable products.
	$ok_set = array_flip( $ok_ids );
	foreach ( yf_send_occasions() as $slug => $name ) {
		$ids = yf_send_occasion_ids( $slug );
		$n   = 0;
		foreach ( (array) $ids as $id ) {
			if ( isset( $ok_set[ $id ] ) ) {
				++$n;
			}
		}
		$out['counts']['occasions'][ (string) $slug ] = $n;
	}

	// The occasion asked for.
	$cands = $all;
	$match = $ok_ids;
	if ( '' !== $a['occasion'] ) {
		$occ   = array_flip( (array) yf_send_occasion_ids( $a['occasion'] ) );
		$cands = array_values(
			array_filter(
				$all,
				static function ( $id ) use ( $occ ) {
					return isset( $occ[ $id ] );
				}
			)
		);
		$match = array_values(
			array_filter(
				$ok_ids,
				static function ( $id ) use ( $occ ) {
					return isset( $occ[ $id ] );
				}
			)
		);
	}
	$out['counts']['all']         = count( $match );
	$out['counts']['unavailable'] = count( $cands ) - count( $match );
	$out['total']                 = count( $match );
	$out['pages']                 = (int) ceil( count( $match ) / $a['per_page'] );

	foreach ( array_slice( $match, ( $a['page'] - 1 ) * $a['per_page'], $a['per_page'] ) as $id ) {
		$p = yf_send_product_json( $id, $days[ $lead[ $id ] ?? 0 ] );
		if ( $p ) {
			$out['products'][] = $p;
		}
	}

	// Nothing that day: the next day something matching can arrive.
	if ( ! $match && $cands ) {
		$least = PHP_INT_MAX;
		foreach ( $cands as $id ) {
			$least = min( $least, $lead[ $id ] ?? 0 );
		}
		$r     = yf_delivery_rules();
		$now   = yf_now();
		$start = yf_delivery_date_obj( $date );
		$start = $start && $start > $now->setTime( 0, 0 ) ? $start : $now->setTime( 0, 0 )->modify( '-1 day' );
		for ( $i = 1; $i <= min( 60, $r['days_ahead'] ); $i++ ) {
			$d = $start->modify( '+' . $i . ' day' )->format( 'Y-m-d' );
			if ( $d === $date ) {
				continue;
			}
			$day = yf_delivery_day( $d, $zone, $now, $i < 7, false, $least );
			if ( $day['open'] ) {
				$out['next_open'] = array(
					'date'  => $d,
					'label' => yf_delivery_date_label( $d ),
				);
				break;
			}
		}
	}

	/**
	 * Filters a send search answer before it is cached.
	 *
	 * @param array $out Answer.
	 * @param array $a   Normalised arguments.
	 */
	$out = (array) apply_filters( 'yf_send_search', $out, $a );
	set_transient( $key, $out, YF_SEND_TTL );
	$out['cached'] = false;
	return $out;
}

/**
 * Routes.
 */
function yf_send_rest_routes() {
	register_rest_route(
		'yalla-flora/v1',
		'/send',
		array(
			'methods'             => 'GET',
			'callback'            => 'yf_send_rest_search',
			'permission_callback' => 'yf_send_rest_allowed',
			'args'                => array(
				'zone'     => array(
					'type'              => 'string',
					'sanitize_callback' => 'yf_delivery_clean_path',
				),
				'date'     => array( 'type' => 'string' ),
				'occasion' => array(
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_title',
				),
				'min'      => array( 'type' => 'string' ),
				'max'      => array( 'type' => 'string' ),
				'sort'     => array( 'type' => 'string' ),
				'page'     => array(
					'type'    => 'integer',
					'minimum' => 1,
				),
				'per_page' => array(
					'type'    => 'integer',
					'minimum' => 1,
					'maximum' => 48,
				),
				'lang'     => array(
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_key',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'yf_send_rest_routes' );

/**
 * Open to everyone within a per-visitor rate limit, when the shop delivers.
 *
 * @return true|WP_Error
 */
function yf_send_rest_allowed() {
	if ( ! yf_send_on() ) {
		return new WP_Error( 'yf_send_off', __( 'Delivery is not available.', 'yalla-flora' ), array( 'status' => 404 ) );
	}
	if ( ! yf_rate_ok( 'send:' . yf_ip(), 240, 10 * MINUTE_IN_SECONDS ) ) {
		return new WP_Error( 'yf_rate_limited', __( 'Too many requests. Please wait a moment.', 'yalla-flora' ), array( 'status' => 429 ) );
	}
	return true;
}

/**
 * GET send.
 *
 * @param WP_REST_Request $req Request.
 * @return WP_REST_Response
 */
function yf_send_rest_search( $req ) {
	yf_delivery_rest_lang( $req );
	$out = yf_send_search(
		array(
			'zone'     => $req->get_param( 'zone' ),
			'date'     => $req->get_param( 'date' ),
			'occasion' => $req->get_param( 'occasion' ),
			'min'      => $req->get_param( 'min' ),
			'max'      => $req->get_param( 'max' ),
			'sort'     => $req->get_param( 'sort' ),
			'page'     => $req->get_param( 'page' ),
			'per_page' => $req->get_param( 'per_page' ),
		)
	);
	$res = rest_ensure_response( $out );
	$res->header( 'Cache-Control', 'no-store' );
	return $res;
}
