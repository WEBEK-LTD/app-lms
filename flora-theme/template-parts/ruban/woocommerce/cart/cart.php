<?php
/**
 * Ruban: the basket (docs/RUBAN.md §8, "Basket").
 *
 * The items in leaf thumbnails on the start side; on the end side a paper
 * gift card (the card the visitor is writing, kept for the checkout), the
 * delivery line from their answers, the free-delivery and free-gift
 * meters from Marketing, WooCommerce's totals and an ink "Checkout" pill.
 * Every WooCommerce hook and field stays.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 7.9.0
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_before_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
$rb_count = (int) WC()->cart->get_cart_contents_count();
$rb_st    = yf_rb_state();
$rb_dl    = yf_rb_pg_delivery_line();
$rb_card  = function_exists( 'yf_on' ) && yf_on( 'delivery.card' );
$rb_runs  = yf_on( 'ruban.ribbon' ) ? wp_json_encode( array( 'bk' => array( 'notch' => 'both' ) ) ) : '';
?>
<div class="rb-bk" data-rb-ribbon-root<?php echo '' !== $rb_runs ? ' data-rb-runs="' . esc_attr( $rb_runs ) . '"' : ''; ?>>
	<header class="rb-pg__head rb-bk__head">
		<span class="rb-anchor rb-bk__a1" data-rb-anchor="bk:1" aria-hidden="true"></span>
		<?php echo yf_rb_pg_kick( __( 'Your basket', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<h1 class="rb-h1 rb-pg__t">
			<?php
			/* translators: %s: number of gifts in the basket */
			echo yf_rb_two_tone( sprintf( _n( '%s gift, ready to {tie}', '%s gifts, ready to {tie}', $rb_count, 'yalla-flora' ), yf_num( $rb_count ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
			?>
		</h1>
	</header>
	<div class="rb-bk__grid">
		<div class="rb-bk__main">
			<span class="rb-anchor rb-bk__am" data-rb-anchor="bk:1.5" aria-hidden="true"></span>
			<form class="woocommerce-cart-form rb-bk__form" action="<?php echo esc_url( wc_get_cart_url() ); ?>" method="post" data-yf-cart-form>
				<?php do_action( 'woocommerce_before_cart_table' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
				<?php do_action( 'yf_cart_before_items' ); ?>
				<ul class="rb-bk__items shop_table cart woocommerce-cart-form__contents">
					<?php
					do_action( 'woocommerce_before_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					$rb_k = 0;
					foreach ( WC()->cart->get_cart() as $cart_item_key => $cart_item ) {
						$_product     = apply_filters( 'woocommerce_cart_item_product', $cart_item['data'], $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$product_id   = apply_filters( 'woocommerce_cart_item_product_id', $cart_item['product_id'], $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$product_name = apply_filters( 'woocommerce_cart_item_name', $_product ? $_product->get_name() : '', $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						if ( ! $_product || ! $_product->exists() || $cart_item['quantity'] <= 0 || ! apply_filters( 'woocommerce_cart_item_visible', true, $cart_item, $cart_item_key ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
							continue;
						}
						$product_permalink = apply_filters( 'woocommerce_cart_item_permalink', $_product->is_visible() ? $_product->get_permalink( $cart_item ) : '', $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$thumbnail         = apply_filters( 'woocommerce_cart_item_thumbnail', $_product->get_image( 'woocommerce_thumbnail', array( 'alt' => '' ) ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
						$min_quantity      = $_product->is_sold_individually() ? 1 : 0;
						$max_quantity      = $_product->is_sold_individually() ? 1 : $_product->get_max_purchase_quantity();
						?>
						<li class="rb-bk__item woocommerce-cart-form__cart-item <?php echo esc_attr( apply_filters( 'woocommerce_cart_item_class', 'cart_item', $cart_item, $cart_item_key ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>" style="--k:<?php echo (int) $rb_k++; ?>">
							<div class="rb-bk__thumb product-thumbnail">
								<?php
								if ( ! $product_permalink ) {
									echo $thumbnail; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
								} else {
									printf( '<a href="%s" tabindex="-1" aria-hidden="true">%s</a>', esc_url( $product_permalink ), $thumbnail ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
								}
								?>
							</div>
							<div class="rb-bk__info">
								<h2 class="rb-bk__name product-name">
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
								echo '<div class="rb-bk__meta">' . wc_get_formatted_cart_item_data( $cart_item ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup.
								if ( $_product->backorders_require_notification() && $_product->is_on_backorder( $cart_item['quantity'] ) ) {
									echo wp_kses_post( apply_filters( 'woocommerce_cart_item_backorder_notification', '<p class="backorder_notification">' . esc_html__( 'Made to order: we will confirm the day.', 'yalla-flora' ) . '</p>', $product_id ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
								}
								?>
								<p class="rb-bk__unit product-price"><span class="screen-reader-text"><?php esc_html_e( 'Price', 'yalla-flora' ); ?></span><?php echo apply_filters( 'woocommerce_cart_item_price', WC()->cart->get_product_price( $_product ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook. ?></p>
							</div>
							<div class="rb-bk__qty product-quantity" data-rb-ignore>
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
							<div class="rb-bk__sub product-subtotal"><?php echo apply_filters( 'woocommerce_cart_item_subtotal', WC()->cart->get_product_subtotal( $_product, $cart_item['quantity'] ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook. ?></div>
							<div class="rb-bk__rm product-remove">
								<?php
								echo apply_filters( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce markup and hook.
									'woocommerce_cart_item_remove_link',
									sprintf(
										'<a href="%s" class="remove rb-bk__x" aria-label="%s" data-product_id="%s" data-product_sku="%s">%s</a>',
										esc_url( wc_get_cart_remove_url( $cart_item_key ) ),
										/* translators: %s is the product name */
										esc_attr( sprintf( __( 'Remove %s from the basket', 'yalla-flora' ), wp_strip_all_tags( $product_name ) ) ),
										esc_attr( $product_id ),
										esc_attr( $_product->get_sku() ),
										yf_icon( 'close', 18 )
									),
									$cart_item_key
								);
								?>
							</div>
						</li>
						<?php
					}
					do_action( 'woocommerce_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					?>
				</ul>
				<?php do_action( 'yf_cart_after_items' ); ?>
				<div class="rb-bk__actions actions">
					<?php if ( wc_coupons_enabled() ) : ?>
						<details class="rb-code"<?php echo WC()->cart->get_applied_coupons() ? ' open' : ''; ?>>
							<summary><?php yf_e_icon( 'sell', 18 ); ?><span><?php esc_html_e( 'Have a gift code?', 'yalla-flora' ); ?></span></summary>
							<div class="coupon rb-code__row">
								<label for="coupon_code" class="screen-reader-text"><?php esc_html_e( 'Coupon', 'yalla-flora' ); ?></label>
								<input type="text" name="coupon_code" class="input-text rb-input" id="coupon_code" value="" placeholder="<?php esc_attr_e( 'Code', 'yalla-flora' ); ?>" autocomplete="off" />
								<button type="submit" class="rb-btn rb-btn--ink rb-btn--sm" name="apply_coupon" value="<?php esc_attr_e( 'Apply', 'yalla-flora' ); ?>"><?php esc_html_e( 'Apply', 'yalla-flora' ); ?></button>
								<?php do_action( 'woocommerce_cart_coupon' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
							</div>
						</details>
					<?php endif; ?>
					<button type="submit" class="rb-btn rb-btn--ghost rb-btn--sm rb-bk__update" name="update_cart" value="<?php esc_attr_e( 'Update basket', 'yalla-flora' ); ?>"><?php esc_html_e( 'Update basket', 'yalla-flora' ); ?></button>
					<?php do_action( 'woocommerce_cart_actions' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
					<?php wp_nonce_field( 'woocommerce-cart', 'woocommerce-cart-nonce' ); ?>
				</div>
				<?php do_action( 'woocommerce_after_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
				<?php do_action( 'woocommerce_after_cart_table' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			</form>
		</div>

		<aside class="rb-bk__side" aria-label="<?php esc_attr_e( 'Basket totals', 'yalla-flora' ); ?>">
			<span class="rb-anchor rb-bk__a2" data-rb-anchor="bk:2" aria-hidden="true"></span>
			<span class="rb-anchor rb-bk__a3" data-rb-anchor="bk:3" aria-hidden="true"></span>
			<?php if ( $rb_card ) : ?>
				<?php yf_part( 'ruban/pages/card-preview' ); ?>
			<?php endif; ?>
			<div class="rb-bk__dl rb-paper">
				<p class="rb-bk__dlk"><?php yf_e_icon( 'local_shipping', 20 ); ?><span><?php esc_html_e( 'Delivery', 'yalla-flora' ); ?></span></p>
				<?php if ( '' !== $rb_dl['area'] || '' !== $rb_dl['when'] ) : ?>
					<p class="rb-bk__dlv"><bdi><?php echo esc_html( implode( ' · ', array_filter( array( $rb_dl['area'], $rb_dl['when'] ) ) ) ); ?></bdi><?php echo '' !== $rb_dl['fee'] ? ' <b>' . esc_html( $rb_dl['fee'] ) . '</b>' : ''; ?></p>
				<?php elseif ( '' !== $rb_dl['text'] ) : ?>
					<p class="rb-bk__dlv"><?php echo esc_html( $rb_dl['text'] ); ?></p>
				<?php endif; ?>
				<?php if ( $rb_st['on'] ) : ?>
					<button type="button" class="rb-for__edit" data-rb-chip aria-haspopup="dialog"><?php yf_e_icon( 'edit', 18 ); ?><span><?php echo esc_html( '' !== $rb_dl['area'] ? __( 'Change the area or the day', 'yalla-flora' ) : __( 'Choose the area and the day', 'yalla-flora' ) ); ?></span></button>
				<?php endif; ?>
			</div>
			<?php do_action( 'woocommerce_before_cart_collaterals' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
			<div class="cart-collaterals rb-bk__card">
				<?php
				do_action( 'yf_cart_before_totals' );
				do_action( 'woocommerce_cart_collaterals' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				?>
			</div>
		</aside>
	</div>
	<?php
	if ( function_exists( 'yf_shop_cart_cross_sells' ) ) :
		$rb_ids = array();
		foreach ( WC()->cart->get_cart() as $rb_it ) {
			$rb_src = isset( $rb_it['data'] ) && $rb_it['data'] instanceof WC_Product && $rb_it['data']->get_parent_id() ? wc_get_product( $rb_it['data']->get_parent_id() ) : ( $rb_it['data'] ?? null );
			if ( $rb_src instanceof WC_Product ) {
				$rb_ids = array_merge( $rb_ids, $rb_src->get_cross_sell_ids() );
			}
		}
		$rb_in  = array_map( 'intval', wp_list_pluck( WC()->cart->get_cart(), 'product_id' ) );
		$rb_ids = (array) apply_filters( 'yf_cart_cross_sell_ids', array_slice( array_values( array_diff( array_unique( array_map( 'absint', $rb_ids ) ), $rb_in ) ), 0, 8 ) );
		$rb_cs  = $rb_ids ? yf_rb_pg_cards( $rb_ids ) : '';
		if ( '' !== $rb_cs ) :
			?>
			<section class="rb-pg__sec rb-bk-more" aria-labelledby="rb-more-t">
				<div class="rb-sh">
					<div>
						<?php echo yf_rb_pg_kick( __( 'Delivered together', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
						<h2 class="rb-h2" id="rb-more-t"><?php echo yf_rb_two_tone( __( 'Add a little {more}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
					</div>
				</div>
				<div class="rb-rail" data-rb-pg-rail tabindex="0" aria-label="<?php esc_attr_e( 'Gifts to add', 'yalla-flora' ); ?>"><?php echo $rb_cs; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
			</section>
			<?php
		endif;
	endif;
	?>
</div>
<?php do_action( 'woocommerce_after_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
