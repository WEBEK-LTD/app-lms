<?php
/**
 * Fluent, front page: the courses, as tickets to slide.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

$yalla_ids = yalla_theme_course_ids(
	array(
		'posts_per_page' => max( 1, min( 24, (int) yalla_fl_opt( 'courses_n' ) ) ),
		'orderby'        => array(
			'menu_order' => 'ASC',
			'date'       => 'DESC',
		),
	)
);
if ( ! $yalla_ids ) {
	return;
}
yalla_theme_prime_courses( $yalla_ids );
$yalla_cats = array();
foreach ( $yalla_ids as $yalla_id ) {
	$yalla_c = yalla_theme_course( $yalla_id );
	foreach ( $yalla_c ? $yalla_c['cats'] : array() as $yalla_t ) {
		$yalla_cats[ $yalla_t->slug ] = $yalla_t->name;
	}
}
?>
<section class="fl-sec fl-courses" id="fl-courses">
	<div class="fl-wrap">
		<?php yalla_fl_head( 'courses', yalla_fl_arrows( 'fl-c-slider' ) ); ?>
		<?php if ( count( $yalla_cats ) > 1 ) : ?>
		<div class="fl-tabs fl-rv d1" data-fl-filter="fl-c-slider" role="group" aria-label="<?php esc_attr_e( 'Course categories', 'yalla' ); ?>">
			<button type="button" aria-pressed="true" data-cat=""><?php esc_html_e( 'All courses', 'yalla' ); ?></button>
			<?php foreach ( $yalla_cats as $yalla_slug => $yalla_name ) : ?>
			<button type="button" aria-pressed="false" data-cat="<?php echo esc_attr( $yalla_slug ); ?>"><?php echo esc_html( $yalla_name ); ?></button>
			<?php endforeach; ?>
		</div>
		<?php endif; ?>
		<div class="fl-slider fl-rv d2" id="fl-c-slider" data-fl-slider tabindex="0" role="region" aria-label="<?php esc_attr_e( 'Courses', 'yalla' ); ?>">
			<?php array_map( 'yalla_fl_ticket', $yalla_ids ); ?>
		</div>
		<div class="fl-more"><?php echo yalla_fl_btn( __( 'All courses', 'yalla' ), yalla_fl_url( '', 'courses' ), 'line' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside. ?></div>
	</div>
</section>
