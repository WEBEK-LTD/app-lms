<?php
/**
 * Ruban: the account. The account's own navigation becomes a satin rail of
 * tabs, and each page sits on paper.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 3.5.0
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="yf-account rb-acc">
	<?php do_action( 'woocommerce_account_navigation' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	<div class="woocommerce-MyAccount-content yf-account__content rb-acc__content rb-paper">
		<?php do_action( 'woocommerce_account_content' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook. ?>
	</div>
</div>
