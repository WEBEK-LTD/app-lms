<?php
/**
 * Ruban: Moments and "The card writes itself" (docs/RUBAN.md §6.8, §6.9).
 *
 * Every number comes from the shop: each moment's product count, its
 * lowest price and its best seller. The card's first line is the shop's
 * own card suggestion for that occasion (Flora Admin › Delivery), in each
 * language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * "Moments" in the header, after "Send flowers".
 *
 * @param array $items Items.
 * @return array
 */
function yf_rb_moments_nav( $items ) {
	if ( ! yf_rb_moments() && ! yf_rb_moment_lines() ) {
		return $items;
	}
	$out = array();
	foreach ( $items as $it ) {
		$out[] = $it;
		if ( 'send' === ( $it['id'] ?? '' ) ) {
			$out[] = array(
				'id'    => 'moments',
				'label' => __( 'Moments', 'yalla-flora' ),
				'url'   => home_url( '/#moments' ),
			);
		}
	}
	return $out;
}
add_filter( 'yf_rb_nav_items', 'yf_rb_moments_nav' );

/**
 * Per moment: its published products, their lowest price (base currency)
 * and the best seller to show (flowers with a cut-out first). Cached until
 * the catalogue changes.
 *
 * @return array<string,array{count:int,from:float,best:int}>
 */
function yf_rb_moments_stats() {
	if ( ! yf_wc() || ! function_exists( 'yf_send_occasion_ids' ) ) {
		return array();
	}
	$key = 'yf_rb_mstats_' . ( function_exists( 'yf_send_version' ) ? yf_send_version() : '0' );
	$hit = get_transient( $key );
	if ( is_array( $hit ) ) {
		return $hit;
	}
	global $wpdb;
	$out = array();
	foreach ( array_keys( yf_rb_moments() ) as $slug ) {
		$ids = (array) yf_send_occasion_ids( $slug );
		if ( ! $ids ) {
			continue;
		}
		$ids  = array_map( 'intval', $ids );
		$list = implode( ',', $ids );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery,WordPress.DB.DirectDatabaseQuery.NoCaching,WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- integers only, cached above.
		$from = (float) $wpdb->get_var( "SELECT MIN(CAST(pm.meta_value AS DECIMAL(12,2))) FROM {$wpdb->postmeta} pm JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE pm.meta_key = '_price' AND pm.meta_value <> '' AND CAST(pm.meta_value AS DECIMAL(12,2)) > 0 AND p.post_status = 'publish' AND p.post_type = 'product' AND p.ID IN ($list)" );
		$top  = get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => 'publish',
				'post__in'       => $ids,
				'posts_per_page' => 24,
				'fields'         => 'ids',
				'meta_key'       => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- cached.
				'orderby'        => 'meta_value_num',
				'order'          => 'DESC',
			)
		);
		$best = 0;
		$any  = 0;
		foreach ( $top as $id ) {
			$c = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( (int) $id ) : null;
			if ( ! is_array( $c ) || empty( $c['url'] ) ) {
				continue;
			}
			if ( ! $any ) {
				$any = (int) $id;
			}
			if ( function_exists( 'yf_rb_is_flowers' ) && yf_rb_is_flowers( (int) $id ) ) {
				$best = (int) $id;
				break;
			}
		}
		$out[ $slug ] = array(
			'count' => (int) yf_rb_moments()[ $slug ]['count'],
			'from'  => $from,
			'best'  => $best ? $best : $any,
		);
	}
	set_transient( $key, $out, HOUR_IN_SECONDS );
	return $out;
}

/**
 * The first card line the shop suggests for each moment, in each of its
 * languages: slug => lang => line. From Flora Admin › Delivery › Card
 * suggestions (their occasion names are matched to the moment).
 *
 * @return array<string,array<string,string>>
 */
function yf_rb_moment_lines() {
	static $out = null;
	if ( null !== $out ) {
		return $out;
	}
	$out = array();
	if ( ! function_exists( 'yf_send_suggestion_group' ) || ! function_exists( 'yf_delivery_suggestions' ) ) {
		return $out;
	}
	$groups = yf_delivery_suggestions();
	$rows   = (array) yf_opt( 'delivery.suggestions', array() );
	foreach ( array_keys( yf_rb_moments() ) as $slug ) {
		$g = yf_send_suggestion_group( $slug );
		if ( $g < 0 || empty( $groups[ $g ]['name'] ) ) {
			continue;
		}
		$name = (string) $groups[ $g ]['name'];
		foreach ( $rows as $row ) {
			if ( ! is_array( $row ) ) {
				continue;
			}
			$occ = is_array( $row['occasion'] ?? null ) ? $row['occasion'] : array( 'en' => (string) ( $row['occasion'] ?? '' ) );
			if ( yf_pick( $occ ) !== $name ) {
				continue;
			}
			$msg   = is_array( $row['message'] ?? null ) ? $row['message'] : array( yf_default_lang() => (string) ( $row['message'] ?? '' ) );
			$lines = array();
			foreach ( array_keys( yf_langs() ) as $code ) {
				$line = trim( (string) ( $msg[ $code ] ?? '' ) );
				if ( '' !== $line ) {
					$lines[ $code ] = $line;
				}
			}
			if ( $lines ) {
				$out[ $slug ] = $lines;
				break;
			}
		}
	}
	return $out;
}

