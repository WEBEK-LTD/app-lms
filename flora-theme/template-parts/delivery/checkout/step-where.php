<?php
/**
 * Checkout step: where (zone selects driven by the zone tree, then the
 * street, landmark, map link and instructions).
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$checkout = $args['checkout'];
$sel      = yf_delivery_selection();
$tree     = yf_delivery_zones_public();
$path     = '' !== $sel['zone'] ? explode( '/', $sel['zone'] ) : array();
if ( ! $path && 1 === count( $tree ) ) {
	$path = array( $tree[0]['id'] );
}
$levels = array(
	array( $tree, __( 'Country', 'yalla-flora' ), __( 'Choose a country', 'yalla-flora' ), 'yf_zone_country' ),
);
$list   = $tree;
foreach ( array( 1 => array( __( 'City', 'yalla-flora' ), __( 'Choose a city', 'yalla-flora' ), 'yf_zone_city' ), 2 => array( __( 'Neighbourhood', 'yalla-flora' ), __( 'Choose a neighbourhood', 'yalla-flora' ), 'yf_zone_area' ) ) as $depth => $meta ) {
	$found = null;
	foreach ( $list as $n ) {
		if ( isset( $path[ $depth - 1 ] ) && $n['id'] === $path[ $depth - 1 ] ) {
			$found = $n;
		}
	}
	$list            = $found && ! empty( $found['children'] ) ? $found['children'] : array();
	$levels[ $depth ] = array( $list, $meta[0], $meta[1], $meta[2] );
}
$country = '';
foreach ( $tree as $c ) {
	if ( isset( $path[0] ) && $c['id'] === $path[0] ) {
		$country = $c['code'] ?? '';
	}
}
yf_delivery_step_open( 'where', (int) $args['no'], $args['title'], __( 'Choose the city and neighbourhood: the delivery price and times follow.', 'yalla-flora' ) );
?>
<div class="yf-zone" data-yf-zone>
	<div class="yf-zone__selects">
		<?php foreach ( $levels as $depth => $lv ) : ?>
			<p class="form-row yf-field yf-zone__level validate-required" data-yf-level="<?php echo (int) $depth; ?>"<?php echo ( 0 === $depth && 1 === count( $tree ) ) || ( $depth > 0 && ! $lv[0] ) ? ' hidden' : ''; ?>>
				<label class="yf-label" for="<?php echo esc_attr( $lv[3] ); ?>"><?php echo esc_html( $lv[1] ); ?>&nbsp;<abbr class="required" title="<?php esc_attr_e( 'required', 'yalla-flora' ); ?>">*</abbr></label>
				<select class="yf-select" id="<?php echo esc_attr( $lv[3] ); ?>" name="<?php echo esc_attr( $lv[3] ); ?>" data-yf-zone-select="<?php echo (int) $depth; ?>" autocomplete="off">
					<option value=""><?php echo esc_html( $lv[2] ); ?></option>
					<?php foreach ( $lv[0] as $n ) : ?>
						<option value="<?php echo esc_attr( $n['id'] ); ?>"<?php selected( isset( $path[ $depth ] ) && $path[ $depth ] === $n['id'] ); ?>><?php echo esc_html( $n['name'] ); ?></option>
					<?php endforeach; ?>
				</select>
			</p>
		<?php endforeach; ?>
	</div>
	<input type="hidden" name="yf_zone" value="<?php echo esc_attr( $sel['zone'] ); ?>" data-yf-zone-path>
	<input type="hidden" name="shipping_country" id="shipping_country" value="<?php echo esc_attr( $country ); ?>">
	<input type="hidden" name="shipping_city" id="shipping_city" value="">
	<div class="yf-zone__info" data-yf-zone-info aria-live="polite" hidden></div>
</div>

<div class="woocommerce-shipping-fields yf-co__set">
	<?php do_action( 'woocommerce_before_checkout_shipping_form', $checkout ); ?>
	<div class="yf-co__fields">
		<?php yf_delivery_fields( $checkout, 'shipping', array(), array( 'shipping_first_name', 'shipping_phone', 'shipping_yf_email' ) ); ?>
	</div>
	<?php do_action( 'woocommerce_after_checkout_shipping_form', $checkout ); ?>
</div>

<?php if ( yf_on( 'delivery.map_link' ) ) : ?>
	<p class="form-row form-row-wide yf-field yf-co__map">
		<label class="yf-label" for="yf_map_link"><?php esc_html_e( 'Map link', 'yalla-flora' ); ?> <span class="optional"><?php esc_html_e( '(optional)', 'yalla-flora' ); ?></span></label>
		<span class="yf-co__map-row">
			<input type="url" class="yf-input input-text" id="yf_map_link" name="yf_map_link" inputmode="url" placeholder="https://maps.app.goo.gl/…" autocomplete="off" aria-describedby="yf_map_link-d">
			<button type="button" class="yf-btn yf-btn--ghost yf-btn--sm" data-yf-locate hidden><?php esc_html_e( 'Use my location', 'yalla-flora' ); ?></button>
		</span>
		<span class="description" id="yf_map_link-d"><?php esc_html_e( 'A pin from Google Maps or WhatsApp helps our driver find riads and new buildings.', 'yalla-flora' ); ?></span>
	</p>
<?php endif; ?>

<div class="woocommerce-additional-fields yf-co__set">
	<?php do_action( 'woocommerce_before_order_notes', $checkout ); ?>
	<?php if ( yf_on( 'delivery.instructions' ) ) : ?>
		<p class="form-row form-row-wide yf-field">
			<label class="yf-label" for="yf_delivery_instructions"><?php esc_html_e( 'Instructions for the driver', 'yalla-flora' ); ?> <span class="optional"><?php esc_html_e( '(optional)', 'yalla-flora' ); ?></span></label>
			<textarea class="yf-textarea input-text" id="yf_delivery_instructions" name="yf_delivery_instructions" rows="3" maxlength="500" placeholder="<?php esc_attr_e( 'Leave with the concierge; call before ringing; it’s a surprise, don’t mention the sender…', 'yalla-flora' ); ?>"></textarea>
		</p>
	<?php endif; ?>
	<?php if ( $checkout->get_checkout_fields( 'order' ) ) : ?>
		<div class="yf-co__fields">
			<?php yf_delivery_fields( $checkout, 'order' ); ?>
		</div>
	<?php endif; ?>
	<?php do_action( 'woocommerce_after_order_notes', $checkout ); ?>
</div>
<?php
yf_delivery_step_close();
