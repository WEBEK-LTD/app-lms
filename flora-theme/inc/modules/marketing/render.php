<?php
/**
 * Marketing pieces other modules and page builders render: the flash sale
 * band (shortcode [yf_flash_sale]), the offer banner ([yf_offer_banner]) and
 * the cart progress band (free gift, free delivery, next saving).
 *
 * The sections module wraps yf_marketing_flash_band() and
 * yf_marketing_offer_banner() as Yalla Editor and Elementor widgets.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The flash sale band: heading, countdown, seal and a grid of its products.
 *
 * @param array $args {
 *     @type string $id       Campaign id ('' = the first live campaign).
 *     @type string $heading  Heading override ("{accent}" braces for the italic word).
 *     @type string $text     Text override.
 *     @type string $eyebrow  Eyebrow override.
 *     @type int    $limit    Products shown (0 = none, band only).
 *     @type int    $columns  Grid columns on desktop.
 *     @type string $style    wine | blush | paper | moss ('' = the campaign's).
 *     @type bool   $upcoming Also show a campaign opening within a week ("Opens in").
 * }
 * @return string HTML ('' when there is nothing to show).
 */
function yf_marketing_flash_band( $args = array() ) {
	$args = wp_parse_args(
		(array) $args,
		array(
			'id'       => '',
			'heading'  => '',
			'text'     => '',
			'eyebrow'  => '',
			'limit'    => 8,
			'columns'  => 4,
			'style'    => '',
			'upcoming' => true,
		)
	);
	$pick = null;
	$mode = 'live';
	foreach ( yf_flash_campaigns() as $id => $c ) {
		if ( '' !== (string) $args['id'] && (string) $args['id'] !== (string) $id ) {
			continue;
		}
		if ( 'live' === $c['status'] ) {
			$pick = $c;
			$mode = 'live';
			break;
		}
		if ( ! $pick && $args['upcoming'] && 'scheduled' === $c['status'] && $c['start_ts'] - time() < WEEK_IN_SECONDS ) {
			$pick = $c;
			$mode = 'soon';
		}
	}
	if ( ! $pick ) {
		return '';
	}
	$ids = 'live' === $mode && (int) $args['limit'] > 0 ? array_slice( yf_flash_sale_products( $pick['id'] ), 0, (int) $args['limit'] ) : array();
	return yf_get_part(
		'marketing/flash-band',
		array(
			'campaign' => $pick,
			'mode'     => $mode,
			'products' => $ids,
			'heading'  => '' !== trim( (string) $args['heading'] ) ? (string) $args['heading'] : yf_marketing_t( $pick['band_heading'], yf_marketing_t( $pick['name'], __( 'The {flash} sale', 'yalla-flora' ) ) ),
			'text'     => '' !== trim( (string) $args['text'] ) ? (string) $args['text'] : yf_pick( $pick['band_text'] ),
			'eyebrow'  => '' !== trim( (string) $args['eyebrow'] ) ? (string) $args['eyebrow'] : ( 'soon' === $mode ? __( 'Opening soon', 'yalla-flora' ) : __( 'Flash sale', 'yalla-flora' ) ),
			'columns'  => max( 2, min( 5, (int) $args['columns'] ) ),
			'style'    => in_array( $args['style'], array( 'wine', 'blush', 'paper', 'moss' ), true ) ? $args['style'] : $pick['band_style'],
		)
	);
}

/**
 * Shortcode [yf_flash_sale id="" limit="8" columns="4" style=""].
 *
 * @param array $atts Attributes.
 * @return string
 */
function yf_marketing_flash_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'id'      => '',
			'limit'   => 8,
			'columns' => 4,
			'style'   => '',
			'heading' => '',
			'text'    => '',
		),
		$atts,
		'yf_flash_sale'
	);
	$atts['id'] = sanitize_key( $atts['id'] );
	return yf_marketing_flash_band( $atts );
}
add_shortcode( 'yf_flash_sale', 'yf_marketing_flash_shortcode' );

/**
 * The visual "seal" text of an offer ("−15%", "Free").
 *
 * @param array $o Offer (normalised).
 * @return string
 */
function yf_marketing_offer_seal_text( array $o ) {
	switch ( $o['kind'] ) {
		case 'bundle':
		case 'first':
			return $o['amount'] > 0 ? yf_marketing_discount_text( $o['discount'], $o['amount'] ) : '';
		case 'bxgy':
			return $o['get_pct'] >= 100 ? _x( 'Free', 'a gift', 'yalla-flora' ) : yf_marketing_discount_text( 'percent', $o['get_pct'] );
		case 'tiers':
			$max = 0;
			foreach ( $o['tiers'] as $t ) {
				$max = max( $max, $t['pct'] );
			}
			return $max > 0 ? yf_marketing_discount_text( 'percent', $max ) : '';
		case 'spend':
			$last = $o['steps'] ? end( $o['steps'] ) : null;
			return $last ? yf_marketing_discount_text( $last['type'], $last['amount'] ) : '';
		case 'freeship':
			return __( 'Free', 'yalla-flora' );
		case 'coupons':
			$t = $o['coupons'] ? yf_offers_coupon( $o['coupons'][0] ) : null;
			return $t ? $t['big'] : '';
	}
	return '';
}

