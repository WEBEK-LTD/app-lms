<?php
/**
 * Ruban: the flash band and the offers (docs/RUBAN.md §6.11–6.12). Every
 * word and number comes from Marketing: the live flash campaign (name,
 * badge, heading, text, products, end) and the live offers shown as a
 * block or a banner. Without them the section stays out.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The live flash sale for the band, or null.
 *
 * @return array|null {id, name, badge, heading, text, end, products[]}
 */
function yf_rb_flash_sale() {
	if ( ! yf_wc() || ! function_exists( 'yf_flash_state' ) ) {
		return null;
	}
	$state = yf_flash_state();
	if ( empty( $state['active'] ) ) {
		return null;
	}
	$c   = reset( $state['active'] );
	$id  = (string) key( $state['active'] );
	$ids = function_exists( 'yf_flash_sale_products' ) ? array_map( 'intval', (array) yf_flash_sale_products( $id ) ) : array();
	$end = function_exists( 'yf_marketing_ts' ) ? (int) yf_marketing_ts( $c['end'] ) : 0;
	$off = function_exists( 'yf_marketing_discount_text' ) ? (string) yf_marketing_discount_text( $c['discount'], $c['amount'] ) : '';
	$bdg = trim( (string) yf_pick( (array) $c['badge'] ) );
	return array(
		'id'       => $id,
		'name'     => trim( (string) yf_pick( (array) $c['name'] ) ),
		'badge'    => '' !== $bdg ? $bdg : $off,
		'heading'  => trim( (string) yf_pick( (array) $c['band_heading'] ) ),
		'text'     => trim( (string) yf_pick( (array) $c['band_text'] ) ),
		'end'      => $end > time() ? $end : 0,
		'products' => array_values(
			array_filter(
				$ids,
				static function ( $pid ) {
					$p = wc_get_product( $pid );
					return $p && $p->is_visible();
				}
			)
		),
	);
}

/**
 * The live offers shown as a block or a banner, the shop-wide ones first,
 * four at most.
 *
 * @return array[] {kind, title, text, code, icon}
 */
function yf_rb_offers() {
	if ( ! yf_wc() || ! function_exists( 'yf_offers_live' ) ) {
		return array();
	}
	$icons = array(
		'freeship' => 'local_shipping',
		'spend'    => 'wallet',
		'first'    => 'celebration',
		'coupons'  => 'redeem',
		'bundle'   => 'inventory_2',
		'bxgy'     => 'workspace_premium',
		'tiers'    => 'inventory_2',
	);
	$all = array();
	foreach ( yf_offers_live() as $o ) {
		if ( ! array_intersect( (array) $o['show'], array( 'block', 'banner' ) ) ) {
			continue;
		}
		$code = '';
		if ( 'coupons' === $o['kind'] && function_exists( 'yf_offers_coupon' ) ) {
			foreach ( (array) $o['coupons'] as $cid ) {
				$t = yf_offers_coupon( (int) $cid );
				if ( $t ) {
					$code = (string) $t['code'];
					break;
				}
			}
			if ( '' === $code ) {
				continue; // A showcase with no valid code shows nothing.
			}
		}
		$text  = trim( (string) yf_pick( (array) $o['text'] ) );
		$all[] = array(
			'kind'  => (string) $o['kind'],
			'wide'  => 'all' === ( $o['target'] ?? 'all' ),
			'title' => function_exists( 'yf_offer_label' ) ? (string) yf_offer_label( $o ) : '',
			'text'  => '' !== $text ? $text : ( function_exists( 'yf_offer_summary' ) ? (string) yf_offer_summary( $o ) : '' ),
			'code'  => strtoupper( $code ),
			'icon'  => $icons[ $o['kind'] ] ?? 'redeem',
		);
	}
	usort(
		$all,
		static function ( $a, $b ) {
			return (int) $b['wide'] <=> (int) $a['wide'];
		}
	);
	return array_slice( $all, 0, 4 );
}

/**
 * What the section shows: the sale (with its band), else the strongest
 * offer on the band; and the offers. Null when there is nothing.
 *
 * @return array|null {sale, band[], offers[]}
 */
