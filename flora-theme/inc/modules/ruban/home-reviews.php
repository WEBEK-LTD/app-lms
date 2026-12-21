<?php
/**
 * Ruban: the reviews summary and the deck (docs/RUBAN.md §6.16, §6.17).
 *
 * Everything comes from the core reviews module (yf_reviews(),
 * yf_reviews_summary(), yf_reviews_google()): the average, the bars, the
 * sources and the note cards are the shop's real reviews. Nothing is ever
 * invented; with no review the section is not drawn, and the shop's
 * managers see a hint in its place (yf_rb_admin_hint()).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * What the section draws: the cards, the average, the bars, the sources.
 *
 * @return array|null {items, average, count, total, verified, bars, sources, google}; null with no review.
 */
function yf_rb_reviews() {
	static $memo = false;
	if ( false !== $memo ) {
		return $memo;
	}
	$memo = null;
	if ( ! function_exists( 'yf_reviews' ) ) {
		return null;
	}
	$all = yf_reviews( array( 'limit' => 0 ) );
	if ( ! $all ) {
		return null;
	}
	$sum   = function_exists( 'yf_reviews_summary' ) ? yf_reviews_summary() : array( 'average' => 0.0, 'count' => 0 );
	$bars  = array_fill_keys( array( 5, 4, 3, 2, 1 ), 0 );
	$rated = 0;
	$ver   = true;
	$src   = array();
	foreach ( $all as $r ) {
		$n = (int) $r['rating'];
		if ( $n > 0 ) {
			$bars[ max( 1, min( 5, (int) round( $n ) ) ) ]++;
			++$rated;
			if ( 'woo' !== $r['origin'] || empty( $r['verified'] ) ) {
				$ver = false;
			}
		}
		$k = (string) $r['source'];
		if ( ! isset( $src[ $k ] ) ) {
			$src[ $k ] = array(
				'key'   => $k,
				'label' => 'woo' === $k ? __( 'On our site', 'yalla-flora' ) : (string) $r['source_label'],
				'count' => 0,
			);
		}
		++$src[ $k ]['count'];
	}
	foreach ( $bars as $k => $v ) {
		$bars[ $k ] = $rated ? (int) round( 100 * $v / $rated ) : 0;
	}
	// Our own site first, then the largest sources.
	uasort(
		$src,
		static function ( $a, $b ) {
			if ( 'woo' === $a['key'] || 'woo' === $b['key'] ) {
				return 'woo' === $a['key'] ? -1 : 1;
			}
			return $b['count'] <=> $a['count'];
		}
	);
	// The deck: the five newest with words, best rated first among equals of date.
	$cards = array();
	foreach ( $all as $r ) {
		if ( '' === trim( (string) $r['text'] ) ) {
			continue;
		}
		$x = ! empty( $r['product_id'] ) && function_exists( 'yf_rb_product_extra' ) ? yf_rb_product_extra( (int) $r['product_id'] ) : array();
		$cards[] = array(
			'text'     => (string) $r['text'],
			'lang'     => (string) $r['lang'],
			'author'   => (string) $r['author'],
			'city'     => (string) $r['city'],
			'rating'   => (float) $r['rating'],
			'verified' => ! empty( $r['verified'] ),
			'product'  => html_entity_decode( (string) $r['product_name'], ENT_QUOTES, 'UTF-8' ),
			'url'      => (string) $r['product_url'],
			'cut'      => ! empty( $x['cut']['url'] ) ? (string) $x['cut']['url'] : '',
			'tint'     => ! empty( $x['tint'] ) ? (array) $x['tint'] : array(),
		);
		if ( count( $cards ) >= 5 ) {
			break;
		}
	}
	if ( ! $cards ) {
		return null;
	}
	$memo = array(
		'items'    => $cards,
		'average'  => (float) $sum['average'],
		'count'    => (int) $sum['count'],
		'total'    => count( $all ),
		'verified' => $ver && $rated > 0,
		'bars'     => $bars,
		'sources'  => array_values( $src ),
		'google'   => function_exists( 'yf_reviews_google' ) ? yf_reviews_google() : null,
	);
	return $memo;
}

/**
 * Stars for a rating (0–5, halves): full, half and empty star icons.
 *
 * @param float $rating Rating.
 * @param int   $size   Icon size.
 * @return string Safe HTML.
 */
function yf_rb_stars( $rating, $size = 24 ) {
	$r   = round( (float) $rating * 2 ) / 2;
	$out = '<span class="rb-stars" aria-hidden="true">';
	for ( $i = 1; $i <= 5; $i++ ) {
		if ( $r >= $i ) {
			$out .= '<i class="is-on">' . yf_icon( 'star', $size ) . '</i>';
		} elseif ( $r >= $i - 0.5 ) {
			$out .= '<i class="is-on is-half">' . yf_icon( 'star_half', $size ) . '</i>';
		} else {
			$out .= '<i>' . yf_icon( 'star', $size ) . '</i>';
		}
	}
	return $out . '</span>';
}

/**
 * The back run "rev": in from the left above the reviews, to the front
 * card's bow. Only when the section is drawn.
 *
 * @param array $runs Runs.
 * @return array
 */
function yf_rb_reviews_runs( $runs ) {
	if ( is_front_page() && yf_rb_reviews() ) {
		$runs['rev'] = array( 'notch' => 'start' );
	}
	return $runs;
}
add_filter( 'yf_rb_runs', 'yf_rb_reviews_runs' );

/**
 * The deck's words for its script.
 */
function yf_rb_reviews_script_data() {
	if ( ! wp_script_is( 'yf-rb-reviews', 'enqueued' ) ) {
		return;
	}
	wp_localize_script(
		'yf-rb-reviews',
		'yfRbReviews',
		array(
			/* translators: 1: number of the review shown, 2: how many */
			'of' => __( 'Review %1$s of %2$s', 'yalla-flora' ),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yf_rb_reviews_script_data', 35 );
