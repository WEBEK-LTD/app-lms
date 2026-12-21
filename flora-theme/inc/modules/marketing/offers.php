<?php
/**
 * Offers: "Better together" bundles, buy X get Y, quantity tiers, spend &
 * save, free delivery over an amount, first-order discount and a showcase
 * of WooCommerce coupons.
 *
 * Cart discounts are negative fees with clear labels, computed from the cart
 * (already in the visitor's currency) and marked with 'yf_currency' so the
 * currency module does not convert them again. Together they never take more than
 * Settings › "Max discount" percent of the cart (coupons included), and with
 * "Combine offers" off only the largest one applies.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Offer kinds: key => [title, description, icon].
 *
 * @return array<string,array{0:string,1:string,2:string}>
 */
function yf_offer_kinds() {
	return array(
		'bundle'   => array( __( 'Better together', 'yalla-flora' ), __( 'A bouquet with one to three extras, cheaper as a set.', 'yalla-flora' ), 'layers' ),
		'bxgy'     => array( __( 'Buy X, get Y', 'yalla-flora' ), __( 'Buy two bouquets, the third is free — or a vase at half price.', 'yalla-flora' ), 'repeat' ),
		'tiers'    => array( __( 'Quantity tiers', 'yalla-flora' ), __( 'Less per stem as the order grows: 2+ −10%, 3+ −15%.', 'yalla-flora' ), 'list-ordered' ),
		'spend'    => array( __( 'Spend & save', 'yalla-flora' ), __( 'Money off once the basket passes an amount.', 'yalla-flora' ), 'wallet' ),
		'freeship' => array( __( 'Free delivery', 'yalla-flora' ), __( 'Delivery costs nothing over an amount.', 'yalla-flora' ), 'package' ),
		'first'    => array( __( 'First order', 'yalla-flora' ), __( 'A welcome discount for a client’s first order.', 'yalla-flora' ), 'sparkles' ),
		'coupons'  => array( __( 'Coupon showcase', 'yalla-flora' ), __( 'Show WooCommerce coupons as tickets with a copy button.', 'yalla-flora' ), 'ticket' ),
	);
}

/**
 * An offer with every key.
 *
 * @param array $o Stored offer.
 * @return array
 */
function yf_offer_normalize( array $o ) {
	$o = wp_parse_args(
		$o,
		array(
			'id'           => '',
			'kind'         => 'bundle',
			'enabled'      => false,
			'title'        => '',
			'label'        => array(),
			'text'         => array(),
			'start'        => '',
			'end'          => '',
			'target'       => 'all',
			'products'     => array(),
			'cats'         => array(),
			'show'         => array( 'block' ),
			'items'        => array(),
			'discount'     => 'percent',
			'amount'       => 10,
			'buy_qty'      => 2,
			'get_qty'      => 1,
			'get'          => 'same',
			'get_products' => array(),
			'get_pct'      => 100,
			'tiers'        => array(),
			'steps'        => array(),
			'min_subtotal' => 0,
			'coupons'      => array(),
		)
	);
	$o['kind']         = array_key_exists( $o['kind'], yf_offer_kinds() ) ? $o['kind'] : 'bundle';
	$o['items']        = array_slice( array_values( array_filter( array_map( 'absint', (array) $o['items'] ) ) ), 0, 3 );
	$o['get_products'] = array_values( array_filter( array_map( 'absint', (array) $o['get_products'] ) ) );
	$o['coupons']      = array_values( array_filter( array_map( 'absint', (array) $o['coupons'] ) ) );
	$o['show']         = array_values( array_intersect( (array) $o['show'], array( 'badge', 'block', 'banner' ) ) );
	$o['amount']       = max( 0, (float) $o['amount'] );
	$o['buy_qty']      = max( 1, (int) $o['buy_qty'] );
	$o['get_qty']      = max( 1, (int) $o['get_qty'] );
	$o['get_pct']      = min( 100, max( 1, (float) $o['get_pct'] ) );
	$o['min_subtotal'] = max( 0, (float) $o['min_subtotal'] );
	if ( 'percent' === $o['discount'] ) {
		$o['amount'] = min( 100, $o['amount'] );
	}
	$tiers = array();
	foreach ( (array) $o['tiers'] as $t ) {
		$q = (int) ( $t['qty'] ?? 0 );
		$p = (float) ( $t['pct'] ?? 0 );
		if ( $q >= 2 && $p > 0 && $p < 100 ) {
			$tiers[ $q ] = array(
				'qty' => $q,
				'pct' => $p,
			);
		}
	}
	ksort( $tiers );
	$o['tiers'] = array_values( $tiers );
	$steps      = array();
	foreach ( (array) $o['steps'] as $s ) {
		$min = (float) ( $s['min'] ?? 0 );
		$amt = (float) ( $s['amount'] ?? 0 );
		if ( $min > 0 && $amt > 0 ) {
			$steps[] = array(
				'min'    => $min,
				'type'   => 'fixed' === ( $s['type'] ?? '' ) ? 'fixed' : 'percent',
				'amount' => 'fixed' === ( $s['type'] ?? '' ) ? $amt : min( 100, $amt ),
			);
		}
	}
	usort(
		$steps,
		function ( $a, $b ) {
			return $a['min'] <=> $b['min'];
		}
	);
	$o['steps'] = $steps;
	return $o;
}

