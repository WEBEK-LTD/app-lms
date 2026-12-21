<?php
/**
 * Herbier: the product page's commerce pieces (GREENHOUSE.md §8, "Product").
 *
 * - The delivery choice in the basket form: Today (before the cut-off),
 *   Tomorrow, or a date and an hour, read from Delivery. The choice goes
 *   into Delivery's own session, so the checkout opens on it.
 * - The product's arrival for the glass tag, live from Delivery.
 * - On phones, the sticky poppy "Add to basket · price" bar (the form's
 *   own button does the work).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Days the visitor can choose for a product, from Delivery.
 *
 * @param WC_Product $p Product.
 * @return array|null zone, today, tomorrow (day arrays), pick, min, max, cutoff.
 */
function yf_hb_when_data( $p ) {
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
	return array(
		'zone'     => $zone ? (string) $zone['path'] : '',
		'today'    => yf_delivery_day( $now->format( 'Y-m-d' ), $zone, $now, false, false, $extra ),
		'tomorrow' => yf_delivery_day( $now->modify( '+1 day' )->format( 'Y-m-d' ), $zone, $now, false, false, $extra ),
		'pick'     => ! empty( $r['pick_date'] ),
		'min'      => $now->format( 'Y-m-d' ),
		'max'      => $now->modify( '+' . (int) $r['days_ahead'] . ' days' )->format( 'Y-m-d' ),
		'cutoff'   => $zone && '' !== (string) $zone['cutoff'] ? (string) $zone['cutoff'] : (string) $r['cutoff'],
	);
}

/**
 * The delivery choice, inside the basket form.
 */
function yf_hb_when_field() {
	global $product;
	if ( ! yf_hb_active() || ! $product instanceof WC_Product || ! is_product() ) {
		return;
	}
	$w = yf_hb_when_data( $product );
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
		$opts['today'] = array( __( 'Today', 'yalla-flora' ), '' !== $w['cutoff'] ? sprintf( __( 'Before %s', 'yalla-flora' ), $w['cutoff'] ) : __( 'Any slot', 'yalla-flora' ), $w['today']['date'] );
	}
	if ( $w['tomorrow']['open'] ) {
		$first_slot = null;
		foreach ( (array) ( $w['tomorrow']['slots'] ?? array() ) as $s ) {
			if ( ! empty( $s['available'] ) ) {
				$first_slot = $s;
				break;
			}
		}
		/* translators: %s: time, e.g. 10:00 */
		$opts['tomorrow'] = array( __( 'Tomorrow', 'yalla-flora' ), $first_slot ? sprintf( __( 'From %s', 'yalla-flora' ), $first_slot['start'] ) : __( 'Any slot', 'yalla-flora' ), $w['tomorrow']['date'] );
	}
	if ( $w['pick'] ) {
		$opts['pick'] = array( __( 'Pick a date', 'yalla-flora' ), __( 'and an hour', 'yalla-flora' ), 'pick' === $first ? $sel['date'] : '' );
	}
	$lang = function_exists( 'yf_lang' ) ? yf_lang() : '';
	?>
	<fieldset class="hb-when" data-hb-when data-zone="<?php echo esc_attr( $w['zone'] ); ?>" data-rest="<?php echo esc_url( rest_url( 'yalla-flora/v1/delivery/slots' ) ); ?>" data-lang="<?php echo esc_attr( $lang ); ?>" data-lead="<?php echo (int) ( function_exists( 'yf_delivery_product_lead' ) ? yf_delivery_product_lead( $product ) : 0 ); ?>">
		<legend class="hb-kick"><?php esc_html_e( 'Delivery', 'yalla-flora' ); ?></legend>
		<div class="hb-when__opts">
			<?php foreach ( $opts as $k => $o ) : ?>
				<label class="hb-when__opt">
					<input type="radio" name="yf_hb_when" value="<?php echo esc_attr( $k ); ?>" data-date="<?php echo esc_attr( $o[2] ); ?>" <?php checked( $first, $k ); ?>>
					<span><b><?php echo esc_html( $o[0] ); ?></b><small class="hb-m"><?php echo esc_html( $o[1] ); ?></small></span>
				</label>
			<?php endforeach; ?>
		</div>
		<?php if ( $w['pick'] ) : ?>
			<div class="hb-when__pick" data-hb-when-pick<?php echo 'pick' === $first ? '' : ' hidden'; ?>>
				<label><span class="hb-m"><?php esc_html_e( 'Date', 'yalla-flora' ); ?></span><input type="date" data-hb-when-date min="<?php echo esc_attr( $w['min'] ); ?>" max="<?php echo esc_attr( $w['max'] ); ?>" value="<?php echo esc_attr( 'pick' === $first ? $sel['date'] : '' ); ?>"></label>
				<label><span class="hb-m"><?php esc_html_e( 'Hour', 'yalla-flora' ); ?></span><select name="yf_hb_slot" data-hb-when-slot><option value=""><?php esc_html_e( 'Any time', 'yalla-flora' ); ?></option></select></label>
				<p class="hb-when__msg" data-hb-when-msg aria-live="polite"></p>
			</div>
		<?php endif; ?>
		<input type="hidden" name="yf_hb_date" value="<?php echo esc_attr( isset( $opts[ $first ] ) ? $opts[ $first ][2] : '' ); ?>" data-hb-when-value>
		<input type="hidden" name="yf_hb_touched" value="" data-hb-when-touched>
		<?php wp_nonce_field( 'yf_hb_when', 'yf_hb_when_nonce', false ); ?>
	</fieldset>
	<?php
}
add_action( 'woocommerce_before_add_to_cart_button', 'yf_hb_when_field', 5 );

