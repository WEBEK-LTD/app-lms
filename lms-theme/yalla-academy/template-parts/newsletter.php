<?php
/**
 * Newsletter band (shown only when a form shortcode is set in Customizer → Yalla Academy → Journal).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_sc = trim( (string) yalla_ac_opt( 'blog_newsletter_shortcode' ) );
if ( ! $yalla_ac_sc ) {
	return;
}
?>
<aside class="yac-newsletter" aria-label="<?php esc_attr_e( 'Newsletter', 'yalla' ); ?>">
	<div class="yac-newsletter__text">
		<img src="<?php echo esc_url( YALLA_AC_URI . '/assets/img/emblem.svg' ); ?>" alt="" width="56" height="56" loading="lazy">
		<div>
			<p class="yac-newsletter__title"><?php echo esc_html( yalla_ac_opt( 'blog_newsletter_title' ) ); ?></p>
			<p class="yac-newsletter__sub"><?php echo esc_html( yalla_ac_opt( 'blog_newsletter_text' ) ); ?></p>
		</div>
	</div>
	<div class="yac-newsletter__form"><?php echo do_shortcode( $yalla_ac_sc ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
</aside>