/**
 * Live offers, normalised.
 *
 * @param string|string[] $kinds Kinds (empty: all).
 * @return array<string,array>
 */
function yf_offers_live( $kinds = array() ) {
	$out = array();
	foreach ( yf_marketing_live_items( 'offers', $kinds ) as $id => $o ) {
		$out[ $id ] = yf_offer_normalize( $o );
	}
	return $out;
}

/**
 * An offer's visitor label, with a sensible default per kind.
 *
 * @param array $o Offer.
 * @return string
 */
function yf_offer_label( array $o ) {
	$kinds = yf_offer_kinds();
	return yf_marketing_t( $o['label'], $kinds[ $o['kind'] ][0] ?? __( 'Offer', 'yalla-flora' ) );
}

/**
 * A short line describing what an offer gives (for badges, banners, tags).
 *
 * @param array $o Offer.
 * @return string Plain text.
 */
function yf_offer_summary( array $o ) {
	$text = yf_pick( $o['text'] );
	if ( '' !== trim( $text ) ) {
		return $text;
	}
	switch ( $o['kind'] ) {
		case 'bundle':
			/* translators: %s: discount, e.g. −10% */
			return $o['amount'] > 0 ? sprintf( __( 'Together for %s less', 'yalla-flora' ), yf_marketing_unsign( yf_marketing_discount_text( $o['discount'], $o['amount'] ) ) ) : __( 'Often chosen together', 'yalla-flora' );
		case 'bxgy':
			if ( $o['get_pct'] >= 100 ) {
				/* translators: 1: units bought, 2: units free */
				return sprintf( __( 'Buy %1$d, get %2$d free', 'yalla-flora' ), $o['buy_qty'], $o['get_qty'] );
			}
			/* translators: 1: units bought, 2: units discounted, 3: percent */
			return sprintf( __( 'Buy %1$d, get %2$d at −%3$s%%', 'yalla-flora' ), $o['buy_qty'], $o['get_qty'], yf_num( $o['get_pct'] ) );
		case 'tiers':
			if ( $o['tiers'] ) {
				$t = $o['tiers'][0];
				/* translators: 1: quantity, 2: percent */
				return sprintf( __( 'From %1$d: −%2$s%% each', 'yalla-flora' ), $t['qty'], yf_num( $t['pct'] ) );
			}
			return '';
		case 'spend':
			if ( $o['steps'] ) {
				$s = $o['steps'][0];
				/* translators: 1: discount, 2: minimum amount */
				return sprintf( __( 'Save %1$s over %2$s', 'yalla-flora' ), yf_marketing_unsign( yf_marketing_discount_text( $s['type'], $s['amount'] ) ), yf_marketing_plain( yf_marketing_money( $s['min'] ) ) );
			}
			return '';
		case 'freeship':
			/* translators: %s: minimum amount */
			return $o['min_subtotal'] > 0 ? sprintf( __( 'Free delivery over %s', 'yalla-flora' ), yf_marketing_plain( yf_marketing_money( $o['min_subtotal'] ) ) ) : __( 'Free delivery', 'yalla-flora' );
		case 'first':
			/* translators: %s: discount */
			return sprintf( __( 'First order? %s off', 'yalla-flora' ), yf_marketing_unsign( yf_marketing_discount_text( $o['discount'], $o['amount'] ) ) );
	}
	return '';
}

/* ---------------------------------------------------------- first order */

/**
 * Is this the shopper's first order (signed in with no orders, or a guest
 * whose checkout email has none)?
 *
 * @return bool
 */
