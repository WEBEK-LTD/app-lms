<?php
/**
 * The menu drawer (phones, and the Minimal header): menu, switchers,
 * account, contact details and social links.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$loc  = has_nav_menu( 'mobile' ) ? 'mobile' : 'primary';
$menu = yf_layout_nav(
	$loc,
	array(
		'class' => 'yf-dnav__list',
		'mega'  => false,
	)
);
?>
<div class="yf-drawer yf-drawer--start" id="yf-menu" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="yf-drawer__panel">
		<div class="yf-drawer__head">
			<?php echo yf_layout_logo( 'drawer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<button type="button" class="yf-icon-btn" data-yf-close aria-label="<?php esc_attr_e( 'Close the menu', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 22 ); ?></button>
		</div>
		<div class="yf-drawer__body">
			<nav class="yf-dnav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>"><?php echo $menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?></nav>
			<?php
			$account = '';
			if ( yf_on( 'header.account' ) && yf_wc() && function_exists( 'wc_get_page_permalink' ) ) {
				$account = '<a class="yf-drawer__link" href="' . esc_url( wc_get_page_permalink( 'myaccount' ) ) . '">' . yf_icon( 'f-user-line', 20 ) . '<span>' . esc_html( is_user_logged_in() ? __( 'My account', 'yalla-flora' ) : __( 'Sign in', 'yalla-flora' ) ) . '</span></a>';
			}
			$wa = yf_layout_whatsapp_url( (string) yf_opt_t( 'footer.wa_msg', '' ) );
			if ( '' !== $wa ) {
				$account .= '<a class="yf-drawer__link" href="' . esc_url( $wa ) . '" target="_blank" rel="noopener">' . yf_icon( 'f-whatsapp', 20 ) . '<span>' . esc_html__( 'Order on WhatsApp', 'yalla-flora' ) . '</span></a>';
			}
			if ( '' !== $account ) {
				echo '<div class="yf-drawer__links">' . $account . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
			}
			echo yf_layout_switchers( 'drawer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules.
			?>
		</div>
		<?php if ( yf_on( 'header.drawer_contact' ) ) : ?>
			<div class="yf-drawer__foot yf-grain">
				<?php echo yf_stem(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo yf_layout_contact(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo yf_layout_socials( array( 'size' => 18 ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
		<?php endif; ?>
	</div>
</div>
