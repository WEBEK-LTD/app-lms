<?php
/**
 * The delivery promise on product pages and cards ("Order within 2 h 10 min
 * for delivery today in Marrakech"), the "Check delivery to your area"
 * widget, its shortcode [yf_delivery_checker], and the front assets.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The zone a promise speaks about: the visitor's last choice, else the
 * shop's promise zone, else the first enabled city.
 *
 * @return array|null Resolved zone.
 */
function yf_delivery_promise_zone() {
	foreach ( array( yf_delivery_session_zone(), (string) yf_opt( 'delivery.promise_zone', 'ma/marrakech' ) ) as $path ) {
		if ( '' === $path ) {
			continue;
		}
		$z = yf_delivery_zone( $path );
		if ( $z && $z['enabled'] ) {
			return $z;
		}
	}
	foreach ( yf_delivery_zones() as $c ) {
		foreach ( (array) $c['children'] as $city ) {
			if ( ! empty( $c['enabled'] ) && ! empty( $city['enabled'] ) ) {
				return yf_delivery_zone( $c['id'] . '/' . $city['id'] );
			}
		}
	}
	return null;
}

/**
 * Extra preparation minutes for a product (post meta _yf_lead_minutes,
 * e.g. a large arrangement made to order).
 *
 * @param WC_Product|null $product Product.
 * @return int
 */
function yf_delivery_product_lead( $product ) {
	$extra = 0;
	if ( $product instanceof WC_Product ) {
		$id    = $product->get_parent_id() ? $product->get_parent_id() : $product->get_id();
		$extra = (int) get_post_meta( $id, '_yf_lead_minutes', true );
	}
	/**
	 * Filters the extra minutes a product needs before delivery.
	 *
	 * @param int             $extra   Minutes.
	 * @param WC_Product|null $product Product.
	 */
	return max( 0, (int) apply_filters( 'yf_delivery_product_lead', $extra, $product ) );
}

/**
 * The words of a promise for a delivery day.
 *
 * @param array  $day      yf_delivery_day().
 * @param string $place    City name or ''.
 * @param string $duration For "today": the time left, or '' (then "Delivered today").
 * @return string
 */
function yf_delivery_promise_words( array $day, $place, $duration = '' ) {
	$from = $day['first'] ? $day['first']['start'] : '';
	if ( 'today' === $day['when'] ) {
		if ( '' !== $duration ) {
			return '' !== $place
				/* translators: 1: time left like "2 h 10 min", 2: city. */
				? sprintf( __( 'Order within %1$s for delivery today in %2$s', 'yalla-flora' ), $duration, $place )
				/* translators: %s: time left like "2 h 10 min". */
				: sprintf( __( 'Order within %s for delivery today', 'yalla-flora' ), $duration );
		}
		return '' !== $place
			/* translators: %s: city. */
			? sprintf( __( 'Delivered today in %s', 'yalla-flora' ), $place )
			: __( 'Delivered today', 'yalla-flora' );
	}
	if ( 'tomorrow' === $day['when'] ) {
		if ( '' !== $from ) {
			return '' !== $place
				/* translators: 1: time like 10:00, 2: city. */
				? sprintf( __( 'Delivered tomorrow from %1$s in %2$s', 'yalla-flora' ), $from, $place )
				/* translators: %s: time like 10:00. */
				: sprintf( __( 'Delivered tomorrow from %s', 'yalla-flora' ), $from );
		}
		return __( 'Delivered tomorrow', 'yalla-flora' );
	}
	$date = yf_delivery_date_label( $day['date'], false );
	return '' !== $from
		/* translators: 1: day like "Friday 12 December", 2: time like 10:00. */
		? sprintf( __( 'Delivered %1$s from %2$s', 'yalla-flora' ), $date, $from )
		/* translators: %s: day like "Friday 12 December". */
		: sprintf( __( 'Delivered %s', 'yalla-flora' ), $date );
}

/**
 * Everything a promise needs, for templates and scripts.
 *
 * @param WC_Product|int|null $product Product (or id), optional.
 * @return array|null {text, when, deadline (unix|null), template (with %s for the time left), after, place}
 */