function yf_offers_is_first_order() {
	static $cache = array();
	$uid   = get_current_user_id();
	$email = ( ! $uid && function_exists( 'WC' ) && WC()->customer ) ? (string) WC()->customer->get_billing_email() : '';
	$key   = $uid . '|' . strtolower( $email );
	if ( isset( $cache[ $key ] ) ) {
		return $cache[ $key ];
	}
	if ( $uid ) {
		$found = wc_get_orders(
			array(
				'customer_id' => $uid,
				'status'      => wc_get_is_paid_statuses(),
				'limit'       => 1,
				'return'      => 'ids',
			)
		);
	} elseif ( is_email( $email ) ) {
		$found = wc_get_orders(
			array(
				'billing_email' => $email,
				'status'        => wc_get_is_paid_statuses(),
				'limit'         => 1,
				'return'        => 'ids',
			)
		);
	} else {
		$cache[ $key ] = false; // A guest: known once the checkout has an email.
		return false;
	}
	$cache[ $key ] = empty( $found );
	return $cache[ $key ];
}

/**
 * Could the visitor still get a first-order discount (for showing the offer)?
 *
 * @return bool
 */
function yf_offers_may_be_first() {
	return ! is_user_logged_in() || yf_offers_is_first_order();
}

/* ------------------------------------------------------ cart discounts */

/**
 * The discounts the cart earns, before the cap.
 *
 * @param WC_Cart $cart Cart.
 * @return array<int,array{id:string,label:string,amount:float}> Amounts in the visitor's currency.
 */
function yf_offers_discounts( $cart ) {
	$lines = yf_marketing_cart_lines( $cart );
	$out   = array();
	if ( ! $lines ) {
		return $out;
	}
	$used = array();
	foreach ( yf_offers_live() as $id => $o ) {
		$amount = 0.0;
		$label  = yf_offer_label( $o );
		switch ( $o['kind'] ) {
			case 'bundle':
				if ( $o['amount'] <= 0 || ! $o['items'] ) {
					break;
				}
				$by = array();
				foreach ( $lines as $l ) {
					$by[ $l['pid'] ] = $l;
					if ( $l['vid'] ) {
						$by[ $l['vid'] ] = $l;
					}
				}
				foreach ( $lines as $l ) {
					if ( $l['addon'] || isset( $used[ $l['key'] ] ) || ! yf_marketing_targets( $o, $l['product'] ) ) {
						continue;
					}
					$set   = array( $l );
					$total = $l['unit'];
					foreach ( $o['items'] as $iid ) {
						if ( ! isset( $by[ $iid ] ) || isset( $used[ $by[ $iid ]['key'] ] ) || $by[ $iid ]['key'] === $l['key'] ) {
							continue 2;
						}
						$set[]  = $by[ $iid ];
						$total += $by[ $iid ]['unit'];
					}
					$amount += 'fixed' === $o['discount'] ? min( yf_marketing_from_base( $o['amount'] ), $total ) : $total * $o['amount'] / 100;
					foreach ( $set as $s ) {
						$used[ $s['key'] ] = true;
					}
				}
				break;

			case 'bxgy':
				$buy = array();
				$get = array();
				foreach ( $lines as $l ) {
					$is_get = 'other' === $o['get'] && ( in_array( $l['pid'], $o['get_products'], true ) || in_array( $l['vid'], $o['get_products'], true ) );
					if ( $is_get ) {
						for ( $i = 0; $i < $l['qty']; $i++ ) {
							$get[] = $l['unit'];
						}
					} elseif ( yf_marketing_targets( $o, $l['product'] ) ) {
						for ( $i = 0; $i < $l['qty']; $i++ ) {
							$buy[] = $l['unit'];
						}
					}
				}
				if ( 'same' === $o['get'] ) {
					rsort( $buy );
					$sets = (int) floor( count( $buy ) / ( $o['buy_qty'] + $o['get_qty'] ) );
					$free = array_slice( array_reverse( $buy ), 0, $sets * $o['get_qty'] );
				} else {
					sort( $get );
					$sets = (int) floor( count( $buy ) / $o['buy_qty'] );
					$free = array_slice( $get, 0, $sets * $o['get_qty'] );
				}
				$amount = array_sum( $free ) * $o['get_pct'] / 100;
				break;

			case 'tiers':
				if ( ! $o['tiers'] ) {
					break;
				}
				$groups = array();
				foreach ( $lines as $l ) {
					if ( yf_marketing_targets( $o, $l['product'] ) ) {
						$groups[ $l['pid'] ]['qty']   = ( $groups[ $l['pid'] ]['qty'] ?? 0 ) + $l['qty'];
						$groups[ $l['pid'] ]['total'] = ( $groups[ $l['pid'] ]['total'] ?? 0 ) + $l['total'];
					}
				}
				$best_pct = 0;
				foreach ( $groups as $g ) {
					$pct = 0;
					foreach ( $o['tiers'] as $t ) {
						if ( $g['qty'] >= $t['qty'] ) {
							$pct = $t['pct'];
						}
					}
					$amount  += $g['total'] * $pct / 100;
					$best_pct = max( $best_pct, $pct );
				}
				if ( $best_pct > 0 ) {
					/* translators: 1: offer label, 2: percent */
					$label = sprintf( __( '%1$s (−%2$s%%)', 'yalla-flora' ), $label, yf_num( $best_pct ) );
				}
				break;

			case 'spend':
				$scope = yf_marketing_cart_scope( $o, $lines );
				$step  = null;
				foreach ( $o['steps'] as $s ) {
					if ( $scope['total'] + 0.004 >= yf_marketing_from_base( $s['min'] ) ) {
						$step = $s;
					}
				}
				if ( $step ) {
					$amount = 'fixed' === $step['type'] ? min( yf_marketing_from_base( $step['amount'] ), $scope['total'] ) : $scope['total'] * $step['amount'] / 100;
				}
				break;

			case 'first':
				if ( $o['amount'] > 0 && yf_offers_is_first_order() ) {
					$scope = yf_marketing_cart_scope( $o, $lines );
					if ( $scope['total'] > 0 && $scope['total'] + 0.004 >= yf_marketing_from_base( $o['min_subtotal'] ) ) {
						$amount = 'fixed' === $o['discount'] ? min( yf_marketing_from_base( $o['amount'] ), $scope['total'] ) : $scope['total'] * $o['amount'] / 100;
					}
				}
				break;
		}
		if ( $amount > 0.004 ) {
			$out[] = array(
				'id'     => (string) $id,
				'label'  => $label,
				'amount' => $amount,
			);
		}
	}
	/**
	 * The offer discounts of a cart before the cap (amounts in the visitor's currency).
	 *
	 * @param array   $out  Discounts.
	 * @param WC_Cart $cart Cart.
	 */
	return (array) apply_filters( 'yf_offers_discounts', $out, $cart );
}

