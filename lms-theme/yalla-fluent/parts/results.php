<?php
/**
 * Fluent, front page: what learners reached, and what they say.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_q = yalla_fl_rows( 'results_list', 4 );
if ( ! $yalla_q ) {
	foreach ( yalla_theme_reviews( 5 ) as $yalla_c ) {
		$yalla_q[] = array( str_repeat( '★', max( 1, min( 5, (int) get_comment_meta( $yalla_c->comment_ID, 'rating', true ) ) ) ), wp_trim_words( $yalla_c->comment_content, 34 ), $yalla_c->comment_author, get_the_title( (int) $yalla_c->comment_post_ID ) );
	}
}
if ( ! $yalla_q ) {
	return;
}
$yalla_nums = yalla_fl_rows( 'results_nums', 2 );
?>
<section class="fl-sec fl-mist fl-results">
	<div class="fl-wrap fl-two is-res">
		<div class="fl-rv">
			<p class="fl-eb"><?php echo esc_html( yalla_fl_opt( 'results_eb' ) ); ?></p>
			<h2><?php echo yalla_fl_hi( yalla_fl_opt( 'results_title' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></h2>
			<?php if ( $yalla_nums ) : ?>
			<dl class="fl-nums">
				<?php foreach ( $yalla_nums as $yalla_r ) : ?>
				<div><dt><?php echo esc_html( $yalla_r[1] ); ?></dt><dd><?php echo esc_html( $yalla_r[0] ); ?></dd></div>
				<?php endforeach; ?>
			</dl>
			<?php endif; ?>
		</div>
		<div class="fl-rv d2" data-fl-quotes>
			<div class="fl-quotes">
				<?php foreach ( $yalla_q as $yalla_i => $yalla_r ) : ?>
				<figure class="fl-sb<?php echo $yalla_i ? '' : ' on'; ?>">
					<p class="fl-jump"><?php yalla_fl_e_icon( 'trending_up', 18 ); ?><bdi><?php echo esc_html( $yalla_r[0] ); ?></bdi></p>
					<blockquote><?php echo esc_html( $yalla_r[1] ); ?></blockquote>
					<figcaption><i class="<?php echo esc_attr( yalla_fl_tone( $yalla_i + 1 ) ); ?>" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( $yalla_r[2] ) ); ?></i><span><b><?php echo esc_html( $yalla_r[2] ); ?></b><small><?php echo esc_html( $yalla_r[3] ); ?></small></span></figcaption>
				</figure>
				<?php endforeach; ?>
			</div>
			<?php if ( count( $yalla_q ) > 1 ) : ?>
			<div class="fl-sb-nav"><div class="fl-arrows"><button type="button" data-prev aria-label="<?php esc_attr_e( 'Previous', 'yalla' ); ?>"><?php yalla_fl_e_icon( 'arrow_back' ); ?></button><button type="button" data-next aria-label="<?php esc_attr_e( 'Next', 'yalla' ); ?>"><?php yalla_fl_e_icon( 'arrow_forward' ); ?></button></div><div class="fl-pips" aria-hidden="true"><?php echo str_repeat( '<i></i>', count( $yalla_q ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed markup. ?></div></div>
			<?php endif; ?>
		</div>
	</div>
</section>
