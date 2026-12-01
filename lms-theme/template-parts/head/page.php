<?php
/**
 * Page head: breadcrumbs, eyebrow, title, intro, an optional side block and a
 * row below (filters, tabs).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'crumbs'  => array(),
		'eyebrow' => '',
		'title'   => '',
		'lead'    => '',
		'aside'   => '',
		'below'   => '',
		'meta'    => '',
		'pre'     => '',
		'size'    => 'lg',
	)
);
?>
<div class="yl-wrap yl-phead yl-phead--<?php echo esc_attr( $yalla_a['size'] ); ?>">
	<?php
	if ( $yalla_a['crumbs'] ) {
		yalla_theme_crumbs( $yalla_a['crumbs'] );
	}
	?>
	<div class="yl-phead-g<?php echo $yalla_a['aside'] ? ' has-aside' : ''; ?>">
		<div class="yl-phead-main">
			<?php
			if ( $yalla_a['pre'] ) {
				echo wp_kses_post( $yalla_a['pre'] );
			}
			?>
			<?php if ( $yalla_a['eyebrow'] ) : ?>
			<p class="yl-eb"><?php echo esc_html( $yalla_a['eyebrow'] ); ?></p>
			<?php endif; ?>
			<h1 class="yl-h1"<?php yalla_theme_e_lang_attr( $yalla_a['title'] ); ?>><?php echo yalla_theme_accent( $yalla_a['title'], 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h1>
			<?php if ( $yalla_a['lead'] ) : ?>
			<p class="yl-lead"<?php yalla_theme_e_lang_attr( $yalla_a['lead'] ); ?>><?php echo esc_html( $yalla_a['lead'] ); ?></p>
			<?php endif; ?>
			<?php
			if ( $yalla_a['meta'] ) {
				echo wp_kses( $yalla_a['meta'], array_merge( wp_kses_allowed_html( 'post' ), yalla_theme_svg_kses() ) );
			}
			?>
		</div>
		<?php if ( $yalla_a['aside'] ) : ?>
		<div class="yl-phead-aside">
			<?php echo $yalla_a['aside']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by the template from escaped parts. ?>
		</div>
		<?php endif; ?>
	</div>
	<?php if ( $yalla_a['below'] ) : ?>
	<div class="yl-phead-below">
		<?php echo $yalla_a['below']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by the template from escaped parts. ?>
	</div>
	<?php endif; ?>
</div>
