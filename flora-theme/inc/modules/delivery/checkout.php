<?php
/**
 * The gift checkout on WooCommerce's classic checkout: fields mapped to
 * WooCommerce's (sender = billing, recipient and address = shipping), the
 * visitor's delivery choice kept in the session (so the "Flora delivery"
 * rate follows it), server-side checks, and the order meta shared with the
 * Yallapp plugin.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is this the checkout form (not the thank-you or pay page)?
 *
 * @return bool
 */
function yf_delivery_is_checkout_form() {
	return function_exists( 'is_checkout' ) && is_checkout() && ! ( function_exists( 'is_wc_endpoint_url' ) && ( is_wc_endpoint_url( 'order-received' ) || is_wc_endpoint_url( 'order-pay' ) ) );
}

/**
 * Does the cart need a delivery?
 *
 * @return bool
 */
function yf_delivery_cart_needs() {
	return function_exists( 'WC' ) && WC()->cart && WC()->cart->needs_shipping();
}

/**
 * Checkout assets.
 */
function yf_delivery_checkout_assets() {
	if ( yf_delivery_on() && yf_delivery_is_checkout_form() ) {
		yf_delivery_enqueue( 'checkout' );
	}
}
add_action( 'wp_enqueue_scripts', 'yf_delivery_checkout_assets', 20 );

/**
 * The shop's own country for phone numbers: the store's country when its
 * calling code is the store's, else the first country with that code.
 *
 * @return string ISO code.
 */
function yf_delivery_phone_home() {
	$all = yf_auth_countries_raw();
	$own = (string) preg_replace( '/\D+/', '', (string) yf_opt( 'store.calling_code', '212' ) );
	$iso = strtoupper( (string) yf_opt( 'store.country', 'MA' ) );
	if ( isset( $all[ $iso ] ) && ( '' === $own || $all[ $iso ][1] === $own ) ) {
		return $iso;
	}
	foreach ( $all as $k => $c ) {
		if ( $c[1] === $own ) {
			return $k;
		}
	}
	return isset( $all[ $iso ] ) ? $iso : 'MA';
}

/**
 * Countries the phone fields list first: the shop's own, then the ones
 * senders most often write from. Every country of the world follows them.
 *
 * @return string[] ISO codes.
 */
function yf_delivery_phone_frequent() {
	$list = array( yf_delivery_phone_home(), 'MA', 'FR', 'ES', 'BE', 'CH', 'NL', 'DE', 'IT', 'GB', 'US', 'CA', 'AE', 'SA', 'QA', 'DZ', 'TN' );
	/**
	 * Filters the countries the checkout's phone fields list first.
	 *
	 * @param string[] $list ISO codes, the shop's own first.
	 */
	$list = (array) apply_filters( 'yf_delivery_phone_frequent', $list );
	$all  = yf_auth_countries_raw();
	$out  = array();
	foreach ( $list as $iso ) {
		$iso = strtoupper( (string) $iso );
		if ( isset( $all[ $iso ] ) && ! in_array( $iso, $out, true ) ) {
			$out[] = $iso;
		}
	}
	return $out;
}

/**
 * The calling code behind a phone field's country choice: an ISO code (what
 * the picker sends) or bare digits (forms from before every country was listed).
 *
 * @param string $v Posted value.
 * @return string Digits; '' means the shop's own code.
 */
function yf_delivery_phone_dial( $v ) {
	$v = trim( (string) $v );
	if ( preg_match( '/^[A-Za-z]{2}$/', $v ) ) {
		$all = yf_auth_countries_raw();
		$v   = strtoupper( $v );
		return isset( $all[ $v ] ) ? $all[ $v ][1] : '';
	}
	return (string) preg_replace( '/\D+/', '', $v );
}

/**
 * The card suggestions in the visitor's language, grouped by occasion.
 *
 * @return array<int,array{name:string,messages:string[]}>
 */
function yf_delivery_suggestions() {
	$groups = array();
	foreach ( (array) yf_opt( 'delivery.suggestions', array() ) as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$occ = yf_pick( is_array( $row['occasion'] ?? null ) ? $row['occasion'] : array( 'en' => (string) ( $row['occasion'] ?? '' ) ) );
		$msg = yf_pick( is_array( $row['message'] ?? null ) ? $row['message'] : array( 'en' => (string) ( $row['message'] ?? '' ) ) );
		if ( '' === $msg ) {
			continue;
		}
		$occ = '' !== $occ ? $occ : __( 'Any occasion', 'yalla-flora' );
		if ( ! isset( $groups[ $occ ] ) ) {
			$groups[ $occ ] = array(
				'name'     => $occ,
				'messages' => array(),
			);
		}
		$groups[ $occ ]['messages'][] = $msg;
	}
	return array_values( $groups );
}

/**
 * The checkout's own values from the posted form, sanitised.
 *
 * @param array|null $src Source (defaults to $_POST; WooCommerce has checked the nonce).
 * @return array
 */
