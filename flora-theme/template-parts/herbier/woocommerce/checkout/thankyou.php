<?php
/**
 * Herbier: the receipt (WooCommerce's thank-you page). The order number
 * set large like a catalogue number, the bouquets as records, the
 * delivery and the card, the totals, and what happens next.
 *
 * @package YallaFlora
 *
 * @var WC_Order|false $order Order.
 */

defined( 'ABSPATH' ) || exit;

if ( ! $order ) {
	wc_get_template( 'checkout/order-received.php', array( 'order' => false ) );
	return;
}
if ( $order->has_status( 'failed' ) ) :
	?>
	<div class="hb-receipt">
		<header class="hb-receipt__head">
			<p class="hb-label"><?php esc_html_e( 'Not paid', 'yalla-flora' ); ?></p>
			<p class="hb-receipt__lead"><?php esc_html_e( 'Your bank declined the payment, so the order is not confirmed yet. You can try again.', 'yalla-flora' ); ?></p>
			<div class="hb-ctas">
				<a class="hb-btn" href="<?php echo esc_url( $order->get_checkout_payment_url() ); ?>"><span><?php esc_html_e( 'Pay again', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
			</div>
		</header>
	</div>
	<?php
	return;
endif;

$hb_status = $order->get_status();
$hb_steps  = array(
	'received'  => __( 'Received: we have your order and your card.', 'yalla-flora' ),
	'prepared'  => __( 'Prepared: a florist ties the bouquet on the day it leaves.', 'yalla-flora' ),
	'out'       => __( 'Out for delivery: on its way, by hand.', 'yalla-flora' ),
	'delivered' => __( 'Delivered: at the door.', 'yalla-flora' ),
);
$hb_reach = 1;
if ( in_array( $hb_status, array( 'processing' ), true ) ) {
	$hb_reach = 2;
} elseif ( in_array( $hb_status, array( 'shipped' ), true ) ) {
	$hb_reach = 3;
} elseif ( in_array( $hb_status, array( 'completed' ), true ) ) {
	$hb_reach = 4;
}
$hb_details = function_exists( 'yf_delivery_order_details' ) ? yf_delivery_order_details( $order, ! ( function_exists( 'yf_delivery_yallapp_active' ) && yf_delivery_yallapp_active() ) ) : array();
?>
<div class="hb-receipt">
	<header class="hb-receipt__head">
		<p class="hb-label"><?php esc_html_e( 'Receipt', 'yalla-flora' ); ?> · <time class="hb-mono" datetime="<?php echo esc_attr( $order->get_date_created() ? $order->get_date_created()->date( 'c' ) : '' ); ?>"><?php echo esc_html( $order->get_date_created() ? yf_hb_date_long( $order->get_date_created()->getTimestamp() ) : '' ); ?></time></p>
		<p class="hb-receipt__no"><span class="screen-reader-text"><?php esc_html_e( 'Order number', 'yalla-flora' ); ?> </span><?php echo esc_html( sprintf( /* translators: %s: number */ __( 'No. %s', 'yalla-flora' ), $order->get_order_number() ) ); ?></p>
		<p class="hb-receipt__lead"><?php esc_html_e( 'Thank you. Your flowers are filed for their day: we write the card by hand and tell you when they leave.', 'yalla-flora' ); ?></p>
	</header>

	<div class="hb-receipt__main">
		<ol class="hb-receipt__items">
			<?php
			foreach ( $order->get_items() as $hb_item ) :
				if ( ! $hb_item instanceof WC_Order_Item_Product ) {
					continue;
				}
				$hb_p   = $hb_item->get_product();
				$hb_no  = $hb_p ? yf_hb_no( yf_hb_catalogue_no( $hb_p->is_type( 'variation' ) ? $hb_p->get_parent_id() : $hb_p->get_id() ) ) : '';
				?>
				<li class="hb-receipt__item">
					<span class="hb-receipt__fig"><?php echo $hb_p ? yf_hb_cut_img( $hb_p->is_type( 'variation' ) ? $hb_p->get_parent_id() : $hb_p->get_id(), 'sm', array( 'alt' => '' ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
					<span>
						<span class="hb-receipt__item-t"><?php echo esc_html( wp_strip_all_tags( (string) apply_filters( 'woocommerce_order_item_name', $hb_item->get_name(), $hb_item, false ) ) ); ?></span>
						<span class="hb-receipt__item-m"><?php echo esc_html( ( '' !== $hb_no ? sprintf( /* translators: %s: number */ __( 'No. %s', 'yalla-flora' ), $hb_no ) . ' · ' : '' ) . '× ' . $hb_item->get_quantity() ); ?></span>
					</span>
					<span class="hb-mono"><?php echo 0.0 === (float) $hb_item->get_subtotal() && 0.0 === (float) $hb_item->get_total() ? esc_html__( 'Free', 'yalla-flora' ) : wp_kses_post( $order->get_formatted_line_subtotal( $hb_item ) ); ?></span>
				</li>
			<?php endforeach; ?>
		</ol>
		<table class="shop_table hb-receipt__totals">
			<tbody>
				<?php foreach ( $order->get_order_item_totals() as $hb_k => $hb_t ) : ?>
					<tr class="<?php echo 'order_total' === $hb_k ? 'order-total' : ''; ?>"><th scope="row"><?php echo esc_html( wp_strip_all_tags( $hb_t['label'] ) ); ?></th><td><?php echo wp_kses_post( $hb_t['value'] ); ?></td></tr>
				<?php endforeach; ?>
			</tbody>
		</table>
		<?php
		if ( $hb_details ) {
			yf_part(
				'delivery/order-details',
				array(
					'order'   => $order,
					'details' => $hb_details,
				)
			);
		}
		?>
	</div>

	<aside class="hb-receipt__side">
		<p class="hb-label"><?php esc_html_e( 'What happens next', 'yalla-flora' ); ?></p>
		<ol class="hb-receipt__steps">
			<?php
			$hb_i = 0;
			foreach ( $hb_steps as $hb_k => $hb_l ) :
				++$hb_i;
				?>
				<li class="<?php echo $hb_i <= $hb_reach ? 'is-done' : ''; ?>"><span class="hb-mono"><?php echo esc_html( str_pad( (string) $hb_i, 2, '0', STR_PAD_LEFT ) ); ?></span><span><?php echo esc_html( $hb_l ); ?></span></li>
			<?php endforeach; ?>
		</ol>
		<div class="hb-receipt__pay">
			<?php do_action( 'woocommerce_thankyou_' . $order->get_payment_method(), $order->get_id() ); ?>
		</div>
		<div class="hb-ctas">
			<?php if ( is_user_logged_in() ) : ?>
				<a class="hb-btn hb-btn--line" href="<?php echo esc_url( $order->get_view_order_url() ); ?>"><span><?php esc_html_e( 'Follow the order', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
			<?php endif; ?>
			<a class="hb-btn" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><span><?php esc_html_e( 'Back to the herbarium', 'yalla-flora' ); ?></span><span class="hb-btn__arrow" aria-hidden="true"><?php echo yf_hb_icon( 'arrow_forward', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></a>
		</div>
	</aside>
</div>
<?php
// Other plugins' notes; the order table is already drawn above.
remove_action( 'woocommerce_thankyou', 'woocommerce_order_details_table', 10 );
do_action( 'woocommerce_thankyou', $order->get_id() );
