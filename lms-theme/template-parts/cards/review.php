<?php
/**
 * Review / testimonial card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_r = isset( $args['review'] ) ? $args['review'] : null;
if ( ! $yalla_r instanceof WP_Comment ) {
	return;
}
$yalla_stars = (int) get_comment_meta( $yalla_r->comment_ID, 'rating', true );
$yalla_ctx   = isset( $args['context'] ) ? (string) $args['context'] : get_the_title( $yalla_r->comment_post_ID );
?>
<figure class="yl-quote yl-card">
	<div class="yl-row yl-between">
		<?php echo yalla_theme_stars( $yalla_stars, 15 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?>
		<?php if ( ! empty( $args['time'] ) ) : ?>
		<time class="yl-mut yl-sm" datetime="<?php echo esc_attr( get_comment_date( 'c', $yalla_r ) ); ?>"><?php echo esc_html( sprintf( /* translators: %s: time ago */ __( '%s ago', 'yalla' ), human_time_diff( strtotime( $yalla_r->comment_date_gmt . ' UTC' ) ) ) ); ?></time>
		<?php endif; ?>
	</div>
	<blockquote><p>&ldquo;<?php echo esc_html( wp_trim_words( $yalla_r->comment_content, 40 ) ); ?>&rdquo;</p></blockquote>
	<figcaption class="yl-row"><span class="yl-av t<?php echo (int) yalla_theme_tone( $yalla_r->comment_author ); ?>" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( $yalla_r->comment_author ) ); ?></span><span><b><?php echo esc_html( $yalla_r->comment_author ); ?></b><span class="yl-mut yl-sm"><?php echo esc_html( $yalla_ctx ); ?></span></span></figcaption>
</figure>