function yf_delivery_posted( $src = null ) {
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce verifies the checkout nonce before these hooks.
	$src = is_array( $src ) ? $src : wp_unslash( $_POST );
	$get = static function ( $k ) use ( $src ) {
		return isset( $src[ $k ] ) && is_scalar( $src[ $k ] ) ? (string) $src[ $k ] : '';
	};
	$zone = yf_delivery_clean_path( $get( 'yf_zone' ) );
	if ( '' === $zone ) {
		$zone = yf_delivery_clean_path( implode( '/', array_filter( array( $get( 'yf_zone_country' ), $get( 'yf_zone_city' ), $get( 'yf_zone_area' ) ) ) ) );
	}
	$msg = str_replace( array( "\r\n", "\r" ), "\n", $get( 'yf_gift_message' ) );
	$msg = trim( (string) preg_replace( "/\n{3,}/", "\n\n", sanitize_textarea_field( $msg ) ) );
	$map = trim( $get( 'yf_map_link' ) );
	return array(
		'zone'         => $zone,
		'date'         => preg_match( '/^\d{4}-\d{2}-\d{2}$/', $get( 'yf_delivery_date' ) ) ? $get( 'yf_delivery_date' ) : '',
		'slot'         => substr( sanitize_text_field( $get( 'yf_delivery_slot' ) ), 0, 20 ),
		'cc_billing'   => yf_delivery_phone_dial( $get( 'yf_cc_billing' ) ),
		'cc_shipping'  => yf_delivery_phone_dial( $get( 'yf_cc_shipping' ) ),
		'message'      => $msg,
		'occasion'     => mb_substr( sanitize_text_field( $get( 'yf_occasion' ) ), 0, 60 ),
		'anonymous'    => '1' === $get( 'yf_gift_anonymous' ),
		'instructions' => mb_substr( sanitize_textarea_field( $get( 'yf_delivery_instructions' ) ), 0, 500 ),
		'map'          => $map,
		'map_ok'       => '' === $map || ( (bool) wp_http_validate_url( $map ) && in_array( wp_parse_url( $map, PHP_URL_SCHEME ), array( 'http', 'https' ), true ) ),
		'consent'      => '1' === $get( 'yf_marketing_consent' ),
	);
}

/**
 * Reshapes WooCommerce's checkout fields for the delivery checkout.
 *
 * @param array $fields Fieldsets.
 * @return array
 */
