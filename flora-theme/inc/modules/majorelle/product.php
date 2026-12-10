<?php
/**
 * Majorelle product page (LIGHT-STAGE §7 "Product page"):
 * - the kicker over the title: catalogue number and kinds;
 * - the delivery choice in the basket form — Today (before the cut-off),
 *   Tomorrow, or a date and an hour — from Delivery settings; the choice
 *   goes into the Delivery module's session, so the checkout opens on it;
 * - on phones a fixed rose "Add to basket · price" bar.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The kicker over the product's title.
 */
function yf_mj_product_kicker() {
	global $product;
	if ( ! yf_mj_active() || ! $product instanceof WC_Product ) {
		return;
	}
	$d = yf_mj_pdata( $product );
	if ( ! $d ) {
		return;
	}
	$bits = array( 'No. ' . $d['no'] );
	foreach ( array_slice( $d['cats'], 0, 2 ) as $c ) {
		$bits[] = $c;
	}
	echo '<p class="mj-kick mj-pkick">' . esc_html( implode( ' · ', $bits ) ) . '</p>';
}
add_action( 'woocommerce_single_product_summary', 'yf_mj_product_kicker', 4 );

/**
 * Days the visitor can choose on the product page, with the zone used.
 *
 * @param WC_Product $p Product.
 * @return array|null zone (path), today, tomorrow (day arrays), min, max, cutoff.
 */
function yf_mj_when_data( $p ) {
	if ( ! function_exists( 'yf_delivery_on' ) || ! yf_delivery_on() || ! function_exists( 'yf_delivery_day' ) ) {
		return null;
	}
	if ( ! $p->is_type( 'variable' ) && ! $p->needs_shipping() ) {
		return null;
	}
	$zone  = function_exists( 'yf_delivery_promise_zone' ) ? yf_delivery_promise_zone() : null;
	$now   = yf_now();
	$extra = function_exists( 'yf_delivery_product_lead' ) ? yf_delivery_product_lead( $p ) : 0;
	$r     = yf_delivery_rules();
	$today = yf_delivery_day( $now->format( 'Y-m-d' ), $zone, $now, false, false, $extra );
	$tom   = yf_delivery_day( $now->modify( '+1 day' )->format( 'Y-m-d' ), $zone, $now, false, false, $extra );
	return array(
		'zone'     => $zone ? (string) $zone['path'] : '',
		'today'    => $today,
		'tomorrow' => $tom,
		'pick'     => ! empty( $r['pick_date'] ),
		'min'      => $now->format( 'Y-m-d' ),
		'max'      => $now->modify( '+' . (int) $r['days_ahead'] . ' days' )->format( 'Y-m-d' ),
		'cutoff'   => $zone && '' !== (string) $zone['cutoff'] ? (string) $zone['cutoff'] : (string) $r['cutoff'],
	);
}

/**
 * The delivery choice, inside the basket form.
 */
function yf_mj_when_field() {
	global $product;
	if ( ! yf_mj_active() || ! $product instanceof WC_Product ) {
		return;
	}
	$w = yf_mj_when_data( $product );
	if ( ! $w || ( ! $w['today']['open'] && ! $w['tomorrow']['open'] && ! $w['pick'] ) ) {
		return;
	}
	$sel   = function_exists( 'yf_delivery_selection' ) ? yf_delivery_selection() : array( 'date' => '' );
	$first = $w['today']['open'] ? 'today' : ( $w['tomorrow']['open'] ? 'tomorrow' : 'pick' );
	if ( '' !== $sel['date'] && $sel['date'] !== $w['today']['date'] && $sel['date'] !== $w['tomorrow']['date'] && $w['pick'] ) {
		$first = 'pick';
	} elseif ( $sel['date'] === $w['tomorrow']['date'] && $w['tomorrow']['open'] ) {
		$first = 'tomorrow';
	}
	$opts = array();
	if ( $w['today']['open'] ) {
		/* translators: %s: cut-off time, e.g. 15:00 */
		$opts['today'] = array( __( 'Today', 'yalla-flora' ), sprintf( __( 'Before %s', 'yalla-flora' ), $w['cutoff'] ), $w['today']['date'] );
	}
	if ( $w['tomorrow']['open'] ) {
		$opts['tomorrow'] = array(
			__( 'Tomorrow', 'yalla-flora' ),
			/* translators: %s: time, e.g. 10:00 */
			$w['tomorrow']['first'] ? sprintf( __( 'From %s', 'yalla-flora' ), $w['tomorrow']['first']['start'] ) : __( 'Any slot', 'yalla-flora' ),
			$w['tomorrow']['date'],
		);
	}
	if ( $w['pick'] ) {
		$opts['pick'] = array( __( 'Pick a date', 'yalla-flora' ), __( '+ hour', 'yalla-flora' ), 'pick' === $first ? $sel['date'] : '' );
	}
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : '';
	?>
	<fieldset class="mj-when" data-mj-when data-zone="<?php echo esc_attr( $w['zone'] ); ?>" data-rest="<?php echo esc_url( rest_url( 'yalla-flora/v1/delivery/slots' ) ); ?>" data-lang="<?php echo esc_attr( $lang ); ?>">
		<legend class="mj-kick"><?php esc_html_e( 'Delivery', 'yalla-flora' ); ?></legend>
		<div class="mj-when__opts">
			<?php foreach ( $opts as $k => $o ) : ?>
				<label class="mj-when__opt">
					<input type="radio" name="yf_mj_when" value="<?php echo esc_attr( $k ); ?>" data-date="<?php echo esc_attr( $o[2] ); ?>" <?php checked( $first, $k ); ?>>
					<span><b><?php echo esc_html( $o[0] ); ?></b><small class="mj-mono"><?php echo esc_html( $o[1] ); ?></small></span>
				</label>
			<?php endforeach; ?>
		</div>
		<?php if ( $w['pick'] ) : ?>
			<div class="mj-when__pick" data-mj-when-pick<?php echo 'pick' === $first ? '' : ' hidden'; ?>>
				<label><span class="mj-mono"><?php esc_html_e( 'Date', 'yalla-flora' ); ?></span><input type="date" data-mj-when-date min="<?php echo esc_attr( $w['min'] ); ?>" max="<?php echo esc_attr( $w['max'] ); ?>" value="<?php echo esc_attr( 'pick' === $first ? $sel['date'] : '' ); ?>"></label>
				<label><span class="mj-mono"><?php esc_html_e( 'Hour', 'yalla-flora' ); ?></span><select name="yf_mj_slot" data-mj-when-slot><option value=""><?php esc_html_e( 'Any time', 'yalla-flora' ); ?></option></select></label>
				<p class="mj-when__msg" data-mj-when-msg aria-live="polite"></p>
			</div>
		<?php endif; ?>
		<input type="hidden" name="yf_mj_date" value="<?php echo esc_attr( isset( $opts[ $first ] ) ? $opts[ $first ][2] : '' ); ?>" data-mj-when-value>
		<?php wp_nonce_field( 'yf_mj_when', 'yf_mj_when_nonce', false ); ?>
	</fieldset>
	<?php
}
add_action( 'woocommerce_before_add_to_cart_button', 'yf_mj_when_field', 5 );

