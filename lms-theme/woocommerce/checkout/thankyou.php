<?php
/**
 * Thank-you page body (the head above shows the order facts).
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package Yalla
 * @version 8.1.0
 *
 * @var WC_Order|false $order
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="woocommerce-order yl-order">
	<?php
	if ( $order ) :
		do_action( 'woocommerce_before_thankyou', $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		$yalla_courses = yalla_theme_order_courses( $order );
		?>
		<div class="yl-order-g">
			<div class="yl-order-main">
				<?php
				do_action( 'woocommerce_thankyou_' . $order->get_payment_method(), $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- WooCommerce hook.
				do_action( 'woocommerce_thankyou', $order->get_id() ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				?>
			</div>
			<aside class="yl-order-side">
				<?php if ( $yalla_courses && $order->is_paid() ) : ?>
				<div class="yl-panel-card yl-ready">
					<p class="yl-eb is-hi"><?php esc_html_e( 'Ready now', 'yalla' ); ?></p>
					<h2 class="yl-h3"><?php esc_html_e( 'Your first lesson is waiting.', 'yalla' ); ?></h2>
					<ul class="yl-ready-l">
						<?php foreach ( $yalla_courses as $yalla_cid ) : ?>
						<li><?php yalla_theme_e_icon( 'check', 16 ); ?><a href="<?php echo esc_url( get_permalink( $yalla_cid ) ); ?>"><?php echo esc_html( get_the_title( $yalla_cid ) ); ?></a></li>
						<?php endforeach; ?>
					</ul>
					<?php echo yalla_theme_button( __( 'Go to my dashboard', 'yalla' ), yalla_theme_account_url(), 'is-cta is-wide', 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
				</div>
				<?php endif; ?>
				<?php
				$yalla_wa      = preg_replace( '/[^0-9]/', '', (string) get_theme_mod( 'yalla_whatsapp', '' ) );
				$yalla_contact = yalla_theme_template_url( 'page-templates/contact.php' );
				if ( $yalla_wa || $yalla_contact ) :
					?>
				<div class="yl-card yl-help">
					<h2 class="yl-h4"><?php esc_html_e( 'Need help with your order?', 'yalla' ); ?></h2>
					<p class="yl-mut yl-sm"><?php esc_html_e( 'Our team answers questions about payments and delivery.', 'yalla' ); ?></p>
					<p class="yl-row">
						<?php if ( $yalla_wa ) : ?>
						<a class="yl-btn is-line is-xs" href="<?php echo esc_url( 'https://wa.me/' . $yalla_wa ); ?>"><?php yalla_theme_e_icon( 'chat', 15 ); ?><?php esc_html_e( 'WhatsApp us', 'yalla' ); ?></a>
						<?php endif; ?>
						<?php if ( $yalla_contact ) : ?>
						<a class="yl-btn is-line is-xs" href="<?php echo esc_url( $yalla_contact ); ?>"><?php yalla_theme_e_icon( 'mail', 15 ); ?><?php esc_html_e( 'Contact', 'yalla' ); ?></a>
						<?php endif; ?>
					</p>
				</div>
				<?php endif; ?>
			</aside>
		</div>
	<?php else : ?>
		<?php wc_get_template( 'checkout/order-received.php', array( 'order' => false ) ); ?>
	<?php endif; ?>
</div>