function yf_delivery_checkout_fields( $fields ) {
	if ( ! yf_delivery_on() ) {
		return $fields;
	}
	$gift = yf_delivery_gift_mode();
	foreach ( array( 'billing_company', 'billing_address_1', 'billing_address_2', 'billing_city', 'billing_state', 'billing_postcode', 'billing_country' ) as $k ) {
		unset( $fields['billing'][ $k ] );
	}
	$fields['billing']['billing_first_name'] = array_merge(
		(array) ( $fields['billing']['billing_first_name'] ?? array() ),
		array(
			'label'        => $gift ? __( 'Your first name', 'yalla-flora' ) : __( 'First name', 'yalla-flora' ),
			'required'     => true,
			'autocomplete' => 'given-name',
			'priority'     => 10,
			'class'        => array( 'form-row-first' ),
		)
	);
	$last = (string) yf_opt( 'delivery.sender_last_name', 'optional' );
	if ( 'hidden' === $last ) {
		unset( $fields['billing']['billing_last_name'] );
		$fields['billing']['billing_first_name']['label'] = $gift ? __( 'Your name', 'yalla-flora' ) : __( 'Name', 'yalla-flora' );
		$fields['billing']['billing_first_name']['class'] = array( 'form-row-wide' );
	} else {
		$fields['billing']['billing_last_name'] = array_merge(
			(array) ( $fields['billing']['billing_last_name'] ?? array() ),
			array(
				'label'        => __( 'Last name', 'yalla-flora' ),
				'required'     => 'required' === $last,
				'autocomplete' => 'family-name',
				'priority'     => 20,
				'class'        => array( 'form-row-last' ),
			)
		);
	}
	$fields['billing']['billing_phone'] = array_merge(
		(array) ( $fields['billing']['billing_phone'] ?? array() ),
		array(
			'label'        => $gift ? __( 'Your phone', 'yalla-flora' ) : __( 'Phone', 'yalla-flora' ),
			'description'  => __( 'We message you on WhatsApp once the flowers are delivered.', 'yalla-flora' ),
			'type'         => 'tel',
			'required'     => true,
			'validate'     => array( 'phone' ),
			'autocomplete' => 'tel-national',
			'priority'     => 30,
			'class'        => array( 'form-row-wide', 'yf-phone-row' ),
		)
	);
	$fields['billing']['billing_email'] = array_merge(
		(array) ( $fields['billing']['billing_email'] ?? array() ),
		array(
			'label'        => $gift ? __( 'Your email', 'yalla-flora' ) : __( 'Email', 'yalla-flora' ),
			'type'         => 'email',
			'required'     => true,
			'validate'     => array( 'email' ),
			'autocomplete' => 'email',
			'priority'     => 40,
			'class'        => array( 'form-row-wide' ),
		)
	);

	foreach ( array( 'shipping_company', 'shipping_country', 'shipping_state', 'shipping_postcode', 'shipping_city', 'shipping_last_name' ) as $k ) {
		unset( $fields['shipping'][ $k ] );
	}
	$fields['shipping']['shipping_first_name'] = array_merge(
		(array) ( $fields['shipping']['shipping_first_name'] ?? array() ),
		array(
			'label'        => $gift ? __( 'Their full name', 'yalla-flora' ) : __( 'Name', 'yalla-flora' ),
			'required'     => true,
			'autocomplete' => 'off',
			'priority'     => 10,
			'class'        => array( 'form-row-wide' ),
		)
	);
	$fields['shipping']['shipping_phone'] = array(
		'label'        => $gift ? __( 'Their phone', 'yalla-flora' ) : __( 'Phone', 'yalla-flora' ),
		'description'  => __( 'Only to arrange the delivery. We never spoil the surprise.', 'yalla-flora' ),
		'type'         => 'tel',
		'required'     => 'required' === yf_opt( 'delivery.recipient_phone', 'required' ),
		'validate'     => array( 'phone' ),
		'autocomplete' => 'off',
		'priority'     => 20,
		'class'        => array( 'form-row-wide', 'yf-phone-row' ),
	);
	if ( $gift && 'off' !== yf_opt( 'delivery.recipient_email', 'optional' ) ) {
		$fields['shipping']['shipping_yf_email'] = array(
			'label'        => __( 'Their email', 'yalla-flora' ),
			'description'  => __( 'Optional. We write to them once, the moment the flowers leave the shop.', 'yalla-flora' ),
			'type'         => 'email',
			'required'     => false,
			'validate'     => array( 'email' ),
			'autocomplete' => 'off',
			'priority'     => 30,
			'class'        => array( 'form-row-wide' ),
		);
	}
	$fields['shipping']['shipping_address_1'] = array_merge(
		(array) ( $fields['shipping']['shipping_address_1'] ?? array() ),
		array(
			'label'        => __( 'Street, building, floor', 'yalla-flora' ),
			'placeholder'  => __( 'Rue de la Liberté, Résidence Les Jasmins, 3rd floor, flat 12', 'yalla-flora' ),
			'required'     => true,
			'autocomplete' => 'street-address',
			'priority'     => 50,
			'class'        => array( 'form-row-wide' ),
		)
	);
	if ( yf_on( 'delivery.landmark' ) ) {
		$fields['shipping']['shipping_address_2'] = array_merge(
			(array) ( $fields['shipping']['shipping_address_2'] ?? array() ),
			array(
				'label'        => __( 'Landmark', 'yalla-flora' ),
				'placeholder'  => __( 'Near the Majorelle garden, blue door', 'yalla-flora' ),
				'required'     => false,
				'label_class'  => array(),
				'autocomplete' => 'off',
				'priority'     => 60,
				'class'        => array( 'form-row-wide' ),
			)
		);
	} else {
		unset( $fields['shipping']['shipping_address_2'] );
	}
	if ( yf_on( 'delivery.instructions' ) && isset( $fields['order']['order_comments'] ) ) {
		unset( $fields['order']['order_comments'] );
	}

	foreach ( $fields as $set => $list ) {
		foreach ( (array) $list as $k => $f ) {
			$type                            = $f['type'] ?? 'text';
			$fields[ $set ][ $k ]['class']   = array_unique( array_merge( (array) ( $f['class'] ?? array() ), array( 'yf-field' ) ) );
			$fields[ $set ][ $k ]['label_class'] = array_unique( array_merge( (array) ( $f['label_class'] ?? array() ), array( 'yf-label' ) ) );
			if ( ! in_array( $type, array( 'checkbox', 'radio', 'hidden' ), true ) ) {
				$cls                                 = 'textarea' === $type ? 'yf-textarea' : ( in_array( $type, array( 'select', 'country', 'state' ), true ) ? 'yf-select' : 'yf-input' );
				$fields[ $set ][ $k ]['input_class'] = array_unique( array_merge( (array) ( $f['input_class'] ?? array() ), array( $cls ) ) );
			}
		}
	}
	return $fields;
}
add_filter( 'woocommerce_checkout_fields', 'yf_delivery_checkout_fields', 50 );

/**
 * The delivery checkout always ships to the address of step 3.
 *
 * @param bool $checked WooCommerce's choice.
 * @return bool
 */
function yf_delivery_ship_to_different( $checked ) {
	return yf_delivery_on() && yf_delivery_cart_needs() ? true : $checked;
}
add_filter( 'woocommerce_ship_to_different_address_checked', 'yf_delivery_ship_to_different' );

/**
 * A delivery needs a shipping address.
 *
 * @param bool $needs WooCommerce's answer.
 * @return bool
 */
function yf_delivery_needs_address( $needs ) {
	return yf_delivery_on() && yf_delivery_cart_needs() ? true : $needs;
}
add_filter( 'woocommerce_cart_needs_shipping_address', 'yf_delivery_needs_address' );

/**
 * On the shop side, "ship to billing address only" would drop the recipient.
 *
 * @param mixed $value Pre-option value.
 * @return mixed
 */
function yf_delivery_ship_destination( $value ) {
	if ( yf_delivery_on() && ( ! is_admin() || wp_doing_ajax() ) ) {
		return 'shipping';
	}
	return $value;
}
add_filter( 'pre_option_woocommerce_ship_to_destination', 'yf_delivery_ship_destination' );