function yf_delivery_promise_data( $product = null ) {
	if ( ! yf_delivery_on() || ! yf_on( 'delivery.promise' ) ) {
		return null;
	}
	if ( $product && ! $product instanceof WC_Product ) {
		$product = wc_get_product( $product );
	}
	if ( $product instanceof WC_Product && ( ! $product->is_in_stock() || ! $product->is_purchasable() || ( ! $product->is_type( 'variable' ) && ! $product->needs_shipping() ) ) ) {
		return null;
	}
	$zone  = yf_delivery_promise_zone();
	$now   = yf_now();
	$extra = yf_delivery_product_lead( $product instanceof WC_Product ? $product : null );
	$day   = yf_delivery_earliest( $zone, $now, $extra );
	if ( ! $day ) {
		return null;
	}
	$place = $zone ? ( '' !== $zone['city'] ? $zone['city'] : $zone['name'] ) : '';
	$out   = array(
		'text'     => yf_delivery_promise_words( $day, $place ),
		'when'     => $day['when'],
		'deadline' => null,
		'template' => '',
		'after'    => '',
		'place'    => $place,
	);
	if ( 'today' === $day['when'] ) {
		$r     = yf_delivery_rules();
		$lead  = ( $zone ? (int) $zone['lead_minutes'] : $r['prep'] ) + $extra;
		$cut   = $zone ? (string) $zone['cutoff'] : $r['cutoff'];
		$cands = array();
		if ( '' !== $cut ) {
			$cands[] = $now->setTime( (int) substr( $cut, 0, 2 ), (int) substr( $cut, 3, 2 ) )->getTimestamp();
		}
		$last = null;
		foreach ( $day['slots'] as $s ) {
			if ( $s['available'] ) {
				$last = $s;
			}
		}
		if ( $last ) {
			$cands[] = $now->setTime( (int) substr( $last['start'], 0, 2 ), (int) substr( $last['start'], 3, 2 ) )->getTimestamp() - $lead * MINUTE_IN_SECONDS;
		}
		$deadline = $cands ? min( $cands ) : 0;
		if ( $deadline > $now->getTimestamp() ) {
			$left            = (int) ceil( ( $deadline - $now->getTimestamp() ) / MINUTE_IN_SECONDS );
			$out['deadline'] = $deadline;
			$out['text']     = yf_delivery_promise_words( $day, $place, yf_delivery_duration( $left ) );
			$out['template'] = yf_delivery_promise_words( $day, $place, '%s' );
			$next            = yf_delivery_earliest( $zone, $now->setTimestamp( $deadline + MINUTE_IN_SECONDS ), $extra );
			$out['after']    = $next ? yf_delivery_promise_words( $next, $place ) : '';
		}
	}
	/**
	 * Filters the delivery promise.
	 *
	 * @param array           $out     Promise data.
	 * @param WC_Product|null $product Product.
	 */
	return apply_filters( 'yf_delivery_promise', $out, $product instanceof WC_Product ? $product : null );
}

/**
 * The delivery promise as one line of text, e.g. "Order within 2 h 10 min
 * for delivery today in Marrakech" or "Delivered tomorrow from 10:00".
 *
 * @param WC_Product|int|null $product Product.
 * @return string Plain text ('' when nothing can be promised).
 */
function yf_delivery_promise( $product = null ) {
	$d = yf_delivery_promise_data( $product );
	return $d ? (string) $d['text'] : '';
}

/**
 * The promise as a card tag (HTML), with a live countdown.
 *
 * @param WC_Product|int|null $product Product.
 * @param array               $args    checker (bool) to add the area checker.
 * @return string
 */
function yf_delivery_promise_html( $product = null, array $args = array() ) {
	$data = yf_delivery_promise_data( $product );
	if ( ! $data ) {
		return '';
	}
	yf_delivery_enqueue( 'product' );
	return yf_get_part(
		'delivery/promise',
		array(
			'data'    => $data,
			'checker' => ! empty( $args['checker'] ) && yf_on( 'delivery.checker' ),
		)
	);
}

/**
 * Product page: the promise and the area checker under the add-to-cart button.
 *
 * @param WC_Product|null $product Product (the shop module may pass it).
 */