/**
 * The discounts after "combine" and the max-discount cap.
 *
 * @param WC_Cart $cart Cart.
 * @return array<int,array{id:string,label:string,amount:float}>
 */
function yf_offers_applied( $cart ) {
	$list = yf_offers_discounts( $cart );
	if ( ! $list ) {
		return array();
	}
	usort(
		$list,
		function ( $a, $b ) {
			return $b['amount'] <=> $a['amount'];
		}
	);
	if ( ! yf_on( 'marketing.combine' ) ) {
		$list = array( $list[0] );
	}
	$subtotal = yf_marketing_cart_scope( null )['total'];
	$max_pct  = (float) yf_opt( 'marketing.max_discount', 35 );
	$room     = $max_pct > 0 ? $subtotal * min( 100, $max_pct ) / 100 : $subtotal;
	$room    -= (float) $cart->get_discount_total() + ( $cart->display_prices_including_tax() ? (float) $cart->get_discount_tax() : 0 );
	$out      = array();
	foreach ( $list as $d ) {
		if ( $room <= 0.004 ) {
			break;
		}
		$d['amount'] = min( $d['amount'], $room );
		$room       -= $d['amount'];
		$out[]       = $d;
	}
	return $out;
}

/**
 * Adds the offer discounts as negative fees (in the cart's currency, marked).
 *
 * @param WC_Cart $cart Cart.
 */