/**
 * WooCommerce's order notes give way to the delivery instructions.
 *
 * @param bool $on On.
 * @return bool
 */
function yf_delivery_order_notes( $on ) {
	return yf_delivery_on() && yf_on( 'delivery.instructions' ) ? false : $on;
}
add_filter( 'woocommerce_enable_order_notes_field', 'yf_delivery_order_notes' );

/**
 * Keeps the choice in the session while the totals refresh (update_order_review).
 *
 * @param string $post_data The checkout form, serialised.
 */
function yf_delivery_update_order_review( $post_data ) {
	if ( ! yf_delivery_on() ) {
		return;
	}
	$vars = array();
	parse_str( (string) $post_data, $vars );
	$p = yf_delivery_posted( $vars );
	yf_delivery_set_selection( $p );
}
add_action( 'woocommerce_checkout_update_order_review', 'yf_delivery_update_order_review' );

/**
 * Keeps the choice in the session before WooCommerce recalculates the
 * totals of the submitted order.
 */
function yf_delivery_checkout_process() {
	if ( yf_delivery_on() ) {
		yf_delivery_set_selection( yf_delivery_posted() );
	}
}
add_action( 'woocommerce_checkout_process', 'yf_delivery_checkout_process', 5 );

/**
 * The address WooCommerce stores, from the zone; phones in international format.
 *
 * @param array $data Posted data.
 * @return array
 */
function yf_delivery_posted_data( $data ) {
	if ( ! yf_delivery_on() ) {
		return $data;
	}
	$p    = yf_delivery_posted();
	$zone = '' !== $p['zone'] ? yf_delivery_zone( $p['zone'], yf_default_lang() ) : null;
	if ( yf_delivery_cart_needs() ) {
		$data['ship_to_different_address'] = true;
		if ( $zone ) {
			$names = array();
			foreach ( array_reverse( array_slice( $zone['nodes'], 1 ) ) as $n ) {
				$names[] = yf_pick( $n['name'], yf_default_lang() );
			}
			$data['shipping_country']  = $zone['country'];
			$data['shipping_city']     = implode( ', ', $names );
			$data['shipping_state']    = '';
			$data['shipping_postcode'] = '';
		}
	}
	if ( empty( $data['billing_country'] ) ) {
		$data['billing_country'] = ! empty( $data['shipping_country'] ) ? $data['shipping_country'] : strtoupper( (string) yf_opt( 'store.country', 'MA' ) );
	}
	if ( isset( $data['billing_phone'] ) ) {
		$ph = yf_phone( $data['billing_phone'], $p['cc_billing'] );
		if ( '' !== $ph ) {
			$data['billing_phone'] = $ph;
		}
	}
	if ( ! yf_delivery_gift_mode() ) {
		$data['shipping_first_name'] = trim( ( $data['billing_first_name'] ?? '' ) . ' ' . ( $data['billing_last_name'] ?? '' ) );
		$data['shipping_last_name']  = '';
		if ( empty( $data['shipping_phone'] ) ) {
			$data['shipping_phone'] = $data['billing_phone'] ?? '';
		}
	} elseif ( ! empty( $data['shipping_phone'] ) ) {
		$ph = yf_phone( $data['shipping_phone'], $p['cc_shipping'] );
		if ( '' !== $ph ) {
			$data['shipping_phone'] = $ph;
		}
	}
	return $data;
}
add_filter( 'woocommerce_checkout_posted_data', 'yf_delivery_posted_data' );

/**
 * Cart total that counts for minimum orders and free delivery (base currency, after discounts).
 *
 * @return float
 */
function yf_delivery_cart_value() {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return 0.0;
	}
	$v = (float) WC()->cart->get_cart_contents_total();
	// Cart amounts are in the visitor's currency; zone thresholds are in the base currency.
	return function_exists( 'yf_currency_to_base' ) ? yf_currency_to_base( $v ) : $v;
}

/**
 * Server-side checks of the delivery, the people and the card.
 *
 * @param array    $data   Posted data.
 * @param WP_Error $errors Errors.
 */
