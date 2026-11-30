<?php
/**
 * Free lesson card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_l = isset( $args['lesson'] ) ? (array) $args['lesson'] : array();
if ( ! $yalla_l ) {
	return;
}
$yalla_c     = yalla_theme_course( $yalla_l['course'] );
$yalla_inner = '<span class="yl-play" aria-hidden="true">' . yalla_theme_icon( 'play', 22 ) . '</span>' . ( $yalla_l['runtime'] ? '<span class="yl-dur">' . esc_html( yalla_theme_clock( $yalla_l['runtime'] ) ) . '</span>' : '' ) . ( $yalla_c && $yalla_c['cat'] ? '<span class="yl-tag">' . esc_html( $yalla_c['cat'] ) . '</span>' : '' );
$yalla_media = has_post_thumbnail( $yalla_l['id'] ) ? $yalla_l['id'] : $yalla_l['course'];
?>
<article class="yl-lcard yl-card">
	<?php yalla_theme_media( $yalla_media, 'yalla-card', 'yl-lcard-media', $yalla_inner ); ?>
	<div class="yl-lcard-body">
		<?php if ( $yalla_c && $yalla_c['instructor'] ) : ?>
		<p class="yl-ccard-by"><?php yalla_theme_e_icon( 'user', 14 ); ?><?php echo esc_html( $yalla_c['instructor'] ); ?></p>
		<?php endif; ?>
		<h3 class="yl-lcard-t"><a class="yl-stretch" href="<?php echo esc_url( $yalla_l['url'] ); ?>"><?php echo esc_html( $yalla_l['title'] ); ?></a></h3>
		<?php if ( $yalla_c ) : ?>
		<p class="yl-mut yl-lcard-from"><?php echo esc_html( sprintf( /* translators: 1: course 2: lesson number */ __( 'From %1$s · lesson %2$d', 'yalla' ), $yalla_c['title'], $yalla_l['n'] ) ); ?></p>
		<?php endif; ?>
		<p class="yl-lcard-ft"><span class="yl-brand-t"><?php yalla_theme_e_icon( 'play-circle', 15 ); ?><?php esc_html_e( 'Watch free', 'yalla' ); ?></span></p>
	</div>
</article>