/**
 * Keeps the chosen day (and hour) for the checkout.
 */
function yf_hb_when_save() {
	if ( ! isset( $_POST['yf_hb_when_nonce'], $_POST['yf_hb_date'] ) || ! wp_verify_nonce( sanitize_key( $_POST['yf_hb_when_nonce'] ), 'yf_hb_when' ) || ! function_exists( 'yf_delivery_set_selection' ) ) {
		return;
	}
	// Only when the shopper used the picker: adding another bouquet keeps the day and time already chosen.
	if ( empty( $_POST['yf_hb_touched'] ) ) {
		return;
	}
	$date = sanitize_text_field( wp_unslash( $_POST['yf_hb_date'] ) );
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		return;
	}
	$sel         = yf_delivery_selection();
	$sel['date'] = $date;
	$sel['slot'] = isset( $_POST['yf_hb_slot'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_hb_slot'] ) ) : '';
	yf_delivery_set_selection( $sel );
}
add_action( 'woocommerce_add_to_cart', 'yf_hb_when_save', 20, 0 );

/**
 * The product's arrival for the glass tag: "Arrives today · 1 h 51 min"
 * while today is open (the time left to order, kept live by the clock
 * script), otherwise Delivery's own words for the next day.
 *
 * @param WC_Product $p Product.
 * @return array{deadline:int,text:string,tpl:string,next:string}|null
 */
function yf_hb_arrival( $p ) {
	if ( ! function_exists( 'yf_delivery_promise_data' ) ) {
		return null;
	}
	$d = yf_delivery_promise_data( $p );
	if ( ! $d ) {
		return null;
	}
	/* translators: %s: time left to order, like "1 h 51 min" */
	$tpl = __( 'Arrives today · %s', 'yalla-flora' );
	if ( 'today' === $d['when'] && ! empty( $d['deadline'] ) ) {
		$left = max( 60, (int) $d['deadline'] - yf_now()->getTimestamp() );
		return array(
			'deadline' => (int) $d['deadline'],
			'text'     => sprintf( $tpl, yf_hb_dur( $left ) ),
			'tpl'      => $tpl,
			'next'     => (string) $d['after'],
		);
	}
	return array(
		'deadline' => 0,
		'text'     => (string) $d['text'],
		'tpl'      => $tpl,
		'next'     => (string) $d['text'],
	);
}

/**
 * Phones: the sticky poppy basket bar.
 */
function yf_hb_buy_bar() {
	if ( ! yf_hb_active() || ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	$p = wc_get_product( get_queried_object_id() );
	if ( ! $p || ! $p->is_purchasable() || ! $p->is_in_stock() || ( function_exists( 'yf_shop_catalog_mode' ) && yf_shop_catalog_mode() ) ) {
		return;
	}
	$price = wp_strip_all_tags( wc_price( (float) wc_get_price_to_display( $p, array( 'price' => $p->is_type( 'variable' ) ? $p->get_variation_price( 'min', true ) : $p->get_price() ) ) ) );
	?>
	<div class="hb-buybar" data-hb-buybar>
		<button type="button" class="hb-buybar__btn" data-hb-buy>
			<span data-hb-buy-label>
				<?php
				/* translators: %s: price */
				echo esc_html( sprintf( __( 'Add to basket · %s', 'yalla-flora' ), html_entity_decode( $price, ENT_QUOTES, 'UTF-8' ) ) );
				?>
			</span>
			<?php echo yf_hb_icon( 'add', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</button>
	</div>
	<?php
}
add_action( 'wp_footer', 'yf_hb_buy_bar', 5 );

/**
 * Body class: on phones the product page trades the tab bar for the basket bar.
 *
 * @param string[] $c Classes.
 * @return string[]
 */
function yf_hb_product_body( $c ) {
	if ( yf_hb_active() && function_exists( 'is_product' ) && is_product() ) {
		$c[] = 'hb-has-buybar';
	}
	return $c;
}
add_filter( 'body_class', 'yf_hb_product_body' );

/**
 * Basket (sheet and page) and checkout: each line shows its product's
 * cut-out (the photograph in a glass pane when there is none).
 *
 * @param string $html Thumbnail markup.
 * @param array  $item Cart item.
 * @return string
 */
function yf_hb_cart_thumb( $html, $item ) {
	if ( ! yf_hb_active() || empty( $item['data'] ) || ! $item['data'] instanceof WC_Product ) {
		return $html;
	}
	$p   = $item['data'];
	$pid = $p->get_parent_id() ? $p->get_parent_id() : $p->get_id();
	return yf_hb_cut_img( $pid, 'sm', array( 'alt' => '', 'class' => 'hb-cart-cut' ) );
}
add_filter( 'woocommerce_cart_item_thumbnail', 'yf_hb_cart_thumb', 20, 2 );

/**
 * The basket sheet's delivery line, from Delivery: "Delivery · Order within
 * 2 h 10 min for delivery today in Marrakech" (or the next day's words).
 */
function yf_hb_mini_delivery() {
	if ( ! yf_hb_active() || ! function_exists( 'yf_delivery_promise' ) ) {
		return;
	}
	$text = yf_delivery_promise();
	if ( '' === $text ) {
		return;
	}
	echo '<p class="hb-mini-dlv"><span class="hb-m">' . esc_html__( 'Delivery', 'yalla-flora' ) . '</span><span>' . esc_html( $text ) . '</span></p>';
}
add_action( 'yf_mini_cart_before_footer', 'yf_hb_mini_delivery', 20 );
