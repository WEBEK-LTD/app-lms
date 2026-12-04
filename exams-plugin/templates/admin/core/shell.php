<?php
/**
 * This plugin's own full-screen admin (used when Yalla LMS isn't active):
 * side menu, top bar and the current screen. Same look as Yalla Admin.
 *
 * @var string $view  Current screen.
 * @var array  $nav   group => items of array( view, icon, label ).
 * @var string $theme light | dark | auto.
 *
 * @package YallaExams
 */

use YallaExams\Core\Admin;
use YallaExams\Core\UI;

defined( 'ABSPATH' ) || exit;

$ye_user   = wp_get_current_user();
$ye_state  = yalla_exams()->gate()->state();
$ye_groups = array(
	'exams'  => __( 'Exams', 'yalla-exams' ),
	'system' => __( 'System', 'yalla-exams' ),
);
$ye_on     = 'exam' === $view ? 'exams' : $view;
?>
<div class="yl-root" data-view="<?php echo esc_attr( $view ); ?>" data-yl-theme="<?php echo esc_attr( $theme ); ?>" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
<aside class="yl-side" id="yl-side" aria-label="<?php esc_attr_e( 'Yalla Exams menu', 'yalla-exams' ); ?>">
	<div class="yl-brand"><img src="<?php echo esc_url( UI::asset( 'img/yalla-icon.svg' ) ); ?>" alt=""><div><b><?php echo esc_html( get_bloginfo( 'name' ) ); ?></b><span><?php esc_html_e( 'Yalla Exams', 'yalla-exams' ); ?></span></div></div>
	<?php foreach ( $nav as $ye_group => $ye_items ) : ?>
	<h6><?php echo esc_html( $ye_groups[ $ye_group ] ?? $ye_group ); ?></h6>
		<?php foreach ( $ye_items as $ye_it ) : ?>
	<a href="<?php echo esc_url( Admin::url( $ye_it[0] ) ); ?>" class="<?php echo $ye_it[0] === $ye_on ? 'on' : ''; ?>"<?php echo $ye_it[0] === $ye_on ? ' aria-current="page"' : ''; ?>><?php UI::e_icon( $ye_it[1], 17 ); ?><?php echo esc_html( $ye_it[2] ); ?></a>
		<?php endforeach; ?>
	<?php endforeach; ?>
	<h6><?php esc_html_e( 'WordPress', 'yalla-exams' ); ?></h6>
	<a href="<?php echo esc_url( admin_url() ); ?>"><?php UI::e_icon( 'arrow-left', 17, 'yl-flip' ); ?><?php esc_html_e( 'WordPress dashboard', 'yalla-exams' ); ?></a>
	<div class="foot">
	<?php
	$ye_text = array(
		'active'    => __( 'Activated with Yallapp', 'yalla-exams' ),
		'grace'     => __( 'Can’t reach Yallapp — still working', 'yalla-exams' ),
		'expired'   => __( 'Yallapp plan ended — read-only', 'yalla-exams' ),
		'suspended' => __( 'Yallapp account paused — read-only', 'yalla-exams' ),
		'none'      => __( 'Not activated yet', 'yalla-exams' ),
		'invalid'   => __( 'Activation code not valid here', 'yalla-exams' ),
	);
	$ye_dot  = 'active' === $ye_state ? '' : ( 'grace' === $ye_state ? 'w' : 'b' );
	?>
	<i class="yl-dot <?php echo esc_attr( $ye_dot ); ?>"></i><span><?php echo esc_html( $ye_text[ $ye_state ] ?? '' ); ?></span>
	</div>
</aside>
<div class="yl-col">
	<header class="yl-top">
	<button class="yl-btn ghost yl-menu-btn" type="button" data-yl-menu aria-controls="yl-side" aria-expanded="false" aria-label="<?php esc_attr_e( 'Menu', 'yalla-exams' ); ?>"><?php UI::e_icon( 'list', 18 ); ?></button>
	<?php if ( 'exams-settings' === $view ) : ?>
	<label class="yl-cmd" for="yl-cmd"><?php UI::e_icon( 'search', 16 ); ?><input id="yl-cmd" type="search" placeholder="<?php esc_attr_e( 'Search settings…', 'yalla-exams' ); ?>" data-yl-search></label>
	<?php endif; ?>
	<span class="yl-grow"></span>
	<a class="yl-btn ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php UI::e_icon( 'external-link', 15 ); ?><span class="yl-hide-sm"><?php esc_html_e( 'View site', 'yalla-exams' ); ?></span></a>
	<button class="yl-btn ghost" type="button" data-yl-theme-toggle aria-label="<?php esc_attr_e( 'Switch light or dark', 'yalla-exams' ); ?>"><?php UI::e_icon( 'sun', 17, 'yl-ic-sun' ); ?><?php UI::e_icon( 'moon', 17, 'yl-ic-moon' ); ?></button>
	<a class="yl-btn ghost" href="<?php echo esc_url( wp_logout_url( wp_login_url() ) ); ?>" aria-label="<?php esc_attr_e( 'Log out', 'yalla-exams' ); ?>"><?php UI::e_icon( 'log-out', 17 ); ?></a>
	<span class="yl-av" title="<?php echo esc_attr( $ye_user->display_name ); ?>"><?php echo esc_html( UI::initials( UI::user_name( $ye_user ) ) ); ?></span>
	</header>
	<main class="yl-main">
	<?php Admin::render( $view ); ?>
	</main>
</div>
</div>
