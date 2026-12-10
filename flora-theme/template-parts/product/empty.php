<?php
/**
 * Empty state: a light botanical drawing, a sentence and one way forward.
 *
 * $args: title, text, url, label, drawing (rose | eucalyptus | peony), class.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

$yf_a = wp_parse_args(
	$args,
	array(
		'title'   => '',
		'text'    => '',
		'url'     => '',
		'label'   => '',
		'drawing' => 'rose',
		'class'   => '',
		'tag'     => 'h2',
	)
);
$yf_tag = in_array( $yf_a['tag'], array( 'h1', 'h2', 'h3' ), true ) ? $yf_a['tag'] : 'h2';
?>
<div class="yf-empty <?php echo esc_attr( $yf_a['class'] ); ?>">
	<?php echo wp_kses( yf_shop_botanical( $yf_a['drawing'], 'yf-empty__art' ), yf_shop_kses_svg() ); ?>
	<<?php echo esc_html( $yf_tag ); ?> class="yf-h3 yf-empty__title"><?php echo yf_accent( $yf_a['title'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yf_accent() escapes. ?></<?php echo esc_html( $yf_tag ); ?>>
	<?php if ( '' !== $yf_a['text'] ) : ?>
		<p class="yf-empty__text"><?php echo esc_html( $yf_a['text'] ); ?></p>
	<?php endif; ?>
	<?php if ( '' !== $yf_a['url'] && '' !== $yf_a['label'] ) : ?>
		<a class="yf-btn yf-btn--primary" href="<?php echo esc_url( $yf_a['url'] ); ?>"><?php echo esc_html( $yf_a['label'] ); ?></a>
	<?php endif; ?>
</div>
