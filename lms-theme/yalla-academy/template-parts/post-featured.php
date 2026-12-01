<?php
/**
 * Featured article card (overlaps the dark hero).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_p = isset( $args['post'] ) ? get_post( $args['post'] ) : get_post();
if ( ! $yalla_ac_p ) {
	return;
}
$yalla_ac_cat = yalla_ac_primary_category( $yalla_ac_p->ID );
?>
<article class="yac-featured">
	<a class="yac-featured__media" href="<?php echo esc_url( get_permalink( $yalla_ac_p ) ); ?>" tabindex="-1" aria-hidden="true">
		<?php
		if ( has_post_thumbnail( $yalla_ac_p ) ) {
			echo get_the_post_thumbnail(
				$yalla_ac_p,
				'large',
				array(
					'loading'       => 'eager',
					'fetchpriority' => 'high',
				)
			);
		} else {
			echo '<span class="yac-grid-bg"></span>';
		}
		?>
		<span class="yac-tag yac-tag--red"><?php esc_html_e( 'Featured', 'yalla' ); ?></span>
	</a>
	<div class="yac-featured__body">
		<div class="yac-meta">
			<?php if ( $yalla_ac_cat ) : ?>
				<span class="yac-tag"><?php echo esc_html( $yalla_ac_cat->name ); ?></span>
			<?php endif; ?>
			<span><?php echo esc_html( get_the_date( '', $yalla_ac_p ) ); ?> · <?php echo esc_html( sprintf( /* translators: %d: minutes */ __( '%d min read', 'yalla' ), yalla_ac_reading_time( $yalla_ac_p ) ) ); ?></span>
		</div>
		<h2 class="yac-featured__title"><a href="<?php echo esc_url( get_permalink( $yalla_ac_p ) ); ?>"><?php echo esc_html( get_the_title( $yalla_ac_p ) ); ?></a></h2>
		<p class="yac-featured__ex"><?php echo esc_html( wp_trim_words( get_the_excerpt( $yalla_ac_p ), 30 ) ); ?></p>
		<a class="yac-btn yac-btn--red" href="<?php echo esc_url( get_permalink( $yalla_ac_p ) ); ?>"><?php esc_html_e( 'Read article', 'yalla' ); ?> <?php echo yalla_ac_icon( 'arrow', 16 ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
	</div>
</article>
