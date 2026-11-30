<?php
/**
 * Front page: newsletter (shown when a newsletter form is set).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( ! get_theme_mod( 'yalla_newsletter_shortcode', '' ) && ! get_theme_mod( 'yalla_newsletter_action', '' ) ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-news">
	<div class="yl-banner is-soft">
		<div>
			<span class="yl-ib"><?php yalla_theme_e_icon( 'mail', 20 ); ?></span>
			<h2 class="yl-h2"><?php echo yalla_theme_accent( yalla_theme_copy( 'newsletter_title' ), 'yl-g' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<p class="yl-mut"><?php echo esc_html( yalla_theme_copy( 'newsletter_lead' ) ); ?></p>
		</div>
		<div><?php yalla_theme_newsletter_form(); ?></div>
	</div>
</section>
