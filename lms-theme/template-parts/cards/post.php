<?php
/**
 * Journal card.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

if ( yalla_fl_active() ) {
	yalla_fl_post( isset( $args['id'] ) ? (int) $args['id'] : get_the_ID() );
	return;
}

$yalla_id  = isset( $args['id'] ) ? (int) $args['id'] : get_the_ID();
$yalla_cat = get_the_category( $yalla_id );
$yalla_tag = $yalla_cat ? '<span class="yl-tag">' . esc_html( $yalla_cat[0]->name ) . '</span>' : '';
$yalla_au  = (int) get_post_field( 'post_author', $yalla_id );
?>
<article class="yl-pcard yl-card">
	<?php yalla_theme_media( $yalla_id, 'yalla-card', 'yl-pcard-media', $yalla_tag ); ?>
	<div class="yl-pcard-body">
		<p class="yl-pcard-meta"><span><?php yalla_theme_e_icon( 'calendar', 14 ); ?><time datetime="<?php echo esc_attr( get_the_date( 'c', $yalla_id ) ); ?>"><?php echo esc_html( get_the_date( 'M j', $yalla_id ) ); ?></time></span><span><?php yalla_theme_e_icon( 'clock', 14 ); ?><?php echo esc_html( sprintf( /* translators: %d: minutes */ __( '%d min', 'yalla' ), yalla_theme_reading_time( $yalla_id ) ) ); ?></span></p>
		<h3 class="yl-pcard-t"><a class="yl-stretch" href="<?php echo esc_url( get_permalink( $yalla_id ) ); ?>"><?php echo esc_html( get_the_title( $yalla_id ) ); ?></a></h3>
		<p class="yl-pcard-x"><?php echo esc_html( wp_trim_words( get_the_excerpt( $yalla_id ), 16 ) ); ?></p>
		<div class="yl-pcard-ft">
			<span class="yl-row"><span class="yl-av xs" aria-hidden="true"><?php echo esc_html( yalla_theme_initials( get_the_author_meta( 'display_name', $yalla_au ) ) ); ?></span><b><?php echo esc_html( get_the_author_meta( 'display_name', $yalla_au ) ); ?></b></span>
			<span class="yl-arr" aria-hidden="true"><?php yalla_theme_e_icon( 'arrow-up-right', 15, 'yl-flip' ); ?></span>
		</div>
	</div>
</article>