function yf_offers_fees( $cart ) {
	if ( ! $cart instanceof WC_Cart || ( is_admin() && ! wp_doing_ajax() ) ) {
		return;
	}
	$names = array();
	foreach ( yf_offers_applied( $cart ) as $d ) {
		$name = $d['label'];
		$n    = 2;
		while ( isset( $names[ sanitize_title( $name ) ] ) ) {
			$name = $d['label'] . ' (' . $n++ . ')';
		}
		$names[ sanitize_title( $name ) ] = true;
		// The amount comes from cart totals, so it is already in the cart's currency:
		// say so, and the currency module leaves it as it is.
		$cart->fees_api()->add_fee(
			array(
				'name'        => $name,
				'amount'      => -1 * yf_marketing_round( $d['amount'] ),
				'taxable'     => false,
				'yf_currency' => function_exists( 'yf_currency' ) ? yf_currency() : '',
			)
		);
	}
}
add_action( 'woocommerce_cart_calculate_fees', 'yf_offers_fees', 20 );

/* -------------------------------------------------------- free delivery */

/**
 * The free-delivery offer the cart reaches, if any.
 *
 * @return array|null
 */
function yf_offers_free_delivery() {
	$lines = yf_marketing_cart_lines();
	if ( ! $lines ) {
		return null;
	}
	foreach ( yf_offers_live( 'freeship' ) as $o ) {
		$scope = yf_marketing_cart_scope( $o, $lines );
		if ( $scope['qty'] > 0 && $scope['total'] + 0.004 >= yf_marketing_from_base( $o['min_subtotal'] ) ) {
			return $o;
		}
	}
	return null;
}

/**
 * Lets WooCommerce's shipping cache know when free delivery applies.
 *
 * @param array $packages Packages.
 * @return array
 */
function yf_offers_packages( $packages ) {
	$free = yf_offers_free_delivery() ? 1 : 0;
	foreach ( $packages as $i => $p ) {
		$packages[ $i ]['yf_free_delivery'] = $free;
	}
	return $packages;
}
add_filter( 'woocommerce_cart_shipping_packages', 'yf_offers_packages', 50 );

/**
 * Delivery rates cost nothing while a free-delivery offer is reached.
 *
 * @param WC_Shipping_Rate[] $rates   Rates.
 * @param array              $package Package.
 * @return array
 */
function yf_offers_free_rates( $rates, $package = array() ) {
	if ( empty( $package['yf_free_delivery'] ) || ! is_array( $rates ) ) {
		return $rates;
	}
	foreach ( $rates as $rate ) {
		if ( $rate instanceof WC_Shipping_Rate && (float) $rate->get_cost() > 0 ) {
			$rate->set_cost( 0 );
			$rate->set_taxes( array() );
			$rate->add_meta_data( '_yf_free_delivery', 'yes' );
		}
	}
	return $rates;
}
add_filter( 'woocommerce_package_rates', 'yf_offers_free_rates', 100, 2 );

/**
 * Whether the area the visitor chose already delivers this basket for
 * nothing (its own "free over" amount is reached and no slot or special-day
 * fee is added), so the band does not ask for more to get free delivery.
 *
 * @return bool
 */
function yf_offers_zone_ships_free() {
	if ( ! function_exists( 'yf_delivery_on' ) || ! yf_delivery_on() || ! function_exists( 'yf_delivery_selection' ) || ! function_exists( 'yf_delivery_quote' ) || ! function_exists( 'WC' ) || ! WC()->cart ) {
		return false;
	}
	$sel = yf_delivery_selection();
	if ( '' === $sel['zone'] ) {
		return false;
	}
	$q = yf_delivery_quote( $sel, (float) WC()->cart->get_cart_contents_total() );
	return $q['ok'] && $q['cost'] <= 0.004;
}

/**
 * Progress entries for the cart band: free delivery and the next spend step.
 *
 * @param array $lines Cart lines.
 * @return array<int,array>
 */
