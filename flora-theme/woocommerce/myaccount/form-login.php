<?php
/**
 * My Account › sign in: the theme's sign-in panel (WhatsApp code or email,
 * with WooCommerce's own login, registration and lost-password forms inside
 * the Email tab).
 *
 * @package YallaFlora
 * @version 9.9.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_auth_panel' ) ) {
	include trailingslashit( WC()->plugin_path() ) . 'templates/myaccount/form-login.php';
	return;
}

// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only redirect target, validated below.
$yf_back = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : '';
if ( '' === $yf_back ) {
	$yf_back = wc_get_page_permalink( 'myaccount' );
}

do_action( 'woocommerce_before_customer_login_form' );
?>
<div class="yf-auth-page" id="customer_login">
	<?php
	yf_auth_panel(
		array(
			'id'       => 'yf-auth-account',
			'context'  => 'page',
			'redirect' => $yf_back,
		)
	);
	?>
</div>
<?php
do_action( 'woocommerce_after_customer_login_form' );
