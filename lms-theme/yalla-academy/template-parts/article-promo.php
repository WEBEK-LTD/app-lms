<?php
/**
 * Article sidebar promo box (choose per article: promo 1, promo 2 or none).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ac_promo = get_post_meta( get_the_ID(), '_yac_promo', true );
$yalla_ac_promo = '' === $yalla_ac_promo ? 'promo1' : $yalla_ac_promo;
if ( ! in_array( $yalla_ac_promo, array( 'promo1', 'promo2' ), true ) ) {
	return;
}
$yalla_ac_title = yalla_ac_opt( $yalla_ac_promo . '_title' );
if ( ! $yalla_ac_title ) {
	return;
}
?>
<div class="yac-promo">
	<p class="yac-promo__title"><?php echo esc_html( $yalla_ac_title ); ?></p>
	<?php if ( yalla_ac_opt( $yalla_ac_promo . '_text' ) ) : ?>
		<p class="yac-promo__text"><?php echo esc_html( yalla_ac_opt( $yalla_ac_promo . '_text' ) ); ?></p>
	<?php endif; ?>
	<a class="yac-btn yac-btn--red yac-btn--sm" href="<?php echo esc_url( ( yalla_ac_opt( $yalla_ac_promo . '_url' ) ? yalla_ac_opt( $yalla_ac_promo . '_url' ) : yalla_theme_courses_url() ) ); ?>"><?php echo esc_html( yalla_ac_opt( $yalla_ac_promo . '_btn' ) ); ?></a>
</div>