function yf_offers_progress( array $lines ) {
	$out = array();
	foreach ( yf_offers_live( array( 'freeship', 'spend' ) ) as $id => $o ) {
		$scope = yf_marketing_cart_scope( $o, $lines );
		if ( 'all' !== $o['target'] && ! $scope['qty'] ) {
			continue;
		}
		if ( 'freeship' === $o['kind'] ) {
			$min  = yf_marketing_from_base( $o['min_subtotal'] );
			$need = max( 0, $min - $scope['total'] );
			if ( $need > 0.004 && yf_offers_zone_ships_free() ) {
				// The chosen area already delivers this basket for nothing: no amount to chase.
				$need = 0;
			}
			$out[] = array(
				'kind' => 'freeship',
				'id'   => $id,
				'pct'  => $need <= 0.004 || $min <= 0 ? 1 : min( 1, $scope['total'] / $min ),
				'need' => $need,
				'done' => $need <= 0.004,
				'text' => $need <= 0.004
					? __( 'Delivery is on us.', 'yalla-flora' )
					/* translators: %s: amount still to add */
					: sprintf( __( 'Add %s more for free delivery', 'yalla-flora' ), yf_marketing_plain( yf_marketing_cart_money( $need ) ) ),
			);
			continue;
		}
		foreach ( $o['steps'] as $s ) {
			$min = yf_marketing_from_base( $s['min'] );
			if ( $scope['total'] + 0.004 < $min ) {
				$need  = $min - $scope['total'];
				$out[] = array(
					'kind' => 'spend',
					'id'   => $id,
					'pct'  => $min > 0 ? $scope['total'] / $min : 1,
					'need' => $need,
					'done' => false,
					/* translators: 1: amount still to add, 2: discount */
					'text' => sprintf( __( 'Add %1$s more to save %2$s', 'yalla-flora' ), yf_marketing_plain( yf_marketing_cart_money( $need ) ), yf_marketing_unsign( yf_marketing_discount_text( $s['type'], $s['amount'] ) ) ),
				);
				break;
			}
		}
	}
	return $out;
}

/* ---------------------------------------------------------------- bundle */

/**
 * The bundle offer of a product page and its products (the product first).
 *
 * @param WC_Product $product Product.
 * @return array{offer:array,products:WC_Product[]}|null
 */
function yf_offers_bundle_for( WC_Product $product ) {
	if ( ! $product->is_type( 'simple' ) || ! $product->is_purchasable() || ! $product->is_in_stock() ) {
		return null;
	}
	foreach ( yf_offers_live( 'bundle' ) as $o ) {
		if ( ! in_array( 'block', $o['show'], true ) || ! $o['items'] || ! yf_marketing_targets( $o, $product ) ) {
			continue;
		}
		$list = array( $product );
		foreach ( $o['items'] as $iid ) {
			$p = wc_get_product( $iid );
			if ( ! $p || $p->get_id() === $product->get_id() || ! $p->is_type( 'simple' ) || ! $p->is_purchasable() || ! $p->is_in_stock() ) {
				continue 2; // A bundle shows only when every piece can be bought.
			}
			$list[] = $p;
		}
		return array(
			'offer'    => $o,
			'products' => $list,
		);
	}
	return null;
}

/**
 * Product page: the "Better together" block.
 *
 * @param WC_Product|null $product Product.
 */
function yf_offers_bundle_block( $product = null ) {
	$product = yf_marketing_current_product( $product );
	if ( ! $product ) {
		return;
	}
	$b = yf_offers_bundle_for( $product );
	if ( $b ) {
		yf_part( 'marketing/bundle', $b );
	}
}
add_action( 'woocommerce_after_single_product_summary', 'yf_offers_bundle_block', 6 );

/**
 * "Add all to cart" for a bundle (form post).
 */
function yf_offers_bundle_handler() {
	if ( empty( $_POST['yf_mk_bundle'] ) || ! isset( $_POST['yf_mk_bundle_nonce'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['yf_mk_bundle_nonce'] ) ), 'yf_mk_bundle' ) ) {
		return;
	}
	$main = isset( $_POST['yf_mk_bundle_main'] ) ? wc_get_product( absint( $_POST['yf_mk_bundle_main'] ) ) : null;
	$cart = yf_marketing_cart();
	$b    = $main ? yf_offers_bundle_for( $main ) : null;
	if ( ! $b || ! $cart || $b['offer']['id'] !== sanitize_key( wp_unslash( $_POST['yf_mk_bundle'] ) ) ) {
		yf_marketing_notice( __( 'This set is no longer available.', 'yalla-flora' ), 'error' );
		return;
	}
	$ok = true;
	foreach ( $b['products'] as $p ) {
		$in = false;
		foreach ( $cart->get_cart() as $item ) {
			if ( (int) $item['product_id'] === $p->get_id() && empty( $item['yf_gift'] ) && empty( $item['yf_addon_of'] ) ) {
				$in = true;
				break;
			}
		}
		if ( $in ) {
			continue;
		}
		if ( ! apply_filters( 'woocommerce_add_to_cart_validation', true, $p->get_id(), 1 ) || ! $cart->add_to_cart( $p->get_id(), 1 ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce's filter.
			$ok = false;
			break;
		}
	}
	if ( $ok ) {
		yf_marketing_notice( __( 'The set is in your basket. The saving shows in the totals.', 'yalla-flora' ) );
		wp_safe_redirect( wc_get_cart_url() );
		exit;
	}
}
add_action( 'wp_loaded', 'yf_offers_bundle_handler', 25 );