function yf_delivery_validate( $data, $errors ) {
	if ( ! yf_delivery_on() ) {
		return;
	}
	$p    = yf_delivery_posted();
	$gift = yf_delivery_gift_mode();
	$add  = static function ( $msg ) use ( $errors ) {
		$errors->add( 'yf_delivery', $msg );
	};
	$len  = static function ( $s ) {
		return mb_strlen( (string) $s, 'UTF-8' );
	};

	// The people.
	if ( isset( $data['billing_phone'] ) && '' !== (string) $data['billing_phone'] && '' === yf_phone( $data['billing_phone'], $p['cc_billing'] ) ) {
		$add( $gift ? __( 'Please check your phone number.', 'yalla-flora' ) : __( 'Please check the phone number.', 'yalla-flora' ) );
	}
	if ( $gift && yf_delivery_cart_needs() ) {
		$name = trim( (string) ( $data['shipping_first_name'] ?? '' ) );
		if ( '' !== $name && ( $len( $name ) < 2 || $len( $name ) > 80 ) ) {
			$add( __( 'Please write the recipient’s full name.', 'yalla-flora' ) );
		}
		$rp = (string) ( $data['shipping_phone'] ?? '' );
		if ( '' !== $rp && '' === yf_phone( $rp, $p['cc_shipping'] ) ) {
			$add( __( 'Please check the recipient’s phone number.', 'yalla-flora' ) );
		}
	}

	// The card.
	if ( yf_on( 'delivery.card' ) ) {
		if ( $len( $p['message'] ) > yf_delivery_card_max() ) {
			/* translators: %d: most characters. */
			$add( sprintf( __( 'The card message can be at most %d characters.', 'yalla-flora' ), yf_delivery_card_max() ) );
		}
		if ( yf_on( 'delivery.card_required' ) && '' === $p['message'] ) {
			$add( __( 'Please write a few words for the card.', 'yalla-flora' ) );
		}
	}
	if ( ! $p['map_ok'] ) {
		$add( __( 'The map link doesn’t look like a web address.', 'yalla-flora' ) );
	}

	if ( ! yf_delivery_cart_needs() ) {
		return;
	}

	// Where.
	$zone = '' !== $p['zone'] ? yf_delivery_zone( $p['zone'] ) : null;
	if ( ! $zone ) {
		$add( __( 'Please choose the city and neighbourhood to deliver to.', 'yalla-flora' ) );
		return;
	}
	if ( ! $zone['enabled'] ) {
		$add( __( 'We don’t deliver to this area at the moment. Please choose another one.', 'yalla-flora' ) );
		return;
	}
	if ( ! $zone['complete'] ) {
		$add( __( 'Please choose the neighbourhood.', 'yalla-flora' ) );
		return;
	}
	if ( $zone['min_order'] > 0 && yf_delivery_cart_value() < $zone['min_order'] ) {
		/* translators: 1: area, 2: amount. */
		$add( wp_strip_all_tags( sprintf( __( 'Orders delivered to %1$s start at %2$s. Add a little something to your basket.', 'yalla-flora' ), $zone['name'], yf_delivery_money_text( $zone['min_order'] ) ) ) );
	}

	// When.
	if ( '' === $p['date'] ) {
		$add( __( 'Please choose a delivery day.', 'yalla-flora' ) );
		return;
	}
	$day = yf_delivery_day( $p['date'], $zone, yf_now(), true, true, yf_delivery_cart_lead() );
	if ( ! $day['open'] ) {
		$add( yf_delivery_reason_text( $day['reason'] ) );
		return;
	}
	if ( $day['slots'] ) {
		$chosen = null;
		foreach ( $day['slots'] as $s ) {
			if ( $s['id'] === $p['slot'] ) {
				$chosen = $s;
			}
		}
		if ( ! $chosen ) {
			$add( __( 'Please choose a delivery time.', 'yalla-flora' ) );
		} elseif ( $chosen['full'] ) {
			$add( __( 'That delivery time has just filled up. Please choose another time.', 'yalla-flora' ) );
		} elseif ( ! $chosen['available'] ) {
			$add( __( 'That delivery time is no longer possible. Please choose a later one.', 'yalla-flora' ) );
		}
	}
}
add_action( 'woocommerce_after_checkout_validation', 'yf_delivery_validate', 10, 2 );

/**
 * The longest extra preparation time of the products in the cart.
 *
 * @return int Minutes.
 */
function yf_delivery_cart_lead() {
	$extra = 0;
	if ( function_exists( 'WC' ) && WC()->cart ) {
		foreach ( WC()->cart->get_cart() as $item ) {
			if ( isset( $item['data'] ) && $item['data'] instanceof WC_Product ) {
				$extra = max( $extra, yf_delivery_product_lead( $item['data'] ) );
			}
		}
	}
	return $extra;
}

/**
 * The basket's extra preparation time for checkout.js, refreshed with the
 * order review (WooCommerce swaps the fragment), so the day and time picker
 * offers only what the validation above will accept.
 *
 * @return string
 */
function yf_delivery_lead_marker() {
	return '<span class="yf-cart-lead" data-lead="' . esc_attr( (string) yf_delivery_cart_lead() ) . '" hidden></span>';
}

/**
 * Prints the marker in the checkout form.
 */