/**
 * An offer banner: eyebrow, label, short text, seal, countdown, button.
 *
 * @param array $args {
 *     @type string $id      Offer id ('' = the first live offer of $kind shown as banner).
 *     @type string $kind    Kind filter when no id.
 *     @type string $heading Heading override.
 *     @type string $text    Text override.
 *     @type string $button  Button label ('' = none in the cart, "Shop the offer" elsewhere).
 *     @type string $url     Button link ('' = the shop).
 *     @type string $style   blush | wine | paper | moss.
 *     @type string $context section | cart | product.
 * }
 * @return string HTML.
 */
function yf_marketing_offer_banner( $args = array() ) {
	$args = wp_parse_args(
		(array) $args,
		array(
			'id'      => '',
			'kind'    => '',
			'heading' => '',
			'text'    => '',
			'button'  => '',
			'url'     => '',
			'style'   => 'blush',
			'context' => 'section',
		)
	);
	$offer = null;
	foreach ( yf_offers_live( $args['kind'] ? array( $args['kind'] ) : array() ) as $id => $o ) {
		if ( '' !== (string) $args['id'] ) {
			if ( (string) $args['id'] === (string) $id ) {
				$offer = $o;
				break;
			}
			continue;
		}
		if ( in_array( 'banner', $o['show'], true ) ) {
			$offer = $o;
			break;
		}
	}
	if ( ! $offer ) {
		return '';
	}
	$kinds  = yf_offer_kinds();
	$url    = '' !== $args['url'] ? $args['url'] : ( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) );
	$button = '' !== $args['button'] ? $args['button'] : ( 'cart' === $args['context'] ? '' : __( 'Shop the offer', 'yalla-flora' ) );
	return yf_get_part(
		'marketing/offer-banner',
		array(
			'offer'   => $offer,
			'eyebrow' => $kinds[ $offer['kind'] ][0] ?? '',
			'heading' => '' !== $args['heading'] ? $args['heading'] : yf_offer_label( $offer ),
			'text'    => '' !== $args['text'] ? $args['text'] : yf_offer_summary( $offer ),
			'seal'    => yf_marketing_offer_seal_text( $offer ),
			'end'     => yf_marketing_ts( $offer['end'] ),
			'button'  => $button,
			'url'     => $url,
			'style'   => in_array( $args['style'], array( 'blush', 'wine', 'paper', 'moss' ), true ) ? $args['style'] : 'blush',
			'context' => $args['context'],
		)
	);
}

/**
 * Shortcode [yf_offer_banner id="" kind="" style="blush" button="" url=""].
 *
 * @param array $atts Attributes.
 * @return string
 */
function yf_marketing_offer_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'id'     => '',
			'kind'   => '',
			'style'  => 'blush',
			'button' => '',
			'url'    => '',
		),
		$atts,
		'yf_offer_banner'
	);
	$atts['id']   = sanitize_key( $atts['id'] );
	$atts['kind'] = sanitize_key( $atts['kind'] );
	$atts['url']  = esc_url_raw( $atts['url'] );
	return yf_marketing_offer_banner( $atts );
}
add_shortcode( 'yf_offer_banner', 'yf_marketing_offer_shortcode' );

/**
 * The cart's progress entries: the nearest goals first, reached gifts after.
 *
 * @return array<int,array>
 */
function yf_marketing_progress_items() {
	$lines = yf_marketing_cart_lines();
	if ( ! $lines ) {
		return array();
	}
	$items = array_merge( yf_gifts_progress( $lines ), yf_offers_progress( $lines ) );
	usort(
		$items,
		function ( $a, $b ) {
			if ( $a['done'] !== $b['done'] ) {
				return $a['done'] ? 1 : -1;
			}
			return $a['need'] <=> $b['need'];
		}
	);
	return $items;
}

/**
 * Prints the progress band.
 *
 * @param string $context cart | mini.
 */
function yf_marketing_progress( $context = 'cart' ) {
	$items = yf_marketing_progress_items();
	if ( ! $items ) {
		return;
	}
	$open = array_values(
		array_filter(
			$items,
			function ( $i ) {
				return ! $i['done'];
			}
		)
	);
	$done = array_values(
		array_filter(
			$items,
			function ( $i ) {
				return $i['done'];
			}
		)
	);
	$show = array_merge( array_slice( $open, 0, 'mini' === $context ? 1 : 2 ), array_slice( $done, 0, 'mini' === $context ? 1 : 3 ) );
	yf_part(
		'marketing/progress',
		array(
			'items'   => $show,
			'context' => $context,
		)
	);
}

/**
 * Cart page: progress before the totals.
 */
function yf_marketing_progress_cart() {
	if ( yf_on( 'marketing.progress_cart' ) ) {
		yf_marketing_progress( 'cart' );
	}
}
add_action( 'yf_cart_before_totals', 'yf_marketing_progress_cart', 10 );

/**
 * Mini cart: progress above its footer.
 */
function yf_marketing_progress_mini() {
	if ( yf_on( 'marketing.progress_mini' ) ) {
		yf_marketing_progress( 'mini' );
	}
}
add_action( 'yf_mini_cart_before_footer', 'yf_marketing_progress_mini', 10 );
