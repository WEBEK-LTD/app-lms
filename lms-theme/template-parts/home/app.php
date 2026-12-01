<?php
/**
 * Front page: app download (shown when an app store link is set). $args (from
 * the Elementor widget) can set the texts and the store links.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a       = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'title'   => yalla_theme_copy( 'app_title' ),
		'lead'    => yalla_theme_copy( 'app_lead' ),
		'ios'     => '',
		'android' => '',
	)
);
$yalla_ios     = $yalla_a['ios'] ? $yalla_a['ios'] : (string) get_theme_mod( 'yalla_app_ios', '' );
$yalla_android = $yalla_a['android'] ? $yalla_a['android'] : (string) get_theme_mod( 'yalla_app_android', '' );
if ( ! $yalla_ios && ! $yalla_android ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-app">
	<div class="yl-banner yl-panel-card">
		<div>
			<h2 class="yl-h2"<?php yalla_theme_e_lang_attr( $yalla_a['title'] ); ?>><?php echo yalla_theme_accent( $yalla_a['title'], 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<?php if ( $yalla_a['lead'] ) : ?>
			<p class="yl-on-mut"><?php echo esc_html( $yalla_a['lead'] ); ?></p>
			<?php endif; ?>
		</div>
		<?php yalla_theme_app_badges( $yalla_ios, $yalla_android ); ?>
	</div>
</section>
