<?php
/**
 * Orders as cards, with the delivery day and the recipient.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.5.0
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_before_account_orders', $has_orders ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<h2 class="yf-h3 yf-account__h"><?php echo yf_accent( __( 'Your {orders}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></h2>

<?php if ( $has_orders ) : ?>
	<div class="yf-orders woocommerce-orders-table">
		<?php
		foreach ( $customer_orders->orders as $yf_order ) {
			echo yf_account_order_card( $yf_order ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template escapes.
		}
		?>
	</div>

	<?php do_action( 'woocommerce_before_account_orders_pagination' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>

	<?php if ( 1 < $customer_orders->max_num_pages ) : ?>
		<div class="woocommerce-pagination yf-account__pages">
			<?php if ( 1 !== $current_page ) : ?>
				<a class="yf-btn yf-btn--ghost yf-btn--sm" href="<?php echo esc_url( wc_get_endpoint_url( 'orders', $current_page - 1 ) ); ?>"><?php yf_e_icon( 'arrow-left', 16, 'yf-flip' ); ?> <?php esc_html_e( 'Newer orders', 'yalla-flora' ); ?></a>
			<?php endif; ?>
			<?php if ( intval( $customer_orders->max_num_pages ) !== $current_page ) : ?>
				<a class="yf-btn yf-btn--ghost yf-btn--sm" href="<?php echo esc_url( wc_get_endpoint_url( 'orders', $current_page + 1 ) ); ?>"><?php esc_html_e( 'Older orders', 'yalla-flora' ); ?> <?php yf_e_icon( 'arrow-right', 16, 'yf-flip' ); ?></a>
			<?php endif; ?>
		</div>
	<?php endif; ?>

<?php else : ?>
	<?php
	yf_shop_empty(
		array(
			'title'   => __( 'No orders {yet}', 'yalla-flora' ),
			'text'    => __( 'Once you order, each bouquet appears here with its delivery day and who it went to.', 'yalla-flora' ),
			'url'     => apply_filters( 'woocommerce_return_to_shop_redirect', wc_get_page_permalink( 'shop' ) ), // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
			'label'   => __( 'Choose a bouquet', 'yalla-flora' ),
			'drawing' => 'eucalyptus',
		)
	);
	?>
<?php endif; ?>

<?php
do_action( 'woocommerce_after_account_orders', $has_orders ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
