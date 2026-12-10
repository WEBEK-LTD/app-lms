<?php
/**
 * My Account navigation: a column on large screens, a scrolling row of chips on phones.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.3.0
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_before_account_navigation' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.

$yf_user = wp_get_current_user();
?>
<nav class="woocommerce-MyAccount-navigation yf-account__nav" aria-label="<?php esc_attr_e( 'Account pages', 'yalla-flora' ); ?>">
	<div class="yf-account__who">
		<span class="yf-account__mono" aria-hidden="true"><?php echo esc_html( function_exists( 'mb_substr' ) ? mb_strtoupper( mb_substr( yf_account_first_name( $yf_user ), 0, 1 ) ) : strtoupper( substr( yf_account_first_name( $yf_user ), 0, 1 ) ) ); ?></span>
		<span class="yf-account__name"><?php echo esc_html( yf_account_first_name( $yf_user ) ); ?></span>
	</div>
	<ul class="yf-account__menu">
		<?php
		foreach ( wc_get_account_menu_items() as $yf_endpoint => $yf_label ) :
			$yf_current = function_exists( 'wc_is_current_account_menu_item' ) ? wc_is_current_account_menu_item( $yf_endpoint ) : false !== strpos( wc_get_account_menu_item_classes( $yf_endpoint ), 'is-active' );
			?>
			<li class="<?php echo wc_get_account_menu_item_classes( $yf_endpoint ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce escapes the classes. ?>">
				<a href="<?php echo esc_url( wc_get_account_endpoint_url( $yf_endpoint ) ); ?>"<?php echo $yf_current ? ' aria-current="page"' : ''; ?>>
					<?php yf_e_icon( yf_account_icon( $yf_endpoint ), 20 ); ?>
					<span><?php echo esc_html( $yf_label ); ?></span>
				</a>
			</li>
		<?php endforeach; ?>
	</ul>
</nav>
<?php do_action( 'woocommerce_after_account_navigation' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
