<?php
/**
 * "Sign me in" page of the one-tap email link. Opening the link shows this
 * page; pressing the button signs in (so mail scanners that open links
 * don't use them up).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_l = isset( $GLOBALS['yf_auth_link'] ) ? $GLOBALS['yf_auth_link'] : null;
$yf_u = $yf_l && ! empty( $yf_l['state']['uid'] ) ? get_user_by( 'id', (int) $yf_l['state']['uid'] ) : false;

get_header();
?>
<main id="main" class="yf-section yf-auth-link">
	<div class="yf-wrap yf-wrap--narrow">
		<div class="yf-auth-link__card">
			<p class="yf-eyebrow"><?php esc_html_e( 'One tap', 'yalla-flora' ); ?></p>
			<h1 class="yf-h2"><?php echo yf_accent( __( 'The door is {open}', 'yalla-flora' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yf_accent(). ?></h1>
			<?php if ( $yf_u ) : ?>
				<p class="yf-lead">
					<?php
					/* translators: %s: masked email address */
					echo esc_html( sprintf( __( 'Sign in as %s on this device.', 'yalla-flora' ), yf_auth_mask_email( $yf_u->user_email ) ) );
					?>
				</p>
				<form method="post" action="<?php echo esc_url( add_query_arg( 'yf-auth-link', $yf_l['raw'], home_url( '/' ) ) ); ?>">
					<?php wp_nonce_field( 'yf_auth_link_' . $yf_l['token'], '_yf_link', false ); ?>
					<button type="submit" class="yf-btn yf-btn--primary yf-btn--lg"><?php esc_html_e( 'Sign me in', 'yalla-flora' ); ?></button>
				</form>
			<?php endif; ?>
		</div>
	</div>
</main>
<?php
get_footer();