/**
 * The sender's first name, when the shop knows it (a signed-in customer).
 *
 * @return string
 */
function yf_rb_sender_name() {
	if ( ! is_user_logged_in() ) {
		return '';
	}
	$uid  = get_current_user_id();
	$name = (string) get_user_meta( $uid, 'billing_first_name', true );
	if ( '' === $name ) {
		$name = (string) get_user_meta( $uid, 'first_name', true );
	}
	return mb_substr( trim( $name ), 0, 40 );
}

/**
 * The moments for the section and its script: slug, phrase, occasion
 * name, count, "from" price (visitor's currency, as text), and the best
 * seller's cut-out and tint.
 *
 * @return array<int,array>
 */
function yf_rb_moments_view() {
	$stats = yf_rb_moments_stats();
	$out   = array();
	if ( ! yf_wc() || ! yf_rb_moments() ) {
		// No catalogue to count: the owner's phrases, else the usual ones, as words only.
		$own = array();
		foreach ( (array) yf_opt( 'ruban.moments', array() ) as $row ) {
			if ( is_array( $row ) && ! empty( $row['slug'] ) ) {
				$say = is_array( $row['say'] ?? null ) ? yf_pick( $row['say'] ) : (string) ( $row['say'] ?? '' );
				if ( '' !== trim( $say ) ) {
					$own[] = trim( $say );
				}
			}
		}
		if ( ! $own ) {
			foreach ( array( 'love', 'birthday', 'get-well', 'new-baby', 'corporate', 'seasonal' ) as $slug ) {
				$own[] = yf_rb_say_default( $slug );
			}
		}
		foreach ( $own as $say ) {
			$out[] = array(
				'slug'  => '',
				'say'   => $say,
				'name'  => '',
				'count' => 0,
				'from'  => '',
				'cut'   => null,
				'tint'  => array(),
			);
		}
		return $out;
	}
	foreach ( yf_rb_moments() as $slug => $m ) {
		$s    = $stats[ $slug ] ?? null;
		$item = array(
			'slug'  => (string) $slug,
			'say'   => (string) $m['say'],
			'name'  => (string) $m['name'],
			'count' => (int) $m['count'],
			'from'  => '',
			'cut'   => null,
			'tint'  => array(),
		);
		if ( $s ) {
			if ( $s['from'] > 0 ) {
				$item['from'] = trim( html_entity_decode( wp_strip_all_tags( function_exists( 'yf_money' ) ? (string) yf_money( (float) $s['from'] ) : wc_price( (float) $s['from'] ) ), ENT_QUOTES, 'UTF-8' ) );
			}
			if ( $s['best'] ) {
				$c = yf_img_product_cutout( (int) $s['best'] );
				if ( is_array( $c ) && ! empty( $c['url'] ) ) {
					$item['cut']  = array(
						'url' => (string) ( $c['url_sm'] ?? $c['url'] ),
						'w'   => (int) ( $c['w'] ?? 0 ),
						'h'   => (int) ( $c['h'] ?? 0 ),
					);
					$item['tint'] = function_exists( 'yf_rb_tint' ) ? yf_rb_tint( (int) $s['best'] ) : array();
				}
			}
		}
		// The follower's words: "80 birthday gifts", "from 89 MAD".
		$occ           = in_array( yf_lang(), array( 'en', 'fr' ), true ) ? mb_strtolower( $item['name'] ) : $item['name'];
		/* translators: 1: number of gifts, 2: occasion ("80 birthday gifts") */
		$item['label'] = sprintf( _n( '%1$s %2$s gift', '%1$s %2$s gifts', $item['count'], 'yalla-flora' ), yf_num( $item['count'] ), $occ );
		/* translators: %s: the lowest price ("89 MAD") */
		$item['fromText'] = '' !== $item['from'] ? sprintf( __( 'from %s', 'yalla-flora' ), $item['from'] ) : '';
		$out[]            = $item;
	}
	return $out;
}

/**
 * The words the section's script needs.
 *
 * @return array
 */
function yf_rb_moments_js() {
	$langs = array();
	foreach ( yf_langs() as $code => $l ) {
		$langs[ $code ] = array(
			'dir'  => (string) ( $l['dir'] ?? 'ltr' ),
			'name' => (string) ( $l['name'] ?? $code ),
		);
	}
	return array(
		'lines'   => yf_rb_moment_lines(),
		'langs'   => $langs,
		'sender'  => yf_rb_sender_name(),
		'max'     => function_exists( 'yf_delivery_card_max' ) ? yf_delivery_card_max() : 250,
		'lang'    => yf_lang(),
		't'       => array(
			/* translators: 1: characters written, 2: the most allowed ("68 / 250") */
			'count' => __( '%1$s / %2$s', 'yalla-flora' ),
			'use'   => __( 'Use this card', 'yalla-flora' ),
			'used'  => __( 'Card added', 'yalla-flora' ),
			'own'   => __( 'Write my own', 'yalla-flora' ),
			/* translators: %s: first name */
			'for'   => __( 'A card for %s', 'yalla-flora' ),
			'card'  => __( 'A card', 'yalla-flora' ),
		),
	);
}
