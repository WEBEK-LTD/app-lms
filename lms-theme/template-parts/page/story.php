<?php
/**
 * About: the story. A heading with an optional timeline on one side, the text
 * and a quote on the other. $args: eyebrow, title, text (HTML), quote, cite,
 * timeline (year and text pairs), hid.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_a    = wp_parse_args(
	isset( $args ) ? (array) $args : array(),
	array(
		'eyebrow'  => '',
		'title'    => '',
		'text'     => '',
		'quote'    => '',
		'cite'     => '',
		'timeline' => array(),
		'hid'      => 'yl-h-story',
	)
);
$yalla_line = array_values( array_filter( (array) $yalla_a['timeline'] ) );
if ( ! $yalla_a['title'] && ! $yalla_a['text'] && ! $yalla_a['quote'] ) {
	return;
}
?>
<section class="yl-sec yl-wrap yl-story" aria-labelledby="<?php echo esc_attr( $yalla_a['hid'] ); ?>">
	<div class="yl-story-g">
		<div class="yl-story-h">
			<?php
			yalla_theme_section_head(
				array(
					'id'      => $yalla_a['hid'],
					'eyebrow' => $yalla_a['eyebrow'],
					'title'   => $yalla_a['title'],
				)
			);
			?>
			<?php if ( $yalla_line ) : ?>
			<ol class="yl-timeline">
				<?php foreach ( $yalla_line as $yalla_i => $yalla_t ) : ?>
				<li<?php echo count( $yalla_line ) - 1 === $yalla_i ? ' class="is-now"' : ''; ?>><b><?php echo esc_html( $yalla_t[0] ); ?></b><span><?php echo esc_html( $yalla_t[1] ); ?></span></li>
				<?php endforeach; ?>
			</ol>
			<?php endif; ?>
		</div>
		<div class="yl-prose yl-entry yl-story-t">
			<?php echo wp_kses_post( wpautop( (string) $yalla_a['text'] ) ); ?>
			<?php if ( $yalla_a['quote'] ) : ?>
			<blockquote class="wp-block-quote"><p><?php echo esc_html( $yalla_a['quote'] ); ?></p><?php echo $yalla_a['cite'] ? '<cite>' . esc_html( $yalla_a['cite'] ) . '</cite>' : ''; ?></blockquote>
			<?php endif; ?>
		</div>
	</div>
</section>
