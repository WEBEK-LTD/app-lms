<?php
/**
 * The mini cart drawer's body: items with quantity steppers, the subtotal,
 * the yf_mini_cart_before_footer hook and the buttons. Sent again as a cart
 * fragment after every change.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_cart = WC()->cart;
$yf_has  = $yf_cart && ! $yf_cart->is_empty();
?>
<div class="yf-minicart__body" data-yf-minicart-body data-nonce="<?php echo esc_attr( wp_create_nonce( 'yf-cart' ) ); ?>">
	<?php if ( ! $yf_has ) : ?>
		<div class="yf-minicart__empty">
			<?php echo wp_kses( yf_shop_botanical( 'eucalyptus', 'yf-minicart__art' ), yf_shop_kses_svg() ); ?>
			<p class="yf-h4"><?php echo yf_accent( __( 'Your basket is {waiting}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></p>
			<p class="yf-minicart__note"><?php esc_html_e( 'Garden roses, peonies in season, a little eucalyptus: start with a bouquet.', 'yalla-flora' ); ?></p>
			<a class="yf-btn yf-btn--primary" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'See the bouquets', 'yalla-flora' ); ?></a>
		</div>
	<?php else : ?>
		<?php do_action( 'woocommerce_before_mini_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		<ul class="yf-minicart__items woocommerce-mini-cart">
			<?php
			do_action( 'woocommerce_before_mini_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			foreach ( $yf_cart->get_cart() as $yf_key => $yf_item ) :
				$yf_prod = apply_filters( 'woocommerce_cart_item_product', $yf_item['data'], $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				if ( ! $yf_prod || ! $yf_prod->exists() || $yf_item['quantity'] <= 0 || ! apply_filters( 'woocommerce_widget_cart_item_visible', true, $yf_item, $yf_key ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					continue;
				}
				$yf_name  = apply_filters( 'woocommerce_cart_item_name', $yf_prod->get_name(), $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_link  = apply_filters( 'woocommerce_cart_item_permalink', $yf_prod->is_visible() ? $yf_prod->get_permalink( $yf_item ) : '', $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_thumb = apply_filters( 'woocommerce_cart_item_thumbnail', yf_shop_cart_thumb( $yf_item ), $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_sub   = apply_filters( 'woocommerce_cart_item_subtotal', $yf_cart->get_product_subtotal( $yf_prod, $yf_item['quantity'] ), $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_max   = $yf_prod->is_sold_individually() ? 1 : $yf_prod->get_max_purchase_quantity();
				?>
				<li class="yf-minicart__item woocommerce-mini-cart-item <?php echo esc_attr( apply_filters( 'woocommerce_mini_cart_item_class', 'mini_cart_item', $yf_item, $yf_key ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>" data-key="<?php echo esc_attr( $yf_key ); ?>" data-qty="<?php echo (int) $yf_item['quantity']; ?>">
					<span class="yf-minicart__thumb"><?php echo $yf_thumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup. ?></span>
					<div class="yf-minicart__info">
						<p class="yf-minicart__name">
							<?php if ( $yf_link ) : ?>
								<a href="<?php echo esc_url( $yf_link ); ?>"><?php echo wp_kses_post( $yf_name ); ?></a>
							<?php else : ?>
								<?php echo wp_kses_post( $yf_name ); ?>
							<?php endif; ?>
						</p>
						<div class="yf-minicart__meta"><?php echo wc_get_formatted_cart_item_data( $yf_item ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup. ?></div>
						<div class="yf-minicart__row">
							<?php if ( 1 === (int) $yf_max ) : ?>
								<span class="yf-minicart__one"><?php echo esc_html( yf_num( $yf_item['quantity'] ) ); ?></span>
							<?php else : ?>
								<div class="yf-qty yf-qty--sm" data-yf-mini-qty data-max="<?php echo esc_attr( $yf_max > 0 ? $yf_max : '' ); ?>">
									<button type="button" class="yf-qty__btn" data-yf-mini-step="-1" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'One less %s', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"><?php yf_e_icon( 'minus', 14 ); ?></button>
									<span class="yf-qty__n" aria-live="polite"><?php echo esc_html( yf_num( $yf_item['quantity'] ) ); ?></span>
									<button type="button" class="yf-qty__btn" data-yf-mini-step="1" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'One more %s', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"<?php echo $yf_max > 0 && $yf_item['quantity'] >= $yf_max ? ' disabled' : ''; ?>><?php yf_e_icon( 'plus', 14 ); ?></button>
								</div>
							<?php endif; ?>
							<span class="yf-price yf-minicart__sub"><?php echo wp_kses_post( $yf_sub ); ?></span>
						</div>
					</div>
					<a class="yf-minicart__remove remove_from_cart_button" href="<?php echo esc_url( wc_get_cart_remove_url( $yf_key ) ); ?>" data-yf-mini-remove aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Remove %s from the basket', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"><?php yf_e_icon( 'close', 16 ); ?></a>
				</li>
				<?php
			endforeach;
			do_action( 'woocommerce_mini_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			?>
		</ul>
		<div class="yf-minicart__foot">
			<?php
			/**
			 * Above the drawer's subtotal and buttons (free delivery progress, gift notice…).
			 */
			do_action( 'yf_mini_cart_before_footer' );
			?>
			<p class="yf-minicart__total">
				<span><?php esc_html_e( 'Subtotal', 'yalla-flora' ); ?></span>
				<span class="yf-price"><?php echo wp_kses_post( $yf_cart->get_cart_subtotal() ); ?></span>
			</p>
			<p class="yf-minicart__hint"><?php esc_html_e( 'Delivery, date and card message at checkout.', 'yalla-flora' ); ?></p>
			<div class="yf-minicart__btns">
				<a class="yf-btn yf-btn--primary yf-btn--block" href="<?php echo esc_url( wc_get_checkout_url() ); ?>"><?php esc_html_e( 'Checkout', 'yalla-flora' ); ?></a>
				<a class="yf-btn yf-btn--ghost yf-btn--block" href="<?php echo esc_url( wc_get_cart_url() ); ?>"><?php esc_html_e( 'View basket', 'yalla-flora' ); ?></a>
			</div>
		</div>
		<?php do_action( 'woocommerce_after_mini_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<?php endif; ?>
</div>
