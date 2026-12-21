<?php
/**
 * Reviews: settings, the two sources and the public API.
 *
 * A normalised review (yf_reviews()):
 *   id            "woo-<comment id>" or "shop-<id>".
 *   origin        woo | shop.
 *   source        woo | google | facebook | instagram | whatsapp | shop | other.
 *   source_label  "On our website", "Google"… in the visitor's language.
 *   text          The words, in the visitor's language when the shop wrote
 *                 them per language (otherwise as written).
 *   lang          Language of the text ('' when unknown: WooCommerce reviews).
 *   author        First name and initial ("Salma B.").
 *   city          City ('' for WooCommerce reviews).
 *   rating        0–5 (0: no rating).
 *   date          Y-m-d; date_label in the visitor's language; ts.
 *   product_id, product_name, product_url  (0 / '' when none).
 *   verified      WooCommerce verified buyer.
 *   url           Link to where it was written ('' when none).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Settings defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_reviews_defaults( $d ) {
	$d['reviews.woo']           = true;  // Show approved WooCommerce product reviews.
	$d['reviews.shop']          = true;  // Show the reviews entered in Flora Admin › Reviews.
	$d['reviews.google_rating'] = '';    // Owner-typed Google rating (e.g. 4.8), '' = none.
	$d['reviews.google_count']  = '';    // Number of Google reviews behind it.
	$d['reviews.google_url']    = '';    // The shop's Google profile.
	$d['reviews.ask_on']        = false; // "Ask for a review" email.
	$d['reviews.ask_days']      = 7;     // Days after an order is completed.
	return $d;
}
add_filter( 'yf_defaults', 'yf_reviews_defaults' );

/**
 * Where a review was written: key => label.
 *
 * @return array<string,string>
 */
function yf_reviews_sources() {
	return array(
		'woo'       => __( 'On our website', 'yalla-flora' ),
		'google'    => __( 'Google', 'yalla-flora' ),
		'facebook'  => __( 'Facebook', 'yalla-flora' ),
		'instagram' => __( 'Instagram', 'yalla-flora' ),
		'whatsapp'  => __( 'WhatsApp', 'yalla-flora' ),
		'shop'      => __( 'In our shop', 'yalla-flora' ),
		'other'     => __( 'Elsewhere', 'yalla-flora' ),
	);
}

/**
 * The sources the shop can enter itself.
 *
 * @return array<string,string>
 */
function yf_reviews_shop_sources() {
	$all = yf_reviews_sources();
	unset( $all['woo'] );
	return $all;
}

/**
 * Do WooCommerce product reviews exist on this site (WooCommerce on, reviews enabled)?
 *
 * @return bool
 */
function yf_reviews_woo_enabled() {
	return function_exists( 'yf_wc' ) && yf_wc() && 'yes' === get_option( 'woocommerce_enable_reviews', 'yes' );
}

/**
 * Cache version: bumped whenever a review changes.
 *
 * @return int
 */
function yf_reviews_cache_v() {
	return (int) get_option( 'yf_reviews_v', 1 );
}

/**
 * Forgets cached reviews.
 */
function yf_reviews_flush() {
	update_option( 'yf_reviews_v', yf_reviews_cache_v() + 1, false );
}

/**
 * A comment changed: forget the cache when it is a product review.
 *
 * @param int|WP_Comment $comment Comment or id.
 */
function yf_reviews_comment_changed( $comment ) {
	$c = get_comment( $comment );
	if ( $c && ( 'review' === $c->comment_type || 'product' === get_post_type( (int) $c->comment_post_ID ) ) ) {
		yf_reviews_flush();
	}
}
add_action( 'wp_insert_comment', 'yf_reviews_comment_changed' );
add_action( 'edit_comment', 'yf_reviews_comment_changed' );
add_action( 'deleted_comment', 'yf_reviews_comment_changed' );
add_action( 'trashed_comment', 'yf_reviews_comment_changed' );
add_action( 'untrashed_comment', 'yf_reviews_comment_changed' );
add_action( 'spammed_comment', 'yf_reviews_comment_changed' );
add_action( 'unspammed_comment', 'yf_reviews_comment_changed' );
add_action(
	'transition_comment_status',
	function ( $new, $old, $comment ) {
		yf_reviews_comment_changed( $comment );
	},
	10,
	3
);

