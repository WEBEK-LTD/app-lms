<?php
/**
 * Ruban: sign-in (docs/RUBAN.md §8, "Account and sign-in"). The sign-in
 * module's own panel (WhatsApp first when the shop has it, then email) on
 * a paper panel, beside a leaf tied with a bow and the shop's own line.
 *
 * @see     https://woocommerce.com/document/template-structure/
 * @package YallaFlora
 * @version 9.9.0
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yf_auth_panel' ) ) {
	include trailingslashit( WC()->plugin_path() ) . 'templates/myaccount/form-login.php';
	return;
}

// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only redirect target, validated below.
$rb_back = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : '';
if ( '' === $rb_back ) {
	$rb_back = wc_get_page_permalink( 'myaccount' );
}
$rb_line = trim( (string) yf_opt_t( 'store.tagline', '' ) );

do_action( 'woocommerce_before_customer_login_form' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
?>
<div class="rb-in" id="customer_login">
	<div class="rb-in__art" aria-hidden="true">
		<span class="rb-glow rb-glow--a"></span>
		<div class="rb-in__leaf"></div>
		<span class="rb-in__bow" data-rb-bow="190" data-rb-rotate="-6"></span>
		<?php for ( $rb_i = 1; $rb_i <= 3; $rb_i++ ) : ?>
			<span class="rb-petal rb-petal--<?php echo (int) $rb_i; ?>" aria-hidden="true" data-yf-fx-yield></span>
		<?php endfor; ?>
		<?php if ( '' !== $rb_line ) : ?>
			<p class="rb-in__note rb-paper"><span class="rb-punch"></span><?php echo esc_html( $rb_line ); ?></p>
		<?php endif; ?>
	</div>
	<div class="rb-in__panel rb-paper">
		<span class="rb-punch" aria-hidden="true"></span>
		<?php
		yf_auth_panel(
			array(
				'id'       => 'yf-auth-account',
				'context'  => 'page',
				'redirect' => $rb_back,
			)
		);
		?>
	</div>
</div>
<?php
do_action( 'woocommerce_after_customer_login_form' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WooCommerce hook.
