<?php
/**
 * Checkout step: when (Today / Tomorrow / Pick a date, a calendar, time slots).
 * Drawn by assets/js/checkout.js from the delivery REST routes.
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$sel   = yf_delivery_selection();
$rules = yf_delivery_rules();
$cards = array();
if ( $rules['same_day'] ) {
	$cards['today'] = __( 'Today', 'yalla-flora' );
}
if ( $rules['next_day'] ) {
	$cards['tomorrow'] = __( 'Tomorrow', 'yalla-flora' );
}
if ( $rules['pick_date'] ) {
	$cards['pick'] = __( 'Pick a date', 'yalla-flora' );
}
yf_delivery_step_open( 'when', (int) $args['no'], $args['title'], __( 'Choose the day, then a delivery time, in the shop’s local time.', 'yalla-flora' ) );
?>
<input type="hidden" name="yf_delivery_date" value="<?php echo esc_attr( $sel['date'] ); ?>" data-yf-date>
<input type="hidden" name="yf_delivery_slot" value="<?php echo esc_attr( $sel['slot'] ); ?>" data-yf-slot>
<div class="yf-when" data-yf-when>
	<p class="yf-when__hint" data-yf-when-hint><?php esc_html_e( 'Choose where to deliver first: the days and times depend on the neighbourhood.', 'yalla-flora' ); ?></p>
	<div class="yf-when__cards" role="radiogroup" aria-label="<?php esc_attr_e( 'Delivery day', 'yalla-flora' ); ?>" data-yf-cards>
		<?php foreach ( $cards as $k => $label ) : ?>
			<button type="button" class="yf-when__card" role="radio" aria-checked="false" data-yf-card="<?php echo esc_attr( $k ); ?>" disabled>
				<span class="yf-when__k"><?php echo esc_html( $label ); ?></span>
				<span class="yf-when__v" data-yf-card-v>&nbsp;</span>
			</button>
		<?php endforeach; ?>
	</div>
	<div class="yf-cal" data-yf-cal hidden></div>
	<div class="yf-when__slots" data-yf-slots-wrap hidden>
		<p class="yf-when__day" data-yf-slots-title></p>
		<div class="yf-slots" role="radiogroup" aria-label="<?php esc_attr_e( 'Delivery time', 'yalla-flora' ); ?>" data-yf-slots></div>
	</div>
	<p class="yf-when__msg" data-yf-when-msg aria-live="polite"></p>
</div>
<?php
yf_delivery_step_close();