function yf_delivery_product_block( $product = null ) {
	if ( ! $product instanceof WC_Product ) {
		$product = isset( $GLOBALS['product'] ) && $GLOBALS['product'] instanceof WC_Product ? $GLOBALS['product'] : null;
	}
	echo yf_delivery_promise_html( $product, array( 'checker' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the template.
}
add_action( 'yf_product_after_add_to_cart', 'yf_delivery_product_block' );

/**
 * The "Check delivery to your area" widget.
 *
 * @param array $args title (string).
 * @return string
 */
function yf_delivery_checker_html( array $args = array() ) {
	if ( ! yf_delivery_on() ) {
		return '';
	}
	yf_delivery_enqueue( 'product' );
	return yf_get_part( 'delivery/checker', $args );
}

/**
 * Shortcode [yf_delivery_checker title="…"].
 *
 * @param array|string $atts Attributes.
 * @return string
 */
function yf_delivery_checker_shortcode( $atts ) {
	$atts = shortcode_atts( array( 'title' => '' ), (array) $atts, 'yf_delivery_checker' );
	return yf_delivery_checker_html( array( 'title' => sanitize_text_field( $atts['title'] ) ) );
}
add_shortcode( 'yf_delivery_checker', 'yf_delivery_checker_shortcode' );

/**
 * Front strings for the script.
 *
 * @return array
 */
function yf_delivery_js_i18n() {
	return array(
		/* translators: 1: hours, 2: minutes. */
		'h'           => __( '%1$d h %2$d min', 'yalla-flora' ),
		/* translators: %d: hours. */
		'hOnly'       => __( '%d h', 'yalla-flora' ),
		/* translators: %d: minutes. */
		'min'         => __( '%d min', 'yalla-flora' ),
		'sep'         => yf_list_sep(),
		'chooseCity'  => __( 'Choose a city', 'yalla-flora' ),
		'chooseArea'  => __( 'Choose a neighbourhood', 'yalla-flora' ),
		'chooseCtry'  => __( 'Choose a country', 'yalla-flora' ),
		'loading'     => __( 'Checking…', 'yalla-flora' ),
		'failed'      => __( 'We couldn’t check right now. Please try again.', 'yalla-flora' ),
		'delivery'    => __( 'Delivery', 'yalla-flora' ),
		'earliest'    => __( 'Earliest', 'yalla-flora' ),
		/* translators: %s: amount. */
		'freeOver'    => __( 'Free over %s', 'yalla-flora' ),
		/* translators: %s: amount. */
		'minOrder'    => __( 'Minimum order %s', 'yalla-flora' ),
		'today'       => __( 'Today', 'yalla-flora' ),
		'tomorrow'    => __( 'Tomorrow', 'yalla-flora' ),
		'pick'        => __( 'Pick a date', 'yalla-flora' ),
		/* translators: %s: time like 10:00–13:00. */
		'next'        => __( 'Next: %s', 'yalla-flora' ),
		/* translators: %s: a price or a day. */
		'from'        => __( 'From %s', 'yalla-flora' ),
		'unavailable' => __( 'Not available', 'yalla-flora' ),
		/* translators: %d: places left in a delivery time. */
		'left'        => __( '%d left', 'yalla-flora' ),
		'full'        => __( 'Full', 'yalla-flora' ),
		'chooseDay'   => __( 'Choose a day to see the delivery times.', 'yalla-flora' ),
		'noSlots'     => __( 'Any time that day', 'yalla-flora' ),
		'prevMonth'   => __( 'Previous month', 'yalla-flora' ),
		'nextMonth'   => __( 'Next month', 'yalla-flora' ),
		'required'    => __( 'Please fill this in.', 'yalla-flora' ),
		'email'       => __( 'Please enter a valid email address.', 'yalla-flora' ),
		'phone'       => __( 'Please enter a valid phone number.', 'yalla-flora' ),
		'zone'        => __( 'Please choose where to deliver.', 'yalla-flora' ),
		'when'        => __( 'Please choose a delivery day and time.', 'yalla-flora' ),
		/* translators: 1: characters typed, 2: most characters. */
		'chars'       => __( '%1$d / %2$d', 'yalla-flora' ),
		'anonymous'   => __( 'Sent anonymously', 'yalla-flora' ),
		/* translators: %s: sender's first name. */
		'signed'      => __( 'With love, %s', 'yalla-flora' ),
		'cardEmpty'   => __( 'Your words will appear here, handwritten on our card.', 'yalla-flora' ),
		'edit'        => __( 'Edit', 'yalla-flora' ),
		/* translators: %s: amount. */
		'minWarn'     => __( 'Orders delivered here start at %s. Add a little something to your basket.', 'yalla-flora' ),
		'locating'    => __( 'Finding you…', 'yalla-flora' ),
		'locateFail'  => __( 'We couldn’t get your location.', 'yalla-flora' ),
		// The checkout, one step at a time.
		'toPay'       => __( 'Review and pay', 'yalla-flora' ),
		/* translators: 1: step number, 2: number of steps. */
		'stepOf'      => __( 'Step %1$d of %2$d', 'yalla-flora' ),
	);
}

/**
 * Enqueues the delivery script and styles once.
 *
 * @param string $context product | checkout.
 */
function yf_delivery_enqueue( $context = 'product' ) {
	static $done = array();
	if ( isset( $done[ $context ] ) || ! yf_wc() ) {
		return;
	}
	$done[ $context ] = true;
	$deps             = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
	wp_enqueue_style( 'yf-delivery', yf_asset( 'css/checkout.css' ), $deps, YF_VERSION );
	if ( ! wp_script_is( 'yf-delivery', 'registered' ) ) {
		wp_register_script(
			'yf-delivery',
			yf_asset( 'js/checkout.js' ),
			array(),
			YF_VERSION,
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
	}
	wp_enqueue_script( 'yf-delivery' );
	if ( 1 === count( $done ) ) {
		wp_localize_script(
			'yf-delivery',
			'yfDelivery',
			array(
				'rest'  => esc_url_raw( rest_url( 'yalla-flora/v1/delivery/' ) ),
				'lang'  => yf_lang(),
				'zones' => yf_delivery_zones_public(),
				'zone'  => yf_delivery_session_zone(),
				'now'   => time(),
				'i18n'  => yf_delivery_js_i18n(),
			)
		);
	}
	if ( 'checkout' === $context && function_exists( 'yf_delivery_checkout_js_data' ) ) {
		wp_add_inline_script( 'yf-delivery', 'window.yfCheckout=' . wp_json_encode( yf_delivery_checkout_js_data() ) . ';', 'before' );
	}
}

/**
 * Loads the assets early on product pages (the promise is printed inside the summary).
 */
function yf_delivery_front_assets() {
	if ( yf_delivery_on() && function_exists( 'is_product' ) && is_product() && yf_on( 'delivery.promise' ) ) {
		yf_delivery_enqueue( 'product' );
	}
}
add_action( 'wp_enqueue_scripts', 'yf_delivery_front_assets', 20 );
