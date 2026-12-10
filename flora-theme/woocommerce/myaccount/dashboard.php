<?php
/**
 * My Account dashboard: a greeting, the latest orders as cards, the way to
 * each part of the account, and a few saved bouquets.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 4.4.0
 */

defined( 'ABSPATH' ) || exit;

$yf_orders = wc_get_orders(
	array(
		'customer' => get_current_user_id(),
		'limit'    => 3,
		'orderby'  => 'date',
		'order'    => 'DESC',
		'type'     => 'shop_order',
	)
);
$yf_links  = array();
foreach ( array( 'orders', 'edit-address', 'edit-account', 'wishlist' ) as $yf_ep ) {
	$yf_items = wc_get_account_menu_items();
	if ( isset( $yf_items[ $yf_ep ] ) ) {
		$yf_links[ $yf_ep ] = $yf_items[ $yf_ep ];
	}
}
$yf_notes = array(
	'orders'       => __( 'Follow a delivery, order the same bouquet again.', 'yalla-flora' ),
	'edit-address' => __( 'Where we bring flowers, and your billing details.', 'yalla-flora' ),
	'edit-account' => __( 'Your name, email and password.', 'yalla-flora' ),
	'wishlist'     => __( 'The bouquets you saved for later.', 'yalla-flora' ),
);
?>
<div class="yf-dash">
	<header class="yf-dash__hello">
		<p class="yf-eyebrow"><?php esc_html_e( 'Your account', 'yalla-flora' ); ?></p>
		<h2 class="yf-h2"><?php echo yf_accent( yf_account_greeting() ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></h2>
		<p class="yf-dash__sub">
			<?php
			printf(
				/* translators: %s: log out link */
				esc_html__( 'Not you? %s', 'yalla-flora' ),
				'<a href="' . esc_url( wc_logout_url() ) . '">' . esc_html__( 'Sign out', 'yalla-flora' ) . '</a>'
			);
			?>
		</p>
	</header>

	<?php do_action( 'woocommerce_account_dashboard' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>

	<section class="yf-dash__block" aria-labelledby="yf-dash-orders">
		<div class="yf-dash__row">
			<h3 class="yf-h4" id="yf-dash-orders"><?php esc_html_e( 'Recent orders', 'yalla-flora' ); ?></h3>
			<?php if ( $yf_orders ) : ?>
				<a class="yf-btn yf-btn--link" href="<?php echo esc_url( wc_get_account_endpoint_url( 'orders' ) ); ?>"><?php esc_html_e( 'All orders', 'yalla-flora' ); ?></a>
			<?php endif; ?>
		</div>
		<?php if ( $yf_orders ) : ?>
			<div class="yf-orders">
				<?php
				foreach ( $yf_orders as $yf_order ) {
					echo yf_account_order_card( $yf_order ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template escapes.
				}
				?>
			</div>
		<?php else : ?>
			<p class="yf-dash__none">
				<?php esc_html_e( 'No orders yet. Your first bouquet will appear here, with its delivery day.', 'yalla-flora' ); ?>
				<a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'See the bouquets', 'yalla-flora' ); ?></a>
			</p>
		<?php endif; ?>
	</section>

	<?php if ( $yf_links ) : ?>
		<ul class="yf-dash__links">
			<?php foreach ( $yf_links as $yf_ep => $yf_label ) : ?>
				<li>
					<a href="<?php echo esc_url( wc_get_account_endpoint_url( $yf_ep ) ); ?>">
						<span class="yf-dash__link-t"><?php echo esc_html( $yf_label ); ?></span>
						<span class="yf-dash__link-d"><?php echo esc_html( isset( $yf_notes[ $yf_ep ] ) ? $yf_notes[ $yf_ep ] : '' ); ?></span>
						<?php yf_e_icon( 'arrow-right', 18, 'yf-flip' ); ?>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>

	<?php
	$yf_wish = function_exists( 'yf_wishlist_ids' ) && yf_opt( 'shop.wishlist', true ) ? yf_shop_visible_ids( array_slice( yf_wishlist_ids(), 0, 3 ) ) : array();
	if ( $yf_wish ) :
		?>
		<section class="yf-dash__block" aria-labelledby="yf-dash-wish">
			<div class="yf-dash__row">
				<h3 class="yf-h4" id="yf-dash-wish"><?php esc_html_e( 'Saved for later', 'yalla-flora' ); ?></h3>
				<a class="yf-btn yf-btn--link" href="<?php echo esc_url( wc_get_account_endpoint_url( 'wishlist' ) ); ?>"><?php esc_html_e( 'Wishlist', 'yalla-flora' ); ?></a>
			</div>
			<?php
			echo yf_product_grid( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card templates escape.
				$yf_wish,
				array(
					'columns' => 3,
					'context' => 'account',
					'heading' => 'h4',
				)
			);
			?>
		</section>
	<?php endif; ?>
</div>
<?php
do_action( 'woocommerce_before_my_account' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- deprecated WooCommerce hook, kept for old plugins.
do_action( 'woocommerce_after_my_account' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- deprecated WooCommerce hook, kept for old plugins.