/* ------------------------------------------------------------ shop's own */

/**
 * The reviews the shop entered: id => item (stored form).
 *
 * @return array<string,array>
 */
function yf_reviews_shop_items() {
	$all = yf_data( 'reviews', array() );
	return is_array( $all ) ? $all : array();
}

/**
 * Saves the shop's reviews.
 *
 * @param array $items id => item.
 */
function yf_reviews_save_shop_items( array $items ) {
	yf_set_data( 'reviews', $items );
	yf_reviews_flush();
}

/**
 * A shop review cleaned for storage.
 *
 * @param array $in  Posted values.
 * @param array $old Previous item.
 * @return array
 */
function yf_reviews_clean_item( array $in, array $old = array() ) {
	$text = array();
	foreach ( array_keys( yf_langs() ) as $code ) {
		$v = isset( $in['text'][ $code ] ) && is_scalar( $in['text'][ $code ] ) ? (string) $in['text'][ $code ] : '';
		$v = trim( sanitize_textarea_field( $v ) );
		if ( '' !== $v ) {
			$text[ $code ] = mb_substr( $v, 0, 2000 );
		}
	}
	$source = isset( $in['source'] ) ? sanitize_key( (string) $in['source'] ) : '';
	$date   = isset( $in['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $in['date'] ) ? (string) $in['date'] : '';
	$url    = isset( $in['url'] ) ? esc_url_raw( trim( (string) $in['url'] ) ) : '';
	if ( '' !== $url && ! in_array( wp_parse_url( $url, PHP_URL_SCHEME ), array( 'http', 'https' ), true ) ) {
		$url = '';
	}
	$product = isset( $in['product'] ) ? absint( $in['product'] ) : 0;
	if ( $product && 'product' !== get_post_type( $product ) ) {
		$product = 0;
	}
	return array(
		'text'    => $text,
		'author'  => mb_substr( sanitize_text_field( (string) ( $in['author'] ?? '' ) ), 0, 80 ),
		'city'    => mb_substr( sanitize_text_field( (string) ( $in['city'] ?? '' ) ), 0, 80 ),
		'rating'  => max( 1, min( 5, (int) ( $in['rating'] ?? 5 ) ) ),
		'source'  => isset( yf_reviews_shop_sources()[ $source ] ) ? $source : 'other',
		'date'    => '' !== $date ? $date : yf_now()->format( 'Y-m-d' ),
		'url'     => $url,
		'product' => $product,
		'created' => isset( $old['created'] ) ? (int) $old['created'] : time(),
	);
}

/**
 * What a shop review still needs before it can be shown.
 *
 * @param array $item Stored item.
 * @return string[] Problems ('' when none).
 */
function yf_reviews_item_problems( array $item ) {
	$out = array();
	if ( empty( $item['text'] ) ) {
		$out[] = __( 'Write what the customer said, in at least one language.', 'yalla-flora' );
	}
	if ( '' === trim( (string) ( $item['author'] ?? '' ) ) ) {
		$out[] = __( 'Add the customer’s name.', 'yalla-flora' );
	}
	return $out;
}

/**
 * The text of a shop review in a language: that language, then the main
 * language, then English, then any.
 *
 * @param array  $text lang => text.
 * @param string $lang Language.
 * @return array{0:string,1:string} Text and its language.
 */
function yf_reviews_pick_text( array $text, $lang ) {
	foreach ( array( $lang, yf_default_lang(), 'en' ) as $c ) {
		if ( isset( $text[ $c ] ) && '' !== trim( (string) $text[ $c ] ) ) {
			return array( (string) $text[ $c ], $c );
		}
	}
	foreach ( $text as $c => $t ) {
		if ( '' !== trim( (string) $t ) ) {
			return array( (string) $t, (string) $c );
		}
	}
	return array( '', '' );
}

/* ------------------------------------------------------------ WooCommerce */

/**
 * Approved WooCommerce product reviews, newest first (raw rows, cached).
 *
 * @param int $product Product id (0: every product).
 * @param int $limit   Maximum (0: up to 500).
 * @return array[] { cid, pid, author, uid, ts, rating, text, verified }
 */
function yf_reviews_woo_rows( $product = 0, $limit = 0 ) {
	if ( ! yf_reviews_woo_enabled() ) {
		return array();
	}
	$product = absint( $product );
	$limit   = $limit > 0 ? min( 500, (int) $limit ) : 500;
	$key     = 'yf_rv_w_' . md5( wp_json_encode( array( $product, $limit, yf_reviews_cache_v() ) ) );
	$rows    = get_transient( $key );
	if ( is_array( $rows ) ) {
		return $rows;
	}
	$q = array(
		'type'        => 'review',
		'status'      => 'approve',
		'post_type'   => 'product',
		'post_status' => 'publish',
		'number'      => $limit,
		'orderby'     => 'comment_date_gmt',
		'order'       => 'DESC',
	);
	if ( $product ) {
		$q['post_id'] = $product;
	}
	$rows = array();
	foreach ( get_comments( $q ) as $c ) {
		$text = trim( wp_strip_all_tags( (string) $c->comment_content ) );
		if ( '' === $text ) {
			continue;
		}
		$rows[] = array(
			'cid'      => (int) $c->comment_ID,
			'pid'      => (int) $c->comment_post_ID,
			'author'   => (string) $c->comment_author,
			'uid'      => (int) $c->user_id,
			'ts'       => (int) strtotime( $c->comment_date_gmt . ' UTC' ),
			'rating'   => max( 0, min( 5, (int) get_comment_meta( $c->comment_ID, 'rating', true ) ) ),
			'text'     => $text,
			'verified' => function_exists( 'wc_review_is_from_verified_owner' ) ? (bool) wc_review_is_from_verified_owner( $c->comment_ID ) : false,
		);
	}
	set_transient( $key, $rows, DAY_IN_SECONDS );
	return $rows;
}

/**
 * A name as first name and initial: "Salma Bennani" → "Salma B.".
 *
 * @param string $name Full name.
 * @param int    $uid  User id (first/last name taken from the account when set).
 * @return string
 */
function yf_reviews_short_name( $name, $uid = 0 ) {
	$first = '';
	$last  = '';
	if ( $uid ) {
		$first = trim( (string) get_user_meta( $uid, 'first_name', true ) );
		$last  = trim( (string) get_user_meta( $uid, 'last_name', true ) );
	}
	if ( '' === $first ) {
		$parts = preg_split( '/\s+/u', trim( (string) $name ), -1, PREG_SPLIT_NO_EMPTY );
		if ( ! $parts ) {
			return '';
		}
		$first = (string) array_shift( $parts );
		$last  = $parts ? (string) end( $parts ) : '';
	}
	if ( false !== strpos( $first, '@' ) ) {
		$first = (string) strstr( $first, '@', true ); // Never show an email address.
	}
	$initial = '' !== $last ? mb_strtoupper( mb_substr( $last, 0, 1 ) ) : '';
	return '' !== $initial ? $first . ' ' . $initial . '.' : $first;
}

/* ------------------------------------------------------------ public API */

/**
 * Product name and address in a language.
 *
 * @param int    $pid  Product id.
 * @param string $lang Language.
 * @return array{0:string,1:string}
 */
function yf_reviews_product( $pid, $lang ) {
	$pid = absint( $pid );
	if ( ! $pid || 'publish' !== get_post_status( $pid ) ) {
		return array( '', '' );
	}
	$name = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $pid, 'title', $lang, false ) : '';
	if ( '' === $name ) {
		$name = (string) get_the_title( $pid );
	}
	$url = (string) get_permalink( $pid );
	if ( function_exists( 'yf_url' ) ) {
		$url = (string) yf_url( $url, $lang );
	}
	return array( wp_strip_all_tags( $name ), $url );
}

/**
 * A date for people in the visitor's language.
 *
 * @param int $ts Timestamp.
 * @return string
 */
function yf_reviews_date_label( $ts ) {
	return (string) wp_date( (string) get_option( 'date_format', 'F j, Y' ), (int) $ts );
}

/**
 * Reviews, normalised, newest first.
 *
 * @param array $args {
 *     @type string $source     all | woo | shop | a shop source key (google, facebook…). Default all.
 *     @type int    $product    Only this product's reviews (0: any).
 *     @type int    $limit      Maximum (0: all). Default 12.
 *     @type int    $min_rating Lowest rating shown (0: any).
 *     @type string $lang       Language (default the visitor's).
 * }
 * @return array[] See the top of this file.
 */
function yf_reviews( array $args = array() ) {
	$args    = wp_parse_args(
		$args,
		array(
			'source'     => 'all',
			'product'    => 0,
			'limit'      => 12,
			'min_rating' => 0,
			'lang'       => '',
		)
	);
	$lang    = '' !== $args['lang'] ? (string) $args['lang'] : yf_lang();
	$source  = sanitize_key( (string) $args['source'] );
	$product = absint( $args['product'] );
	$labels  = yf_reviews_sources();
	$out     = array();

	if ( yf_on( 'reviews.woo' ) && in_array( $source, array( 'all', 'woo' ), true ) ) {
		foreach ( yf_reviews_woo_rows( $product ) as $r ) {
			list( $pname, $purl ) = yf_reviews_product( $r['pid'], $lang );
			$out[]                = array(
				'id'           => 'woo-' . $r['cid'],
				'origin'       => 'woo',
				'source'       => 'woo',
				'source_label' => $labels['woo'],
				'text'         => $r['text'],
				'lang'         => '',
				'author'       => yf_reviews_short_name( $r['author'], $r['uid'] ),
				'city'         => '',
				'rating'       => $r['rating'],
				'ts'           => $r['ts'],
				'date'         => wp_date( 'Y-m-d', $r['ts'] ),
				'date_label'   => yf_reviews_date_label( $r['ts'] ),
				'product_id'   => $r['pid'],
				'product_name' => $pname,
				'product_url'  => $purl,
				'verified'     => $r['verified'],
				'url'          => '',
			);
		}
	}

	if ( yf_on( 'reviews.shop' ) && 'woo' !== $source ) {
		foreach ( yf_reviews_shop_items() as $id => $item ) {
			if ( ! is_array( $item ) || yf_reviews_item_problems( $item ) ) {
				continue;
			}
			$src = (string) ( $item['source'] ?? 'other' );
			if ( ! in_array( $source, array( 'all', 'shop' ), true ) && $src !== $source ) {
				continue;
			}
			$pid = (int) ( $item['product'] ?? 0 );
			if ( $product && $pid !== $product ) {
				continue;
			}
			list( $text, $tl )    = yf_reviews_pick_text( (array) $item['text'], $lang );
			list( $pname, $purl ) = yf_reviews_product( $pid, $lang );
			$d                    = yf_reviews_ts_of( (string) ( $item['date'] ?? '' ) );
			$out[]                = array(
				'id'           => 'shop-' . $id,
				'origin'       => 'shop',
				'source'       => $src,
				'source_label' => $labels[ $src ] ?? $labels['other'],
				'text'         => $text,
				'lang'         => $tl,
				'author'       => (string) $item['author'],
				'city'         => (string) ( $item['city'] ?? '' ),
				'rating'       => max( 0, min( 5, (int) ( $item['rating'] ?? 0 ) ) ),
				'ts'           => $d,
				'date'         => wp_date( 'Y-m-d', $d ),
				'date_label'   => yf_reviews_date_label( $d ),
				'product_id'   => '' !== $pname ? $pid : 0,
				'product_name' => $pname,
				'product_url'  => $purl,
				'verified'     => false,
				'url'          => (string) ( $item['url'] ?? '' ),
			);
		}
	}

	if ( (int) $args['min_rating'] > 0 ) {
		$min = (int) $args['min_rating'];
		$out = array_values(
			array_filter(
				$out,
				function ( $r ) use ( $min ) {
					return $r['rating'] >= $min;
				}
			)
		);
	}
	usort(
		$out,
		function ( $a, $b ) {
			return $b['ts'] <=> $a['ts'];
		}
	);
	if ( (int) $args['limit'] > 0 ) {
		$out = array_slice( $out, 0, (int) $args['limit'] );
	}
	/**
	 * Filters the reviews handed to a section or a template.
	 *
	 * @param array[] $out  Normalised reviews.
	 * @param array   $args Arguments.
	 */
	return (array) apply_filters( 'yf_reviews', $out, $args );
}

/**
 * Midday of a Y-m-d date in the site's time zone, as a timestamp (today when invalid).
 *
 * @param string $date Y-m-d.
 * @return int
 */
function yf_reviews_ts_of( $date ) {
	$d = DateTimeImmutable::createFromFormat( '!Y-m-d', (string) $date, wp_timezone() );
	if ( ! $d || $d->format( 'Y-m-d' ) !== $date ) {
		$d = yf_now()->setTime( 0, 0 );
	}
	return $d->setTime( 12, 0 )->getTimestamp();
}

/**
 * Average and count, from real reviews only (the Google rating is apart).
 *
 * @param array $args Same filters as yf_reviews() (source, product, min_rating); limit is ignored.
 * @return array{average:float,count:int,total:int,by_source:array<string,array{count:int,average:float}>}
 */
function yf_reviews_summary( array $args = array() ) {
	$args['limit'] = 0;
	$all           = yf_reviews( $args );
	$sum           = 0;
	$rated         = 0;
	$by            = array();
	foreach ( $all as $r ) {
		$k = $r['source'];
		if ( ! isset( $by[ $k ] ) ) {
			$by[ $k ] = array(
				'count'   => 0,
				'rated'   => 0,
				'sum'     => 0,
				'average' => 0.0,
			);
		}
		++$by[ $k ]['count'];
		if ( $r['rating'] > 0 ) {
			$sum += $r['rating'];
			++$rated;
			$by[ $k ]['sum'] += $r['rating'];
			++$by[ $k ]['rated'];
		}
	}
	foreach ( $by as $k => $b ) {
		$by[ $k ]['average'] = $b['rated'] ? round( $b['sum'] / $b['rated'], 1 ) : 0.0;
		unset( $by[ $k ]['sum'], $by[ $k ]['rated'] );
	}
	return array(
		'average'   => $rated ? round( $sum / $rated, 1 ) : 0.0,
		'count'     => $rated,
		'total'     => count( $all ),
		'by_source' => $by,
	);
}

/**
 * The Google rating the owner typed, or null when none.
 *
 * @return array{rating:float,count:int,url:string,label:string}|null
 */
function yf_reviews_google() {
	$rating = str_replace( ',', '.', trim( (string) yf_opt( 'reviews.google_rating', '' ) ) );
	if ( '' === $rating || ! is_numeric( $rating ) ) {
		return null;
	}
	$rating = round( (float) $rating, 1 );
	if ( $rating <= 0 || $rating > 5 ) {
		return null;
	}
	$url = esc_url_raw( (string) yf_opt( 'reviews.google_url', '' ) );
	return array(
		'rating' => $rating,
		'count'  => max( 0, (int) yf_opt( 'reviews.google_count', 0 ) ),
		'url'    => in_array( wp_parse_url( $url, PHP_URL_SCHEME ), array( 'http', 'https' ), true ) ? $url : '',
		'label'  => __( 'Google', 'yalla-flora' ),
	);
}

/**
 * Why the reviews section shows nothing right now ('' when it shows).
 *
 * @return string
 */
function yf_reviews_hidden_reason() {
	if ( yf_reviews( array( 'limit' => 1 ) ) ) {
		return '';
	}
	$why = array();
	if ( ! yf_on( 'reviews.woo' ) && ! yf_on( 'reviews.shop' ) ) {
		return __( 'Both sources are switched off in Settings.', 'yalla-flora' );
	}
	if ( yf_on( 'reviews.woo' ) ) {
		$why[] = yf_reviews_woo_enabled() ? __( 'No approved product review has been written on your website yet.', 'yalla-flora' ) : __( 'WooCommerce product reviews are off (or WooCommerce isn’t active).', 'yalla-flora' );
	}
	if ( yf_on( 'reviews.shop' ) ) {
		$why[] = __( 'You haven’t added a review from Google, Instagram, WhatsApp or your shop yet.', 'yalla-flora' );
	}
	return implode( ' ', $why );
}
