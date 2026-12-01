<?php
/**
 * Site header.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;
$yalla_ac_mode = yalla_ac_header_mode();
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="yac-skip" href="#yac-main"><?php esc_html_e( 'Skip to content', 'yalla' ); ?></a>
<?php
if ( function_exists( 'elementor_theme_do_location' ) && elementor_theme_do_location( 'header' ) ) {
	echo '<main id="yac-main" class="yac-main">';
	return;
}

$yalla_ac_login_url   = is_user_logged_in() ? yalla_ac_account_url() : yalla_ac_login_url();
$yalla_ac_login_label = is_user_logged_in() ? yalla_ac_opt( 'account_label' ) : yalla_ac_opt( 'login_label' );

$yalla_ac_cart_count = 0;
$yalla_ac_cart_url   = '';
if ( function_exists( 'WC' ) && WC()->cart ) {
	$yalla_ac_cart_count = WC()->cart->get_cart_contents_count();
	$yalla_ac_cart_url   = wc_get_cart_url();
}

$yalla_ac_lang_on = yalla_ac_switcher_enabled( 'header' );

$yalla_ac_header = function () use ( $yalla_ac_login_url, $yalla_ac_login_label, $yalla_ac_cart_count, $yalla_ac_cart_url, $yalla_ac_lang_on ) {
	?>
	<header class="yac-header wrap" role="banner">
		<?php yalla_ac_brand( 'header' ); ?>
		<nav class="yac-nav" id="yac-nav" aria-label="<?php esc_attr_e( 'Main menu', 'yalla' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'yac-nav__list',
					'depth'          => 2,
					'fallback_cb'    => 'yalla_ac_menu_fallback',
				)
			);
			if ( $yalla_ac_lang_on ) {
				yalla_ac_part( 'template-parts/lang-switcher', null, array( 'context' => 'grid' ) );
			}
			?>
		</nav>
		<div class="yac-header__actions">
			<?php if ( $yalla_ac_cart_url && yalla_ac_opt( 'show_cart' ) ) : ?>
				<a class="yac-iconbtn yac-cart-link" href="<?php echo esc_url( $yalla_ac_cart_url ); ?>" aria-label="<?php esc_attr_e( 'Cart', 'yalla' ); ?>">
					<?php echo yalla_ac_icon( 'cart', 19 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<span class="yac-cart-count" data-count="<?php echo (int) $yalla_ac_cart_count; ?>"><?php echo (int) $yalla_ac_cart_count; ?></span>
				</a>
			<?php endif; ?>
			<?php
			if ( $yalla_ac_lang_on ) {
				yalla_ac_part( 'template-parts/lang-switcher', null, array( 'context' => 'header' ) );
			}
			?>
			<?php if ( is_user_logged_in() && function_exists( 'yalla_ac_account_menu_items' ) && function_exists( 'yalla_ac_account_avatar' ) ) : ?>
				<?php yalla_ac_part( 'template-parts/account-menu' ); ?>
			<?php elseif ( $yalla_ac_login_label ) : ?>
				<a class="yac-btn yac-btn--ghost-light yac-login" href="<?php echo esc_url( $yalla_ac_login_url ); ?>">
					<?php echo yalla_ac_icon( 'user', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<span><?php echo esc_html( $yalla_ac_login_label ); ?></span>
				</a>
			<?php endif; ?>
			<?php
			if ( $yalla_ac_lang_on ) {
				yalla_ac_part( 'template-parts/lang-switcher', null, array( 'context' => 'mobile' ) );
			}
			?>
			<button type="button" class="yac-iconbtn yac-menu-toggle" aria-controls="yac-nav" aria-expanded="false">
				<span class="screen-reader-text"><?php esc_html_e( 'Open menu', 'yalla' ); ?></span>
				<?php echo yalla_ac_icon( 'menu', 18 ) . yalla_ac_icon( 'close', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			</button>
		</div>
	</header>
	<?php
};

if ( 'overlay' === $yalla_ac_mode ) {
	echo '<div class="yac-overlay-header">';
	$yalla_ac_header();
	echo '</div>';
} else {
	echo '<div class="yac-shell yac-shell--' . esc_attr( $yalla_ac_mode ) . '"><div class="yac-shell__inner">';
	$yalla_ac_header();
	if ( 'solid' === $yalla_ac_mode ) {
		yalla_ac_shell_close();
	}
}
?>
<main id="yac-main" class="yac-main">
