<?php
/**
 * Call to action banner. $args: eyebrow, title ({accent}), text, buttons
 * (escaped HTML), tone ('panel' or 'soft'), class, wrap (inside its own section).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a    = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'eyebrow' => '',
		'title'   => '',
		'text'    => '',
		'buttons' => '',
		'tone'    => 'panel',
		'class'   => '',
		'wrap'    => true,
	)
);
$yalla_soft = 'soft' === $yalla_a['tone'];
if ( $yalla_a['wrap'] ) {
	echo '<div class="yl-sec yl-wrap yl-el-cta">';
}
?>
<section class="yl-banner <?php echo esc_attr( trim( ( $yalla_soft ? 'is-soft' : 'yl-panel-card' ) . ' ' . $yalla_a['class'] ) ); ?>">
	<div>
		<?php if ( $yalla_a['eyebrow'] ) : ?>
		<p class="yl-eb<?php echo $yalla_soft ? '' : ' is-hi'; ?>"><?php echo esc_html( $yalla_a['eyebrow'] ); ?></p>
		<?php endif; ?>
		<h2 class="yl-h2"<?php yalla_theme_e_lang_attr( $yalla_a['title'] ); ?>><?php echo yalla_theme_accent( $yalla_a['title'], $yalla_soft ? 'yl-g' : 'yl-hi' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped by yalla_theme_accent(). ?></h2>
		<?php if ( $yalla_a['text'] ) : ?>
		<p class="<?php echo $yalla_soft ? 'yl-mut' : 'yl-on-mut'; ?>"><?php echo esc_html( $yalla_a['text'] ); ?></p>
		<?php endif; ?>
	</div>
	<?php if ( $yalla_a['buttons'] ) : ?>
	<div class="yl-row">
		<?php echo wp_kses( $yalla_a['buttons'], array_merge( wp_kses_allowed_html( 'post' ), yalla_theme_svg_kses() ) ); ?>
	</div>
	<?php endif; ?>
</section>
<?php
if ( $yalla_a['wrap'] ) {
	echo '</div>';
}
