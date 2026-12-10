<?php
/**
 * Cart page: items on the start side (photo, size, quantity stepper,
 * remove), a folding coupon field and "Add a little more"; totals in a card
 * on the end side.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.9.0
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_before_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$yf_count = WC()->cart->get_cart_contents_count();
?>
<div class="yf-cart">
	<div class="yf-cart__main">
		<div class="yf-cart__head">
			<p class="yf-eyebrow"><?php esc_html_e( 'Your basket', 'yalla-flora' ); ?></p>
			<h2 class="yf-h2 yf-cart__title">
				<?php
				/* translators: %s: number of items */
				echo yf_accent( sprintf( _n( '{%s} piece, hand-tied for you', '{%s} pieces, hand-tied for you', $yf_count, 'yalla-flora' ), yf_num( $yf_count ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes.
				?>
			</h2>
		</div>

		<form class="woocommerce-cart-form yf-cart__form" action="<?php echo esc_url( wc_get_cart_url() ); ?>" method="post" data-yf-cart-form>
			<?php do_action( 'woocommerce_before_cart_table' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			<?php
			/**
			 * Above the cart items.
			 */
			do_action( 'yf_cart_before_items' );
			?>
			<ul class="yf-cart__items shop_table cart woocommerce-cart-form__contents">
				<?php
				do_action( 'woocommerce_before_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

				foreach ( WC()->cart->get_cart() as $cart_item_key => $cart_item ) {
					$_product     = apply_filters( 'woocommerce_cart_item_product', $cart_item['data'], $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					$product_id   = apply_filters( 'woocommerce_cart_item_product_id', $cart_item['product_id'], $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					$product_name = apply_filters( 'woocommerce_cart_item_name', $_product ? $_product->get_name() : '', $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

					if ( $_product && $_product->exists() && $cart_item['quantity'] > 0 && apply_filters( 'woocommerce_cart_item_visible', true, $cart_item, $cart_item_key ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$product_permalink = apply_filters( 'woocommerce_cart_item_permalink', $_product->is_visible() ? $_product->get_permalink( $cart_item ) : '', $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$thumbnail         = apply_filters( 'woocommerce_cart_item_thumbnail', $_product->get_image( 'yf-card', array( 'alt' => '' ) ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						if ( $_product->is_sold_individually() ) {
							$min_quantity = 1;
							$max_quantity = 1;
						} else {
							$min_quantity = 0;
							$max_quantity = $_product->get_max_purchase_quantity();
						}
						?>
						<li class="yf-cart__item woocommerce-cart-form__cart-item <?php echo esc_attr( apply_filters( 'woocommerce_cart_item_class', 'cart_item', $cart_item, $cart_item_key ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>">
							<div class="yf-cart__thumb product-thumbnail">
								<?php
								if ( ! $product_permalink ) {
									echo $thumbnail; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
								} else {
									printf( '<a href="%s" tabindex="-1" aria-hidden="true">%s</a>', esc_url( $product_permalink ), $thumbnail ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
								}
								?>
							</div>
							<div class="yf-cart__info">
								<h2 class="yf-cart__name product-name">
									<?php
									if ( ! $product_permalink ) {
										echo wp_kses_post( $product_name );
									} else {
										echo wp_kses_post( sprintf( '<a href="%s">%s</a>', esc_url( $product_permalink ), $product_name ) );
									}
									?>
								</h2>
								<?php
								do_action( 'woocommerce_after_cart_item_name', $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
								echo '<div class="yf-cart__meta">' . wc_get_formatted_cart_item_data( $cart_item ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup.
								if ( $_product->backorders_require_notification() && $_product->is_on_backorder( $cart_item['quantity'] ) ) {
									echo wp_kses_post( apply_filters( 'woocommerce_cart_item_backorder_notification', '<p class="backorder_notification">' . esc_html__( 'Made to order: we will confirm the day.', 'yalla-flora' ) . '</p>', $product_id ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
								}
								?>
								<p class="yf-cart__unit product-price">
									<span class="screen-reader-text"><?php esc_html_e( 'Price', 'yalla-flora' ); ?></span>
									<?php echo apply_filters( 'woocommerce_cart_item_price', WC()->cart->get_product_price( $_product ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook. ?>
								</p>
							</div>
							<div class="yf-cart__qty product-quantity">
								<?php
								$product_quantity = woocommerce_quantity_input(
									array(
										'input_name'   => "cart[{$cart_item_key}][qty]",
										'input_value'  => $cart_item['quantity'],
										'max_value'    => $max_quantity,
										'min_value'    => $min_quantity,
										'product_name' => $product_name,
									),
									$_product,
									false
								);
								echo apply_filters( 'woocommerce_cart_item_quantity', $product_quantity, $cart_item_key, $cart_item ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook.
								?>
							</div>
							<div class="yf-cart__sub yf-price product-subtotal">
								<?php echo apply_filters( 'woocommerce_cart_item_subtotal', WC()->cart->get_product_subtotal( $_product, $cart_item['quantity'] ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook. ?>
							</div>
							<div class="yf-cart__remove product-remove">
								<?php
								echo apply_filters( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook.
									'woocommerce_cart_item_remove_link',
									sprintf(
										'<a href="%s" class="remove yf-cart__x" aria-label="%s" data-product_id="%s" data-product_sku="%s">%s<span>%s</span></a>',
										esc_url( wc_get_cart_remove_url( $cart_item_key ) ),
										/* translators: %s is the product name */
										esc_attr( sprintf( __( 'Remove %s from the basket', 'yalla-flora' ), wp_strip_all_tags( $product_name ) ) ),
										esc_attr( $product_id ),
										esc_attr( $_product->get_sku() ),
										yf_icon( 'close', 14 ),
										esc_html__( 'Remove', 'yalla-flora' )
									),
									$cart_item_key
								);
								?>
							</div>
						</li>
						<?php
					}
				}

				do_action( 'woocommerce_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				?>
			</ul>
			<?php
			/**
			 * Under the cart items.
			 */
			do_action( 'yf_cart_after_items' );
			?>

			<div class="yf-cart__actions actions">
				<?php if ( wc_coupons_enabled() ) : ?>
					<details class="yf-coupon"<?php echo WC()->cart->get_applied_coupons() ? ' open' : ''; ?>>
						<summary class="yf-coupon__sum"><?php yf_e_icon( 'tag', 18 ); ?><span><?php esc_html_e( 'Have a gift code?', 'yalla-flora' ); ?></span></summary>
						<div class="coupon yf-coupon__row">
							<label for="coupon_code" class="screen-reader-text"><?php esc_html_e( 'Coupon', 'yalla-flora' ); ?></label>
							<input type="text" name="coupon_code" class="input-text yf-input" id="coupon_code" value="" placeholder="<?php esc_attr_e( 'Code', 'yalla-flora' ); ?>" autocomplete="off" />
							<button type="submit" class="yf-btn yf-btn--dark" name="apply_coupon" value="<?php esc_attr_e( 'Apply', 'yalla-flora' ); ?>"><?php esc_html_e( 'Apply', 'yalla-flora' ); ?></button>
							<?php do_action( 'woocommerce_cart_coupon' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
						</div>
					</details>
				<?php endif; ?>

				<button type="submit" class="yf-btn yf-btn--ghost yf-btn--sm yf-cart__update" name="update_cart" value="<?php esc_attr_e( 'Update basket', 'yalla-flora' ); ?>"><?php esc_html_e( 'Update basket', 'yalla-flora' ); ?></button>

				<?php do_action( 'woocommerce_cart_actions' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>

				<?php wp_nonce_field( 'woocommerce-cart', 'woocommerce-cart-nonce' ); ?>
			</div>

			<?php do_action( 'woocommerce_after_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			<?php do_action( 'woocommerce_after_cart_table' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		</form>

		<?php yf_shop_cart_cross_sells(); ?>
	</div>

	<aside class="yf-cart__side" aria-label="<?php esc_attr_e( 'Basket totals', 'yalla-flora' ); ?>">
		<?php do_action( 'woocommerce_before_cart_collaterals' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
		<div class="cart-collaterals yf-cart__card">
			<?php
			/**
			 * Above the totals card (free delivery progress, gift notice…).
			 */
			do_action( 'yf_cart_before_totals' );

			do_action( 'woocommerce_cart_collaterals' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			?>
		</div>
	</aside>
</div>
<?php do_action( 'woocommerce_after_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
