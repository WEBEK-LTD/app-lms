<?php
/**
 * Front page: newsletter (shown when a newsletter form is set). $args (from
 * the Elementor widget) can set the texts and a form shortcode of its own.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a    = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'title' => yalla_theme_copy( 'newsletter_title' ),
		'lead'  => yalla_theme_copy( 'newsletter_lead' ),
		'form'  => '',
		'icon'  => true,
	)
);
$yalla_form = trim( (string) $yalla_a['form'] );
if ( ! $yalla_form && ! get_theme_mod( 'yalla_newsletter_shortcode', '' ) && ! get_theme_mod( 'yalla_newsletter_action', '' ) ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-home-news">
	<div class="yl-banner is-soft">
		<div>
			<?php if ( $yalla_a['icon'] ) : ?>
			<span class="yl-ib"><?php yalla_theme_e_icon( 'mail', 20 ); ?></span>
			<?php endif; ?>
			<h2 class="yl-h2"<?php yalla_theme_e_lang_attr( $yalla_a['title'] ); ?>><?php echo yalla_theme_accent( $yalla_a['title'], 'yl-g' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
			<?php if ( $yalla_a['lead'] ) : ?>
			<p class="yl-mut"><?php echo esc_html( $yalla_a['lead'] ); ?></p>
			<?php endif; ?>
		</div>
		<div>
			<?php
			if ( $yalla_form ) {
				echo '<div class="yl-news-form">' . do_shortcode( wp_kses_post( $yalla_form ) ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the form plugin's shortcode output.
			} else {
				yalla_theme_newsletter_form();
			}
			?>
		</div>
	</div>
</section>