function yf_rb_flash_data() {
	// Cached per band setting: two flash sections on one page may set it differently.
	static $memo = array();
	$band_opt    = (string) yf_opt( 'ruban.flash_band', 'offer' );
	if ( isset( $memo[ $band_opt ] ) ) {
		return $memo[ $band_opt ] ? $memo[ $band_opt ] : null;
	}
	$cache = &$memo[ $band_opt ];
	$sale   = yf_rb_flash_sale();
	$offers = yf_rb_offers();
	$band   = array();
	if ( $sale ) {
		$n    = count( $sale['products'] );
		$band = array_filter(
			array(
				$sale['name'],
				$sale['badge'],
				/* translators: %s: number of designs in the sale */
				$n ? sprintf( _n( '%s design', '%s designs', $n, 'yalla-flora' ), yf_num( $n ) ) : '',
				/* translators: %s: end of the sale, like "Sun 27 Dec, 23:00" */
				$sale['end'] ? sprintf( __( 'ends %s', 'yalla-flora' ), wp_date( __( 'D j M, H:i', 'yalla-flora' ), $sale['end'] ) ) : '',
			)
		);
	} elseif ( $offers && 'none' !== $band_opt ) {
		// No sale: the first shop-wide offer runs on the band (Design › Ruban can leave it off).
		$band = array_filter( array( $offers[0]['title'], $offers[0]['text'] ) );
	}
	if ( ! $sale && ! $offers ) {
		$cache = false;
		return null;
	}
	$cache = array(
		'sale'   => $sale,
		'band'   => array_values( $band ),
		'offers' => $offers,
	);
	return $cache;
}

/**
 * A berry rosette carrying a badge (docs/art-direction/ruban/source:
 * rosette()). 16 petals, a ribboned centre, two tails.
 *
 * @param string $text Badge ("−15%").
 * @return string Safe SVG.
 */
function yf_rb_rosette( $text ) {
	static $n = 0;
	++$n;
	$id     = 'rb-ros-' . $n;
	$petals = '';
	for ( $i = 0; $i < 16; $i++ ) {
		$a       = $i / 16 * M_PI * 2;
		$petals .= '<circle cx="' . round( 37 + cos( $a ) * 26, 2 ) . '" cy="' . round( 37 + sin( $a ) * 26, 2 ) . '" r="9" fill="#C42A66"/>';
	}
	return '<svg class="rb-ros" viewBox="0 0 74 96" width="74" height="96" aria-hidden="true" focusable="false"><defs><linearGradient id="' . esc_attr( $id ) . '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D83A72"/><stop offset="1" stop-color="#8E1647"/></linearGradient></defs>'
		. '<path d="M24 48 L14 92 L24 84 L32 94 L38 52Z" fill="#9C1A50"/><path d="M50 48 L60 92 L50 84 L42 94 L36 52Z" fill="#B4235F"/>'
		. $petals . '<circle cx="37" cy="37" r="27" fill="url(#' . esc_attr( $id ) . ')"/><circle cx="37" cy="37" r="22" fill="none" stroke="rgba(255,255,255,.5)" stroke-dasharray="2 3"/>'
		. '<text x="37" y="43" text-anchor="middle" font-family="Instrument Sans, Almarai, sans-serif" font-weight="700" font-size="' . ( mb_strlen( $text ) > 4 ? 13 : 16 ) . '" fill="#fff">' . esc_html( $text ) . '</text></svg>';
}

/**
 * A product of the sale as a send-answer item for yf_rb_card_html().
 *
 * @param int $id Product id.
 * @return array
 */
function yf_rb_flash_item( $id ) {
	$name = function_exists( 'yf_tr_post' ) ? (string) yf_tr_post( $id, 'title' ) : '';
	return array(
		'id'       => (int) $id,
		'name'     => html_entity_decode( '' !== $name ? $name : get_the_title( $id ), ENT_QUOTES, 'UTF-8' ),
		'url'      => (string) get_permalink( $id ),
		'earliest' => null,
	);
}
