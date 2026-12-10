<?php
/**
 * Checkout step: who it is for (WooCommerce shipping name and phone).
 *
 * @package YallaFlora
 *
 * @var array $args checkout (WC_Checkout), no, title, gift.
 */

defined( 'ABSPATH' ) || exit;

$checkout = $args['checkout'];
yf_delivery_step_open( 'to', (int) $args['no'], $args['title'], __( 'The person who will open the door to the flowers.', 'yalla-flora' ) );
?>
<div class="yf-co__fields">
	<?php yf_delivery_fields( $checkout, 'shipping', array( 'shipping_first_name', 'shipping_phone', 'shipping_yf_email' ) ); ?>
</div>
<?php
yf_delivery_step_close();