/* ------------------------------------------------------- product page */

/**
 * Product page, after the price: tiers table, buy X get Y tag, badges and
 * banner lines of the offers that apply to this product.
 *
 * @param WC_Product|null $product Product.
 */
function yf_offers_after_price( $product = null ) {
	$product = yf_marketing_current_product( $product );
	if ( ! $product || yf_marketing_is_gift_only( $product->get_id() ) ) {
		return;
	}
	$tags  = array();
	$tiers = null;
	foreach ( yf_offers_live( array( 'bxgy', 'tiers', 'spend', 'freeship', 'first' ) ) as $o ) {
		if ( ! yf_marketing_targets( $o, $product ) || ! $o['show'] ) {
			continue;
		}
		if ( 'first' === $o['kind'] && ! yf_offers_may_be_first() ) {
			continue;
		}
		if ( 'tiers' === $o['kind'] && in_array( 'block', $o['show'], true ) && $o['tiers'] && ! $tiers ) {
			$tiers = $o;
			continue;
		}
		$summary = yf_offer_summary( $o );
		if ( '' !== $summary ) {
			$tags[] = array(
				'label' => yf_offer_label( $o ),
				'text'  => $summary,
				'end'   => yf_marketing_ts( $o['end'] ),
				'style' => in_array( 'block', $o['show'], true ) ? 'tag' : ( in_array( 'banner', $o['show'], true ) ? 'banner' : 'chip' ),
			);
		}
	}
	if ( $tiers ) {
		yf_part(
			'marketing/tiers',
			array(
				'offer'   => $tiers,
				'product' => $product,
			)
		);
	}
	if ( $tags ) {
		yf_part( 'marketing/offer-tags', array( 'tags' => $tags ) );
	}
}
add_action( 'yf_product_after_price', 'yf_offers_after_price', 20 );

/**
 * Product card: an offer ribbon (when no flash sale has the card already).
 *
 * @param WC_Product $product Product.
 */
function yf_offers_card_badge( $product = null ) {
	if ( ! $product instanceof WC_Product || ( function_exists( 'yf_flash_sale_active' ) && yf_flash_sale_active( $product ) ) ) {
		return;
	}
	foreach ( yf_offers_live( array( 'bundle', 'bxgy', 'tiers', 'spend', 'freeship' ) ) as $o ) {
		if ( in_array( 'badge', $o['show'], true ) && yf_marketing_targets( $o, $product ) ) {
			echo '<span class="yf-ribbon yf-ribbon--offer">' . esc_html( yf_offer_label( $o ) ) . '</span>';
			return;
		}
	}
}
add_action( 'yf_product_card_badges', 'yf_offers_card_badge', 20 );

/* -------------------------------------------------------------- coupons */

/**
 * A coupon as a ticket: code, what it gives, conditions, expiry.
 *
 * @param int $coupon_id Coupon post id.
 * @return array|null
 */