/**
 * Keeps the chosen day (and hour) for the checkout.
 */
function yf_mj_when_save() {
	if ( ! isset( $_POST['yf_mj_when_nonce'], $_POST['yf_mj_date'] ) || ! wp_verify_nonce( sanitize_key( $_POST['yf_mj_when_nonce'] ), 'yf_mj_when' ) || ! function_exists( 'yf_delivery_set_selection' ) ) {
		return;
	}
	$date = sanitize_text_field( wp_unslash( $_POST['yf_mj_date'] ) );
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		return;
	}
	$sel         = yf_delivery_selection();
	$sel['date'] = $date;
	$sel['slot'] = isset( $_POST['yf_mj_slot'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_mj_slot'] ) ) : '';
	yf_delivery_set_selection( $sel );
}
add_action( 'woocommerce_add_to_cart', 'yf_mj_when_save', 20, 0 );

/**
 * Phones: the fixed rose basket bar (the form's own button does the work).
 */
function yf_mj_buy_bar() {
	if ( ! yf_mj_active() || ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	$p = wc_get_product( get_queried_object_id() );
	if ( ! $p || ! $p->is_purchasable() || ! $p->is_in_stock() || ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) {
		return;
	}
	$d = yf_mj_pdata( $p );
	?>
	<div class="mj-buybar" data-mj-buybar>
		<button type="button" class="mj-buybar__btn" data-mj-buy>
			<span>
				<?php
				/* translators: %s: price */
				echo esc_html( sprintf( __( 'Add to basket · %s', 'yalla-flora' ), $d['price'] ) );
				?>
			</span>
			<i aria-hidden="true"><svg viewBox="0 0 14 14" width="14" height="14" focusable="false"><path d="M7 0v14M0 7h14" stroke="currentColor" stroke-width="1.6"/></svg></i>
		</button>
	</div>
	<?php
}
add_action( 'wp_footer', 'yf_mj_buy_bar', 5 );

/**
 * Body class: the product page trades the tab bar for the basket bar.
 *
 * @param string[] $c Classes.
 * @return string[]
 */
function yf_mj_product_body( $c ) {
	if ( yf_mj_active() && function_exists( 'is_product' ) && is_product() ) {
		$c[] = 'mj-has-buybar';
	}
	return $c;
}
add_filter( 'body_class', 'yf_mj_product_body' );

/**
 * Sign-in and account (LIGHT-STAGE "Account"): beside the forms, the shop's
 * best seller with a cut-out stands on a lit floor, like the shop hero.
 *
 * @param string $html Markup so far.
 * @return string
 */
function yf_mj_auth_art( $html ) {
	if ( ! yf_mj_active() || '' !== $html ) {
		return $html;
	}
	$ranks = yf_mj_ranks( 'month' );
	foreach ( (array) ( $ranks['rows'] ?? array() ) as $row ) {
		$d = yf_mj_pdata( (int) $row['id'] );
		if ( $d && $d['cut'] ) {
			return '<div class="mj-authstage" style="' . esc_attr( yf_mj_tint( $d['rgb'] ) ) . '"><i class="mj-authstage__glow"></i><svg class="mj-authstage__floor" viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true" focusable="false"><ellipse cx="400" cy="80" rx="390" ry="70"/><ellipse cx="400" cy="80" rx="280" ry="48"/></svg><figure class="mj-authstage__obj">' . yf_mj_obj( $d, '', array( 'alt' => '', 'sizes' => '(min-width: 900px) 360px, 60vw' ) ) . '</figure></div>';
		}
	}
	return $html;
}
add_filter( 'yf_auth_art', 'yf_mj_auth_art' );
