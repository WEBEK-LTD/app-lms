<?php
/**
 * My Account: navigation and the page's content side by side.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.5.0
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yf-account">
	<?php do_action( 'woocommerce_account_navigation' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<div class="woocommerce-MyAccount-content yf-account__content">
		<?php do_action( 'woocommerce_account_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	</div>
</div>
