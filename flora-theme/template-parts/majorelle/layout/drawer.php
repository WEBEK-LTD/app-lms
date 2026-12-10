<?php
/**
 * Majorelle menu drawer: the menu in the display serif, sub-menus that
 * unfold, account and WhatsApp, the switchers, and the shop's hours.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$menu = yf_mj_nav(
	has_nav_menu( 'mobile' ) ? 'mobile' : 'primary',
	array(
		'class' => 'mj-dnav__list',
		'mega'  => false,
	)
);
$hours = function_exists( 'yf_layout_hours' ) ? yf_layout_hours() : array();
?>
<div class="yf-drawer yf-drawer--start mj-drawer" id="yf-menu" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>" data-yf-layer hidden>
	<div class="yf-drawer__panel mj-drawer__panel">
		<div class="mj-drawer__head">
			<?php echo yf_layout_logo( 'drawer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
			<button type="button" class="mj-tool mj-close" data-yf-close aria-label="<?php esc_attr_e( 'Close the menu', 'yalla-flora' ); ?>"><?php yf_e_icon( 'f-close-line', 22 ); ?></button>
		</div>
		<div class="mj-drawer__body">
			<nav class="mj-dnav yf-nav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla-flora' ); ?>"><?php echo $menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- menu markup. ?></nav>
			<div class="mj-drawer__links">
				<?php if ( yf_wc() ) : ?>
					<a class="mj-drawer__link" href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"><?php yf_e_icon( 'f-user-line', 18 ); ?><span><?php echo esc_html( is_user_logged_in() ? __( 'My account', 'yalla-flora' ) : __( 'Sign in', 'yalla-flora' ) ); ?></span></a>
				<?php endif; ?>
				<?php $wa = function_exists( 'yf_layout_whatsapp_url' ) ? yf_layout_whatsapp_url( (string) yf_opt_t( 'footer.wa_msg', '' ) ) : ''; ?>
				<?php if ( '' !== $wa ) : ?>
					<a class="mj-drawer__link" href="<?php echo esc_url( $wa ); ?>" target="_blank" rel="noopener"><?php yf_e_icon( 'f-whatsapp', 18 ); ?><span><?php esc_html_e( 'Order on WhatsApp', 'yalla-flora' ); ?></span></a>
				<?php endif; ?>
			</div>
			<div class="mj-drawer__switch"><?php echo function_exists( 'yf_layout_switchers' ) ? yf_layout_switchers( 'drawer' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- from the i18n/currency modules. ?></div>
		</div>
		<?php if ( $hours ) : ?>
			<div class="mj-drawer__foot">
				<?php echo yf_mj_ornament( 'khatam', 'mj-drawer__orn' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				<ul class="mj-hours">
					<?php foreach ( $hours as $l ) : ?>
						<?php $p = preg_split( '/\s{2,}|\t/u', $l, 2 ); ?>
						<li><span><?php echo esc_html( $p[0] ); ?></span><?php echo isset( $p[1] ) ? '<span>' . esc_html( $p[1] ) . '</span>' : ''; ?></li>
					<?php endforeach; ?>
				</ul>
			</div>
		<?php endif; ?>
	</div>
</div>
