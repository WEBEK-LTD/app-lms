<?php
/**
 * Ruban: the thank-you page (docs/RUBAN.md §8, "Thank-you"). A satin
 * ribbon and its bow untie to reveal the order number in serif, then the
 * receipt: the gifts in leaves, the totals, the delivery and the card, and
 * what happens next.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 8.1.0
 *
 * @var WC_Order|false $order Order.
 */

defined( 'ABSPATH' ) || exit;

if ( $order ) {
	do_action( 'woocommerce_before_thankyou', $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
}

if ( ! $order ) {
	?>
	<section class="rb-ty rb-ty--none">
		<?php echo yf_rb_pg_kick( __( 'Thank you', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1"><?php echo yf_rb_two_tone( __( 'Your order is {received}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
	</section>
	<?php
	return;
}

if ( $order->has_status( 'failed' ) ) :
	?>
	<section class="rb-ty rb-ty--failed">
		<?php echo yf_rb_pg_kick( __( 'Not paid', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1"><?php echo yf_rb_two_tone( __( 'The payment {didn’t go through}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h1>
		<p class="rb-pg__lead"><?php esc_html_e( 'Your bank declined the payment, so the order is not confirmed yet. You can try again.', 'yalla-flora' ); ?></p>
		<p class="rb-ty__go"><a class="rb-btn rb-btn--ink" href="<?php echo esc_url( $order->get_checkout_payment_url() ); ?>"><span><?php esc_html_e( 'Pay again', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a></p>
	</section>
	<?php
	return;
endif;

$rb_status  = $order->get_status();
// Pending, on hold and processing are all "received": the shop has no "prepared" status
// (cash on delivery goes straight to processing), so nothing claims more than is true.
$rb_reach   = 1;
if ( 'shipped' === $rb_status ) {
	$rb_reach = 3;
} elseif ( 'completed' === $rb_status ) {
	$rb_reach = 4;
}
$rb_steps   = array(
	__( 'Received: we have your order and your card.', 'yalla-flora' ),
	__( 'Prepared: a florist ties the bouquet on the day it leaves.', 'yalla-flora' ),
	__( 'Out for delivery: on its way, by hand.', 'yalla-flora' ),
	__( 'Delivered: at the door.', 'yalla-flora' ),
);
$rb_details = function_exists( 'yf_delivery_order_details' ) ? yf_delivery_order_details( $order, ! ( function_exists( 'yf_delivery_yallapp_active' ) && yf_delivery_yallapp_active() ) ) : array();
$rb_to      = $order->get_meta( '_yallapp_recipient' );
$rb_to      = is_array( $rb_to ) && ! empty( $rb_to['name'] ) ? (string) strtok( trim( (string) $rb_to['name'] ), ' ' ) : '';
$rb_date    = $order->get_date_created();
?>
<div class="rb-ty" data-rb-ty>
	<header class="rb-ty__head">
		<?php echo yf_rb_pg_kick( __( 'Thank you', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1 rb-ty__t">
			<?php
			echo yf_rb_two_tone( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
				'' !== $rb_to
					/* translators: %s: the recipient's first name */
					? sprintf( __( 'Tied and on its way to {%s}', 'yalla-flora' ), $rb_to )
					: __( 'Tied and on its {way}', 'yalla-flora' )
			);
			?>
		</h1>
		<div class="rb-ty__box" data-rb-untie>
			<div class="rb-ty__paper rb-paper">
				<span class="rb-punch" aria-hidden="true"></span>
				<p class="rb-ty__k"><?php esc_html_e( 'Order number', 'yalla-flora' ); ?></p>
				<p class="rb-ty__no"><bdi><?php echo esc_html( $order->get_order_number() ); ?></bdi></p>
				<?php if ( $rb_date ) : ?>
					<p class="rb-ty__d"><time datetime="<?php echo esc_attr( $rb_date->date( 'c' ) ); ?>"><?php echo esc_html( wp_date( get_option( 'date_format' ) . ' · H:i', $rb_date->getTimestamp() ) ); ?></time></p>
				<?php endif; ?>
			</div>
			<span class="rb-ty__band rb-ty__band--a" aria-hidden="true"></span>
			<span class="rb-ty__band rb-ty__band--b" aria-hidden="true"></span>
			<span class="rb-ty__bow" data-rb-bow="170" aria-hidden="true"></span>
		</div>
		<p class="rb-pg__lead rb-ty__lead"><?php esc_html_e( 'We have your order and your card. We write the card by hand and tell you when the flowers leave.', 'yalla-flora' ); ?></p>
		<?php if ( $order->get_billing_email() ) : ?>
			<p class="rb-ty__mail"><?php yf_e_icon( 'mail', 18 ); ?><span><?php echo esc_html( sprintf( /* translators: %s: email address */ __( 'A copy is on its way to %s.', 'yalla-flora' ), $order->get_billing_email() ) ); ?></span></p>
		<?php endif; ?>
	</header>

	<div class="rb-ty__grid">
		<div class="rb-ty__main">
			<ol class="rb-ty__items">
				<?php
				$rb_k = 0;
				foreach ( $order->get_items() as $rb_item ) :
					if ( ! $rb_item instanceof WC_Order_Item_Product ) {
						continue;
					}
					$rb_p   = $rb_item->get_product();
					$rb_pid = $rb_p ? ( $rb_p->get_parent_id() ? $rb_p->get_parent_id() : $rb_p->get_id() ) : 0;
					?>
					<li class="rb-ty__item" style="--k:<?php echo (int) $rb_k++; ?>">
						<span class="rb-ty__fig rb-leafthumb"<?php echo $rb_pid ? yf_rb_pg_tint_attr( $rb_pid ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>><?php echo $rb_pid ? yf_rb_pg_leaf_img( $rb_pid, 'sm', array( 'alt' => '' ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
						<span class="rb-ty__it">
							<b><?php echo esc_html( wp_strip_all_tags( (string) apply_filters( 'woocommerce_order_item_name', $rb_item->get_name(), $rb_item, false ) ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?></b>
							<small><?php echo esc_html( '× ' . yf_num( $rb_item->get_quantity() ) ); ?></small>
						</span>
						<span class="rb-ty__ip"><?php echo 0.0 === (float) $rb_item->get_total() ? esc_html__( 'Free', 'yalla-flora' ) : wp_kses_post( $order->get_formatted_line_subtotal( $rb_item ) ); ?></span>
					</li>
				<?php endforeach; ?>
			</ol>
			<table class="shop_table rb-ty__totals">
				<tbody>
					<?php foreach ( $order->get_order_item_totals() as $rb_tk => $rb_t ) : ?>
						<tr class="<?php echo 'order_total' === $rb_tk ? 'order-total' : ''; ?>"><th scope="row"><?php echo esc_html( wp_strip_all_tags( $rb_t['label'] ) ); ?></th><td><?php echo wp_kses_post( $rb_t['value'] ); ?></td></tr>
					<?php endforeach; ?>
				</tbody>
			</table>
			<?php
			if ( $rb_details ) {
				yf_part(
					'delivery/order-details',
					array(
						'order'   => $order,
						'details' => $rb_details,
					)
				);
			}
			?>
		</div>
		<aside class="rb-ty__side">
			<div class="rb-ty__next rb-paper">
				<p class="rb-ty__k"><?php esc_html_e( 'What happens next', 'yalla-flora' ); ?></p>
				<ol class="rb-ty__steps">
					<?php foreach ( $rb_steps as $rb_i => $rb_l ) : ?>
						<li class="<?php echo $rb_i < $rb_reach ? 'is-done' : ''; ?>" style="--k:<?php echo (int) $rb_i; ?>"><span class="rb-ty__knot" aria-hidden="true"><?php echo $rb_i < $rb_reach ? yf_icon( 'check', 14 ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup. ?></span><span><?php echo esc_html( $rb_l ); ?></span></li>
					<?php endforeach; ?>
				</ol>
			</div>
			<div class="rb-ty__pay"><?php do_action( 'woocommerce_thankyou_' . $order->get_payment_method(), $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- WooCommerce hook. ?></div>
			<p class="rb-ty__go">
				<?php if ( is_user_logged_in() ) : ?>
					<a class="rb-btn rb-btn--ghost" href="<?php echo esc_url( $order->get_view_order_url() ); ?>"><?php esc_html_e( 'Follow the order', 'yalla-flora' ); ?></a>
				<?php endif; ?>
				<a class="rb-btn rb-btn--ink rb-btn--mag" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span><?php esc_html_e( 'Send more flowers', 'yalla-flora' ); ?></span><i><?php yf_e_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 20 ); ?></i></a>
			</p>
		</aside>
	</div>
</div>
<?php
// Other plugins' notes; the order table is already drawn above.
remove_action( 'woocommerce_thankyou', 'woocommerce_order_details_table', 10 );
do_action( 'woocommerce_thankyou', $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
