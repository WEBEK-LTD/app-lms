<?php
/**
 * Ruban: best sellers (docs/RUBAN.md §6.13). Numbers 1–3 stand on hatbox
 * pedestals, 4–9 follow as a ranked list. The ranking is WooCommerce's
 * total_sales (ties by menu order); a shop with no sales yet falls back to
 * the order of its "best sellers" category.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The ranked best sellers.
 *
 * @param int $n How many.
 * @return array{items:array<int,array>,count:int,by:string}
 */
function yf_rb_best( $n = 9 ) {
	if ( ! yf_wc() || ! function_exists( 'yf_rb_shop_index' ) ) {
		return array(
			'items' => array(),
			'count' => 0,
			'by'    => '',
		);
	}
	$ix   = yf_rb_shop_index( '' );
	$ids  = $ix['ids'];
	$sold = array_filter(
		$ids,
		static function ( $id ) use ( $ix ) {
			return ( $ix['sales'][ $id ] ?? 0 ) > 0;
		}
	);
	// Sold products first, by sales (ties by menu order)…
	$list = array_values( $sold );
	usort(
		$list,
		static function ( $x, $y ) use ( $ix ) {
			$s = ( $ix['sales'][ $y ] ?? 0 ) <=> ( $ix['sales'][ $x ] ?? 0 );
			return $s ? $s : ( ( $ix['menu'][ $x ] ?? 0 ) <=> ( $ix['menu'][ $y ] ?? 0 ) );
		}
	);
	// The podium's source (Design › Ruban): sales then the category (auto), sales only, or the category only.
	$src = (string) yf_opt( 'ruban.podium', 'auto' );
	if ( 'category' === $src ) {
		$list = array();
	}
	$by = $list ? 'sales' : 'category';
	// …then the "best sellers" category, in its own order.
	$cat = 'sales' === $src && $list ? array() : array_values( array_diff( array_intersect( $ids, $ix['best'] ), $list ) );
	usort(
		$cat,
		static function ( $x, $y ) use ( $ix ) {
			return ( $ix['menu'][ $x ] ?? 0 ) <=> ( $ix['menu'][ $y ] ?? 0 );
		}
	);
	$list = array_merge( $list, $cat );
	$items = array();
	foreach ( array_slice( $list, 0, (int) $n ) as $id ) {
		$name = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $id, 'title' ) : '';
		$items[] = array(
			'id'   => (int) $id,
			'name' => wp_strip_all_tags( html_entity_decode( '' !== $name ? $name : get_the_title( $id ), ENT_QUOTES, 'UTF-8' ) ),
			'url'  => (string) get_permalink( $id ),
			'rb'   => yf_rb_product_extra( $id ),
		);
	}
	$count = $ix['best'] ? count( $ix['best'] ) : count( $sold );
	return array(
		'items' => $items,
		'count' => (int) $count,
		'by'    => $by,
	);
}