function yf_offers_coupon( $coupon_id ) {
	if ( ! class_exists( 'WC_Coupon' ) || 'publish' !== get_post_status( (int) $coupon_id ) ) {
		return null;
	}
	$c = new WC_Coupon( (int) $coupon_id );
	if ( ! $c->get_id() ) {
		return null;
	}
	$exp = $c->get_date_expires();
	if ( $exp && $exp->getTimestamp() < time() ) {
		return null;
	}
	if ( $c->get_usage_limit() && $c->get_usage_count() >= $c->get_usage_limit() ) {
		return null;
	}
	$amount = (float) $c->get_amount();
	switch ( $c->get_discount_type() ) {
		case 'percent':
			/* translators: %s: percent */
			$what = sprintf( __( '%s%% off your order', 'yalla-flora' ), yf_num( $amount, floor( $amount ) == $amount ? 0 : 1 ) ); // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual
			$big  = yf_num( $amount, floor( $amount ) == $amount ? 0 : 1 ) . '%'; // phpcs:ignore Universal.Operators.StrictComparisons.LooseEqual
			break;
		case 'fixed_product':
			/* translators: %s: amount */
			$what = sprintf( __( '%s off each bouquet', 'yalla-flora' ), yf_marketing_plain( yf_marketing_money( $amount ) ) );
			$big  = yf_marketing_plain( yf_marketing_money( $amount ) );
			break;
		default:
			/* translators: %s: amount */
			$what = sprintf( __( '%s off your order', 'yalla-flora' ), yf_marketing_plain( yf_marketing_money( $amount ) ) );
			$big  = yf_marketing_plain( yf_marketing_money( $amount ) );
	}
	if ( $c->get_free_shipping() ) {
		$what = $amount > 0 ? $what . ' · ' . __( 'free delivery', 'yalla-flora' ) : __( 'Free delivery', 'yalla-flora' );
		$big  = $amount > 0 ? $big : __( 'Free', 'yalla-flora' );
	}
	$cond = array();
	if ( (float) $c->get_minimum_amount() > 0 ) {
		/* translators: %s: minimum amount */
		$cond[] = sprintf( __( 'From %s', 'yalla-flora' ), yf_marketing_plain( yf_marketing_money( (float) $c->get_minimum_amount() ) ) );
	}
	if ( $exp ) {
		/* translators: %s: date */
		$cond[] = sprintf( __( 'Until %s', 'yalla-flora' ), yf_marketing_date( $exp->getTimestamp(), false ) );
	}
	return array(
		'code' => $c->get_code(),
		'big'  => $big,
		'what' => $what,
		'cond' => implode( ' · ', $cond ),
	);
}

/**
 * The coupons to show in a place.
 *
 * @param WC_Product|null $product Product (product page) or null (cart).
 * @return array{label:string,tickets:array}|null
 */
function yf_offers_coupon_tickets( $product = null ) {
	$tickets = array();
	$label   = '';
	foreach ( yf_offers_live( 'coupons' ) as $o ) {
		if ( ! in_array( 'block', $o['show'], true ) || ( $product && ! yf_marketing_targets( $o, $product ) ) ) {
			continue;
		}
		foreach ( $o['coupons'] as $cid ) {
			$t = yf_offers_coupon( $cid );
			if ( $t && ! isset( $tickets[ $t['code'] ] ) ) {
				$tickets[ $t['code'] ] = $t;
			}
		}
		if ( '' === $label ) {
			$label = yf_marketing_t( $o['label'], __( 'A little something off', 'yalla-flora' ) );
		}
	}
	return $tickets ? array(
		'label'   => $label,
		'tickets' => array_slice( array_values( $tickets ), 0, 4 ),
	) : null;
}

/**
 * Product page: coupon tickets.
 *
 * @param WC_Product|null $product Product.
 */
function yf_offers_coupons_product( $product = null ) {
	$product = yf_marketing_current_product( $product );
	$set     = $product ? yf_offers_coupon_tickets( $product ) : null;
	if ( $set ) {
		yf_part( 'marketing/coupons', $set + array( 'context' => 'product' ) );
	}
}
add_action( 'yf_product_after_add_to_cart', 'yf_offers_coupons_product', 30 );

/**
 * Cart: coupon tickets with an "Apply" button.
 */
function yf_offers_coupons_cart() {
	$set = yf_offers_coupon_tickets( null );
	if ( ! $set ) {
		return;
	}
	$cart = yf_marketing_cart();
	if ( $cart ) {
		$applied        = array_map( 'wc_format_coupon_code', $cart->get_applied_coupons() );
		$set['tickets'] = array_values(
			array_filter(
				$set['tickets'],
				function ( $t ) use ( $applied ) {
					return ! in_array( wc_format_coupon_code( $t['code'] ), $applied, true );
				}
			)
		);
	}
	if ( $set['tickets'] ) {
		yf_part( 'marketing/coupons', $set + array( 'context' => 'cart' ) );
	}
}
add_action( 'yf_cart_after_items', 'yf_offers_coupons_cart', 20 );

/**
 * Cart: banners of offers shown as "banner".
 */
function yf_offers_cart_banners() {
	$shown = 0;
	foreach ( yf_offers_live() as $o ) {
		if ( $shown >= 2 || ! in_array( 'banner', $o['show'], true ) || 'coupons' === $o['kind'] ) {
			continue;
		}
		if ( 'first' === $o['kind'] && ! yf_offers_may_be_first() ) {
			continue;
		}
		echo yf_marketing_offer_banner( array( 'id' => $o['id'], 'context' => 'cart' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the template.
		++$shown;
	}
}
add_action( 'yf_cart_before_items', 'yf_offers_cart_banners', 10 );
