<?php
/**
 * Majorelle basket (LIGHT-STAGE §7 "Basket"): a sheet from the bottom on
 * phones, a glass panel on wide screens. Items as cut-outs on their tint
 * with quantity steppers, the free-gift meter (Marketing's own hook), the
 * delivery line (the day already chosen, else the same-day cut-off), the
 * total, Checkout, then "Sign in with WhatsApp" — or email, or as a guest.
 *
 * Same hooks, attributes and fragment as the shop module's part
 * (template-parts/product/mini-cart.php), so shop.js drives it unchanged.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_cart = WC()->cart;
$yf_has  = $yf_cart && ! $yf_cart->is_empty();
?>
<div class="yf-minicart__body mj-mini" data-yf-minicart-body data-nonce="<?php echo esc_attr( wp_create_nonce( 'yf-cart' ) ); ?>">
	<?php if ( ! $yf_has ) : ?>
		<div class="yf-minicart__empty mj-mini__empty">
			<p class="mj-h3"><?php echo yf_mj_title( __( 'Your basket is {waiting}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></p>
			<p class="yf-minicart__note"><?php esc_html_e( 'Garden roses, peonies in season, a little eucalyptus: start with a bouquet.', 'yalla-flora' ); ?></p>
			<a class="mj-btn" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><span><?php esc_html_e( 'See the bouquets', 'yalla-flora' ); ?></span><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
		</div>
	<?php else : ?>
		<?php
		$mj_n = (int) $yf_cart->get_cart_contents_count();
		/* translators: %d: number of items */
		echo '<p class="mj-mono mj-mini__count">' . esc_html( sprintf( _n( '%d item', '%d items', $mj_n, 'yalla-flora' ), $mj_n ) ) . '</p>';
		do_action( 'woocommerce_before_mini_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
		?>
		<ul class="yf-minicart__items woocommerce-mini-cart">
			<?php
			do_action( 'woocommerce_before_mini_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			foreach ( $yf_cart->get_cart() as $yf_key => $yf_item ) :
				$yf_prod = apply_filters( 'woocommerce_cart_item_product', $yf_item['data'], $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				if ( ! $yf_prod || ! $yf_prod->exists() || $yf_item['quantity'] <= 0 || ! apply_filters( 'woocommerce_widget_cart_item_visible', true, $yf_item, $yf_key ) ) { // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
					continue;
				}
				$yf_name = apply_filters( 'woocommerce_cart_item_name', $yf_prod->get_name(), $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_link = apply_filters( 'woocommerce_cart_item_permalink', $yf_prod->is_visible() ? $yf_prod->get_permalink( $yf_item ) : '', $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_sub  = apply_filters( 'woocommerce_cart_item_subtotal', $yf_cart->get_product_subtotal( $yf_prod, $yf_item['quantity'] ), $yf_item, $yf_key ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
				$yf_max  = $yf_prod->is_sold_individually() ? 1 : $yf_prod->get_max_purchase_quantity();
				$mj_d    = yf_mj_pdata( (int) $yf_item['product_id'] );
				$mj_obj  = $mj_d ? yf_mj_obj( $mj_d, '', array( 'alt' => '', 'small' => true ) ) : '';
				?>
				<li class="yf-minicart__item woocommerce-mini-cart-item <?php echo esc_attr( apply_filters( 'woocommerce_mini_cart_item_class', 'mini_cart_item', $yf_item, $yf_key ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>" data-key="<?php echo esc_attr( $yf_key ); ?>" data-qty="<?php echo (int) $yf_item['quantity']; ?>">
					<span class="yf-minicart__thumb mj-mini__thumb" style="<?php echo esc_attr( $mj_d ? yf_mj_tint( $mj_d['rgb'] ) : '' ); ?>"><?php echo '' !== $mj_obj ? $mj_obj : apply_filters( 'woocommerce_cart_item_thumbnail', yf_shop_cart_thumb( $yf_item ), $yf_item, $yf_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped, WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core markup. ?></span>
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
							<span class="yf-price yf-minicart__sub mj-num"><?php echo wp_kses_post( $yf_sub ); ?></span>
							<?php if ( 1 === (int) $yf_max ) : ?>
								<span class="yf-minicart__one mj-num"><?php echo esc_html( (string) $yf_item['quantity'] ); ?></span>
							<?php else : ?>
								<div class="yf-qty yf-qty--sm" data-yf-mini-qty data-max="<?php echo esc_attr( $yf_max > 0 ? $yf_max : '' ); ?>">
									<button type="button" class="yf-qty__btn" data-yf-mini-step="-1" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'One less %s', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"><?php yf_e_icon( 'minus', 14 ); ?></button>
									<span class="yf-qty__n mj-num" aria-live="polite"><?php echo esc_html( (string) $yf_item['quantity'] ); ?></span>
									<button type="button" class="yf-qty__btn" data-yf-mini-step="1" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'One more %s', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"<?php echo $yf_max > 0 && $yf_item['quantity'] >= $yf_max ? ' disabled' : ''; ?>><?php yf_e_icon( 'plus', 14 ); ?></button>
								</div>
							<?php endif; ?>
						</div>
					</div>
					<a class="yf-minicart__remove remove_from_cart_button" href="<?php echo esc_url( wc_get_cart_remove_url( $yf_key ) ); ?>" data-yf-mini-remove aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name */ __( 'Remove %s from the basket', 'yalla-flora' ), wp_strip_all_tags( $yf_name ) ) ); ?>"><?php yf_e_icon( 'close', 16 ); ?></a>
				</li>
				<?php
			endforeach;
			do_action( 'woocommerce_mini_cart_contents' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			?>
		</ul>
		<?php
		// Wide screens: two or three add-ons from the gift add-on category (Design › Majorelle), not already in the basket.
		$mj_term = yf_mj_term( (string) yf_opt( 'mj.addons', 'add-to-gifts' ) );
		$mj_adds = array();
		if ( $mj_term ) {
			$mj_in = array();
			foreach ( $yf_cart->get_cart() as $yf_item ) {
				$mj_in[] = (int) $yf_item['product_id'];
			}
			foreach ( yf_mj_cat_ids( $mj_term->term_id, 12 ) as $mj_pid ) {
				$mj_a = in_array( (int) $mj_pid, $mj_in, true ) ? null : yf_mj_pdata( $mj_pid );
				if ( $mj_a && $mj_a['simple'] && $mj_a['cut'] ) {
					$mj_adds[] = $mj_a;
				}
				if ( 3 === count( $mj_adds ) ) {
					break;
				}
			}
		}
		?>
		<?php if ( count( $mj_adds ) >= 2 ) : ?>
			<div class="mj-mini__adds">
				<p class="mj-kick mj-mono"><?php esc_html_e( 'Add to the gift', 'yalla-flora' ); ?></p>
				<ul>
					<?php foreach ( $mj_adds as $mj_a ) : ?>
						<li style="<?php echo esc_attr( yf_mj_tint( $mj_a['rgb'] ) ); ?>">
							<span class="mj-mini__addobj"><?php echo yf_mj_obj( $mj_a, '', array( 'alt' => '', 'small' => true ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></span>
							<a class="mj-mini__addname" href="<?php echo esc_url( $mj_a['link'] ); ?>"><?php echo esc_html( $mj_a['name'] ); ?></a>
							<span class="mj-num mj-mini__addprice"><?php echo esc_html( $mj_a['price'] ); ?></span>
							<?php echo yf_mj_add( $mj_a, 'mj-mini__addgo', __( 'Add', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		<?php endif; ?>
		<div class="yf-minicart__foot">
			<?php
			/**
			 * Above the drawer's subtotal and buttons (free delivery progress, gift notice…).
			 */
			do_action( 'yf_mini_cart_before_footer' );

			// The delivery line: the day already chosen, else today's cut-off.
			$mj_line = '';
			$mj_sel  = function_exists( 'yf_delivery_selection' ) ? yf_delivery_selection() : array( 'date' => '' );
			if ( '' !== $mj_sel['date'] && function_exists( 'yf_delivery_date_label' ) ) {
				$mj_line = yf_delivery_date_label( $mj_sel['date'] );
			} else {
				$mj_clock = yf_mj_clock();
				if ( $mj_clock['on'] ) {
					/* translators: %s: cut-off time */
					$mj_line = sprintf( __( 'Today before %s', 'yalla-flora' ), $mj_clock['cutoff'] );
				} elseif ( $mj_clock['next'] ) {
					$mj_line = __( 'Tomorrow', 'yalla-flora' );
				}
			}
			?>
			<?php if ( '' !== $mj_line ) : ?>
				<p class="mj-mono mj-mini__dlv"><?php echo esc_html( __( 'Delivery', 'yalla-flora' ) . ' · ' . wp_strip_all_tags( $mj_line ) ); ?></p>
			<?php endif; ?>
			<p class="yf-minicart__total">
				<span><?php esc_html_e( 'Total', 'yalla-flora' ); ?></span>
				<span class="yf-price mj-num"><?php echo wp_kses_post( $yf_cart->get_cart_subtotal() ); ?></span>
			</p>
			<div class="yf-minicart__btns">
				<a class="mj-btn mj-btn--block mj-mini__go" href="<?php echo esc_url( wc_get_checkout_url() ); ?>"><span><?php esc_html_e( 'Checkout', 'yalla-flora' ); ?></span><?php echo yf_mj_arrow(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
				<?php if ( ! is_user_logged_in() && function_exists( 'yf_auth_whatsapp_ready' ) && yf_auth_whatsapp_ready() ) : ?>
					<a class="mj-btn mj-btn--ghost mj-btn--block mj-mini__wa" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" data-yf-auth-open aria-haspopup="dialog"><?php yf_e_icon( 'f-whatsapp', 18 ); ?><span><?php esc_html_e( 'Sign in with WhatsApp', 'yalla-flora' ); ?></span></a>
					<p class="mj-mono mj-mini__or"><a href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" data-yf-auth-open aria-haspopup="dialog"><?php esc_html_e( 'or with email', 'yalla-flora' ); ?></a> · <a href="<?php echo esc_url( wc_get_checkout_url() ); ?>"><?php esc_html_e( 'or as a guest', 'yalla-flora' ); ?></a></p>
				<?php else : ?>
					<a class="mj-btn mj-btn--ghost mj-btn--block" href="<?php echo esc_url( wc_get_cart_url() ); ?>"><span><?php esc_html_e( 'View basket', 'yalla-flora' ); ?></span></a>
				<?php endif; ?>
			</div>
		</div>
		<?php do_action( 'woocommerce_after_mini_cart' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<?php endif; ?>
</div>
