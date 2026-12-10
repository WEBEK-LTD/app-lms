<?php
/**
 * Checkout: the order beside the steps (items and the choices so far).
 * On phones it folds into a summary at the top.
 *
 * @package YallaFlora
 *
 * @var array $args gift.
 */

defined( 'ABSPATH' ) || exit;

$cart  = WC()->cart;
$count = $cart ? $cart->get_cart_contents_count() : 0;
$wa    = preg_replace( '/\D+/', '', (string) yf_opt( 'store.whatsapp', '' ) );
?>
<aside class="yf-co__aside" aria-label="<?php esc_attr_e( 'Your order', 'yalla-flora' ); ?>">
	<div class="yf-co__aside-in">
		<details class="yf-co__bag" data-yf-bag open>
			<summary class="yf-co__bag-sum">
				<span class="yf-eyebrow"><?php esc_html_e( 'Your order', 'yalla-flora' ); ?></span>
				<?php /* translators: %d: number of items. */ ?>
				<span class="yf-co__bag-n"><?php echo esc_html( sprintf( _n( '%d item', '%d items', $count, 'yalla-flora' ), $count ) ); ?></span>
			</summary>
			<ul class="yf-co__items">
				<?php
				if ( $cart ) :
					foreach ( $cart->get_cart() as $key => $item ) :
						$product = isset( $item['data'] ) ? $item['data'] : null;
						if ( ! $product instanceof WC_Product || ! apply_filters( 'woocommerce_checkout_cart_item_visible', true, $item, $key ) ) {
							continue;
						}
						?>
						<li class="yf-co__item">
							<span class="yf-co__thumb"><?php echo wp_kses_post( $product->get_image( 'woocommerce_thumbnail', array( 'alt' => '' ) ) ); ?></span>
							<span class="yf-co__item-t">
								<b><?php echo wp_kses_post( apply_filters( 'woocommerce_cart_item_name', $product->get_name(), $item, $key ) ); ?></b>
								<?php echo wp_kses_post( wc_get_formatted_cart_item_data( $item ) ); ?>
								<small><?php /* translators: %d: quantity. */ echo esc_html( sprintf( __( 'Quantity %d', 'yalla-flora' ), (int) $item['quantity'] ) ); ?></small>
							</span>
							<span class="yf-co__item-p yf-price"><?php echo wp_kses_post( apply_filters( 'woocommerce_cart_item_subtotal', $cart->get_product_subtotal( $product, $item['quantity'] ), $item, $key ) ); ?></span>
						</li>
						<?php
					endforeach;
				endif;
				?>
			</ul>
		</details>
		<dl class="yf-co__recap">
			<?php if ( ! empty( $args['gift'] ) ) : ?>
				<div><dt><?php esc_html_e( 'For', 'yalla-flora' ); ?></dt><dd data-yf-recap="to">—</dd></div>
			<?php endif; ?>
			<div><dt><?php esc_html_e( 'Where', 'yalla-flora' ); ?></dt><dd data-yf-recap="where">—</dd></div>
			<div><dt><?php esc_html_e( 'When', 'yalla-flora' ); ?></dt><dd data-yf-recap="when">—</dd></div>
		</dl>
		<?php if ( '' !== $wa ) : ?>
			<p class="yf-co__help">
				<?php esc_html_e( 'A question about your order?', 'yalla-flora' ); ?>
				<a class="yf-btn yf-btn--link" href="<?php echo esc_url( 'https://wa.me/' . $wa ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Write to us on WhatsApp', 'yalla-flora' ); ?></a>
			</p>
		<?php endif; ?>
	</div>
</aside>
