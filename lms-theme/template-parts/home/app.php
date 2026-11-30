<?php
/**
 * Front page: app download (shown when an app store link is set).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( ! get_theme_mod( 'yalla_app_ios', '' ) && ! get_theme_mod( 'yalla_app_android', '' ) ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-app">
	<div class="yl-banner yl-panel-card">
		<div>
			<h2 class="yl-h2"><?php echo yalla_theme_accent( yalla_theme_copy( 'app_title' ), 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<p class="yl-on-mut"><?php echo esc_html( yalla_theme_copy( 'app_lead' ) ); ?></p>
		</div>
		<?php yalla_theme_app_badges(); ?>
	</div>
</section>