function yf_delivery_lead_marker_print() {
	if ( yf_delivery_on() && yf_delivery_cart_needs() ) {
		echo yf_delivery_lead_marker(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built and escaped above.
	}
}
add_action( 'woocommerce_checkout_before_customer_details', 'yf_delivery_lead_marker_print' );

/**
 * Sends the marker again with each order review refresh.
 *
 * @param array $fragments Selector => markup.
 * @return array
 */
function yf_delivery_lead_fragment( $fragments ) {
	if ( yf_delivery_on() && yf_delivery_cart_needs() ) {
		$fragments['.yf-cart-lead'] = yf_delivery_lead_marker();
	}
	return $fragments;
}
add_filter( 'woocommerce_update_order_review_fragments', 'yf_delivery_lead_fragment' );

/**
 * Saves the delivery on the new order (keys shared with the Yallapp plugin).
 *
 * @param WC_Order $order Order.
 * @param array    $data  Posted data.
 */
function yf_delivery_save_order( $order, $data ) {
	if ( ! yf_delivery_on() || ! $order instanceof WC_Order ) {
		return;
	}
	$p    = yf_delivery_posted();
	$gift = yf_delivery_gift_mode();
	if ( yf_delivery_cart_needs() ) {
		$zone = '' !== $p['zone'] ? yf_delivery_zone( $p['zone'], yf_default_lang() ) : null;
		if ( $zone ) {
			$order->update_meta_data( '_yf_zone', $zone['path'] );
			$order->update_meta_data( '_yf_zone_label', $zone['label'] );
		}
		if ( '' !== $p['date'] ) {
			$order->update_meta_data( '_yallapp_delivery_date', $p['date'] );
			foreach ( yf_delivery_slots_for( $p['date'] ) as $s ) {
				if ( $s['id'] === $p['slot'] ) {
					$order->update_meta_data( '_yallapp_delivery_slot', $s['id'] );
					$order->update_meta_data( '_yallapp_delivery_slot_label', $s['label'] );
				}
			}
		}
		$address = implode(
			', ',
			array_filter(
				array(
					(string) ( $data['shipping_address_1'] ?? '' ),
					(string) ( $data['shipping_address_2'] ?? '' ),
					(string) ( $data['shipping_city'] ?? '' ),
				)
			)
		);
		$order->update_meta_data(
			'_yallapp_recipient',
			array(
				'name'    => (string) ( $data['shipping_first_name'] ?? '' ),
				'phone'   => (string) ( $data['shipping_phone'] ?? '' ),
				'email'   => sanitize_email( (string) ( $data['shipping_yf_email'] ?? '' ) ),
				'address' => $address,
				'city'    => (string) ( $data['shipping_city'] ?? '' ),
				'country' => (string) ( $data['shipping_country'] ?? '' ),
			)
		);
		if ( '' !== $p['instructions'] ) {
			$order->update_meta_data( '_yf_delivery_instructions', $p['instructions'] );
		}
		if ( '' !== $p['map'] && $p['map_ok'] ) {
			$order->update_meta_data( '_yf_map_link', esc_url_raw( $p['map'] ) );
		}
	}
	if ( $gift ) {
		$order->update_meta_data(
			'_yallapp_sender',
			array(
				'name'  => trim( (string) ( $data['billing_first_name'] ?? '' ) . ' ' . (string) ( $data['billing_last_name'] ?? '' ) ),
				'phone' => (string) ( $data['billing_phone'] ?? '' ),
				'email' => (string) ( $data['billing_email'] ?? '' ),
			)
		);
	}
	if ( yf_on( 'delivery.card' ) && '' !== $p['message'] ) {
		$order->update_meta_data( '_yallapp_gift_message', mb_substr( $p['message'], 0, yf_delivery_card_max() ) );
		if ( '' !== $p['occasion'] ) {
			$order->update_meta_data( '_yf_occasion', $p['occasion'] );
		}
	}
	if ( yf_on( 'delivery.anonymous' ) && $p['anonymous'] ) {
		$order->update_meta_data( '_yallapp_gift_anonymous', '1' );
	}
	if ( yf_on( 'delivery.consent' ) && $p['consent'] ) {
		$order->update_meta_data( '_yf_marketing_consent', gmdate( 'c' ) );
	}
}
add_action( 'woocommerce_checkout_create_order', 'yf_delivery_save_order', 10, 2 );

/**
 * After the order exists: forget the day's counts, clear the chosen day,
 * pass on the marketing consent.
 *
 * @param WC_Order $order Order.
 */
function yf_delivery_order_created( $order ) {
	if ( ! $order instanceof WC_Order ) {
		return;
	}
	yf_delivery_forget_counts( (string) $order->get_meta( '_yallapp_delivery_date' ) );
	$sel = yf_delivery_selection();
	yf_delivery_set_selection(
		array(
			'zone' => $sel['zone'],
			'date' => '',
			'slot' => '',
		)
	);
	if ( $order->get_meta( '_yf_marketing_consent' ) ) {
		if ( $order->get_customer_id() ) {
			update_user_meta( $order->get_customer_id(), '_yf_marketing_consent', gmdate( 'c' ) );
		}
		/**
		 * A customer agreed to WhatsApp and email marketing at checkout.
		 *
		 * @param WC_Order $order Order.
		 * @param string   $phone Phone (E.164).
		 * @param string   $email Email.
		 */
		do_action( 'yf_marketing_consent', $order, $order->get_billing_phone(), $order->get_billing_email() );
	}
}
add_action( 'woocommerce_checkout_order_created', 'yf_delivery_order_created' );

/**
 * Data for the checkout script.
 *
 * @return array
 */
function yf_delivery_checkout_js_data() {
	global $wp_locale;
	$r      = yf_delivery_rules();
	$months = array();
	$days   = array();
	for ( $i = 1; $i <= 12; $i++ ) {
		$months[] = $wp_locale ? $wp_locale->get_month( $i ) : gmdate( 'F', gmmktime( 0, 0, 0, $i, 1 ) );
	}
	for ( $i = 0; $i < 7; $i++ ) {
		$days[] = $wp_locale ? $wp_locale->get_weekday_abbrev( $wp_locale->get_weekday( $i ) ) : (string) $i;
	}
	return array(
		'gift'      => yf_delivery_gift_mode(),
		'needs'     => yf_delivery_cart_needs(),
		'sel'       => yf_delivery_selection(),
		'today'     => yf_now()->format( 'Y-m-d' ),
		'modes'     => array(
			'sameDay' => $r['same_day'],
			'nextDay' => $r['next_day'],
			'pick'    => $r['pick_date'],
		),
		'daysAhead' => $r['days_ahead'],
		'firstDay'  => (int) get_option( 'start_of_week', 1 ),
		'months'    => $months,
		'weekdays'  => $days,
		'cardMax'   => yf_delivery_card_max(),
		'cartValue' => yf_delivery_cart_value(),
		'lead'      => yf_delivery_cart_lead(),
		'sender'    => '',
	);
}

/**
 * A step's opening markup (number in display serif, title, summary, edit).
 *
 * @param string $id    Step id.
 * @param int    $no    Number.
 * @param string $title Title.
 * @param string $lead  Small line under the title.
 */
function yf_delivery_step_open( $id, $no, $title, $lead = '' ) {
	?>
	<section class="yf-step" id="yf-step-<?php echo esc_attr( $id ); ?>" data-yf-step="<?php echo esc_attr( $id ); ?>" aria-labelledby="yf-step-<?php echo esc_attr( $id ); ?>-t">
		<header class="yf-step__head">
			<span class="yf-step__no" aria-hidden="true"><?php echo esc_html( yf_num( $no ) ); ?></span>
			<div class="yf-step__titles">
				<h2 class="yf-step__title" id="yf-step-<?php echo esc_attr( $id ); ?>-t"><?php echo esc_html( $title ); ?></h2>
				<?php if ( '' !== $lead ) : ?>
					<p class="yf-step__lead"><?php echo esc_html( $lead ); ?></p>
				<?php endif; ?>
				<p class="yf-step__sum" data-yf-sum hidden></p>
			</div>
			<button type="button" class="yf-btn yf-btn--link yf-btn--sm yf-step__edit" data-yf-edit hidden aria-controls="yf-step-<?php echo esc_attr( $id ); ?>-b"><?php esc_html_e( 'Edit', 'yalla-flora' ); ?></button>
		</header>
		<div class="yf-step__body" id="yf-step-<?php echo esc_attr( $id ); ?>-b">
	<?php
}

/**
 * A step's closing markup with its Continue button.
 *
 * @param bool $continue Show the Continue button.
 */
function yf_delivery_step_close( $continue = true ) {
	?>
			<p class="yf-step__err yf-notice yf-notice--error" data-yf-step-err role="alert" hidden></p>
			<?php if ( $continue ) : ?>
				<div class="yf-step__foot">
					<?php // The checkout script shows one step at a time and brings Back in from the second step on. ?>
					<button type="button" class="yf-step__back" data-yf-back hidden><?php yf_e_icon( 'arrow-left', 18, 'yf-step__back-i' ); ?><span><?php esc_html_e( 'Back', 'yalla-flora' ); ?></span></button>
					<button type="button" class="yf-btn yf-btn--dark yf-step__next" data-yf-next><span data-yf-next-t><?php esc_html_e( 'Continue', 'yalla-flora' ); ?></span><?php yf_e_icon( 'arrow-right', 18, 'yf-step__next-i' ); ?></button>
				</div>
			<?php endif; ?>
		</div>
	</section>
	<?php
}

/**
 * Prints WooCommerce fields of a fieldset.
 *
 * @param WC_Checkout $checkout Checkout.
 * @param string      $set      billing | shipping | account | order.
 * @param string[]    $only     Only these keys ([] = all).
 * @param string[]    $skip     Skip these keys.
 */
function yf_delivery_fields( $checkout, $set, array $only = array(), array $skip = array() ) {
	$fields = $checkout->get_checkout_fields( $set );
	if ( $only ) {
		$ordered = array();
		foreach ( $only as $k ) {
			if ( isset( $fields[ $k ] ) ) {
				$ordered[ $k ] = $fields[ $k ];
			}
		}
		$fields = $ordered;
	}
	foreach ( (array) $fields as $key => $field ) {
		if ( in_array( $key, $skip, true ) ) {
			continue;
		}
		if ( in_array( $key, array( 'billing_phone', 'shipping_phone' ), true ) ) {
			yf_delivery_phone_field( $checkout, $key, $field );
			continue;
		}
		woocommerce_form_field( $key, $field, $checkout->get_value( $key ) );
	}
}

/**
 * A phone field with a country select in front: the shop's own country and
 * the usual ones first, then every country by name, so any number in the
 * world can be written without its "+" (a number typed with "+" or "00"
 * keeps its own code).
 *
 * @param WC_Checkout $checkout Checkout.
 * @param string      $key      Field key.
 * @param array       $field    Field.
 */
function yf_delivery_phone_field( $checkout, $key, array $field ) {
	$cc_name = 'billing_phone' === $key ? 'yf_cc_billing' : 'yf_cc_shipping';
	$all     = yf_auth_countries_raw();
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- only re-selects what was posted.
	$posted = isset( $_POST[ $cc_name ] ) ? sanitize_text_field( wp_unslash( $_POST[ $cc_name ] ) ) : '';
	$cur    = strtoupper( $posted );
	if ( ! isset( $all[ $cur ] ) ) {
		// Digits from an older form: the first country with that code.
		$dial = yf_delivery_phone_dial( $posted );
		$cur  = yf_delivery_phone_home();
		if ( '' !== $dial && $all[ $cur ][1] !== $dial ) {
			foreach ( $all as $iso => $c ) {
				if ( $c[1] === $dial ) {
					$cur = $iso;
					break;
				}
			}
		}
	}
	$names = array();
	foreach ( yf_auth_countries( true ) as $c ) {
		$names[ $c[0] ] = $c[1];
	}
	$picked = false;
	$option = static function ( $iso ) use ( $all, $names, $cur, &$picked ) {
		$on     = ! $picked && $iso === $cur;
		$picked = $picked || $on;
		// The mark keeps the "+" before the digits on right-to-left pages.
		$label = "\u{200E}+" . $all[ $iso ][1] . ' · ' . ( $names[ $iso ] ?? $all[ $iso ][0] );
		return '<option value="' . esc_attr( $iso ) . '" data-dial="' . esc_attr( $all[ $iso ][1] ) . '"' . ( $on ? ' selected' : '' ) . '>' . esc_html( $label ) . '</option>';
	};
	$sel  = '<select class="yf-select yf-cc" name="' . esc_attr( $cc_name ) . '" aria-label="' . esc_attr__( 'Country calling code', 'yalla-flora' ) . '">';
	$sel .= '<optgroup label="' . esc_attr_x( 'Most used', 'phone countries', 'yalla-flora' ) . '">';
	foreach ( yf_delivery_phone_frequent() as $iso ) {
		$sel .= $option( $iso );
	}
	$sel .= '</optgroup><optgroup label="' . esc_attr_x( 'All countries', 'phone countries', 'yalla-flora' ) . '">';
	foreach ( array_keys( $names ) as $iso ) {
		$sel .= $option( $iso );
	}
	$sel .= '</optgroup></select>';
	$html = woocommerce_form_field( $key, array_merge( $field, array( 'return' => true ) ), $checkout->get_value( $key ) );
	// Put the calling code inside the field's input wrapper, before the input.
	$html = preg_replace( '/(<span class="woocommerce-input-wrapper">)/', '$1<span class="yf-phone">' . $sel, $html, 1 );
	$html = preg_replace( '/(<input[^>]+>)/', '$1</span>', $html, 1 );
	echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce field markup plus our escaped select.
}

/**
 * Makes the WooCommerce checkout page use the classic [woocommerce_checkout]
 * shortcode (the gift checkout is built on it). The block content is kept in
 * post meta so it can be restored.
 *
 * @return string State after: classic | switched | missing.
 */
function yf_delivery_use_classic_checkout() {
	$state = yf_delivery_checkout_page_state();
	if ( 'block' !== $state && 'other' !== $state ) {
		return $state;
	}
	$id   = (int) wc_get_page_id( 'checkout' );
	$post = get_post( $id );
	update_post_meta( $id, '_yf_checkout_backup', wp_slash( $post->post_content ) );
	wp_update_post(
		array(
			'ID'           => $id,
			'post_content' => "<!-- wp:shortcode -->\n[woocommerce_checkout]\n<!-- /wp:shortcode -->",
		)
	);
	return 'switched';
}

/**
 * What the checkout page holds: classic (shortcode) | block | missing | other.
 *
 * @return string
 */
function yf_delivery_checkout_page_state() {
	if ( ! function_exists( 'wc_get_page_id' ) ) {
		return 'missing';
	}
	$id   = (int) wc_get_page_id( 'checkout' );
	$post = $id > 0 ? get_post( $id ) : null;
	if ( ! $post ) {
		return 'missing';
	}
	if ( has_shortcode( $post->post_content, 'woocommerce_checkout' ) ) {
		return 'classic';
	}
	if ( has_block( 'woocommerce/checkout', $post ) ) {
		return 'block';
	}
	return 'other';
}

/**
 * On theme activation: use the classic checkout.
 */
function yf_delivery_after_switch_theme() {
	if ( yf_wc() && yf_on( 'delivery.force_classic' ) ) {
		yf_delivery_use_classic_checkout();
	}
}
add_action( 'after_switch_theme', 'yf_delivery_after_switch_theme' );

/**
 * While the checkout page still holds the Checkout block, render the
 * classic checkout in its place.
 *
 * @param string $content Block output.
 * @return string
 */
function yf_delivery_block_fallback( $content ) {
	if ( ! yf_delivery_on() || ! yf_on( 'delivery.force_classic' ) || is_admin() || ! shortcode_exists( 'woocommerce_checkout' ) ) {
		return $content;
	}
	if ( wp_script_is( 'wc-checkout', 'registered' ) ) {
		wp_enqueue_script( 'wc-checkout' );
	}
	return do_shortcode( '[woocommerce_checkout]' );
}
add_filter( 'render_block_woocommerce/checkout', 'yf_delivery_block_fallback' );
